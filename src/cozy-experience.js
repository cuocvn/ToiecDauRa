/**
 * Cozy Christmas 3D Experience Coordinator
 * Bridges Christmas Environment (2D snow), 3D Mascot Engine (Three.js),
 * Mascot State Machine (Zhongli & Wakamo), Ambient Audio, Settings Dialog,
 * Gamification Toasts, and Unlockable Study Room Decor with the main app.
 */

import { createChristmasEnv } from "./christmas-env.js";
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
  const floatingDock = document.getElementById("mascot-floating-dock");
  const dockCanvasWrap = document.getElementById("mascot-dock-canvas-wrap");
  const dockBubble = document.getElementById("dock-mascot-bubble");
  const toastLayer = document.getElementById("gamification-toast-layer");
  const settingsDialog = document.getElementById("cozy-settings-dialog");

  const btnQuickScheme = document.getElementById("btn-quick-scheme");
  const btnQuickFocus = document.getElementById("btn-quick-focus");
  const btnOpenSettings = document.getElementById("btn-open-cozy-settings");
  const btnCloseSettings = document.getElementById("btn-close-cozy-settings");
  const focusSwitch = document.getElementById("setting-focus-switch");
  const pauseSwitch = document.getElementById("setting-mascot-pause-switch");

  let currentView = "hub";
  let isReadingSplitView = false;
  let bubbleTimer = null;
  let dailyGoalCelebrated = false;

  const christmasEnv = createChristmasEnv(snowCanvas);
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
    }
  });

  function showSpeechBubble(speaker, name, text, durationMs = 4500) {
    const ui = store.getUiSettings();
    if (ui.mascotMode === "hidden" || ui.focusMode) return;

    const targetBubble = currentView === "hub"
      ? document.getElementById("hub-mascot-bubble")
      : dockBubble;
    if (!targetBubble) return;

    // Clear the other bubble
    if (targetBubble !== dockBubble && dockBubble) dockBubble.classList.remove("visible");

    targetBubble.innerHTML = `<span class="mascot-bubble-speaker ${speaker}">${name}</span>${escapeHtml(text)}`;
    targetBubble.classList.add("visible");

    if (bubbleTimer) clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      targetBubble.classList.remove("visible");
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

    // Document attributes & meta color-scheme
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.scheme = isDark ? "dark" : "light";
    if (ui.focusMode) document.documentElement.dataset.focus = "true";
    else delete document.documentElement.dataset.focus;

    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.content = isDark ? "dark" : "light";

    // Sync topbar quick buttons
    if (btnQuickFocus) {
      btnQuickFocus.classList.toggle("is-active", ui.focusMode);
      btnQuickFocus.setAttribute("aria-pressed", String(ui.focusMode));
    }
    if (btnQuickScheme) {
      btnQuickScheme.title = isDark ? "Chuyển sang Chế độ Sáng (Winter Morning)" : "Chuyển sang Chế độ Tối (Winter Night)";
    }

    // Sync Snow Environment
    christmasEnv.configure({
      enabled: ui.snowIntensity !== "off",
      intensity: ui.snowIntensity,
      isDark,
      isChristmas,
      isPracticeView,
      focusMode: ui.focusMode
    });

    // Sync Mascot Controller & Engine
    mascotController.setMode(ui.mascotMode);
    mascotController.setPaused(ui.mascotPaused);

    const effectiveMinimized = ui.mascotMinimized || ui.focusMode || isReadingSplitView;
    mascotEngine.configure({
      mascotMode: ui.mascotMode,
      accessory: ui.mascotAccessory,
      quality: ui.graphicsQuality,
      paused: ui.mascotPaused,
      minimized: effectiveMinimized,
      isDark,
      isChristmas,
      focusMode: ui.focusMode
    });

    // Sync Floating Dock vs Hub 3D Stage
    const hubMount = document.getElementById("hub-3d-stage");
    if (currentView === "hub" && hubMount) {
      floatingDock?.classList.add("is-hidden");
      if (ui.mascotMode !== "hidden") {
        // Lazy-mount after frame so layout width is settled
        requestAnimationFrame(() => mascotEngine.mountTo(hubMount, true));
      } else {
        hubMount.innerHTML = `<div class="mascot-fallback-view"><strong>Linh vật đang ẩn</strong><span>Bật lại trong mục Không gian để Zhongli &amp; Wakamo đồng hành.</span></div>`;
      }
    } else if (floatingDock) {
      if (ui.mascotMode === "hidden") {
        floatingDock.classList.add("is-hidden");
      } else {
        floatingDock.classList.remove("is-hidden");
        floatingDock.classList.toggle("is-minimized", effectiveMinimized);
        if (!effectiveMinimized && dockCanvasWrap) {
          requestAnimationFrame(() => mascotEngine.mountTo(dockCanvasWrap, false));
        }
      }
    }

    // Sync Settings Dialog Controls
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

    const dockPauseBtn = document.getElementById("dock-btn-pause");
    if (dockPauseBtn) dockPauseBtn.textContent = ui.mascotPaused ? "▶" : "⏸";
  }

  function setView(view, { readingSplit = false } = {}) {
    currentView = view;
    isReadingSplitView = Boolean(readingSplit);
    mascotController.markActivity();
    syncAll();
  }

  function bindGlobalControls() {
    // Quick Light/Dark toggle (flips Christmas Dark <-> Christmas Light, or dark <-> light)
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

    // Quick Focus Mode toggle
    btnQuickFocus?.addEventListener("click", () => {
      const ui = store.getUiSettings();
      store.updateUiSettings({ focusMode: !ui.focusMode });
      syncAll();
    });

    // Open/Close Settings Dialog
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

    // Settings Dialog switches & segmented controls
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
          if (key === "ambientAudio") {
            ambientAudio.setMode(val);
          }
          syncAll();
        });
      });
    });

    // Floating Dock Micro-controls
    document.getElementById("dock-btn-switch")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const order = ["both", "zhongli", "wakamo"];
      const cur = store.getUiSettings().mascotMode;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      store.updateUiSettings({ mascotMode: next });
      syncAll();
    });

    document.getElementById("dock-btn-pause")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const cur = store.getUiSettings().mascotPaused;
      store.updateUiSettings({ mascotPaused: !cur });
      syncAll();
    });

    document.getElementById("dock-btn-minimize")?.addEventListener("click", (e) => {
      e.stopPropagation();
      store.updateUiSettings({ mascotMinimized: true });
      syncAll();
    });

    document.getElementById("dock-btn-hide")?.addEventListener("click", (e) => {
      e.stopPropagation();
      store.updateUiSettings({ mascotMode: "hidden" });
      syncAll();
    });

    document.getElementById("dock-mini-restore")?.addEventListener("click", () => {
      store.updateUiSettings({ mascotMinimized: false, focusMode: false });
      isReadingSplitView = false;
      syncAll();
    });

    // Track user activity to wake sleeping mascots
    ["pointerdown", "keydown"].forEach(evt => {
      window.addEventListener(evt, () => mascotController.markActivity(), { passive: true });
    });
  }

  function bindHubStageControls() {
    document.getElementById("hub-stage-switch-mascot")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const order = ["both", "zhongli", "wakamo"];
      const cur = store.getUiSettings().mascotMode;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      store.updateUiSettings({ mascotMode: next });
      syncAll();
    });

    document.getElementById("hub-stage-cycle-acc")?.addEventListener("click", (e) => {
      e.stopPropagation();
      const order = ["santa", "cocoa", "gift", "none"];
      const cur = store.getUiSettings().mascotAccessory;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      store.updateUiSettings({ mascotAccessory: next });
      syncAll();
    });

    document.getElementById("hub-stage-interact")?.addEventListener("click", (e) => {
      e.stopPropagation();
      mascotController.handleEvent("click_mascot");
    });
  }

  // Learning Event Hooks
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
        if (combo >= 3 && combo % 3 === 0) {
          christmasEnv.burstCelebration();
        }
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

  // Gentle greeting shortly after initial load
  setTimeout(() => {
    mascotController.handleEvent("app_open");
  }, 1100);

  return {
    setView,
    syncAll,
    bindHubStageControls,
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
