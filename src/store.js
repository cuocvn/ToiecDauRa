/**
 * Shared local storage & state manager for Ôn Tiếng Anh Tu Tiên (Module 2).
 * Handles:
 * - Per-original-question state: { streak, locked, totalCorrect, totalWrong }
 * - Per-submission attempt history across "original" and "variant" apps
 * - Strict idempotency per submissionKey (M2.3)
 * - Separate tracking for variant attempts vs original realm progress (M2.2)
 * - Shared sound toggle persisted across reloads (M2.4)
 */

export const STORAGE_KEY = "tutien_eng_v1_state";
export const VALID_THEMES = [
  "christmas-dark",
  "christmas-light",
  "liquid-dark",
  "liquid-jade",
  "liquid-frost",
  "liquid-sakura",
  "liquid-gold",
  "xianxia",
  "light",
  "dark",
  "matcha",
  "cyber-mono"
];
export const VALID_SNOW_INTENSITIES = [
  "auto",
  "snow-light",
  "snow-normal",
  "snow-heavy",
  "snow-blizzard",
  "rain-drizzle",
  "rain-light",
  "rain-heavy",
  "off"
];

function normalizeWeatherMode(val) {
  if (VALID_SNOW_INTENSITIES.includes(val)) return val;
  if (val === "gentle") return "snow-light";
  if (val === "normal") return "snow-normal";
  if (val === "blizzard") return "snow-blizzard";
  return "snow-normal";
}
export const VALID_MASCOT_MODES = ["both", "zhongli", "wakamo", "hidden"];
export const VALID_MASCOT_ACCESSORIES = ["santa", "cocoa", "gift", "none"];
export const VALID_GRAPHICS_QUALITIES = ["auto", "high", "medium", "low"];
export const VALID_AMBIENT_AUDIOS = ["off", "fireplace", "winter-wind", "musicbox"];
export const MAX_STREAK = 100; // 10 đại cảnh giới × 10 tầng
export const RECENT_WINDOW = 10; // Tính % đúng trên 10 lần làm gần nhất
export const SRS_INTERVAL_DAYS = [1, 3, 7, 15, 30]; // Lịch giãn cách thông minh theo ngày
export const DAY_MS = 24 * 60 * 60 * 1000;

export function createDefaultState() {
  return {
    schemaVersion: "1.0.0",
    cycleId: 1,
    ascendedPopupShownCycles: [],
    settings: {
      soundEnabled: true,
      blindAudioMode: true,
      theme: "christmas-dark",
      ttsRate: 1.0,
      autoSpeakListening: false,
      focusMode: false,
      snowIntensity: "snow-normal",
      mascotMode: "both",
      mascotMinimized: false,
      mascotPaused: false,
      mascotAccessory: "santa",
      graphicsQuality: "auto",
      ambientAudio: "off"
    },
    // Keyed by original questionId -> { streak, locked, totalCorrect, totalWrong, recent10, srsStep, nextReviewAt }
    originalStates: {},
    // Error reason counts: { vocab, grammar, careless }
    errorStats: { vocab: 0, grammar: 0, careless: 0 },
    // Keyed by variantId -> { totalCorrect, totalWrong, lastResult, lastAttemptAt }
    variantStates: {},
    // Chronological array of all submitted attempts (both original & variant)
    attempts: [],
    // Map of processed submissionKey -> attemptId for strict idempotency
    processedSubmissionKeys: {}
  };
}

