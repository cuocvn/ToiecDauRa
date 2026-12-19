/**
 * Cozy Christmas 3D Experience Coordinator (Full-Web Roaming Edition)
 * - Mounts the single full-viewport transparent 3D Roaming Canvas (#mascot-roam-canvas)
 * - Keeps the floating speech bubble dynamically pinned right above whichever mascot is speaking
 * - Manages Christmas Snow Env, Ambient Audio, Settings Dialog, Gamification Toasts & Decor
 */

import { createChristmasEnv, getWeatherLabel } from "./christmas-env.js";
import { createAmbientAudio } from "./ambient-audio.js";
import { createMascotController } from "./mascot-controller.js";
import { createMascotEngine } from "./mascot-engine.js";

export const DARK_THEME_SET = new Set([
  "christmas-dark",
  "dark",
  "liquid-dark",
  "liquid-gold"
]);

export function computeUnlockedDecor(store) {
  const state = store.getState();
  const totalCorrect = state.attempts.filter(a => a.isCorrect).length;
  const daily = store.getDailyStreak();
  return [
    { id: "tree", label: "Cây thông Noel", unlocked: true, hint: "Mở sẵn trong phòng học" },
    { id: "lights", label: "Dây đèn vàng ấm", unlocked: state.attempts.length >= 5, hint: "Làm 5 câu đầu tiên" },
    { id: "cocoa", label: "Cacao nóng", unlocked: daily.streak >= 2 || totalCorrect >= 10, hint: "Chuỗi 2 ngày hoặc 10 câu đúng" },
    { id: "gift", label: "Hộp quà Giáng sinh", unlocked: daily.todayCount >= 20, hint: "Đạt mục tiêu 20 câu hôm nay" },
    { id: "star", label: "Ngôi sao Bắc Đẩu", unlocked: totalCorrect >= 50, hint: "Đạt 50 câu đúng tích lũy" }
  ];
}

export function getTimeOfDayGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return "Chào buổi sáng mùa đông";
  if (hour >= 11 && hour < 14) return "Chào buổi trưa ấm áp";
  if (hour >= 14 && hour < 18) return "Chào buổi chiều yên bình";
  return "Chào buổi tối tuyết rơi";
}