export function createStore(storageAdapter = globalThis.localStorage) {
  let state = loadState();
  const listeners = new Set();

  function loadState() {
    if (!storageAdapter) return createDefaultState();
    try {
      const raw = storageAdapter.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch {
      return createDefaultState();
    }
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== "object") return base;
    return {
      ...base,
      cycleId: Number.isInteger(raw.cycleId) && raw.cycleId >= 1 ? raw.cycleId : 1,
      ascendedPopupShownCycles: Array.isArray(raw.ascendedPopupShownCycles) ? raw.ascendedPopupShownCycles : [],
      settings: {
        soundEnabled: raw.settings?.soundEnabled !== false,
        blindAudioMode: raw.settings?.blindAudioMode !== false,
        theme: VALID_THEMES.includes(raw.settings?.theme) ? raw.settings.theme : "christmas-dark",
        ttsRate: [0.85, 1.0, 1.15].includes(Number(raw.settings?.ttsRate)) ? Number(raw.settings.ttsRate) : 1.0,
        autoSpeakListening: Boolean(raw.settings?.autoSpeakListening),
        focusMode: Boolean(raw.settings?.focusMode),
        snowIntensity: normalizeWeatherMode(raw.settings?.snowIntensity),
        mascotMode: VALID_MASCOT_MODES.includes(raw.settings?.mascotMode) ? raw.settings.mascotMode : "both",
        mascotMinimized: Boolean(raw.settings?.mascotMinimized),
        mascotPaused: Boolean(raw.settings?.mascotPaused),
        mascotAccessory: VALID_MASCOT_ACCESSORIES.includes(raw.settings?.mascotAccessory) ? raw.settings.mascotAccessory : "santa",
        graphicsQuality: VALID_GRAPHICS_QUALITIES.includes(raw.settings?.graphicsQuality) ? raw.settings.graphicsQuality : "auto",
        ambientAudio: VALID_AMBIENT_AUDIOS.includes(raw.settings?.ambientAudio) ? raw.settings.ambientAudio : "off"
      },
      originalStates: raw.originalStates && typeof raw.originalStates === "object" ? raw.originalStates : {},
      errorStats: {
        vocab: Number(raw.errorStats?.vocab) || 0,
        grammar: Number(raw.errorStats?.grammar) || 0,
        careless: Number(raw.errorStats?.careless) || 0
      },
      variantStates: raw.variantStates && typeof raw.variantStates === "object" ? raw.variantStates : {},
      attempts: Array.isArray(raw.attempts) ? raw.attempts : [],
      processedSubmissionKeys:
        raw.processedSubmissionKeys && typeof raw.processedSubmissionKeys === "object"
          ? raw.processedSubmissionKeys
          : {}
    };
  }

  function persist() {
    if (storageAdapter) {
      storageAdapter.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    for (const fn of listeners) {
      try {
        fn(state);
      } catch {
        // Ignore subscriber errors to keep persistence resilient
      }
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function getOriginalQuestionState(questionId) {
    const s = state.originalStates[questionId];
    let recent10 = Array.isArray(s?.recent10) ? s.recent10.slice(-RECENT_WINDOW).map(Boolean) : null;
    if (!recent10) {
      // Fallback for legacy persisted data: reconstruct last 10 attempts from chronological history
      recent10 = state.attempts
        .filter(a => a.appType === "original" && a.questionId === questionId)
        .slice(-RECENT_WINDOW)
        .map(a => Boolean(a.isCorrect));
    }
    const recentCount = recent10.length;
    const recentCorrect = recent10.filter(Boolean).length;
    const recentAccuracy = recentCount > 0 ? Math.round((recentCorrect / recentCount) * 1000) / 10 : null;

    if (!s) {
      return {
        streak: 0,
        locked: false,
        totalCorrect: 0,
        totalWrong: 0,
        recent10,
        recentCount,
        recentCorrect,
        recentAccuracy,
        srsStep: 0,
        nextReviewAt: null
      };
    }
    return {
      ...s,
      recent10,
      recentCount,
      recentCorrect,
      recentAccuracy,
      srsStep: Number(s.srsStep) || 0,
      nextReviewAt: typeof s.nextReviewAt === "number" ? s.nextReviewAt : null
    };
  }

  function getVariantQuestionState(variantId) {
    const s = state.variantStates[variantId];
    if (!s) {
      return { totalCorrect: 0, totalWrong: 0, lastResult: null, lastAttemptAt: null };
    }
    return { ...s };
  }

  function getSoundEnabled() {
    return Boolean(state.settings.soundEnabled);
  }

  function setSoundEnabled(enabled) {
    state.settings.soundEnabled = Boolean(enabled);
    persist();
    return state.settings.soundEnabled;
  }

  function toggleSound() {
    return setSoundEnabled(!state.settings.soundEnabled);
  }

  function getBlindAudioMode() {
    return state.settings.blindAudioMode !== false;
  }

  function setBlindAudioMode(enabled) {
    state.settings.blindAudioMode = Boolean(enabled);
    persist();
    return state.settings.blindAudioMode;
  }

  function getTheme() {
    return VALID_THEMES.includes(state.settings.theme) ? state.settings.theme : "christmas-dark";
  }

  function setTheme(theme) {
    state.settings.theme = VALID_THEMES.includes(theme) ? theme : "christmas-dark";
    persist();
    return state.settings.theme;
  }

  function getUiSettings() {
    return {
      focusMode: Boolean(state.settings.focusMode),
      snowIntensity: normalizeWeatherMode(state.settings.snowIntensity),
      mascotMode: VALID_MASCOT_MODES.includes(state.settings.mascotMode) ? state.settings.mascotMode : "both",
      mascotMinimized: Boolean(state.settings.mascotMinimized),
      mascotPaused: Boolean(state.settings.mascotPaused),
      mascotAccessory: VALID_MASCOT_ACCESSORIES.includes(state.settings.mascotAccessory) ? state.settings.mascotAccessory : "santa",
      graphicsQuality: VALID_GRAPHICS_QUALITIES.includes(state.settings.graphicsQuality) ? state.settings.graphicsQuality : "auto",
      ambientAudio: VALID_AMBIENT_AUDIOS.includes(state.settings.ambientAudio) ? state.settings.ambientAudio : "off"
    };
  }

  function updateUiSettings(patch = {}) {
    if ("focusMode" in patch) state.settings.focusMode = Boolean(patch.focusMode);
    if ("snowIntensity" in patch) {
      state.settings.snowIntensity = normalizeWeatherMode(patch.snowIntensity);
    }
    if ("mascotMode" in patch && VALID_MASCOT_MODES.includes(patch.mascotMode)) {
      state.settings.mascotMode = patch.mascotMode;
    }
    if ("mascotMinimized" in patch) state.settings.mascotMinimized = Boolean(patch.mascotMinimized);
    if ("mascotPaused" in patch) state.settings.mascotPaused = Boolean(patch.mascotPaused);
    if ("mascotAccessory" in patch && VALID_MASCOT_ACCESSORIES.includes(patch.mascotAccessory)) {
      state.settings.mascotAccessory = patch.mascotAccessory;
    }
    if ("graphicsQuality" in patch && VALID_GRAPHICS_QUALITIES.includes(patch.graphicsQuality)) {
      state.settings.graphicsQuality = patch.graphicsQuality;
    }
    if ("ambientAudio" in patch && VALID_AMBIENT_AUDIOS.includes(patch.ambientAudio)) {
      state.settings.ambientAudio = patch.ambientAudio;
    }
    persist();
    return getUiSettings();
  }

  function getTtsRate() {
    const r = Number(state.settings.ttsRate);
    return [0.85, 1.0, 1.15].includes(r) ? r : 1.0;
  }

  function setTtsRate(rate) {
    const r = Number(rate);
    state.settings.ttsRate = [0.85, 1.0, 1.15].includes(r) ? r : 1.0;
    persist();
    return state.settings.ttsRate;
  }

  function getAutoSpeakListening() {
    return Boolean(state.settings.autoSpeakListening);
  }

  function setAutoSpeakListening(enabled) {
    state.settings.autoSpeakListening = Boolean(enabled);
    persist();
    return state.settings.autoSpeakListening;
  }

  function getDailyStreak(nowDate = new Date()) {
    const toDayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const todayKey = toDayKey(nowDate);
    const daySet = new Set();
    let todayCount = 0;

    for (const a of state.attempts) {
      if (!a.timestamp) continue;
      const d = new Date(a.timestamp);
      if (Number.isNaN(d.getTime())) continue;
      const k = toDayKey(d);
      daySet.add(k);
      if (k === todayKey) todayCount++;
    }

    let streak = 0;
    const cursor = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
    // If user hasn't practiced yet today, still count consecutive days ending yesterday
    if (!daySet.has(toDayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (daySet.has(toDayKey(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { streak, todayCount };
  }

  function recordErrorReason(reason) {
    if (reason !== "vocab" && reason !== "grammar" && reason !== "careless") return state.errorStats;
    state.errorStats[reason] = (Number(state.errorStats[reason]) || 0) + 1;
    persist();
    return { ...state.errorStats };
  }

  function getErrorStats() {
    return {
      vocab: Number(state.errorStats?.vocab) || 0,
      grammar: Number(state.errorStats?.grammar) || 0,
      careless: Number(state.errorStats?.careless) || 0
    };
  }

  function getDueReviewIds(eligibleQuestionIds, nowMs = Date.now()) {
    return eligibleQuestionIds.filter(id => {
      const s = state.originalStates[id];
      return s && typeof s.nextReviewAt === "number" && s.nextReviewAt <= nowMs;
    });
  }

  /**
   * Record a single submission idempotently (M2.2 & M2.3).
   * If submissionKey was already recorded, returns { duplicate: true, attempt } without mutating state.
   */
  function recordSubmission({
    submissionKey,
    appType,
    questionId,
    sourceQuestionId = null,
    sectionId,
    selectedOptionId,
    isCorrect,
    durationSeconds,
    usedHint = false
  }) {
    if (!submissionKey || typeof submissionKey !== "string") {
      throw new Error("submissionKey is required for idempotent submission");
    }
    if (appType !== "original" && appType !== "variant") {
      throw new Error(`Invalid appType: ${appType}`);
    }
    if (!questionId) {
      throw new Error("questionId is required");
    }

    // Idempotency guard (M2.3): repeated clicks or reload of result screen only record once
    const existingAttemptId = state.processedSubmissionKeys[submissionKey];
    if (existingAttemptId) {
      const existing = state.attempts.find(a => a.attemptId === existingAttemptId) || null;
      return {
        duplicate: true,
        attempt: existing,
        questionState:
          appType === "original"
            ? getOriginalQuestionState(questionId)
            : getVariantQuestionState(questionId)
      };
    }

    const safeDuration = Math.max(0, Math.round(Number(durationSeconds) || 0));
    const attemptId = `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const attempt = {
      attemptId,
      submissionKey,
      appType,
      questionId,
      sourceQuestionId: appType === "variant" ? sourceQuestionId : questionId,
      sectionId: sectionId || "unclassified",
      selectedOptionId: selectedOptionId || null,
      isCorrect: Boolean(isCorrect),
      durationSeconds: safeDuration,
      usedHint: Boolean(usedHint),
      cycleId: state.cycleId,
      timestamp: new Date().toISOString()
    };

    const prevOriginal = appType === "original" ? getOriginalQuestionState(questionId) : null;

    state.attempts.push(attempt);
    state.processedSubmissionKeys[submissionKey] = attemptId;

    let updatedState;
    if (appType === "original") {
      const prev = prevOriginal;
      let nextStreak = prev.streak;
      let nextLocked = prev.locked;

      if (attempt.isCorrect) {
        if (!nextLocked) {
          nextStreak = Math.min(MAX_STREAK, prev.streak + 1);
          if (nextStreak >= MAX_STREAK) {
            nextLocked = true;
          }
        }
      } else {
        if (!nextLocked) {
          nextStreak = Math.max(0, prev.streak - 1);
        } else {
          nextStreak = MAX_STREAK;
        }
      }

      const nextRecent10 = [...(prev.recent10 || []), Boolean(attempt.isCorrect)].slice(-RECENT_WINDOW);
      const nextRecentCount = nextRecent10.length;
      const nextRecentCorrect = nextRecent10.filter(Boolean).length;
      const nextRecentAccuracy = nextRecentCount > 0
        ? Math.round((nextRecentCorrect / nextRecentCount) * 1000) / 10
        : null;

      const nextSrsStep = attempt.isCorrect
        ? Math.min(SRS_INTERVAL_DAYS.length - 1, (Number(prev.srsStep) || 0) + 1)
        : 0;
      const intervalDays = attempt.isCorrect
        ? SRS_INTERVAL_DAYS[Math.min(SRS_INTERVAL_DAYS.length - 1, Number(prev.srsStep) || 0)]
        : 1;
      const nextReviewAt = Date.now() + intervalDays * DAY_MS;

      updatedState = {
        streak: nextStreak,
        locked: nextLocked,
        totalCorrect: prev.totalCorrect + (attempt.isCorrect ? 1 : 0),
        totalWrong: prev.totalWrong + (attempt.isCorrect ? 0 : 1),
        recent10: nextRecent10,
        recentCount: nextRecentCount,
        recentCorrect: nextRecentCorrect,
        recentAccuracy: nextRecentAccuracy,
        srsStep: nextSrsStep,
        nextReviewAt
      };
      state.originalStates[questionId] = updatedState;
    } else {
      // Variant app NEVER modifies originalStates (M2.2)
      const prev = getVariantQuestionState(questionId);
      updatedState = {
        totalCorrect: prev.totalCorrect + (attempt.isCorrect ? 1 : 0),
        totalWrong: prev.totalWrong + (attempt.isCorrect ? 0 : 1),
        lastResult: attempt.isCorrect ? "correct" : "wrong",
        lastAttemptAt: attempt.timestamp
      };
      state.variantStates[questionId] = updatedState;
    }

    persist();
    return {
      duplicate: false,
      attempt,
      questionState: updatedState
    };
  }

  function getAppStats(appType, sectionId = null) {
    const filtered = state.attempts.filter(a => {
      if (a.appType !== appType) return false;
      if (sectionId && sectionId !== "all" && a.sectionId !== sectionId) return false;
      return true;
    });
    const total = filtered.length;
    const correct = filtered.filter(a => a.isCorrect).length;
    const wrong = total - correct;
    const totalSeconds = filtered.reduce((sum, a) => sum + (a.durationSeconds || 0), 0);
    const accuracy = total > 0 ? Math.round((correct / total) * 1000) / 10 : null;
    return { total, correct, wrong, totalSeconds, accuracy };
  }

  function getTotalStudySeconds() {
    return state.attempts.reduce((sum, a) => sum + (a.durationSeconds || 0), 0);
  }

  function getLockedCount(eligibleQuestionIds) {
    return eligibleQuestionIds.filter(id => state.originalStates[id]?.locked === true).length;
  }

  function hasShownAscensionPopup(cycleId = state.cycleId) {
    return state.ascendedPopupShownCycles.includes(cycleId);
  }

  function markAscensionPopupShown(cycleId = state.cycleId) {
    if (!state.ascendedPopupShownCycles.includes(cycleId)) {
      state.ascendedPopupShownCycles.push(cycleId);
      persist();
    }
  }

  /**
   * Luân Hồi Trùng Sinh (M5.5):
   * - Reset streak & locked to 0/false for all original questions
   * - Start a new cycle (clears current-cycle ascension badge & resets Linh Căn counter)
   * - Preserve all attempt history, study time, and variant results
   */
  function reincarnate() {
    for (const qId of Object.keys(state.originalStates)) {
      const prev = state.originalStates[qId];
      state.originalStates[qId] = {
        ...prev,
        streak: 0,
        locked: false
      };
    }
    state.cycleId += 1;
    persist();
    return state.cycleId;
  }

  function reloadFromStorage() {
    state = loadState();
    return state;
  }

  return {
    getState,
    subscribe,
    getOriginalQuestionState,
    getVariantQuestionState,
    getSoundEnabled,
    setSoundEnabled,
    toggleSound,
    getBlindAudioMode,
    setBlindAudioMode,
    getTheme,
    setTheme,
    getUiSettings,
    updateUiSettings,
    getTtsRate,
    setTtsRate,
    getAutoSpeakListening,
    setAutoSpeakListening,
    getDailyStreak,
    recordErrorReason,
    getErrorStats,
    getDueReviewIds,
    recordSubmission,
    getAppStats,
    getTotalStudySeconds,
    getLockedCount,
    hasShownAscensionPopup,
    markAscensionPopupShown,
    reincarnate,
    reloadFromStorage
  };
}

export function createSubmissionKey(appType, questionId, nonce = null) {
  const token = nonce || `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  return `${appType}:${questionId}:${token}`;
}