export function createCozyExperience({ store, onThemeChange }) {
  const snowCanvas = document.getElementById("christmas-snow-canvas");
  const roamCanvas = document.getElementById("mascot-roam-canvas");
  const roamBubble = document.getElementById("mascot-roam-bubble");
  const quickPill = document.getElementById("mascot-quick-pill");
  const toastLayer = document.getElementById("gamification-toast-layer");
  const settingsDialog = document.getElementById("cozy-settings-dialog");

  const btnQuickScheme = document.getElementById("btn-quick-scheme");
  const btnQuickFocus = document.getElementById("btn-quick-focus");
  const btnRandomWeather = document.getElementById("btn-random-weather");
  const btnOpenSettings = document.getElementById("btn-open-cozy-settings");
  const btnCloseSettings = document.getElementById("btn-close-cozy-settings");
  const focusSwitch = document.getElementById("setting-focus-switch");
  const pauseSwitch = document.getElementById("setting-mascot-pause-switch");

  let currentView = "hub";
  let isReadingSplitView = false;
  let bubbleTimer = null;
  let typewriterTimer = null;
  let activeSpeaker = null;
  let dailyGoalCelebrated = false;

  const christmasEnv = createChristmasEnv(snowCanvas, {
    onActiveWeatherChange: (activeId) => {
      updateWeatherButtonLabel(store.getUiSettings().snowIntensity, activeId);
    }
  });
  const ambientAudio = createAmbientAudio();

  const mascotController = createMascotController({
    onStateChange: () => {},
    onBubble: ({ speaker, name, text, durationMs }) => {
      showSpeechBubble(speaker, name, text, durationMs);
    }
  });

  const mascotEngine = createMascotEngine({
    controller: mascotController,
    onMascotClick: (mascotId) => {
      mascotController.handleEvent("click_mascot", { mascotId });
    },
    onMascotDrag: (mascotId) => {
      mascotController.handleEvent("drag_mascot", { mascotId });
    },
    onPositionsUpdate: (positions) => {
      if (!activeSpeaker || !roamBubble || !roamBubble.classList.contains("visible")) return;
      const p = positions[activeSpeaker];
      if (!p || !p.visible) return;
      const maxX = window.innerWidth - 145;
      const clampedX = Math.max(145, Math.min(maxX, p.x));
      const clampedY = Math.max(76, Math.min(window.innerHeight - 90, p.topY));
      roamBubble.style.left = `${clampedX}px`;
      roamBubble.style.top = `${clampedY}px`;
    }
  });

  function updateWeatherButtonLabel(mode, activeId) {
    const lbl = document.getElementById("weather-btn-label");
    if (!lbl) return;
    if (mode === "auto") {
      lbl.textContent = `Tự động: ${getWeatherLabel(activeId)}`;
    } else {
      lbl.textContent = getWeatherLabel(mode);
    }
  }

  function showSpeechBubble(speaker, name, text, durationMs = 5200) {
    const ui = store.getUiSettings();
    if (!roamBubble || ui.mascotMode === "hidden" || ui.focusMode) return;

    activeSpeaker = speaker;
    if (typewriterTimer) clearInterval(typewriterTimer);
    if (bubbleTimer) clearTimeout(bubbleTimer);

    roamBubble.classList.remove("is-zhongli", "is-wakamo", "pop-pulse");
    roamBubble.classList.add(speaker === "wakamo" ? "is-wakamo" : "is-zhongli");
    void roamBubble.offsetWidth; // trigger cute bounce-in keyframe
    roamBubble.classList.add("visible", "pop-pulse");

    const badge = speaker === "wakamo" ? "✦ WAKAMO" : "✦ ZHONGLI";
    roamBubble.innerHTML = `<span class="mascot-bubble-speaker ${speaker}">${badge}</span><span class="bubble-typed-text"></span><span class="bubble-caret" aria-hidden="true"></span>`;
    const textEl = roamBubble.querySelector(".bubble-typed-text");
    const caretEl = roamBubble.querySelector(".bubble-caret");

    const chars = Array.from(String(text));
    let i = 0;
    const stepMs = Math.max(16, Math.min(28, Math.round(1100 / Math.max(1, chars.length))));
    typewriterTimer = setInterval(() => {
      i += 2;
      if (textEl) textEl.textContent = chars.slice(0, i).join("");
      if (i >= chars.length) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
        if (caretEl) caretEl.remove();
      }
    }, stepMs);

    bubbleTimer = setTimeout(() => {
      roamBubble.classList.remove("visible", "pop-pulse");
      activeSpeaker = null;
    }, durationMs);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showExpToast(text) {
    const ui = store.getUiSettings();
    if (!toastLayer || ui.focusMode) return;
    const el = document.createElement("div");
    el.className = "exp-toast";
    el.textContent = text;
    toastLayer.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  function syncAll() {
    const theme = store.getTheme();
    const ui = store.getUiSettings();
    const isDark = DARK_THEME_SET.has(theme);
    const isChristmas = theme.startsWith("christmas-");
    const isPracticeView = currentView === "original" || currentView === "variants";

    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.scheme = isDark ? "dark" : "light";
    if (ui.focusMode) document.documentElement.dataset.focus = "true";
    else delete document.documentElement.dataset.focus;

    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.content = isDark ? "dark" : "light";

    if (btnQuickFocus) {
      btnQuickFocus.classList.toggle("is-active", ui.focusMode);
      btnQuickFocus.setAttribute("aria-pressed", String(ui.focusMode));
    }
    if (btnQuickScheme) {
      btnQuickScheme.title = isDark ? "Chuyển sang Chế độ Sáng (Winter Morning)" : "Chuyển sang Chế độ Tối (Winter Night)";
    }

    christmasEnv.configure({
      mode: ui.snowIntensity,
      isDark,
      isChristmas,
      isPracticeView,
      focusMode: ui.focusMode
    });
    updateWeatherButtonLabel(ui.snowIntensity, christmasEnv.getActiveWeather());

    mascotController.setMode(ui.mascotMode);
    mascotController.setPaused(ui.mascotPaused);

    if (roamCanvas) {
      mascotEngine.mountOverlay(roamCanvas);
    }

    mascotEngine.configure({
      mascotMode: ui.mascotMode,
      accessory: ui.mascotAccessory,
      quality: ui.graphicsQuality,
      paused: ui.mascotPaused,
      minimized: ui.mascotMinimized,
      isDark,
      isChristmas,
      focusMode: ui.focusMode,
      isPracticeView: isPracticeView || isReadingSplitView
    });

    // Update compact corner pill label
    const pillMain = document.getElementById("roam-btn-interact");
    const pillPause = document.getElementById("roam-btn-pause");
    const pillHide = document.getElementById("roam-btn-hide");
    const labels = { both: "Zhongli & Wakamo", zhongli: "Zhongli", wakamo: "Wakamo", hidden: "Hiện linh vật" };
    if (pillMain) pillMain.textContent = labels[ui.mascotMode] || "Zhongli & Wakamo";
    if (pillPause) pillPause.textContent = ui.mascotPaused ? "▶" : "⏸";
    if (pillHide) pillHide.textContent = ui.mascotMode === "hidden" ? "+" : "×";
    if (quickPill) quickPill.classList.toggle("is-dimmed", ui.mascotMode === "hidden" || ui.focusMode);

    syncSettingsDialogUi(ui);
  }

  function syncSettingsDialogUi(ui) {
    if (focusSwitch) focusSwitch.checked = ui.focusMode;
    if (pauseSwitch) pauseSwitch.checked = ui.mascotPaused;

    document.querySelectorAll("[data-setting-group]").forEach(group => {
      const key = group.getAttribute("data-setting-group");
      const val = ui[key];
      group.querySelectorAll(".seg-btn").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-val") === val);
      });
    });
  }

  function setView(view, { readingSplit = false } = {}) {
    currentView = view;
    isReadingSplitView = Boolean(readingSplit);
    mascotController.markActivity();
    syncAll();
    requestAnimationFrame(() => mascotEngine.rescanLedges());
  }

  function bindGlobalControls() {
    btnQuickScheme?.addEventListener("click", () => {
      const cur = store.getTheme();
      let next;
      if (cur === "christmas-dark") next = "christmas-light";
      else if (cur === "christmas-light") next = "christmas-dark";
      else next = DARK_THEME_SET.has(cur) ? "christmas-light" : "christmas-dark";
      store.setTheme(next);
      onThemeChange?.(next);
      syncAll();
    });

    btnQuickFocus?.addEventListener("click", () => {
      const ui = store.getUiSettings();
      store.updateUiSettings({ focusMode: !ui.focusMode });
      syncAll();
    });

    // 1-click Random Weather button in topbar (and Settings)
    const triggerRandomWeather = () => {
      const next = christmasEnv.randomizeNow();
      store.updateUiSettings({ snowIntensity: next, focusMode: false });
      syncAll();
      showExpToast(`Thời tiết: ${getWeatherLabel(next)}`);
    };
    btnRandomWeather?.addEventListener("click", triggerRandomWeather);
    document.getElementById("btn-setting-random-weather")?.addEventListener("click", triggerRandomWeather);

    btnOpenSettings?.addEventListener("click", () => {
      syncSettingsDialogUi(store.getUiSettings());
      const perfEl = document.getElementById("cozy-perf-text");
      if (perfEl) {
        const p = mascotEngine.getPerfStats();
        perfEl.textContent = p.webglAvailable
          ? `${p.fps} FPS · ${p.drawCalls} draw calls · ${p.triangles.toLocaleString()} tris`
          : "Chế độ 2D dự phòng (không có WebGL)";
      }
      if (typeof settingsDialog?.showModal === "function") settingsDialog.showModal();
    });
    btnCloseSettings?.addEventListener("click", () => settingsDialog?.close());
    settingsDialog?.addEventListener("click", (ev) => {
      if (ev.target === settingsDialog) settingsDialog.close();
    });

    focusSwitch?.addEventListener("change", () => {
      store.updateUiSettings({ focusMode: focusSwitch.checked });
      syncAll();
    });
    pauseSwitch?.addEventListener("change", () => {
      store.updateUiSettings({ mascotPaused: pauseSwitch.checked });
      syncAll();
    });

    document.querySelectorAll("[data-setting-group]").forEach(group => {
      const key = group.getAttribute("data-setting-group");
      group.querySelectorAll(".seg-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const val = btn.getAttribute("data-val");
          store.updateUiSettings({ [key]: val });
          if (key === "ambientAudio") ambientAudio.setMode(val);
          syncAll();
        });
      });
    });

    // Compact corner pill controls
    document.getElementById("roam-btn-interact")?.addEventListener("click", () => {
      const ui = store.getUiSettings();
      if (ui.mascotMode === "hidden") {
        store.updateUiSettings({ mascotMode: "both", focusMode: false });
        syncAll();
      } else {
        mascotController.handleEvent("click_mascot");
      }
    });

    document.getElementById("roam-btn-switch")?.addEventListener("click", () => {
      const order = ["both", "zhongli", "wakamo"];
      const cur = store.getUiSettings().mascotMode;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      store.updateUiSettings({ mascotMode: next });
      syncAll();
    });

    document.getElementById("roam-btn-pause")?.addEventListener("click", () => {
      const cur = store.getUiSettings().mascotPaused;
      store.updateUiSettings({ mascotPaused: !cur });
      syncAll();
    });

    document.getElementById("roam-btn-hide")?.addEventListener("click", () => {
      const cur = store.getUiSettings().mascotMode;
      store.updateUiSettings({ mascotMode: cur === "hidden" ? "both" : "hidden" });
      syncAll();
    });

    ["pointerdown", "keydown"].forEach(evt => {
      window.addEventListener(evt, () => mascotController.markActivity(), { passive: true });
    });
  }

  function onAnswerSubmitted({ isCorrect, leveledUp = false, lockedAtTen = false }) {
    const daily = store.getDailyStreak();
    if (isCorrect) {
      const combo = mascotController.getCombo() + 1;
      showExpToast(combo >= 3 ? `+15 EXP · Combo ×${combo}` : "+10 EXP");
      if (leveledUp || lockedAtTen) {
        mascotController.handleEvent("level_up");
        christmasEnv.burstCelebration();
      } else {
        mascotController.handleEvent("correct");
        if (combo >= 3 && combo % 3 === 0) christmasEnv.burstCelebration();
      }
      if (daily.todayCount === 20 && !dailyGoalCelebrated) {
        dailyGoalCelebrated = true;
        mascotController.handleEvent("daily_goal");
        christmasEnv.burstCelebration(window.innerWidth * 0.5, window.innerHeight * 0.35, 52);
        showExpToast("Hoàn thành mục tiêu ngày! +50 EXP");
      }
    } else {
      mascotController.handleEvent("wrong");
    }
  }

  function onSessionStarted() {
    mascotController.handleEvent("start_study");
  }

  function onSessionCompleted() {
    mascotController.handleEvent("session_complete");
    christmasEnv.burstCelebration(window.innerWidth * 0.5, window.innerHeight * 0.38, 46);
    showExpToast("Hoàn thành phiên học! +30 EXP");
  }

  bindGlobalControls();
  syncAll();

  setTimeout(() => {
    mascotController.handleEvent("app_open");
  }, 1100);

  return {
    setView,
    syncAll,
    bindHubStageControls: () => {},
    onAnswerSubmitted,
    onSessionStarted,
    onSessionCompleted,
    triggerMascotEvent: (ev, payload) => mascotController.handleEvent(ev, payload),
    getPerfStats: () => mascotEngine.getPerfStats(),
    destroy() {
      christmasEnv.destroy();
      ambientAudio.destroy();
      mascotController.destroy();
      mascotEngine.destroy();
    }
  };
}
