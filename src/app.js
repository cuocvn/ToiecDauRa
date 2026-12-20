import { createStore, createSubmissionKey, STORAGE_KEY, VALID_THEMES } from "./store.js";
import { createQuestionTimer } from "./timer.js";
import { createRouter } from "./router.js";
import { createSoundManager } from "./sound.js";
import { REALMS, getRealm, renderRealmBadgeHtml } from "./realms.js";
import { computeLinhKhi, evaluateLinhCan, analyzeOriginalCultivation } from "./cultivation.js";
import {
  classifyQuestionSkill,
  getSkillMeta,
  evaluateSkills,
  FORMULA_GUIDE,
  IRREGULAR_VERBS,
  PRIORITY_VOCAB
} from "./skills.js";
import { TRICK_TIERS } from "./tricks.js";
import { TWELVE_TENSES } from "./tenses.js";
import { createGongfaStore, getDrillQuestions, getInterleavedMixQuestions, GONGFA_STORAGE_KEY } from "./drill-engine.js";
import {
  buildOriginalSession,
  buildVariantSession,
  filterOriginalQuestions,
  shuffleArray,
  getVariantsForSource,
  prepareDisplayOptions,
  gradeOption
} from "./practice-engine.js";
import {
  createCozyExperience,
  computeUnlockedDecor,
  getTimeOfDayGreeting,
  DARK_THEME_SET
} from "./cozy-experience.js";
import { createCloudSync } from "./cloud-sync.js";
import { createTdcViews, buildTdcRoadmapHtml } from "./tdc-views.js";

const store = createStore();
const gongfa = createGongfaStore();
const router = createRouter();
const sound = createSoundManager(store);
let cozy = null;
let cloudSync = null;
let tdcViews = null;

const appRoot = document.getElementById("app-root");
const soundSwitch = document.getElementById("global-sound-switch");
const ascensionDialog = document.getElementById("ascension-dialog");
const reincarnateDialog = document.getElementById("reincarnate-dialog");
const formulaDialog = document.getElementById("formula-dialog");
const gongfaDialog = document.getElementById("gongfa-drill-dialog");
const gongfaDialogBody = document.getElementById("gongfa-drill-body");
const miniTestDialog = document.getElementById("minitest-dialog");
const miniTestBody = document.getElementById("minitest-body");

let questionBank = null;
let variantBank = null;
let eligibleOriginals = [];
let verifiedVariants = [];
let allItemsById = new Map();
let passageMap = new Map();
let variantPassageMap = new Map();

// Active timer & session state
let activeTimer = null;
let turnState = null;

// Original Practice (Module 3) session state
let origSession = {
  mode: "luyen_cong",
  sectionId: "all",
  realmFilter: "all",
  countLimit: 20,
  queue: [],
  index: 0,
  completed: false,
  stats: { answered: 0, correct: 0, wrong: 0, hintsUsed: 0, totalSeconds: 0 }
};

// Variant Practice (Module 4) session state
let varSession = {
  sectionId: "all",
  countLimit: 10,
  queue: [],
  index: 0,
  completed: false,
  stats: { answered: 0, correct: 0, wrong: 0, hintsUsed: 0, totalSeconds: 0 }
};

function formatDuration(totalSec) {
  const sec = Math.max(0, Math.round(totalSec || 0));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}p ${String(s).padStart(2, "0")}s` : `${s}s`;
}

function renderHintBoxHtml(item) {
  const d = item?.hintDetail;
  if (d && d.clue && d.formula && d.why && d.contrast) {
    return `
      <div class="hint-box" id="hint-content">
        <div style="margin-bottom:0.35rem;"><span class="hint-formula">${escapeHtml(d.formula)}</span></div>
        <ul class="hint-list">
          <li><strong>Dấu hiệu:</strong> ${escapeHtml(d.clue)}</li>
          <li><strong>Tại sao:</strong> ${escapeHtml(d.why)}</li>
          <li><strong>Loại trừ:</strong> ${escapeHtml(d.contrast)}</li>
        </ul>
      </div>
    `;
  }
  return `<div class="hint-box" id="hint-content"><strong>Gợi ý:</strong> ${escapeHtml(item?.hint || "Analyze the grammar structure and context clues.")}</div>`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Safely format passage text with bold (**text**), markdown tables, and highlighted blanks/markers.
 */
function formatPassageHtml(rawText) {
  const lines = String(rawText || "").split("\n");
  const blocks = [];
  let i = 0;

  const formatInline = (text) => {
    let html = escapeHtml(text);
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/(------\s*\(\d+\))/g, '<span class="blank-marker">$1</span>');
    html = html.replace(/(\[\d\])/g, '<span class="blank-marker">$1</span>');
    return html;
  };

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }
    // Markdown pipe table block
    if (line.startsWith("|") && line.endsWith("|")) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const rows = tableLines
        .filter(r => !/^\|[\s\-|:]+\|$/.test(r))
        .map(r => r.slice(1, -1).split("|").map(c => c.trim()));
      if (rows.length > 0) {
        const [header, ...body] = rows;
        const thead = `<thead><tr>${header.map(c => `<th>${formatInline(c)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${body.map(r => `<tr>${r.map(c => `<td>${formatInline(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
        blocks.push(`<table class="passage-table">${thead}${tbody}</table>`);
      }
      continue;
    }
    // Bullet line
    if (line.startsWith("- ")) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(`<li>${formatInline(lines[i].trim().slice(2))}</li>`);
        i++;
      }
      blocks.push(`<ul style="margin:0 0 0.65rem 1.2rem;padding:0;">${items.join("")}</ul>`);
      continue;
    }
    blocks.push(`<p>${formatInline(line)}</p>`);
    i++;
  }
  return blocks.join("");
}

function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

const themeToggleBtn = document.getElementById("global-theme-toggle");
const backupImportInput = document.getElementById("backup-import-input");

const DARK_THEMES = DARK_THEME_SET;

function applyTheme(theme) {
  const safe = VALID_THEMES.includes(theme) ? theme : "christmas-dark";
  document.documentElement.dataset.theme = safe;
  document.documentElement.dataset.scheme = DARK_THEMES.has(safe) ? "dark" : "light";
  if (themeToggleBtn) {
    themeToggleBtn.value = safe;
  }
  cozy?.syncAll();
}

function exportAllProgressBackup() {
  const payload = {
    app: "OnTiengAnhTuTien",
    exportedAt: new Date().toISOString(),
    storage: {
      [STORAGE_KEY]: localStorage.getItem(STORAGE_KEY),
      [GONGFA_STORAGE_KEY]: localStorage.getItem(GONGFA_STORAGE_KEY),
      [PERSONAL_NOTE_KEY]: localStorage.getItem(PERSONAL_NOTE_KEY)
    }
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `tanh-backup-${today}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function importAllProgressBackup(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const data = parsed?.storage;
    if (!data || typeof data !== "object") {
      alert("File sao lưu không đúng định dạng của Ôn Tiếng Anh Tu Tiên.");
      return;
    }
    if (typeof data[STORAGE_KEY] === "string") localStorage.setItem(STORAGE_KEY, data[STORAGE_KEY]);
    if (typeof data[GONGFA_STORAGE_KEY] === "string") localStorage.setItem(GONGFA_STORAGE_KEY, data[GONGFA_STORAGE_KEY]);
    if (typeof data[PERSONAL_NOTE_KEY] === "string") localStorage.setItem(PERSONAL_NOTE_KEY, data[PERSONAL_NOTE_KEY]);
    store.reloadFromStorage();
    applyTheme(store.getTheme());
    cloudSync?.schedulePush(100);
    alert("Khôi phục tiến độ tu luyện thành công!");
    renderCurrentRoute();
  } catch (err) {
    alert(`Không thể đọc file sao lưu: ${err.message}`);
  }
}

function isListeningSection(sectionId) {
  return sectionId === "part-1" || sectionId === "part-2" || sectionId === "part-3" || sectionId === "part-4";
}

function speakListeningQuestion(q, displayOptions) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const labels = ["A", "B", "C", "D"];
  const parts = q.sectionId === "part-1"
    ? displayOptions.map((opt, idx) => `${labels[idx] || idx + 1}. ${opt.text}`)
    : [
        q.stem,
        ...displayOptions.map((opt, idx) => `${labels[idx] || idx + 1}. ${opt.text}`)
      ];
  const utter = new SpeechSynthesisUtterance(parts.join(". "));
  utter.lang = "en-US";
  utter.rate = store.getTtsRate();
  window.speechSynthesis.speak(utter);
}

function stopActiveTimer() {
  stopSpeech();
  if (activeTimer) {
    activeTimer.destroy();
    activeTimer = null;
  }
}

function syncTopbar(currentView) {
  document.querySelectorAll(".main-nav .nav-link").forEach(link => {
    const navTarget = link.getAttribute("data-nav");
    if (navTarget === currentView) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  if (soundSwitch) {
    soundSwitch.checked = store.getSoundEnabled();
  }
}

function startQuestionTurn(appType, item) {
  stopActiveTimer();
  const displayOptions = prepareDisplayOptions(item);
  const prevState = appType === "original"
    ? store.getOriginalQuestionState(item.id)
    : store.getVariantQuestionState(item.id);

  turnState = {
    appType,
    item,
    displayOptions,
    prevState,
    submissionKey: createSubmissionKey(appType, item.id),
    selectedOptionId: null,
    usedHint: false,
    submitted: false,
    result: null,
    justFailedShake: false,
    showOriginalCompare: false
  };

  activeTimer = createQuestionTimer({
    onTick({ elapsedSeconds, paused }) {
      const el = document.getElementById("question-timer-display");
      if (el) {
        el.textContent = paused
          ? `⏱ ${elapsedSeconds}s (tạm dừng)`
          : `⏱ ${elapsedSeconds}s`;
      }
    }
  });
  activeTimer.start();

  if (store.getAutoSpeakListening() && isListeningSection(item.sectionId)) {
    setTimeout(() => {
      if (turnState && turnState.item.id === item.id && !turnState.submitted) {
        speakListeningQuestion(item, displayOptions);
      }
    }, 180);
  }
}

function startNewOriginalSession(overrides = {}) {
  origSession = {
    ...origSession,
    ...overrides,
    index: 0,
    completed: false,
    stats: { answered: 0, correct: 0, wrong: 0, hintsUsed: 0, totalSeconds: 0 }
  };

  origSession.queue = buildOriginalSession(eligibleOriginals, store, {
    mode: origSession.mode,
    sectionId: origSession.sectionId,
    realmFilter: origSession.realmFilter,
    countLimit: origSession.countLimit
  });

  if (origSession.queue.length > 0) {
    startQuestionTurn("original", origSession.queue[0]);
  } else {
    stopActiveTimer();
    turnState = null;
  }
}

function startNewVariantSession(overrides = {}) {
  varSession = {
    ...varSession,
    ...overrides,
    index: 0,
    completed: false,
    stats: { answered: 0, correct: 0, wrong: 0, hintsUsed: 0, totalSeconds: 0 }
  };

  varSession.queue = buildVariantSession(verifiedVariants, store, {
    sectionId: varSession.sectionId,
    countLimit: varSession.countLimit
  });

  if (varSession.queue.length > 0) {
    startQuestionTurn("variant", varSession.queue[0]);
  } else {
    stopActiveTimer();
    turnState = null;
  }
}

function maybeTriggerAscensionPopup() {
  if (!eligibleOriginals.length) return;
  const eligibleIds = eligibleOriginals.map(q => q.id);
  const lk = computeLinhKhi(eligibleIds, store);
  const cycleId = store.getState().cycleId;

  if (lk.isAscended && !store.hasShownAscensionPopup(cycleId)) {
    store.markAscensionPopupShown(cycleId);
    sound.playAscension();

    if (ascensionDialog) {
      const origStats = store.getAppStats("original");
      const lc = evaluateLinhCan(store.getState().attempts, cycleId);
      const totalSec = store.getTotalStudySeconds();
      const summaryEl = document.getElementById("ascension-summary-stats");
      if (summaryEl) {
        summaryEl.innerHTML = `
          <div class="stat-box"><span class="stat-label">Linh Khí</span><span class="stat-value">100.0%</span></div>
          <div class="stat-box"><span class="stat-label">Linh Căn (Chu kỳ #${cycleId})</span><span class="stat-value" style="font-size:1rem;">${lc.ready ? escapeHtml(lc.tier.name) : "Chưa giám định"}</span></div>
          <div class="stat-box"><span class="stat-label">Đề gốc (Đúng / Sai)</span><span class="stat-value">${origStats.correct} / ${origStats.wrong}</span></div>
          <div class="stat-box"><span class="stat-label">Tổng thời gian</span><span class="stat-value">${formatDuration(totalSec)}</span></div>
        `;
      }
      if (!ascensionDialog.open && typeof ascensionDialog.showModal === "function") {
        ascensionDialog.showModal();
      }
    }
  }
}

function openReincarnateConfirm() {
  if (ascensionDialog?.open) ascensionDialog.close();
  if (reincarnateDialog && !reincarnateDialog.open && typeof reincarnateDialog.showModal === "function") {
    reincarnateDialog.showModal();
  }
}

function renderFormulaSectionCards(section) {
  return `
    <div style="margin-bottom:1rem;">
      <h3 style="margin:0 0 0.2rem;">${escapeHtml(section.title)}</h3>
      <p class="muted" style="margin:0 0 0.5rem;">${escapeHtml(section.summary)}</p>
      <div class="formula-list">
        ${section.items.map(it => `
          <div class="formula-card">
            <h3>${escapeHtml(it.name)}</h3>
            <div><span class="hint-formula">${escapeHtml(it.formula)}</span></div>
            <div class="muted"><strong>Dấu hiệu:</strong> ${escapeHtml(it.clues)}</div>
            <p class="formula-example"><strong>Ví dụ:</strong> ${escapeHtml(it.example)}</p>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

const PERSONAL_NOTE_KEY = "tutien_eng_v1_personal_note";

function renderIrregularVerbsHtml(filterText = "") {
  const q = filterText.trim().toLowerCase();
  const rows = IRREGULAR_VERBS.filter(v =>
    !q || v.v1.includes(q) || v.v2.includes(q) || v.v3.includes(q) || v.meaning.toLowerCase().includes(q)
  );
  return `
    <div tabindex="0" role="region" aria-label="Bảng động từ bất quy tắc V1 V2 V3" class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>V1 (Nguyên mẫu)</th>
            <th>V2 (Quá khứ)</th>
            <th>V3 (Phân từ 2)</th>
            <th>Nghĩa TOEIC</th>
            <th>Ghi chú &amp; Ví dụ trong đề</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0
            ? `<tr><td colspan="5" class="muted">Không tìm thấy động từ khớp từ khóa.</td></tr>`
            : rows.map(v => `
              <tr>
                <th scope="row"><span class="v-code">${escapeHtml(v.v1)}</span></th>
                <td data-label="V2"><span class="v-code">${escapeHtml(v.v2)}</span></td>
                <td data-label="V3"><span class="v-code">${escapeHtml(v.v3)}</span></td>
                <td data-label="Nghĩa TOEIC">${escapeHtml(v.meaning)}</td>
                <td data-label="Ví dụ" class="muted">${escapeHtml(v.note)}</td>
              </tr>
            `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderPriorityVocabHtml(filterText = "") {
  const q = filterText.trim().toLowerCase();
  const rows = PRIORITY_VOCAB.filter(v =>
    !q || v.word.toLowerCase().includes(q) || v.meaning.toLowerCase().includes(q) || v.collocation.toLowerCase().includes(q)
  );
  const badgeFor = (p) => {
    if (p === "high") return `<span class="badge badge-warn">🔥 Ưu tiên rất cao</span>`;
    if (p === "medium") return `<span class="badge badge-jade">⭐ Ưu tiên cao</span>`;
    return `<span class="badge">📌 Quan trọng</span>`;
  };
  return `
    <div tabindex="0" role="region" aria-label="Từ vựng ưu tiên theo tần suất trong bộ đề" class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Từ vựng trọng tâm</th>
            <th>Tần suất trong 387 câu</th>
            <th>Mức ưu tiên</th>
            <th>Nghĩa TOEIC</th>
            <th>Cụm hay đi kèm (Collocation)</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length === 0
            ? `<tr><td colspan="5" class="muted">Không tìm thấy từ vựng khớp từ khóa.</td></tr>`
            : rows.map(v => `
              <tr>
                <th scope="row"><strong>${escapeHtml(v.word)}</strong></th>
                <td data-label="Tần suất"><strong>${v.count} lần</strong></td>
                <td data-label="Ưu tiên">${badgeFor(v.priority)}</td>
                <td data-label="Nghĩa TOEIC">${escapeHtml(v.meaning)}</td>
                <td data-label="Cụm đi kèm" class="muted">${escapeHtml(v.collocation)}</td>
              </tr>
            `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function openFormulaDialog(initialGuideId = "exam-anatomy") {
  if (!formulaDialog) return;
  const tabsEl = document.getElementById("formula-dialog-tabs");
  const contentEl = document.getElementById("formula-dialog-content");
  if (!tabsEl || !contentEl) return;

  const dialogTabs = [
    ...FORMULA_GUIDE.map(g => ({ id: g.id, label: g.title.replace(/^\d+\.\s*/, "") })),
    { id: "irregular-verbs", label: "Bảng V1–V2–V3" },
    { id: "priority-vocab", label: "Từ vựng ưu tiên" }
  ];

  let activeId = dialogTabs.some(t => t.id === initialGuideId) ? initialGuideId : dialogTabs[0].id;

  const paint = () => {
    tabsEl.innerHTML = dialogTabs.map(t => `
      <button type="button" class="mode-tab ${t.id === activeId ? "active" : ""}" data-guide-tab="${escapeHtml(t.id)}" style="padding:0.35rem 0.65rem; font-size:0.82rem;">
        ${escapeHtml(t.label)}
      </button>
    `).join("");

    if (activeId === "irregular-verbs") {
      contentEl.innerHTML = renderIrregularVerbsHtml("");
    } else if (activeId === "priority-vocab") {
      contentEl.innerHTML = renderPriorityVocabHtml("");
    } else {
      const activeSec = FORMULA_GUIDE.find(g => g.id === activeId) || FORMULA_GUIDE[0];
      contentEl.innerHTML = renderFormulaSectionCards(activeSec);
    }

    tabsEl.querySelectorAll("[data-guide-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeId = btn.getAttribute("data-guide-tab");
        paint();
      });
    });
  };

  paint();
  if (!formulaDialog.open && typeof formulaDialog.showModal === "function") {
    formulaDialog.showModal();
  }
}

function renderGongfaStatusStrip(drillId, drillTitle, btnLabel = "Tu luyện (20 câu)") {
  const m = gongfa.getMastery(drillId);
  const recentHtml = m.recent5.length > 0
    ? `<span class="gongfa-history" title="5 lần kiểm tra gần nhất">${m.recent5.map(r => `<span class="gongfa-dot ${r.accuracy >= 100 ? "dot-max" : r.accuracy >= 90 ? "dot-9" : r.accuracy >= 80 ? "dot-8" : ""}">${r.accuracy}%</span>`).join("")}</span>`
    : `<span class="muted" style="font-size:0.8rem;">Chưa kiểm tra</span>`;

  return `
    <div class="gongfa-strip">
      <div class="gongfa-stats">
        <span class="gongfa-badge ${escapeHtml(m.tierClass)}">${escapeHtml(m.label)}</span>
        <span class="gongfa-metric">Lượt: <strong>${m.totalRuns}</strong></span>
        <span class="gongfa-metric">TB 5 lần: <strong>${m.totalRuns > 0 ? `${m.avg5}%` : "—"}</strong></span>
        ${recentHtml}
      </div>
      <button type="button" class="btn btn-primary btn-sm btn-start-gongfa" data-drill-id="${escapeHtml(drillId)}" data-drill-title="${escapeHtml(drillTitle)}">
        ${escapeHtml(btnLabel)}
      </button>
    </div>
  `;
}

let activeGongfaSession = null;

function openGongfaDrill(drillId, drillTitle) {
  if (!gongfaDialog || !gongfaDialogBody) return;
  let questions = [];
  if (drillId === "mix-tricks-interleaved") {
    questions = getInterleavedMixQuestions("tricks", 20);
  } else if (drillId === "mix-tenses-interleaved") {
    questions = getInterleavedMixQuestions("tenses", 20);
  } else {
    questions = getDrillQuestions(drillId);
  }
  if (!questions.length) return;

  activeGongfaSession = {
    drillId,
    drillTitle,
    questions,
    index: 0,
    correct: 0,
    answered: false,
    chosenId: null,
    finishedResult: null
  };

  renderGongfaDrillModal();
  if (!gongfaDialog.open && typeof gongfaDialog.showModal === "function") {
    gongfaDialog.showModal();
  }
}

function renderGongfaDrillModal() {
  if (!gongfaDialogBody || !activeGongfaSession) return;
  const s = activeGongfaSession;
  const total = s.questions.length;

  if (s.finishedResult) {
    const res = s.finishedResult;
    const m = res.mastery;
    const milestoneMsg = m.level === 10
      ? "🏆 Chúc mừng! Công pháp đã đạt ĐẠI VIÊN MÃN (TB 5 lần gần nhất = 100%)!"
      : m.level === 9
        ? "🔥 Xuất sắc! Công pháp đã đạt Tầng 9 — Đăng Phong Tạo Cực (TB ≥ 90%)!"
        : m.level === 8
          ? "✨ Tuyệt vời! Công pháp đã đột phá Tầng 8 — Xuất Thần Nhập Hóa (TB ≥ 80%)!"
          : "Tiếp tục tu luyện để đẩy trung bình 5 lần gần nhất lên ≥80% (Tầng 8), ≥90% (Tầng 9) và 100% (Đại Viên Mãn).";

    gongfaDialogBody.innerHTML = `
      <div class="toolbar" style="margin-bottom:0.75rem;">
        <h2 id="gongfa-drill-title" style="margin:0; font-size:1.12rem;">⚔️ Tổng kết Tu Luyện Công Pháp</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-close-gongfa">Đóng</button>
      </div>
      <div style="text-align:center; padding:0.5rem 0;">
        <div class="muted" style="margin-bottom:0.35rem;">${escapeHtml(s.drillTitle)}</div>
        <div style="margin:0.45rem 0;"><span class="gongfa-badge ${escapeHtml(m.tierClass)}" style="font-size:0.95rem; padding:0.32rem 0.85rem;">${escapeHtml(m.label)}</span></div>
        <p style="font-weight:600; margin:0.5rem 0;">${escapeHtml(milestoneMsg)}</p>
        <div class="stat-row" style="justify-content:center; margin:0.9rem 0;">
          <div class="stat-box"><div class="stat-val">${s.correct}/${total} (${res.accuracy}%)</div><div class="stat-lbl">Lượt vừa xong</div></div>
          <div class="stat-box"><div class="stat-val">${m.avg5}%</div><div class="stat-lbl">TB ${m.recent5.length} lần gần nhất</div></div>
          <div class="stat-box"><div class="stat-val">${m.totalRuns}</div><div class="stat-lbl">Tổng lượt làm</div></div>
        </div>
        <div style="margin:0.65rem 0;">
          <span class="muted" style="font-size:0.84rem; margin-right:0.35rem;">5 lần gần nhất:</span>
          ${m.recent5.map(r => `<span class="gongfa-dot ${r.accuracy >= 100 ? "dot-max" : r.accuracy >= 90 ? "dot-9" : r.accuracy >= 80 ? "dot-8" : ""}">${r.accuracy}%</span>`).join(" ")}
        </div>
        <div class="actions-row" style="justify-content:center; margin-top:1rem;">
          <button type="button" class="btn btn-primary" id="btn-retry-gongfa">🔁 Luyện thêm lượt mới (20 câu)</button>
          <button type="button" class="btn btn-secondary" id="btn-done-gongfa">Hoàn tất</button>
        </div>
      </div>
    `;

    const closeAndRefresh = () => {
      gongfaDialog?.close();
      activeGongfaSession = null;
      renderCurrentRoute();
    };
    document.getElementById("btn-close-gongfa")?.addEventListener("click", closeAndRefresh);
    document.getElementById("btn-done-gongfa")?.addEventListener("click", closeAndRefresh);
    document.getElementById("btn-retry-gongfa")?.addEventListener("click", () => {
      openGongfaDrill(s.drillId, s.drillTitle);
    });
    return;
  }

  const q = s.questions[s.index];
  const m = gongfa.getMastery(s.drillId);
  const pct = Math.round(((s.index + (s.answered ? 1 : 0)) / total) * 100);
  const isLast = s.index >= total - 1;

  gongfaDialogBody.innerHTML = `
    <div class="toolbar" style="margin-bottom:0.5rem;">
      <div>
        <span class="gongfa-badge ${escapeHtml(m.tierClass)}">${escapeHtml(m.shortLabel)}</span>
        <span class="muted" style="font-size:0.84rem; margin-left:0.35rem;">Lượt #${m.totalRuns + 1} · TB 5 lần: ${m.totalRuns > 0 ? `${m.avg5}%` : "—"}</span>
        <h2 id="gongfa-drill-title" style="margin:0.25rem 0 0; font-size:1.05rem;">⚔️ ${escapeHtml(s.drillTitle)}</h2>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="btn-close-gongfa">Thoát</button>
    </div>

    <div class="session-bar" style="margin-bottom:0.75rem;">
      <span class="badge">Câu ${s.index + 1} / ${total}</span>
      <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${pct}%"></div></div>
      <span class="badge badge-jade">Đúng ${s.correct}</span>
    </div>

    <p class="question-stem" style="margin-top:0.25rem;">${escapeHtml(q.stem)}</p>

    <div class="trick-quiz-opts" style="grid-template-columns:1fr; margin-bottom:0.7rem;">
      ${q.options.map(opt => {
        let cls = "trick-opt-btn";
        if (s.answered) {
          if (opt.isCorrect) cls += " is-correct";
          else if (opt.id === s.chosenId) cls += " is-wrong";
        }
        return `<button type="button" class="${cls}" data-gongfa-opt="${escapeHtml(opt.id)}" ${s.answered ? "disabled" : ""}><strong>${escapeHtml(opt.id)}.</strong> ${escapeHtml(opt.text)}</button>`;
      }).join("")}
    </div>

    ${s.answered ? `
      <div class="gongfa-feedback ${s.chosenId === q.correctId ? "is-ok" : "is-err"}">
        <div><strong>${s.chosenId === q.correctId ? "✓ Chính xác!" : `✗ Chưa đúng — Đáp án chuẩn: ${q.correctId}. ${q.correctText}`}</strong></div>
        <p style="margin:0.3rem 0 0;">${escapeHtml(q.explain)}</p>
      </div>
      <div class="actions-row" style="justify-content:flex-end; margin-top:0.75rem;">
        <button type="button" class="btn btn-primary" id="btn-gongfa-next">${isLast ? "Xem kết quả & Tầng Công Pháp →" : "Câu tiếp theo →"}</button>
      </div>
    ` : `<p class="muted" style="margin:0; font-size:0.84rem;">Chọn 1 đáp án để chấm ngay và xem giải thích cấu trúc.</p>`}
  `;

  document.getElementById("btn-close-gongfa")?.addEventListener("click", () => {
    gongfaDialog?.close();
    activeGongfaSession = null;
  });

  gongfaDialogBody.querySelectorAll("[data-gongfa-opt]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (s.answered) return;
      const optId = btn.getAttribute("data-gongfa-opt");
      s.answered = true;
      s.chosenId = optId;
      if (optId === q.correctId) {
        s.correct += 1;
        sound.playCorrect();
      } else {
        sound.playWrong();
      }
      renderGongfaDrillModal();
    });
  });

  document.getElementById("btn-gongfa-next")?.addEventListener("click", () => {
    if (isLast) {
      s.finishedResult = gongfa.recordRun(s.drillId, { correct: s.correct, total });
      if (s.finishedResult.mastery.level >= 8) {
        sound.playBreakthrough();
      }
      renderGongfaDrillModal();
    } else {
      s.index += 1;
      s.answered = false;
      s.chosenId = null;
      renderGongfaDrillModal();
    }
  });
}

function bindGongfaStartButtons(container) {
  if (!container) return;
  container.querySelectorAll(".btn-start-gongfa").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-drill-id");
      const title = btn.getAttribute("data-drill-title") || id;
      if (id) openGongfaDrill(id, title);
    });
  });
}

// ==================== TIMED MINI TEST (ÁP LỰC THỜI GIAN CHUẨN TOEIC) ====================
const MINI_TEST_PRESETS = [
  { id: "p5-speed", title: "⚡ Part 5 Speed", desc: "30 câu · 10 phút (chuẩn 20s/câu)", section: "part-5", count: 30, seconds: 600, targetSecPerQ: 20 },
  { id: "p6-speed", title: "📄 Part 6 Speed", desc: "16 câu · 8 phút (chuẩn 30s/câu)", section: "part-6", count: 16, seconds: 480, targetSecPerQ: 30 },
  { id: "p7-speed", title: "📰 Part 7 Speed", desc: "15 câu · 14 phút (chuẩn 55s/câu)", section: "part-7", count: 15, seconds: 840, targetSecPerQ: 55 },
  { id: "toeic-mix", title: "🔥 Mini TOEIC Mix", desc: "25 câu trộn Part 1–7 · 15 phút", section: "all", count: 25, seconds: 900, targetSecPerQ: 36 }
];

let miniTestState = null;
let miniTestInterval = null;

function stopMiniTestTimer() {
  if (miniTestInterval) {
    clearInterval(miniTestInterval);
    miniTestInterval = null;
  }
}

function formatCountdown(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function openMiniTestLauncher() {
  if (!miniTestDialog || !miniTestBody) return;
  stopMiniTestTimer();
  miniTestState = null;

  miniTestBody.innerHTML = `
    <div class="toolbar" style="margin-bottom:0.5rem;">
      <div>
        <h2 id="minitest-title" style="margin:0; font-size:1.15rem;">⏱️ Thi Bấm Giờ (Mini Test Áp Lực Thật)</h2>
        <p class="muted" style="margin:0.2rem 0 0; font-size:0.86rem;">Không có gợi ý · Đếm ngược chuẩn tốc độ phòng thi TOEIC · Tự động nộp bài khi hết giờ.</p>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="btn-close-minitest">Đóng</button>
    </div>
    <div class="minitest-preset-grid">
      ${MINI_TEST_PRESETS.map(p => `
        <button type="button" class="minitest-preset-card" data-preset-id="${escapeHtml(p.id)}">
          <div style="font-weight:700; font-size:1rem;">${escapeHtml(p.title)}</div>
          <div class="muted" style="font-size:0.86rem; margin-top:0.25rem;">${escapeHtml(p.desc)}</div>
        </button>
      `).join("")}
    </div>
  `;

  document.getElementById("btn-close-minitest")?.addEventListener("click", () => {
    stopMiniTestTimer();
    miniTestDialog.close();
  });

  miniTestBody.querySelectorAll("[data-preset-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = MINI_TEST_PRESETS.find(p => p.id === btn.getAttribute("data-preset-id"));
      if (preset) startMiniTest(preset);
    });
  });

  if (!miniTestDialog.open && typeof miniTestDialog.showModal === "function") {
    miniTestDialog.showModal();
  }
}

function startMiniTest(preset) {
  stopMiniTestTimer();
  const pool = preset.section === "all"
    ? eligibleOriginals
    : eligibleOriginals.filter(q => q.sectionId === preset.section);
  const picked = shuffleArray(pool).slice(0, Math.min(preset.count, pool.length));
  if (!picked.length) return;

  miniTestState = {
    preset,
    questions: picked.map(q => ({
      q,
      displayOptions: prepareDisplayOptions(q),
      selectedOptionId: null
    })),
    index: 0,
    remainingSec: preset.seconds,
    startedAt: Date.now(),
    finished: false
  };

  miniTestInterval = setInterval(() => {
    if (!miniTestState || miniTestState.finished) {
      stopMiniTestTimer();
      return;
    }
    miniTestState.remainingSec -= 1;
    const timerEl = document.getElementById("minitest-countdown");
    if (timerEl) {
      timerEl.textContent = `⏱ ${formatCountdown(miniTestState.remainingSec)}`;
      timerEl.classList.toggle("is-urgent", miniTestState.remainingSec <= 60);
    }
    if (miniTestState.remainingSec <= 0) {
      finishMiniTest();
    }
  }, 1000);

  renderMiniTestModal();
}

function finishMiniTest() {
  stopMiniTestTimer();
  if (!miniTestState || miniTestState.finished) return;
  miniTestState.finished = true;
  miniTestState.usedSec = Math.max(1, miniTestState.preset.seconds - miniTestState.remainingSec);

  const avgPerQ = Math.max(1, Math.round(miniTestState.usedSec / miniTestState.questions.length));
  // Record every answered question into store so SRS & 10-attempt stats stay in sync
  for (const item of miniTestState.questions) {
    if (!item.selectedOptionId) continue;
    const isCorrect = gradeOption(item.q, item.selectedOptionId);
    store.recordSubmission({
      submissionKey: createSubmissionKey("original", item.q.id, `mt_${miniTestState.startedAt}_${item.q.id}`),
      appType: "original",
      questionId: item.q.id,
      sourceQuestionId: item.q.id,
      sectionId: item.q.sectionId,
      selectedOptionId: item.selectedOptionId,
      isCorrect,
      durationSeconds: avgPerQ,
      usedHint: false
    });
  }
  renderMiniTestModal();
}

function renderMiniTestModal() {
  if (!miniTestBody || !miniTestState) return;
  const mt = miniTestState;
  const total = mt.questions.length;

  if (mt.finished) {
    let correct = 0;
    const wrongItems = [];
    for (const item of mt.questions) {
      const ok = item.selectedOptionId && gradeOption(item.q, item.selectedOptionId);
      if (ok) correct++;
      else wrongItems.push(item);
    }
    const pct = Math.round((correct / total) * 1000) / 10;
    const avgSec = Math.round((mt.usedSec / total) * 10) / 10;
    const estToeic = Math.min(990, Math.max(10, Math.round((pct / 100) * 990 / 5) * 5));
    const paceOk = avgSec <= mt.preset.targetSecPerQ;

    miniTestBody.innerHTML = `
      <div class="toolbar" style="margin-bottom:0.65rem;">
        <h2 id="minitest-title" style="margin:0; font-size:1.12rem;">📊 Kết quả ${escapeHtml(mt.preset.title)}</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-mt-close-done">Đóng</button>
      </div>
      <div class="stat-row" style="margin-bottom:0.75rem;">
        <div class="stat-box"><span class="stat-label">Đúng / Tổng</span><span class="stat-value">${correct}/${total} (${pct}%)</span></div>
        <div class="stat-box"><span class="stat-label">Tốc độ TB</span><span class="stat-value" style="color:${paceOk ? "var(--accent-jade)" : "var(--accent-seal)"};">${avgSec}s/câu</span></div>
        <div class="stat-box"><span class="stat-label">Ước lượng TOEIC</span><span class="stat-value">~${estToeic}/990</span></div>
      </div>
      <p class="muted" style="margin:0 0 0.75rem; font-size:0.88rem;">
        ${paceOk
          ? `✅ Tốc độ rất tốt (nhanh hơn/đạt chuẩn ${mt.preset.targetSecPerQ}s/câu).`
          : `⚠️ Tốc độ hiện chậm hơn chuẩn ${mt.preset.targetSecPerQ}s/câu (${avgSec}s/câu) — cần mạnh dạn bỏ qua câu khó để không cháy giờ!`}
      </p>
      ${wrongItems.length > 0 ? `
        <div class="formula-dialog-scroll" style="max-height:42vh;">
          <h3 style="margin:0 0 0.45rem; font-size:0.96rem;">🩹 Chữa nhanh ${wrongItems.length} câu sai / bỏ trống:</h3>
          ${wrongItems.map((it, i) => {
            const corrOpt = it.q.options.find(o => o.id === it.q.correctOptionId);
            return `
              <div class="trick-card" style="margin-bottom:0.5rem; padding:0.65rem 0.8rem;">
                <div style="font-size:0.88rem; font-weight:600;">${i + 1}. ${escapeHtml(it.q.stem)}</div>
                <div style="font-size:0.84rem; margin-top:0.25rem;">
                  <span style="color:var(--accent-jade);"><strong>Đáp án đúng:</strong> ${escapeHtml(corrOpt ? corrOpt.text : it.q.correctOptionId)}</span>
                  ${it.selectedOptionId ? ` · <span style="color:var(--accent-seal);">Bạn chọn: ${escapeHtml(it.selectedOptionId)}</span>` : ` · <span class="muted">(Chưa chọn)</span>`}
                </div>
                ${it.q.explanation ? `<div class="muted" style="font-size:0.82rem; margin-top:0.2rem;">${escapeHtml(it.q.explanation)}</div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      ` : `<p style="color:var(--accent-jade); font-weight:700;">🏆 Hoàn hảo! Không sai câu nào!</p>`}
      <div class="actions-row" style="justify-content:flex-end; margin-top:0.8rem;">
        <button type="button" class="btn btn-primary btn-sm" id="btn-mt-again">🔁 Thi đề mới</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-mt-finish">Hoàn tất</button>
      </div>
    `;

    const closeDone = () => {
      miniTestDialog.close();
      miniTestState = null;
      renderCurrentRoute();
    };
    document.getElementById("btn-mt-close-done")?.addEventListener("click", closeDone);
    document.getElementById("btn-mt-finish")?.addEventListener("click", closeDone);
    document.getElementById("btn-mt-again")?.addEventListener("click", openMiniTestLauncher);
    return;
  }

  const cur = mt.questions[mt.index];
  const q = cur.q;
  const passage = q.passageId ? passageMap.get(q.passageId) : null;
  const answeredCount = mt.questions.filter(x => x.selectedOptionId).length;

  miniTestBody.innerHTML = `
    <div class="toolbar" style="margin-bottom:0.55rem;">
      <div>
        <span class="badge">${escapeHtml(mt.preset.title)}</span>
        <span class="muted" style="font-size:0.84rem; margin-left:0.35rem;">Câu ${mt.index + 1}/${total} · Đã làm ${answeredCount}/${total}</span>
      </div>
      <div class="actions-row">
        <span id="minitest-countdown" class="minitest-timer ${mt.remainingSec <= 60 ? "is-urgent" : ""}">⏱ ${formatCountdown(mt.remainingSec)}</span>
        <button type="button" class="btn btn-seal btn-sm" id="btn-mt-submit-all">Nộp bài</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-mt-abort">Thoát</button>
      </div>
    </div>

    <div class="formula-dialog-scroll" style="max-height:58vh;">
      ${passage ? `<div class="passage-box" style="margin-bottom:0.6rem;">${formatPassageHtml(passage.content)}</div>` : ""}
      ${q.photo ? `<figure class="part1-photo-box"><img src="${escapeHtml(q.photo)}" alt="Part 1" class="part1-photo-img"></figure>` : ""}
      <p class="question-stem" style="margin-top:0.2rem;">${escapeHtml(q.stem)}</p>
      <div class="trick-quiz-opts" style="grid-template-columns:1fr;">
        ${cur.displayOptions.map((opt, idx) => `
          <button type="button" class="trick-opt-btn ${cur.selectedOptionId === opt.id ? "is-correct" : ""}" data-mt-opt="${escapeHtml(opt.id)}">
            <strong>${["A", "B", "C", "D"][idx] || idx + 1}.</strong> ${escapeHtml(opt.text)}
          </button>
        `).join("")}
      </div>
    </div>

    <div class="toolbar" style="margin-top:0.75rem;">
      <button type="button" class="btn btn-secondary btn-sm" id="btn-mt-prev" ${mt.index === 0 ? "disabled" : ""}>← Câu trước</button>
      ${isListeningSection(q.sectionId) ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-mt-tts">🔊 Nghe</button>` : `<span></span>`}
      ${mt.index < total - 1
        ? `<button type="button" class="btn btn-primary btn-sm" id="btn-mt-next">Câu tiếp →</button>`
        : `<button type="button" class="btn btn-seal btn-sm" id="btn-mt-submit-bottom">Nộp bài ngay ✓</button>`}
    </div>
  `;

  miniTestBody.querySelectorAll("[data-mt-opt]").forEach(btn => {
    btn.addEventListener("click", () => {
      cur.selectedOptionId = btn.getAttribute("data-mt-opt");
      renderMiniTestModal();
    });
  });

  document.getElementById("btn-mt-prev")?.addEventListener("click", () => {
    if (mt.index > 0) { mt.index -= 1; renderMiniTestModal(); }
  });
  document.getElementById("btn-mt-next")?.addEventListener("click", () => {
    if (mt.index < total - 1) { mt.index += 1; renderMiniTestModal(); }
  });
  document.getElementById("btn-mt-tts")?.addEventListener("click", () => {
    speakListeningQuestion(q, cur.displayOptions);
  });
  document.getElementById("btn-mt-submit-all")?.addEventListener("click", finishMiniTest);
  document.getElementById("btn-mt-submit-bottom")?.addEventListener("click", finishMiniTest);
  document.getElementById("btn-mt-abort")?.addEventListener("click", () => {
    stopMiniTestTimer();
    miniTestState = null;
    miniTestDialog.close();
  });
}

function renderTwelveTensesHtml(filterQuery = "") {
  const q = String(filterQuery || "").trim().toLowerCase();
  const filtered = TWELVE_TENSES.filter(t => {
    if (!q) return true;
    return [t.name, t.group, t.formula, t.usage, t.clues, t.example].join(" ").toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    return `<p class="muted">Không tìm thấy thì nào khớp với "${escapeHtml(filterQuery)}".</p>`;
  }

  const groups = ["Hiện tại", "Quá khứ", "Tương lai"];
  return groups.map(grp => {
    const items = filtered.filter(t => t.group === grp);
    if (!items.length) return "";
    return `
      <div class="tense-group-block">
        <h3 class="tense-group-title">Nhóm thì ${escapeHtml(grp)} (${items.length} thì)</h3>
        <div class="trick-list" style="margin-top:0.4rem;">
          ${items.map((t, idx) => `
            <article class="trick-card tense-card">
              <div class="toolbar" style="margin-bottom:0.35rem;">
                <h4 style="margin:0; font-size:1rem;">${escapeHtml(t.name)}</h4>
                <span class="badge">${escapeHtml(t.priority.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, ""))}</span>
              </div>
              <div style="margin:0.35rem 0;"><span class="hint-formula">${escapeHtml(t.formula)}</span></div>
              ${renderGongfaStatusStrip(t.id, t.name, "Tu luyện thì này (20 câu)")}
              <details class="trick-accordion" ${idx === 0 || q ? "open" : ""}>
                <summary>Xem cách dùng, dấu hiệu nhận biết &amp; ví dụ TOEIC</summary>
                <p class="trick-meta" style="margin:0.45rem 0 0.3rem;"><strong>Bản chất &amp; Cách dùng:</strong> ${escapeHtml(t.usage)}</p>
                <div class="muted" style="font-size:0.88rem;"><strong>Dấu hiệu nhận biết:</strong> ${escapeHtml(t.clues)}</div>
                <p class="formula-example" style="margin-top:0.35rem;"><strong>Ví dụ TOEIC:</strong> ${escapeHtml(t.example)}</p>
              </details>
            </article>
          `).join("")}
        </div>
      </div>
    `;
  }).join("");
}

function renderFormulasView(route) {
  stopActiveTimer();
  turnState = null;

  const activeTopic = (!route.topic || route.topic === "all") ? "12-tenses" : route.topic;

  const allTabs = [
    { id: "12-tenses", label: "12 Thì quan trọng (Tu luyện)" },
    ...FORMULA_GUIDE.map(g => ({ id: g.id, label: g.title.replace(/^\d+\.\s*/, "") })),
    { id: "irregular-verbs", label: "Bảng V1–V2–V3" },
    { id: "priority-vocab", label: "Từ vựng ưu tiên" },
    { id: "notes", label: "Ghi chú cá nhân" }
  ];

  const activeTabObj = allTabs.find(t => t.id === activeTopic) || allTabs[0];

  const sidebarLinksHtml = allTabs.map(t => `
    <a class="formula-nav-link ${activeTopic === t.id ? "active" : ""}"
       href="#formulas?topic=${encodeURIComponent(t.id)}"
       ${activeTopic === t.id ? 'aria-current="true"' : ""}>
      ${escapeHtml(t.label)}
    </a>
  `).join("");

  const mobileSelectOptionsHtml = allTabs.map(t => `
    <option value="${escapeHtml(t.id)}" ${activeTopic === t.id ? "selected" : ""}>${escapeHtml(t.label)}</option>
  `).join("");

  let activeContentHtml = "";
  if (activeTopic === "12-tenses") {
    const tenseSummary = gongfa.getAllSummary(TWELVE_TENSES.map(t => t.id));
    activeContentHtml = `
      <section class="card" id="guide-12-tenses">
        <div class="toolbar" style="margin-bottom:0.55rem;">
          <div>
            <h2 style="margin:0; font-size:1.12rem;">12 Thì Quan Trọng Trong Tiếng Anh &amp; TOEIC</h2>
            <p class="muted" style="margin:0.2rem 0 0; font-size:0.86rem;">Đã luyện <strong>${tenseSummary.totalRuns}</strong> lượt · Tầng 8: <strong>${tenseSummary.t8}</strong> · Tầng 9: <strong>${tenseSummary.t9}</strong> · Đại Viên Mãn: <strong>${tenseSummary.max}/12</strong></p>
          </div>
          <div class="actions-row">
            <button type="button" class="btn btn-primary btn-sm btn-start-gongfa" data-drill-id="mix-tenses-interleaved" data-drill-title="Luyện Trộn 12 Thì (20 câu)">
              Luyện trộn 12 thì (20 câu)
            </button>
            <input type="search" id="tense-search-input" class="search-input" placeholder="Tìm mẹo hoặc cụm từ…" aria-label="Tìm trong 12 thì">
          </div>
        </div>
        <div id="twelve-tenses-container">${renderTwelveTensesHtml("")}</div>
      </section>
    `;
  } else if (activeTopic === "irregular-verbs") {
    activeContentHtml = `
      <section class="card" id="guide-irregular-verbs">
        <div class="toolbar" style="margin-bottom:0.75rem;">
          <h2 style="margin:0; font-size:1.1rem;">Động từ bất quy tắc V1 – V2 – V3 (36 từ)</h2>
          <input type="search" id="verb-search-input" class="search-input" placeholder="Tìm mẹo hoặc cụm từ…" aria-label="Tìm động từ bất quy tắc">
        </div>
        <div id="irregular-verbs-container">${renderIrregularVerbsHtml("")}</div>
      </section>
    `;
  } else if (activeTopic === "priority-vocab") {
    activeContentHtml = `
      <section class="card" id="guide-priority-vocab">
        <div class="toolbar" style="margin-bottom:0.75rem;">
          <h2 style="margin:0; font-size:1.1rem;">Từ vựng xuất hiện nhiều nhất trong bộ đề</h2>
          <input type="search" id="vocab-search-input" class="search-input" placeholder="Tìm mẹo hoặc cụm từ…" aria-label="Tìm từ vựng ưu tiên">
        </div>
        <div id="priority-vocab-container">${renderPriorityVocabHtml("")}</div>
      </section>
    `;
  } else if (activeTopic === "notes") {
    const savedNote = localStorage.getItem(PERSONAL_NOTE_KEY) || "";
    activeContentHtml = `
      <section class="card" id="personal-study-notes">
        <div class="toolbar" style="margin-bottom:0.6rem;">
          <h2 style="margin:0; font-size:1.1rem;">Ghi chú cá nhân</h2>
          <span class="badge badge-jade" id="note-save-status">Tự động lưu</span>
        </div>
        <textarea id="personal-note-textarea" class="note-textarea" placeholder="Ghi nhanh mẹo, cấu trúc hay quên hoặc từ mới...">${escapeHtml(savedNote)}</textarea>
      </section>
    `;
  } else {
    const sec = FORMULA_GUIDE.find(g => g.id === activeTopic) || FORMULA_GUIDE[0];
    activeContentHtml = `
      <section class="card" id="guide-${escapeHtml(sec.id)}">
        ${renderFormulaSectionCards(sec)}
      </section>
    `;
  }

  appRoot.innerHTML = `
    <section class="card compact-bar">
      <div class="toolbar">
        <div>
          <h1 style="margin:0; font-size:1.2rem;">Cẩm nang trọng tâm</h1>
          <p class="muted" style="margin:0.15rem 0 0; font-size:0.86rem;">Đang đọc: <strong>${escapeHtml(activeTabObj.label)}</strong></p>
        </div>
        <div class="actions-row">
          <a class="btn btn-primary btn-sm" href="#original">Luyện ngay</a>
          <a class="btn btn-secondary btn-sm" href="#hub">← Hub</a>
        </div>
      </div>
    </section>

    <div class="formulas-layout">
      <aside class="card compact-bar formulas-sidebar" aria-label="Danh mục Cẩm nang">
        <div class="muted" style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; margin-bottom:0.45rem;">Danh mục (${allTabs.length} mục)</div>
        <nav class="formula-nav-list">${sidebarLinksHtml}</nav>
      </aside>

      <div class="card compact-bar formulas-mobile-nav">
        <label for="formulas-mobile-select" class="muted" style="font-size:0.82rem; font-weight:600;">Chọn chủ đề Cẩm nang (${allTabs.length} mục):</label>
        <select id="formulas-mobile-select" class="select-input">${mobileSelectOptionsHtml}</select>
      </div>

      <div class="formulas-main">
        ${activeContentHtml}
      </div>
    </div>
  `;

  document.getElementById("formulas-mobile-select")?.addEventListener("change", (ev) => {
    router.navigate("formulas", { topic: ev.target.value });
  });

  const tenseBox = document.getElementById("twelve-tenses-container");
  bindGongfaStartButtons(tenseBox);
  bindGongfaStartButtons(document.getElementById("guide-12-tenses"));
  const tenseInput = document.getElementById("tense-search-input");
  if (tenseInput && tenseBox) {
    tenseInput.addEventListener("input", () => {
      tenseBox.innerHTML = renderTwelveTensesHtml(tenseInput.value);
      bindGongfaStartButtons(tenseBox);
    });
  }

  const verbInput = document.getElementById("verb-search-input");
  if (verbInput) {
    verbInput.addEventListener("input", () => {
      const box = document.getElementById("irregular-verbs-container");
      if (box) box.innerHTML = renderIrregularVerbsHtml(verbInput.value);
    });
  }

  const vocabInput = document.getElementById("vocab-search-input");
  if (vocabInput) {
    vocabInput.addEventListener("input", () => {
      const box = document.getElementById("priority-vocab-container");
      if (box) box.innerHTML = renderPriorityVocabHtml(vocabInput.value);
    });
  }

  const noteArea = document.getElementById("personal-note-textarea");
  const noteStatus = document.getElementById("note-save-status");
  if (noteArea) {
    noteArea.addEventListener("input", () => {
      localStorage.setItem(PERSONAL_NOTE_KEY, noteArea.value);
      cloudSync?.schedulePush(800);
      if (noteStatus) noteStatus.textContent = "Đã lưu ✓";
    });
  }
}

// ==================== TRICKS & TIPS VIEW (3 TIERS: HẠ - TRUNG - CAO) ====================
function renderTrickCardsHtml(tiers, filterQuery = "", partFilter = "all") {
  const q = String(filterQuery || "").trim().toLowerCase();
  const matchedSections = [];

  for (const tier of tiers) {
    const matchedTricks = tier.tricks.filter(t => {
      if (partFilter !== "all" && t.partGroup !== partFilter) return false;
      if (!q) return true;
      const blob = [
        tier.title,
        tier.badge,
        tier.level,
        t.title,
        t.tag,
        t.partLabel,
        t.whatItIs,
        ...(t.whereUsed || []),
        ...(t.pairings || []),
        t.trap,
        t.example?.question,
        ...(t.example?.options || []),
        t.example?.answer,
        t.example?.explain
      ].join(" ").toLowerCase();
      return blob.includes(q);
    });
    if (matchedTricks.length > 0) {
      matchedSections.push({ ...tier, tricks: matchedTricks });
    }
  }

  if (matchedSections.length === 0) {
    return `
      <section class="card">
        <p class="muted" style="margin:0;">Không tìm thấy bí kíp nào khớp với bộ lọc hiện tại${q ? ` ("<strong>${escapeHtml(filterQuery)}</strong>")` : ""}. Thử đổi Part hoặc gõ từ khóa khác như <code>despite</code>, <code>to</code>, <code>bị động</code>, <code>should</code>, <code>paraphrase</code>...</p>
      </section>
    `;
  }

  return matchedSections.map(tier => `
    <section class="card trick-pillar ${escapeHtml(tier.themeClass || "")}" id="tier-${escapeHtml(tier.id)}">
      <div class="toolbar" style="margin-bottom:0.45rem;">
        <div>
          <span class="tier-pill ${escapeHtml(tier.themeClass || "")}">${escapeHtml(tier.badge)} · ${tier.tricks.length} bí kíp</span>
          <h2 style="margin:0.4rem 0 0.2rem; font-size:1.12rem;">${escapeHtml(tier.title)}</h2>
          <p class="muted" style="margin:0; font-size:0.9rem;">${escapeHtml(tier.subtitle)}</p>
        </div>
        <a class="btn btn-primary btn-sm" href="${escapeHtml(tier.practiceHref)}">${escapeHtml(tier.practiceLabel)}</a>
      </div>

      <div class="trick-list">
        ${tier.tricks.map((t, idx) => `
          <article class="trick-card" data-trick-id="${escapeHtml(t.id)}">
            <div class="toolbar" style="margin-bottom:0.35rem;">
              <h3 style="margin:0; font-size:1.02rem;">${idx + 1}. ${escapeHtml(t.title)}</h3>
              <div class="filter-group" style="gap:0.35rem;">
                <span class="badge badge-jade">${escapeHtml(t.partLabel || "")}</span>
                <span class="badge">${escapeHtml(String(t.tag || "").replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, ""))}</span>
              </div>
            </div>

            <p class="trick-meta"><strong>Là gì?</strong> ${escapeHtml(t.whatItIs)}</p>

            ${renderGongfaStatusStrip(t.id, t.title, "Tu luyện (20 câu)")}

            <details class="trick-accordion" ${idx === 0 || q ? "open" : ""}>
              <summary>Xem chi tiết cách dùng, cặp từ đi đôi, bẫy &amp; câu mẫu</summary>
              <div class="trick-block">
                <div class="trick-block-title">Dùng ở đâu / Cách nhận diện:</div>
                <ul class="hint-list">
                  ${(t.whereUsed || []).map(w => `<li>${escapeHtml(w)}</li>`).join("")}
                </ul>
              </div>

              <div class="trick-block">
                <div class="trick-block-title">Từ này đi với từ kia / Công thức bắt buộc nhớ:</div>
                <ul class="trick-pairing-list">
                  ${(t.pairings || []).map(p => `<li>${escapeHtml(p)}</li>`).join("")}
                </ul>
              </div>

              <div class="trick-trap">
                <strong>Lưu ý bẫy:</strong> ${escapeHtml(t.trap)}
              </div>

              ${t.example ? `
                <div class="trick-mini-quiz" data-answer="${escapeHtml(t.example.answer)}">
                  <div class="trick-block-title">Thử áp dụng ngay (kiểu đề TOEIC):</div>
                  <p class="trick-quiz-q">${escapeHtml(t.example.question)}</p>
                  <div class="trick-quiz-opts">
                    ${t.example.options.map(opt => `
                      <button type="button" class="trick-opt-btn" data-opt="${escapeHtml(opt)}">${escapeHtml(opt)}</button>
                    `).join("")}
                  </div>
                  <div class="trick-quiz-actions">
                    <button type="button" class="btn btn-secondary btn-sm trick-reveal-btn">Xem đáp án &amp; giải thích trick</button>
                  </div>
                  <div class="trick-quiz-explain" hidden>
                    <div><strong>Đáp án đúng:</strong> <span class="hint-formula">${escapeHtml(t.example.answer)}</span></div>
                    <p style="margin:0.35rem 0 0;">${escapeHtml(t.example.explain)}</p>
                  </div>
                </div>
              ` : ""}
            </details>
          </article>
        `).join("")}
      </div>
    </section>
  `).join("");
}

function bindTrickQuizInteractions(container) {
  if (!container) return;
  container.querySelectorAll(".trick-mini-quiz").forEach(box => {
    const answer = box.getAttribute("data-answer") || "";
    const explainEl = box.querySelector(".trick-quiz-explain");
    const revealBtn = box.querySelector(".trick-reveal-btn");
    const optBtns = Array.from(box.querySelectorAll(".trick-opt-btn"));

    const reveal = (chosenOpt = null) => {
      optBtns.forEach(btn => {
        const val = btn.getAttribute("data-opt") || "";
        btn.classList.remove("is-correct", "is-wrong");
        if (val === answer) {
          btn.classList.add("is-correct");
        } else if (chosenOpt && val === chosenOpt) {
          btn.classList.add("is-wrong");
        }
      });
      if (explainEl) explainEl.hidden = false;
      if (revealBtn) revealBtn.textContent = "Đã mở giải thích ✓";
    };

    optBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-opt") || "";
        reveal(val);
        if (val === answer) sound.playCorrect();
        else sound.playWrong();
      });
    });

    if (revealBtn) {
      revealBtn.addEventListener("click", () => reveal(null));
    }
  });
}

function renderTricksView(route) {
  stopActiveTimer();
  turnState = null;

  const activeTopic = route.topic || "tier-ha";
  const totalTricks = TRICK_TIERS.reduce((s, t) => s + t.tricks.length, 0);
  const allTrickIds = TRICK_TIERS.flatMap(t => t.tricks.map(x => x.id));
  const trickSummary = gongfa.getAllSummary(allTrickIds);

  const tierTabs = [
    ...TRICK_TIERS.map(t => ({ id: t.id, label: `${t.tabLabel} (${t.tricks.length})` })),
    { id: "all", label: `Toàn bộ 3 Tầng (${totalTricks})` }
  ];

  const tabsHtml = tierTabs.map(t => `
    <a class="mode-tab ${activeTopic === t.id ? "active" : ""}" href="#tricks?topic=${encodeURIComponent(t.id)}" style="padding:0.42rem 0.8rem; font-size:0.86rem;">
      ${escapeHtml(t.label)}
    </a>
  `).join("");

  const partFilters = [
    { id: "all", label: "Mọi Part" },
    { id: "part-5-6", label: "Part 5–6" },
    { id: "part-7", label: "Part 7" },
    { id: "part-1-2", label: "Part 1–2" },
    { id: "part-3-4", label: "Part 3–4" }
  ];

  const visibleTiers = activeTopic === "all"
    ? TRICK_TIERS
    : TRICK_TIERS.filter(t => t.id === activeTopic);

  let currentPartFilter = "all";

  appRoot.innerHTML = `
    <section class="card compact-bar">
      <div class="toolbar" style="margin-bottom:0.55rem;">
        <div>
          <h1 style="margin:0; font-size:1.22rem;">Trick &amp; Tips TOEIC — 3 Tầng (Hạ → Trung → Cao)</h1>
          <p class="muted" style="margin:0.2rem 0 0; font-size:0.88rem;">${totalTricks} công pháp · Đã luyện <strong>${trickSummary.totalRuns}</strong> lượt · Tầng 8: <strong>${trickSummary.t8}</strong> · Tầng 9: <strong>${trickSummary.t9}</strong> · Đại Viên Mãn: <strong>${trickSummary.max}/${totalTricks}</strong></p>
        </div>
        <div class="actions-row">
          <button type="button" class="btn btn-primary btn-sm btn-start-gongfa" data-drill-id="mix-tricks-interleaved" data-drill-title="Luyện Trộn 26 Bí Kíp (20 câu)">
            Luyện trộn 20 câu
          </button>
          <input type="search" id="trick-search-input" class="search-input" placeholder="Tìm mẹo hoặc cụm từ…" aria-label="Tìm mẹo hoặc cụm từ">
          <a class="btn btn-secondary btn-sm" href="#hub">← Hub</a>
        </div>
      </div>
      <div class="mode-tabs" style="margin-bottom:0.55rem;">${tabsHtml}</div>
      <div class="filter-group" id="trick-part-filters" style="gap:0.4rem;">
        <span class="muted" style="font-size:0.83rem;">Lọc theo Part:</span>
        ${partFilters.map(pf => `
          <button type="button" class="btn btn-sm ${pf.id === "all" ? "btn-primary" : "btn-secondary"} trick-part-btn" data-part="${escapeHtml(pf.id)}">${escapeHtml(pf.label)}</button>
        `).join("")}
      </div>
    </section>
    <div id="tricks-content-root">
      ${renderTrickCardsHtml(visibleTiers, "", "all")}
    </div>
  `;

  const rootEl = document.getElementById("tricks-content-root");
  const searchInput = document.getElementById("trick-search-input");
  const partBtns = Array.from(document.querySelectorAll(".trick-part-btn"));

  const rerender = () => {
    if (!rootEl) return;
    const q = searchInput ? searchInput.value : "";
    const pool = q.trim() ? TRICK_TIERS : visibleTiers;
    rootEl.innerHTML = renderTrickCardsHtml(pool, q, currentPartFilter);
    bindTrickQuizInteractions(rootEl);
    bindGongfaStartButtons(rootEl);
  };

  bindTrickQuizInteractions(rootEl);
  bindGongfaStartButtons(appRoot);

  if (searchInput) {
    searchInput.addEventListener("input", rerender);
  }

  partBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      currentPartFilter = btn.getAttribute("data-part") || "all";
      partBtns.forEach(b => {
        const isAct = b === btn;
        b.classList.toggle("btn-primary", isAct);
        b.classList.toggle("btn-secondary", !isAct);
      });
      rerender();
    });
  });
}

// ==================== HUB VIEW (MODULE 5) ====================
function renderHub() {
  stopActiveTimer();
  turnState = null;

  const state = store.getState();
  const origStats = store.getAppStats("original");
  const varStats = store.getAppStats("variant");
  const totalSec = store.getTotalStudySeconds();
  const eligibleIds = eligibleOriginals.map(q => q.id);
  const lk = computeLinhKhi(eligibleIds, store);
  const lc = evaluateLinhCan(state.attempts, state.cycleId);
  const cultAnalysis = analyzeOriginalCultivation(eligibleOriginals, store);
  const dueSrsIds = store.getDueReviewIds(eligibleIds);
  const errStats = store.getErrorStats();
  const daily = store.getDailyStreak();

  const hasInProgressSession = Boolean(
    origSession && !origSession.completed && origSession.queue.length > 0 && origSession.index < origSession.queue.length
  );

  let todayAction = {
    actionType: "luyen_cong",
    title: "Bắt đầu luyện đề (20 câu)",
    desc: daily.todayCount > 0
      ? `Hôm nay bạn đã hoàn thành ${daily.todayCount} câu.`
      : "Làm 20 câu đầu tiên để đánh giá năng lực và kích hoạt lịch ôn SRS.",
    btnLabel: "Bắt đầu luyện"
  };

  if (hasInProgressSession) {
    todayAction = {
      actionType: "resume_session",
      title: `Đang dở phiên luyện (Câu ${origSession.index + 1}/${origSession.queue.length})`,
      desc: "Quay lại hoàn thành nốt phiên đang làm dở.",
      btnLabel: "Tiếp tục luyện"
    };
  } else if (dueSrsIds.length > 0) {
    todayAction = {
      actionType: "srs_due",
      title: `Có ${dueSrsIds.length} câu đến hạn ôn SRS hôm nay`,
      desc: "Ôn đúng thời điểm sắp quên để giữ trí nhớ dài hạn.",
      btnLabel: `Ôn đến hạn (${dueSrsIds.length})`
    };
  } else if (cultAnalysis.weakUnder80Count > 0) {
    todayAction = {
      actionType: "on_cau_yeu",
      title: `Còn ${cultAnalysis.weakUnder80Count} câu yếu dưới 80%`,
      desc: "Ôn lại các câu hay sai trước khi mở thêm đề mới.",
      btnLabel: `Ôn câu yếu (${cultAnalysis.weakUnder80Count})`
    };
  } else if (daily.todayCount >= 20) {
    todayAction = {
      actionType: "minitest",
      title: `Đã đạt ${daily.todayCount} câu hôm nay — thử sức Thi bấm giờ`,
      desc: "Kiểm tra tốc độ thực chiến theo chuẩn thời gian TOEIC.",
      btnLabel: "Thi bấm giờ"
    };
  }
  const skillEval = evaluateSkills(state.attempts, allItemsById);

  const skillRowsHtml = skillEval.rows.map(r => `
    <tr>
      <th scope="row">${escapeHtml(r.name)}</th>
      <td data-label="Đúng / Sai">${r.correct} / ${r.wrong} <span class="muted">(${r.total} lượt)</span></td>
      <td data-label="Độ chính xác">${r.accuracy !== null ? `<strong>${r.accuracy}%</strong>` : "—"}</td>
      <td data-label="TB / câu">${r.avgSeconds !== null ? `${r.avgSeconds}s` : "—"}</td>
      <td data-label="Đánh giá"><span class="${r.levelClass}">${escapeHtml(r.levelLabel)}</span></td>
      <td data-label="Ôn công thức">
        <a class="btn btn-secondary btn-sm" href="#formulas?topic=${encodeURIComponent(r.guideId)}">Công thức</a>
      </td>
    </tr>
  `).join("");

  const weakAlertHtml = skillEval.weakest
    ? `<div class="weak-alert" id="hub-weak-skill">
         <span><strong>Điểm yếu cần ưu tiên:</strong> ${escapeHtml(skillEval.weakest.name)} (${skillEval.weakest.accuracy}% đúng · ${skillEval.weakest.wrong} câu sai)</span>
         <a class="btn btn-seal btn-sm" href="#formulas?topic=${encodeURIComponent(skillEval.weakest.guideId)}">Ôn ngay công thức →</a>
       </div>`
    : `<p class="muted" style="margin:0 0 0.75rem;">Làm thêm câu ở Luyện đề gốc hoặc Luyện dạng mới để hệ thống tự chấm điểm mạnh / yếu theo từng nhóm ngữ pháp &amp; từ vựng.</p>`;

  const origAccStr = origStats.accuracy !== null ? `${origStats.accuracy}%` : "—";
  const varAccStr = varStats.accuracy !== null ? `${varStats.accuracy}%` : "—";

  const linhCanHtml = lc.ready
    ? `<span class="linhcan-badge ${lc.tier.badgeClass}" id="hub-linh-can">${escapeHtml(lc.tier.name)}</span>
       <div class="muted" style="margin-top:0.35rem;" id="hub-linh-can-detail">Độ chính xác chu kỳ #${state.cycleId}: <strong>${lc.accuracy}%</strong> · Trung bình: <strong>${lc.avgSeconds}s/câu</strong> (${lc.count} lượt đề gốc)</div>`
    : `<span class="badge" id="hub-linh-can">Chưa đủ dữ liệu (${lc.count}/${lc.required} lượt)</span>
       <div class="muted" style="margin-top:0.35rem;" id="hub-linh-can-detail">Giám Định Linh Căn bắt đầu sau ${lc.required} lượt nộp câu gốc trong chu kỳ #${state.cycleId}.</div>`;

  const activeSections = questionBank.sections.filter(s => s.totalUnique > 0);
  const sectionRows = activeSections.map(sec => {
    const secEligible = eligibleOriginals.filter(q => q.sectionId === sec.id);
    const secLocked = store.getLockedCount(secEligible.map(q => q.id));
    const secOrigStats = store.getAppStats("original", sec.id);
    const secVarStats = store.getAppStats("variant", sec.id);
    const secVariantsCount = verifiedVariants.filter(v => v.sectionId === sec.id).length;

    const varAccText = secVarStats.total > 0
      ? `<strong>${secVarStats.accuracy}%</strong> (${secVarStats.total} lượt)`
      : `Chưa làm <span class="muted">(0 lượt)</span>`;

    return `
      <tr>
        <th scope="row">${escapeHtml(sec.vietnameseName)}</th>
        <td data-label="Đề gốc đã khóa"><strong>${secLocked} / ${secEligible.length}</strong> <span class="muted">(${secOrigStats.total} lượt)</span></td>
        <td data-label="Tỉ lệ đúng dạng mới">${varAccText} · <span class="muted">${secVariantsCount} câu sẵn</span></td>
        <td data-label="Mở luyện theo phần">
          <div class="actions-row">
            <a class="btn btn-primary btn-sm" href="#original?section=${encodeURIComponent(sec.id)}" data-open-original="${escapeHtml(sec.id)}">Đề gốc</a>
            <a class="btn btn-secondary btn-sm" href="#variants?section=${encodeURIComponent(sec.id)}" data-open-variants="${escapeHtml(sec.id)}">Dạng mới</a>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  const recentAttempts = [...state.attempts].reverse().slice(0, 8);
  const recentRows = recentAttempts.length === 0
    ? `<p class="muted">Chưa có lượt nộp nào. Hãy vào Luyện đề gốc hoặc Luyện dạng mới để bắt đầu.</p>`
    : `
      <div tabindex="0" role="region" aria-label="Lịch sử lượt nộp gần đây" class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>App</th>
              <th>ID câu</th>
              <th>Phần</th>
              <th>Kết quả</th>
              <th>Thời gian</th>
              <th>Gợi ý</th>
            </tr>
          </thead>
          <tbody>
            ${recentAttempts.map(a => `
              <tr>
                <th scope="row">${a.appType === "original" ? "Đề gốc" : "Dạng mới"}</th>
                <td data-label="ID câu"><code>${escapeHtml(a.questionId)}</code></td>
                <td data-label="Phần"><code>${escapeHtml(a.sectionId)}</code></td>
                <td data-label="Kết quả"><span class="badge ${a.isCorrect ? "badge-jade" : "badge-warn"}">${a.isCorrect ? "Đúng" : "Sai"}</span></td>
                <td data-label="Thời gian">${a.durationSeconds}s</td>
                <td data-label="Gợi ý">${a.usedHint ? "Có dùng" : "Không"}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

  const dailyGoalTarget = 20;
  const dailyGoalPct = Math.min(100, Math.round((daily.todayCount / dailyGoalTarget) * 100));
  const greetingText = getTimeOfDayGreeting();
  const decorItems = computeUnlockedDecor(store);

  appRoot.innerHTML = `
    <section class="card winter-study-hero" id="hub-today-plan" aria-label="Phòng học mùa đông">
      <div class="winter-hero-top">
        <div class="winter-hero-main">
          <div class="winter-greeting-row">
            <span class="streak-pill" id="hub-daily-streak">Chuỗi ${daily.streak} ngày</span>
            <span class="badge badge-jade">${escapeHtml(greetingText)}</span>
            <span class="badge">Chu kỳ #${state.cycleId}</span>
          </div>
          <h1 class="winter-greeting-title">${escapeHtml(todayAction.title)}</h1>
          <p class="winter-greeting-sub">${escapeHtml(todayAction.desc)}</p>
        </div>

        <div class="winter-hero-action">
          <button type="button" class="btn btn-primary btn-hero-study" id="btn-today-primary-action" data-today-action="${escapeHtml(todayAction.actionType)}">
            ${escapeHtml(todayAction.btnLabel)} →
          </button>
        </div>
      </div>

      <div class="daily-goal-strip">
        <div class="daily-goal-head">
          <span><strong>Mục tiêu hôm nay</strong> · ${daily.todayCount} / ${dailyGoalTarget} câu</span>
          <span class="muted">${dailyGoalPct >= 100 ? "Hoàn thành!" : `${dailyGoalPct}%`}</span>
        </div>
        <div class="daily-goal-bar" aria-hidden="true">
          <div class="daily-goal-fill" style="width:${dailyGoalPct}%"></div>
        </div>
      </div>

      <div class="winter-hero-footer">
        <div class="winter-quick-links" aria-label="Lối tắt luyện tập">
          <a class="btn btn-secondary btn-sm" href="#original" id="hub-enter-original">Luyện đề gốc (${eligibleOriginals.length})</a>
          <a class="btn btn-secondary btn-sm" href="#variants" id="hub-enter-variants">Luyện dạng mới (${verifiedVariants.length})</a>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-hub-srs-due">Ôn đến hạn (${dueSrsIds.length})</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-hub-review-weak" ${cultAnalysis.weakUnder80Count === 0 ? "disabled" : ""}>Ôn câu yếu &lt;80% (${cultAnalysis.weakUnder80Count})</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-hub-minitest">Thi bấm giờ</button>
        </div>

        <div class="decor-shelf" aria-label="Vật phẩm trang trí phòng học">
          ${decorItems.map(d => `
            <span class="decor-chip ${d.unlocked ? "unlocked" : ""}" title="${escapeHtml(d.hint)}">
              ${d.unlocked ? "✦" : "○"} ${escapeHtml(d.label)}
            </span>
          `).join("")}
        </div>
      </div>
    </section>

    ${buildTdcRoadmapHtml({
      todayCount: daily.todayCount,
      dueCount: dueSrsIds.length,
      weakCount: cultAnalysis.weakUnder80Count
    })}

    <section class="card hub-hero compact-bar" aria-label="Tiến độ chu kỳ hiện tại">
      <div style="flex:1; min-width:240px;">
        <div class="compact-metrics">
          <span><strong>Linh Khí: <span id="hub-linh-khi">${escapeHtml(lk.displayText)}</span></strong> <span class="muted">(${lk.lockedCount}/${lk.eligibleCount} khóa)</span></span>
          ${lk.isAscended ? `<span class="ascended-badge" id="hub-ascended-badge">Đã Tấn Thăng</span>` : ""}
          <span class="muted">Thời gian: <strong id="hub-total-time">${formatDuration(totalSec)}</strong></span>
          <span>${lc.ready ? `<span class="linhcan-badge ${lc.tier.badgeClass}" id="hub-linh-can">${escapeHtml(lc.tier.name)}</span>` : `<span class="badge" id="hub-linh-can">Linh Căn: ${lc.count}/${lc.required} lượt</span>`}</span>
        </div>
        <div class="linhkhi-bar" aria-hidden="true"><div class="linhkhi-fill" style="width:${lk.percent}%"></div></div>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-export-backup" title="Tải xuống file sao lưu toàn bộ tiến độ (.json)">Sao lưu</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-import-backup" title="Khôi phục tiến độ từ file sao lưu (.json)">Khôi phục</button>
        <button type="button" class="btn btn-seal-outline btn-sm" id="btn-open-reincarnate">Luân Hồi</button>
      </div>
    </section>

    ${skillEval.weakest ? weakAlertHtml : ""}

    <section class="card" id="hub-cultivation-analysis">
      <div class="toolbar" style="margin-bottom:0.55rem;">
        <div>
          <h2 style="margin:0; font-size:1.08rem;">Tiến độ &amp; Cảnh giới (${cultAnalysis.totalQuestions} câu)</h2>
          <p class="muted" style="margin:0.15rem 0 0; font-size:0.86rem;">
            Đề gốc: <strong id="hub-orig-stats">${origStats.correct}/${origStats.wrong} (${origAccStr})</strong> ·
            Dạng mới: <strong id="hub-var-stats">${varStats.correct}/${varStats.wrong} (${varAccStr})</strong>
          </p>
        </div>
        <span class="badge badge-jade">${eligibleOriginals.length} câu gốc</span>
      </div>

      <div class="stat-row" style="margin-bottom:0.75rem;">
        <div class="stat-box"><span class="stat-label">Đã luyện</span><span class="stat-value">${cultAnalysis.practicedCount}/${cultAnalysis.totalQuestions}</span></div>
        <div class="stat-box"><span class="stat-label">TB 10 lần gần nhất</span><span class="stat-value">${cultAnalysis.overallRecentAccuracy !== null ? `${cultAnalysis.overallRecentAccuracy}%` : "—"}</span></div>
        <div class="stat-box"><span class="stat-label">Câu yếu (&lt;80%)</span><span class="stat-value" style="color:var(--accent-seal);">${cultAnalysis.weakUnder80Count}</span></div>
        <div class="stat-box"><span class="stat-label">Đạt ≥80% / 100%</span><span class="stat-value" style="color:var(--accent-jade);">${cultAnalysis.solid80To99Count + cultAnalysis.perfect100Count} (${cultAnalysis.perfect100Count})</span></div>
      </div>

      <div class="remarks-box">
        <div style="font-weight:700; font-size:0.88rem; margin-bottom:0.25rem;">Nhận xét &amp; Sổ lỗi sai</div>
        <ul class="hint-list" style="margin-top:0.2rem;">
          ${cultAnalysis.remarks.map(rm => `<li>${escapeHtml(rm)}</li>`).join("")}
          ${(errStats.vocab + errStats.grammar + errStats.careless) > 0 ? `
            <li><strong>Nguyên nhân sai đã gắn thẻ:</strong> Thiếu từ vựng: <strong>${errStats.vocab}</strong> · Bẫy ngữ pháp: <strong>${errStats.grammar}</strong> · Đọc ẩu / Hết giờ: <strong>${errStats.careless}</strong></li>
          ` : `<li><strong>Sổ lỗi 3 nguyên nhân:</strong> Khi làm sai ở Luyện đề gốc, gắn thẻ <em>Thiếu từ vựng / Bẫy ngữ pháp / Đọc ẩu</em> để tổng hợp tại đây.</li>`}
        </ul>
      </div>

      <div class="realm-dist-grid" aria-label="Phân bố 10 đại cảnh giới">
        ${cultAnalysis.realmDist.map(rd => `
          <span class="realm-dist-chip realm-lvl-${rd.majorIndex}">
            ${escapeHtml(rd.name)}: <strong>${rd.count}</strong>
          </span>
        `).join("")}
      </div>

      <details class="rules-disclosure" id="hub-rules-disclosure">
        <summary>Cách tính cảnh giới, SRS và công pháp</summary>
        <div class="rules-disclosure-body">
          <ul>
            <li><strong>10 Đại Cảnh Giới × 10 Tầng:</strong> Mỗi lần làm đúng +1 tầng (đủ 10 tầng đột phá lên đại cảnh giới kế tiếp, khóa ở Đại La Kim Tiên Tầng 10/10); làm sai −1 tầng.</li>
            <li><strong>Tỷ lệ 10 lần gần nhất:</strong> Mỗi câu gốc theo dõi 10 lần làm gần nhất; câu dưới 80% được gom vào mục <em>Ôn câu yếu</em>.</li>
            <li><strong>Lịch ôn SRS:</strong> Câu làm đúng tự giãn lịch ôn theo chu kỳ 1 → 3 → 7 → 15 → 30 ngày; câu sai hẹn ôn lại sau 1 ngày.</li>
            <li><strong>Công pháp Trick &amp; 12 Thì:</strong> Tính trung bình 5 lượt kiểm tra gần nhất (≥80% Tầng 8 · ≥90% Tầng 9 · 100% Đại Viên Mãn).</li>
          </ul>
        </div>
      </details>
    </section>

    <section class="card">
      <div tabindex="0" role="region" aria-labelledby="section-table-caption" class="table-wrapper">
        <table class="data-table">
          <caption id="section-table-caption">Chọn phần để luyện ngay</caption>
          <thead>
            <tr>
              <th>Phần</th>
              <th>Đề gốc đã khóa</th>
              <th>Dạng mới</th>
              <th>Mở nhanh</th>
            </tr>
          </thead>
          <tbody>
            ${sectionRows}
          </tbody>
        </table>
      </div>
    </section>

    <details class="clean-details" id="hub-skills-details">
      <summary>Đánh giá Ngữ pháp · Từ vựng · Kỹ năng (8 nhóm)</summary>
      <div class="clean-details-body">
        <div tabindex="0" role="region" aria-label="Bảng đánh giá theo nhóm kỹ năng" class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nhóm kỹ năng</th>
                <th>Đúng / Sai</th>
                <th>Tỉ lệ</th>
                <th>TB</th>
                <th>Mức độ</th>
                <th>Công thức</th>
              </tr>
            </thead>
            <tbody>
              ${skillRowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </details>

    <details class="clean-details" id="hub-history-details">
      <summary>Lịch sử lượt nộp gần đây (${recentAttempts.length})</summary>
      <div class="clean-details-body">
        ${recentRows}
      </div>
    </details>
  `;

  const reincBtn = document.getElementById("btn-open-reincarnate");
  if (reincBtn) {
    reincBtn.addEventListener("click", openReincarnateConfirm);
  }

  const hubWeakBtn = document.getElementById("btn-hub-review-weak");
  if (hubWeakBtn) {
    hubWeakBtn.addEventListener("click", () => {
      startNewOriginalSession({ mode: "on_cau_yeu", sectionId: "all", realmFilter: "weak_80" });
      router.navigate("original", { section: "all" });
    });
  }

  document.getElementById("btn-hub-srs-due")?.addEventListener("click", () => {
    startNewOriginalSession({ mode: "srs_due", sectionId: "all", realmFilter: "srs_due" });
    router.navigate("original", { section: "all" });
  });

  document.getElementById("btn-hub-minitest")?.addEventListener("click", openMiniTestLauncher);
  document.getElementById("btn-export-backup")?.addEventListener("click", exportAllProgressBackup);
  document.getElementById("btn-import-backup")?.addEventListener("click", () => {
    backupImportInput?.click();
  });

  document.getElementById("btn-today-primary-action")?.addEventListener("click", (ev) => {
    const act = ev.currentTarget.getAttribute("data-today-action");
    if (act === "resume_session") {
      router.navigate("original", { section: origSession.sectionId || "all" });
    } else if (act === "srs_due") {
      startNewOriginalSession({ mode: "srs_due", sectionId: "all", realmFilter: "srs_due" });
      router.navigate("original", { section: "all" });
    } else if (act === "on_cau_yeu") {
      startNewOriginalSession({ mode: "on_cau_yeu", sectionId: "all", realmFilter: "weak_80" });
      router.navigate("original", { section: "all" });
    } else if (act === "minitest") {
      openMiniTestLauncher();
    } else {
      startNewOriginalSession({ mode: "luyen_cong", sectionId: "all", realmFilter: "all", countLimit: 20 });
      router.navigate("original", { section: "all" });
    }
  });

  cozy?.bindHubStageControls();
  maybeTriggerAscensionPopup();
}

// ==================== ORIGINAL PRACTICE VIEW (MODULE 3) ====================
function renderOriginalView(route) {
  const routeSection = route.section || "all";

  // If explicit question ID requested via URL (e.g. #original?section=part-5&q=p5-pr1-q101)
  if (route.q) {
    const exactQ = eligibleOriginals.find(q => q.id === route.q);
    if (exactQ && (!turnState || turnState.appType !== "original" || turnState.item.id !== exactQ.id)) {
      origSession.sectionId = routeSection;
      origSession.queue = [exactQ];
      origSession.index = 0;
      origSession.completed = false;
      startQuestionTurn("original", exactQ);
    }
  } else if (origSession.sectionId !== routeSection || (origSession.queue.length === 0 && !origSession.completed && !turnState)) {
    startNewOriginalSession({ sectionId: routeSection });
  } else if (!origSession.completed && origSession.queue.length > 0 && (!turnState || turnState.appType !== "original")) {
    const resumeItem = origSession.queue[Math.min(origSession.index, origSession.queue.length - 1)];
    if (resumeItem) startQuestionTurn("original", resumeItem);
  }

  const sectionOptions = [
    `<option value="all" ${origSession.sectionId === "all" ? "selected" : ""}>Toàn bộ đề (${eligibleOriginals.length})</option>`,
    ...questionBank.sections
      .filter(s => s.totalUnique > 0)
      .map(s => {
        const count = eligibleOriginals.filter(i => i.sectionId === s.id).length;
        return `<option value="${escapeHtml(s.id)}" ${origSession.sectionId === s.id ? "selected" : ""}>${escapeHtml(s.vietnameseName)} (${count})</option>`;
      })
  ].join("");

  const weakInScopeCount = filterOriginalQuestions(eligibleOriginals, store, {
    sectionId: origSession.sectionId,
    realmFilter: "weak_80"
  }).length;
  const dueInScopeCount = filterOriginalQuestions(eligibleOriginals, store, {
    sectionId: origSession.sectionId,
    realmFilter: "srs_due"
  }).length;

  const realmOptions = [
    `<option value="all" ${origSession.realmFilter === "all" ? "selected" : ""}>Mọi đại cảnh giới (0–100)</option>`,
    `<option value="srs_due" ${origSession.realmFilter === "srs_due" ? "selected" : ""}>📅 Đến hạn SRS hôm nay (${dueInScopeCount})</option>`,
    `<option value="weak_80" ${origSession.realmFilter === "weak_80" ? "selected" : ""}>🩹 Câu yếu dưới 80% (${weakInScopeCount})</option>`,
    `<option value="unlocked" ${origSession.realmFilter === "unlocked" ? "selected" : ""}>Chưa khóa (Tầng 0–99)</option>`,
    `<option value="locked" ${origSession.realmFilter === "locked" ? "selected" : ""}>Đã khóa (Tầng 100 🔒)</option>`,
    ...REALMS.map(r => `<option value="${r.level}" ${String(origSession.realmFilter) === String(r.level) ? "selected" : ""}>${r.level === 0 ? "Phàm Nhân (0)" : `Đại cảnh ${r.level} — ${r.name} (T1–10)`}</option>`)
  ].join("");

  const countOptions = [
    { val: "10", label: "10 câu" },
    { val: "20", label: "20 câu" },
    { val: "50", label: "50 câu" },
    { val: "all", label: "Tất cả" }
  ].map(o => `<option value="${o.val}" ${String(origSession.countLimit) === o.val ? "selected" : ""}>${o.label}</option>`).join("");

  const modeControlsHtml = `
    <section class="card compact-bar">
      <div class="toolbar" style="gap:0.5rem;">
        <div class="mode-tabs" role="tablist" aria-label="Chế độ luyện đề gốc" style="margin-bottom:0;">
          <button type="button" class="mode-tab ${origSession.mode === "luyen_cong" ? "active" : ""}" data-mode="luyen_cong" role="tab" aria-selected="${origSession.mode === "luyen_cong"}" style="padding:0.38rem 0.72rem; font-size:0.86rem;">
            Luyện Công
          </button>
          <button type="button" class="mode-tab ${origSession.mode === "srs_due" ? "active" : ""}" data-mode="srs_due" role="tab" aria-selected="${origSession.mode === "srs_due"}" style="padding:0.38rem 0.72rem; font-size:0.86rem;">
            Ôn đến hạn (${dueInScopeCount})
          </button>
          <button type="button" class="mode-tab ${origSession.mode === "on_cau_yeu" ? "active" : ""}" data-mode="on_cau_yeu" role="tab" aria-selected="${origSession.mode === "on_cau_yeu"}" style="padding:0.38rem 0.72rem; font-size:0.86rem;">
            Ôn câu yếu &lt;80% (${weakInScopeCount})
          </button>
          <button type="button" class="mode-tab ${origSession.mode === "dot_pha" ? "active" : ""}" data-mode="dot_pha" role="tab" aria-selected="${origSession.mode === "dot_pha"}" style="padding:0.38rem 0.72rem; font-size:0.86rem;">
            Đột Phá
          </button>
          <button type="button" class="mode-tab ${origSession.mode === "tuy_chon" ? "active" : ""}" data-mode="tuy_chon" role="tab" aria-selected="${origSession.mode === "tuy_chon"}" style="padding:0.38rem 0.72rem; font-size:0.86rem;">
            Tùy Chọn
          </button>
        </div>

        <div class="filter-group">
          <select id="orig-section-filter" class="select-input" aria-label="Lọc theo phần">
            ${sectionOptions}
          </select>
          ${origSession.mode === "tuy_chon" ? `
            <select id="orig-realm-filter" class="select-input" aria-label="Lọc theo cảnh giới">
              ${realmOptions}
            </select>
            <select id="orig-count-filter" class="select-input" aria-label="Số câu mỗi lượt">
              ${countOptions}
            </select>
          ` : ""}
          <button type="button" class="btn btn-primary btn-sm" id="btn-open-minitest">Thi bấm giờ</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-restart-session">Lượt mới</button>
          <a class="btn btn-secondary btn-sm" href="#hub" id="btn-back-hub">← Hub</a>
        </div>
      </div>
    </section>
  `;

  let bodyHtml = "";
  if (origSession.completed) {
    const acc = origSession.stats.answered > 0
      ? ((origSession.stats.correct / origSession.stats.answered) * 100).toFixed(1)
      : "0.0";
    bodyHtml = `
      <section class="card" id="session-summary">
        <h2>Hoàn thành phiên tu luyện!</h2>
        <div class="stat-row" style="margin-bottom:1rem;">
          <div class="stat-box"><span class="stat-label">Số câu đã làm</span><span class="stat-value">${origSession.stats.answered}</span></div>
          <div class="stat-box"><span class="stat-label">Đúng / Sai</span><span class="stat-value">${origSession.stats.correct} / ${origSession.stats.wrong} (${acc}%)</span></div>
          <div class="stat-box"><span class="stat-label">Lượt mở gợi ý</span><span class="stat-value">${origSession.stats.hintsUsed}</span></div>
          <div class="stat-box"><span class="stat-label">Thời gian phiên</span><span class="stat-value">${formatDuration(origSession.stats.totalSeconds)}</span></div>
        </div>
        <div class="actions-row">
          <button type="button" class="btn btn-primary" id="btn-new-session">Luyện lượt mới</button>
          <a class="btn btn-secondary" href="#hub">Về Hub xem tiến độ</a>
        </div>
      </section>
    `;
  } else if (origSession.queue.length === 0 || !turnState) {
    bodyHtml = `
      <section class="card empty-state" id="empty-filter-state">
        <h2>Không có câu hỏi phù hợp với bộ lọc hiện tại</h2>
        <p class="muted">
          ${origSession.mode === "srs_due"
            ? "🎉 Hôm nay bạn đã ôn sạch nợ SRS! Các câu đã làm đang nằm đúng lịch giãn cách (1 → 3 → 7 → 15 → 30 ngày). Hãy sang Luyện Công hoặc Thi Bấm Giờ để mở thêm câu mới."
            : origSession.mode === "on_cau_yeu"
              ? "Tuyệt vời! Không có câu nào dưới 80% (10 lần gần nhất) trong phạm vi này. Hãy luyện thêm ở Luyện Công hoặc Đột Phá!"
              : origSession.mode === "dot_pha"
                ? "Toàn bộ câu trong phạm vi này đã đạt Đại La Kim Tiên Tầng 10/10 (100 🔒)! Bạn có thể đổi phần hoặc chuyển sang Luyện Công / Tùy Chọn."
                : "Hãy đổi bộ lọc Phần hoặc Cảnh giới để bắt đầu lượt mới."}
        </p>
        <div class="actions-row" style="justify-content:center; margin-top:0.8rem;">
          <button type="button" class="btn btn-primary" id="btn-reset-filters">Đặt lại bộ lọc (Toàn bộ đề)</button>
        </div>
      </section>
    `;
  } else {
    const q = turnState.item;
    const passage = q.passageId ? passageMap.get(q.passageId) : null;
    const currentQState = store.getOriginalQuestionState(q.id);
    const totalInQueue = origSession.queue.length;
    const progressPct = Math.round(((origSession.index + (turnState.submitted ? 1 : 0)) / totalInQueue) * 100);

    const isBlindEligible = q.sectionId === "part-1" || q.sectionId === "part-2";
    const blindActive = isBlindEligible && store.getBlindAudioMode() && !turnState.submitted;
    const dispLabels = ["A", "B", "C", "D"];

    const optionsHtml = turnState.displayOptions.map((opt, idx) => {
      const classes = ["option-btn"];
      if (turnState.selectedOptionId === opt.id) classes.push("selected");
      if (turnState.submitted) {
        if (opt.id === q.correctOptionId) classes.push("correct");
        else if (opt.id === turnState.selectedOptionId) classes.push("wrong");
      }
      const labelText = blindActive
        ? `Phương án ${dispLabels[idx] || idx + 1} (đang ẩn chữ — bấm 🔊 Nghe đọc)`
        : opt.text;
      return `
        <button type="button"
          class="${classes.join(" ")}"
          data-option-id="${escapeHtml(opt.id)}"
          data-display-index="${idx + 1}"
          ${turnState.submitted ? "disabled" : ""}>
          <span class="kbd">${idx + 1}</span>
          <span>${escapeHtml(labelText)}</span>
        </button>
      `;
    }).join("");

    const hintHtml = turnState.usedHint ? renderHintBoxHtml(q) : "";

    let feedbackHtml = "";
    if (turnState.submitted && turnState.result) {
      const { attempt, questionState } = turnState.result;
      const correctOpt = q.options.find(o => o.id === q.correctOptionId);
      const prevRealm = getRealm(turnState.prevState.streak);
      const nextRealm = getRealm(questionState.streak);

      let realmDeltaMsg = "";
      if (turnState.prevState.locked) {
        realmDeltaMsg = attempt.isCorrect
          ? `Đã khóa đỉnh phong ở ${nextRealm.fullLabel} 🔒`
          : `Sai sau khi khóa — tổng sai tăng (${questionState.totalWrong}), cảnh giới vẫn giữ ở ${nextRealm.fullLabel} 🔒`;
      } else if (questionState.locked && !turnState.prevState.locked) {
        realmDeltaMsg = `🏆 ĐỘT PHÁ ĐỈNH PHONG & KHÓA CẢNH GIỚI: ${prevRealm.fullLabel} → ${nextRealm.fullLabel} 🔒`;
      } else if (questionState.streak > turnState.prevState.streak) {
        const majorBreakthrough = nextRealm.majorIndex > prevRealm.majorIndex && prevRealm.majorIndex > 0;
        realmDeltaMsg = majorBreakthrough
          ? `⚡ ĐỘT PHÁ ĐẠI CẢNH GIỚI: ${prevRealm.fullLabel} → ${nextRealm.fullLabel}!`
          : `Thăng tầng: ${prevRealm.fullLabel} → ${nextRealm.fullLabel}`;
      } else if (questionState.streak < turnState.prevState.streak) {
        realmDeltaMsg = `Giảm tầng: ${prevRealm.fullLabel} → ${nextRealm.fullLabel}`;
      } else {
        realmDeltaMsg = `Giữ nguyên ${nextRealm.fullLabel}`;
      }

      const linkedVars = getVariantsForSource(verifiedVariants, q.id);
      const similarActionHtml = linkedVars.length > 0
        ? `<div style="margin-top:0.65rem;">
             <a class="btn btn-secondary btn-sm" id="btn-open-similar" href="#variants?section=${encodeURIComponent(q.sectionId)}&q=${encodeURIComponent(linkedVars[0].id)}">Luyện câu tương tự →</a>
           </div>`
        : `<div style="margin-top:0.55rem;"><span class="muted" id="no-similar-badge">Chưa có câu tương tự cho câu gốc này.</span></div>`;

      const errorTagHtml = !attempt.isCorrect ? `
        <div class="error-tag-row" id="error-tag-row">
          ${turnState.errorTagged ? `<span class="badge badge-jade">✓ Đã ghi nhận lỗi vào Sổ Lỗi</span>` : `
            <span class="muted" style="font-size:0.83rem;">Vì sao bạn sai câu này?</span>
            <button type="button" class="btn btn-secondary btn-sm btn-tag-error" data-err-reason="vocab">📚 Thiếu từ vựng</button>
            <button type="button" class="btn btn-secondary btn-sm btn-tag-error" data-err-reason="grammar">⚡ Bẫy ngữ pháp</button>
            <button type="button" class="btn btn-secondary btn-sm btn-tag-error" data-err-reason="careless">😵 Đọc ẩu / Hết giờ</button>
          `}
        </div>
      ` : "";

      feedbackHtml = `
        <div class="feedback-box ${attempt.isCorrect ? "ok" : "err"}" id="submission-feedback">
          <div>
            <strong>${attempt.isCorrect ? "Chính xác!" : "Chưa chính xác."}</strong>
            Đáp án chuẩn: <strong>${escapeHtml(correctOpt ? correctOpt.text : q.correctOptionId)}</strong> (gốc ${escapeHtml(q.correctOptionId)}) ·
            Thời gian: <strong>${attempt.durationSeconds}s</strong> ·
            ${attempt.usedHint ? "Có dùng gợi ý" : "Không dùng gợi ý"}
          </div>
          <div style="margin-top:0.35rem; font-weight:600;" id="realm-delta-msg">${escapeHtml(realmDeltaMsg)}</div>
          ${q.explanation ? `<p style="margin:0.45rem 0 0;"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</p>` : ""}
          ${errorTagHtml}
          ${similarActionHtml}
        </div>
      `;
    }

    const isLast = origSession.index >= totalInQueue - 1;
    const shakeClass = turnState.justFailedShake ? " shake-wrong" : "";

    const hasSplitMedia = Boolean(passage || q.photo);
    const leftMediaHtml = `
      ${passage ? `<div class="passage-box" id="reading-passage">${formatPassageHtml(passage.content)}</div>` : ""}
      ${q.photo ? `
        <figure class="part1-photo-box" id="part1-photo-box">
          <img src="${escapeHtml(q.photo)}" alt="${escapeHtml(q.examSet)} - Câu ${q.questionNumber}" class="part1-photo-img">
        </figure>
      ` : ""}
    `;
    const ttsRate = store.getTtsRate();
    const rightQuestionHtml = `
      ${blindActive && q.sectionId === "part-2"
        ? `<div class="blind-audio-notice">🎧 <strong>Chế độ Nghe Mù đang BẬT:</strong> Câu hỏi &amp; 3 đáp án đang ẩn chữ giống thi thật. Bấm <strong>🔊 Nghe đọc (EN)</strong> (phím <code>R</code>) rồi chọn A/B/C; nộp xong sẽ hiện đủ chữ Transcript!</div>`
        : `<p class="question-stem">${escapeHtml(q.stem)}</p>`}

      <div class="options-list" role="group" aria-label="Các phương án trả lời">
        ${optionsHtml}
      </div>

      ${hintHtml}

      <div class="actions-row">
        ${isListeningSection(q.sectionId) ? `
          <button type="button" class="btn btn-secondary" id="btn-tts-speak" title="Nghe lại nhanh bằng phím R">
            🔊 Nghe đọc <span class="kbd" style="margin-left:0.2rem;">R</span>
          </button>
          <select id="tts-speed-select" class="tts-speed-select" aria-label="Tốc độ đọc tiếng Anh">
            <option value="0.85" ${ttsRate === 0.85 ? "selected" : ""}>0.85x Chậm</option>
            <option value="1" ${ttsRate === 1 ? "selected" : ""}>1.0x Chuẩn</option>
            <option value="1.15" ${ttsRate === 1.15 ? "selected" : ""}>1.15x Nhanh</option>
          </select>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-autospeak" title="Tự động đọc ngay khi chuyển sang câu Listening mới">
            ${store.getAutoSpeakListening() ? "🔁 Tự đọc: BẬT" : "🔁 Tự đọc: TẮT"}
          </button>
        ` : ""}
        ${isBlindEligible ? `
          <button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-blind-audio" title="Ẩn chữ câu hỏi & đáp án giống thi TOEIC thật">
            ${store.getBlindAudioMode() ? "🙈 Nghe mù: BẬT" : "👁️ Nghe mù: TẮT"}
          </button>
        ` : ""}
        <button type="button" class="btn btn-secondary" id="btn-hint" ${turnState.usedHint || turnState.submitted ? "disabled" : ""}>
          Gợi ý
        </button>
        <button type="button" class="btn btn-secondary" id="btn-open-formula-modal">
          Tra công thức
        </button>
        <button type="button" class="btn btn-primary" id="btn-submit" ${!turnState.selectedOptionId || turnState.submitted ? "disabled" : ""}>
          Nộp đáp án <span class="kbd" style="margin-left:0.25rem;">Enter</span>
        </button>
        ${turnState.submitted ? `
          <button type="button" class="btn btn-primary" id="btn-next">
            ${isLast ? "Xem tổng kết phiên" : "Câu tiếp theo →"} <span class="kbd" style="margin-left:0.25rem;">Enter</span>
          </button>
        ` : ""}
      </div>

      ${feedbackHtml}
    `;

    bodyHtml = `
      <article class="card${shakeClass}" id="question-card">
        <div class="session-bar">
          <span class="badge" id="session-progress-text">Câu ${origSession.index + 1} / ${totalInQueue}</span>
          <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${progressPct}%"></div></div>
          <span class="badge timer-pill" id="question-timer-display">⏱ ${activeTimer ? activeTimer.getElapsedSeconds() : 0}s</span>
        </div>

        <div class="toolbar" style="margin-bottom:0.65rem;">
          <div class="filter-group">
            ${renderRealmBadgeHtml(currentQState.streak, currentQState.locked, "orig-streak-badge")}
            <span class="muted">${escapeHtml(q.examSet)} · Câu ${q.questionNumber}</span>
            ${q.shuffleSafe === false ? `<span class="badge">Giữ thứ tự</span>` : ""}
          </div>
          <div class="recent10-wrap">
            <span class="muted">Đúng ${currentQState.totalCorrect} · Sai ${currentQState.totalWrong}</span>
            ${currentQState.recentCount > 0 ? `
              <span class="badge ${currentQState.recentAccuracy < 80 ? "badge-seal" : "badge-jade"}" title="Tỷ lệ đúng trên 10 lần làm gần nhất">
                10 lần gần nhất: ${currentQState.recentCorrect}/${currentQState.recentCount} (${currentQState.recentAccuracy}%)
              </span>
              <span class="recent10-dots" aria-label="Chuỗi 10 lần gần nhất">
                ${currentQState.recent10.map(ok => `<span class="r10-dot ${ok ? "ok" : "err"}"></span>`).join("")}
              </span>
            ` : `<span class="muted" style="font-size:0.82rem;">Chưa có lịch sử 10 lần</span>`}
          </div>
        </div>

        ${hasSplitMedia
          ? `<div class="split-question-layout"><div class="split-left">${leftMediaHtml}</div><div class="split-right">${rightQuestionHtml}</div></div>`
          : rightQuestionHtml}
      </article>
    `;
  }

  appRoot.innerHTML = modeControlsHtml + bodyHtml;
  if (turnState) turnState.justFailedShake = false;
  bindOriginalEvents();
}

function submitOriginalTurn() {
  if (!turnState || turnState.appType !== "original" || !turnState.selectedOptionId || turnState.submitted) {
    return;
  }
  const q = turnState.item;
  const elapsedSec = activeTimer ? activeTimer.stop() : 0;
  const isCorrect = gradeOption(q, turnState.selectedOptionId);

  const res = store.recordSubmission({
    submissionKey: turnState.submissionKey,
    appType: "original",
    questionId: q.id,
    sourceQuestionId: q.id,
    sectionId: q.sectionId,
    selectedOptionId: turnState.selectedOptionId,
    isCorrect,
    durationSeconds: elapsedSec,
    usedHint: turnState.usedHint
  });

  turnState.submitted = true;
  turnState.result = res;

  if (!res.duplicate) {
    origSession.stats.answered += 1;
    origSession.stats.totalSeconds += res.attempt.durationSeconds;
    if (isCorrect) origSession.stats.correct += 1;
    else origSession.stats.wrong += 1;
    if (turnState.usedHint) origSession.stats.hintsUsed += 1;

    if (isCorrect) {
      const leveledUp = res.questionState.streak > turnState.prevState.streak;
      if (leveledUp) {
        sound.playLevelUp(res.questionState.locked);
      } else {
        sound.playCorrect();
      }
      cozy?.onAnswerSubmitted({ isCorrect: true, leveledUp, lockedAtTen: res.questionState.locked });
    } else {
      turnState.justFailedShake = true;
      sound.playWrong();
      cozy?.onAnswerSubmitted({ isCorrect: false });
    }
  }

  renderCurrentRoute();
  if (!res.duplicate && isCorrect && res.questionState.locked) {
    maybeTriggerAscensionPopup();
  }
}

function advanceOriginalTurn() {
  if (!turnState || turnState.appType !== "original" || !turnState.submitted) return;
  if (origSession.index + 1 < origSession.queue.length) {
    origSession.index += 1;
    startQuestionTurn("original", origSession.queue[origSession.index]);
  } else {
    stopActiveTimer();
    turnState = null;
    origSession.completed = true;
    cozy?.onSessionCompleted();
  }
  renderCurrentRoute();
}

function bindOriginalEvents() {
  document.querySelectorAll(".mode-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      const nextMode = btn.getAttribute("data-mode");
      if (nextMode === origSession.mode && !origSession.completed && !router.current().q) return;
      startNewOriginalSession({ mode: nextMode });
      router.navigate("original", { section: origSession.sectionId });
    });
  });

  const secSelect = document.getElementById("orig-section-filter");
  if (secSelect) {
    secSelect.addEventListener("change", () => {
      const nextSec = secSelect.value;
      startNewOriginalSession({ sectionId: nextSec });
      router.navigate("original", { section: nextSec });
    });
  }

  const realmSelect = document.getElementById("orig-realm-filter");
  if (realmSelect) {
    realmSelect.addEventListener("change", () => {
      startNewOriginalSession({ realmFilter: realmSelect.value });
      router.navigate("original", { section: origSession.sectionId });
    });
  }

  const countSelect = document.getElementById("orig-count-filter");
  if (countSelect) {
    countSelect.addEventListener("change", () => {
      const val = countSelect.value === "all" ? "all" : Number(countSelect.value);
      startNewOriginalSession({ countLimit: val });
      router.navigate("original", { section: origSession.sectionId });
    });
  }

  const restartBtn = document.getElementById("btn-restart-session");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      startNewOriginalSession();
      renderCurrentRoute();
    });
  }

  const newSessionBtn = document.getElementById("btn-new-session");
  if (newSessionBtn) {
    newSessionBtn.addEventListener("click", () => {
      startNewOriginalSession();
      renderCurrentRoute();
    });
  }

  const resetBtn = document.getElementById("btn-reset-filters");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      startNewOriginalSession({ mode: "luyen_cong", sectionId: "all", realmFilter: "all", countLimit: 20 });
      router.navigate("original", { section: "all" });
    });
  }

  document.getElementById("btn-open-minitest")?.addEventListener("click", openMiniTestLauncher);

  if (!turnState || turnState.appType !== "original") return;

  document.getElementById("btn-toggle-blind-audio")?.addEventListener("click", () => {
    store.setBlindAudioMode(!store.getBlindAudioMode());
    renderCurrentRoute();
  });

  document.getElementById("tts-speed-select")?.addEventListener("change", (ev) => {
    store.setTtsRate(Number(ev.target.value));
  });

  document.getElementById("btn-toggle-autospeak")?.addEventListener("click", () => {
    store.setAutoSpeakListening(!store.getAutoSpeakListening());
    renderCurrentRoute();
  });

  document.querySelectorAll(".btn-tag-error").forEach(btn => {
    btn.addEventListener("click", () => {
      const reason = btn.getAttribute("data-err-reason");
      store.recordErrorReason(reason);
      turnState.errorTagged = true;
      renderCurrentRoute();
    });
  });

  document.querySelectorAll(".option-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (turnState.submitted) return;
      turnState.selectedOptionId = btn.getAttribute("data-option-id");
      renderCurrentRoute();
    });
  });

  const ttsBtn = document.getElementById("btn-tts-speak");
  if (ttsBtn) {
    ttsBtn.addEventListener("click", () => {
      speakListeningQuestion(turnState.item, turnState.displayOptions);
    });
  }

  const hintBtn = document.getElementById("btn-hint");
  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      if (turnState.submitted || turnState.usedHint) return;
      turnState.usedHint = true;
      renderCurrentRoute();
    });
  }

  const formulaModalBtn = document.getElementById("btn-open-formula-modal");
  if (formulaModalBtn) {
    formulaModalBtn.addEventListener("click", () => {
      const skillId = classifyQuestionSkill(turnState.item);
      openFormulaDialog(getSkillMeta(skillId).guideId);
    });
  }

  const submitBtn = document.getElementById("btn-submit");
  if (submitBtn) {
    submitBtn.addEventListener("click", submitOriginalTurn);
  }

  const nextBtn = document.getElementById("btn-next");
  if (nextBtn) {
    nextBtn.addEventListener("click", advanceOriginalTurn);
  }
}

// ==================== VARIANTS VIEW (MODULE 4 — LUYỆN DẠNG MỚI) ====================
function renderVariantsView(route) {
  const routeSection = route.section || "all";

  if (route.q) {
    const exactV = verifiedVariants.find(v => v.id === route.q);
    if (exactV && (!turnState || turnState.appType !== "variant" || turnState.item.id !== exactV.id)) {
      varSession.sectionId = routeSection;
      varSession.queue = [exactV];
      varSession.index = 0;
      varSession.completed = false;
      startQuestionTurn("variant", exactV);
    }
  } else if (varSession.sectionId !== routeSection || (varSession.queue.length === 0 && !varSession.completed && !turnState)) {
    startNewVariantSession({ sectionId: routeSection });
  }

  const sectionOptions = [
    `<option value="all" ${varSession.sectionId === "all" ? "selected" : ""}>Toàn bộ đề (${verifiedVariants.length})</option>`,
    ...questionBank.sections
      .filter(s => s.totalUnique > 0)
      .map(s => {
        const count = verifiedVariants.filter(i => i.sectionId === s.id).length;
        return `<option value="${escapeHtml(s.id)}" ${varSession.sectionId === s.id ? "selected" : ""}>${escapeHtml(s.vietnameseName)} (${count})</option>`;
      })
  ].join("");

  const countOptions = [
    { val: "10", label: "10 câu" },
    { val: "all", label: "Tất cả câu khả dụng" }
  ].map(o => `<option value="${o.val}" ${String(varSession.countLimit) === o.val ? "selected" : ""}>${o.label}</option>`).join("");

  const controlsHtml = `
    <section class="card compact-bar">
      <div class="toolbar" style="gap:0.5rem;">
        <strong style="font-size:1.05rem;">Luyện dạng mới</strong>
        <div class="filter-group">
          <select id="var-section-filter" class="select-input" aria-label="Lọc biến thể theo phần">
            ${sectionOptions}
          </select>
          <select id="var-count-filter" class="select-input" aria-label="Số câu biến thể mỗi lượt">
            ${countOptions}
          </select>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-var-restart">Lượt mới</button>
          <a class="btn btn-secondary btn-sm" href="#hub" id="btn-back-hub">← Hub</a>
        </div>
      </div>
    </section>
  `;

  let bodyHtml = "";
  if (varSession.completed) {
    const acc = varSession.stats.answered > 0
      ? ((varSession.stats.correct / varSession.stats.answered) * 100).toFixed(1)
      : "0.0";
    bodyHtml = `
      <section class="card" id="var-session-summary">
        <h2>Hoàn thành lượt Luyện dạng mới!</h2>
        <div class="stat-row" style="margin-bottom:1rem;">
          <div class="stat-box"><span class="stat-label">Số câu đã làm</span><span class="stat-value">${varSession.stats.answered}</span></div>
          <div class="stat-box"><span class="stat-label">Đúng / Sai</span><span class="stat-value">${varSession.stats.correct} / ${varSession.stats.wrong} (${acc}%)</span></div>
          <div class="stat-box"><span class="stat-label">Lượt mở gợi ý</span><span class="stat-value">${varSession.stats.hintsUsed}</span></div>
          <div class="stat-box"><span class="stat-label">Thời gian lượt</span><span class="stat-value">${formatDuration(varSession.stats.totalSeconds)}</span></div>
        </div>
        <div class="actions-row">
          <button type="button" class="btn btn-primary" id="btn-var-new-session">Luyện lượt mới</button>
          <a class="btn btn-secondary" href="#hub">Về Hub xem thống kê</a>
        </div>
      </section>
    `;
  } else if (varSession.queue.length === 0 || !turnState) {
    bodyHtml = `
      <section class="card empty-state" id="var-empty-state">
        <h2>Phần này hiện chưa có câu biến thể</h2>
        <p class="muted">Hãy chọn phần khác hoặc chuyển sang Toàn bộ đề để luyện các biến thể đã xác minh.</p>
        <div class="actions-row" style="justify-content:center; margin-top:0.8rem;">
          <button type="button" class="btn btn-primary" id="btn-var-reset-filter">Xem toàn bộ biến thể</button>
        </div>
      </section>
    `;
  } else {
    const v = turnState.item;
    const passage = v.passageId ? variantPassageMap.get(v.passageId) : null;
    const vState = store.getVariantQuestionState(v.id);
    const linkedOriginal = eligibleOriginals.find(q => q.id === v.sourceQuestionId) || null;
    const linkedOriginalState = v.sourceQuestionId ? store.getOriginalQuestionState(v.sourceQuestionId) : null;
    const totalInQueue = varSession.queue.length;
    const progressPct = Math.round(((varSession.index + (turnState.submitted ? 1 : 0)) / totalInQueue) * 100);

    const optionsHtml = turnState.displayOptions.map((opt, idx) => {
      const classes = ["option-btn"];
      if (turnState.selectedOptionId === opt.id) classes.push("selected");
      if (turnState.submitted) {
        if (opt.id === v.correctOptionId) classes.push("correct");
        else if (opt.id === turnState.selectedOptionId) classes.push("wrong");
      }
      return `
        <button type="button"
          class="${classes.join(" ")}"
          data-option-id="${escapeHtml(opt.id)}"
          data-display-index="${idx + 1}"
          ${turnState.submitted ? "disabled" : ""}>
          <span class="kbd">${idx + 1}</span>
          <span>${escapeHtml(opt.text)}</span>
        </button>
      `;
    }).join("");

    const hintHtml = turnState.usedHint ? renderHintBoxHtml(v) : "";

    let feedbackHtml = "";
    if (turnState.submitted && turnState.result) {
      const { attempt } = turnState.result;
      const correctOpt = v.options.find(o => o.id === v.correctOptionId);

      let compareHtml = "";
      if (turnState.showOriginalCompare && linkedOriginal) {
        const origAns = linkedOriginal.options.find(o => o.id === linkedOriginal.correctOptionId);
        const origPassage = linkedOriginal.passageId ? passageMap.get(linkedOriginal.passageId) : null;
        compareHtml = `
          <div class="hint-box" id="original-compare-panel" style="margin-top:0.75rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.4rem;">
              <strong>Đối chiếu câu gốc: <code>${escapeHtml(linkedOriginal.id)}</code> (${escapeHtml(linkedOriginal.examSet)} · Câu ${linkedOriginal.questionNumber})</strong>
              <a class="btn btn-secondary btn-sm" id="btn-goto-original" href="#original?section=${encodeURIComponent(linkedOriginal.sectionId)}&q=${encodeURIComponent(linkedOriginal.id)}">Mở ở Luyện đề gốc →</a>
            </div>
            ${origPassage ? `<p class="muted" style="margin:0 0 0.35rem;"><em>Đoạn đọc gốc: ${escapeHtml(origPassage.title)}</em></p>` : ""}
            <p style="margin:0 0 0.35rem;"><strong>Đề gốc:</strong> ${escapeHtml(linkedOriginal.stem)}</p>
            <p style="margin:0;"><strong>Đáp án gốc:</strong> (${escapeHtml(linkedOriginal.correctOptionId)}) ${escapeHtml(origAns ? origAns.text : "")}</p>
          </div>
        `;
      }

      feedbackHtml = `
        <div class="feedback-box ${attempt.isCorrect ? "ok" : "err"}" id="submission-feedback">
          <div>
            <strong>${attempt.isCorrect ? "Chính xác!" : "Chưa chính xác."}</strong>
            Đáp án chuẩn: <strong>${escapeHtml(correctOpt ? correctOpt.text : v.correctOptionId)}</strong> (gốc ${escapeHtml(v.correctOptionId)}) ·
            Thời gian: <strong>${attempt.durationSeconds}s</strong> ·
            ${attempt.usedHint ? "Có dùng gợi ý" : "Không dùng gợi ý"}
          </div>
          ${v.explanation ? `<p style="margin:0.45rem 0 0;"><strong>Explanation:</strong> ${escapeHtml(v.explanation)}</p>` : ""}
          ${linkedOriginal ? `
            <div class="actions-row" style="margin-top:0.65rem;">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-compare-original">
                ${turnState.showOriginalCompare ? "Ẩn câu gốc" : "Xem câu gốc để đối chiếu"}
              </button>
              <a class="btn btn-secondary btn-sm" href="#original?section=${encodeURIComponent(linkedOriginal.sectionId)}&q=${encodeURIComponent(linkedOriginal.id)}">
                Mở câu gốc ở Luyện đề gốc →
              </a>
            </div>
            ${compareHtml}
          ` : ""}
        </div>
      `;
    }

    const isLast = varSession.index >= totalInQueue - 1;
    const shakeClass = turnState.justFailedShake ? " shake-wrong" : "";

    bodyHtml = `
      <article class="card${shakeClass}" id="question-card">
        <div class="session-bar">
          <span class="badge" id="var-progress-text">Câu ${varSession.index + 1} / ${totalInQueue}</span>
          <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${progressPct}%"></div></div>
          <span class="badge timer-pill" id="question-timer-display">⏱ ${activeTimer ? activeTimer.getElapsedSeconds() : 0}s</span>
        </div>

        <div class="toolbar" style="margin-bottom:0.75rem;">
          <div class="filter-group">
            <span class="badge">ID: <code>${escapeHtml(v.id)}</code></span>
            <span class="badge badge-jade">Kỹ năng: ${escapeHtml(v.skill)}</span>
            <span class="badge" id="var-attempt-badge">Biến thể: ${vState.totalCorrect} đúng / ${vState.totalWrong} sai</span>
            ${linkedOriginalState ? renderRealmBadgeHtml(linkedOriginalState.streak, linkedOriginalState.locked, "linked-orig-badge") : ""}
            ${v.shuffleSafe === false ? `<span class="badge">Giữ nguyên thứ tự phương án</span>` : ""}
          </div>
        </div>

        ${passage ? `<div class="passage-box" id="reading-passage">${formatPassageHtml(passage.content)}</div>` : ""}

        <p class="question-stem">${escapeHtml(v.stem)}</p>

        <div class="options-list" role="group" aria-label="Các phương án trả lời">
          ${optionsHtml}
        </div>

        ${hintHtml}

        <div class="actions-row">
          ${isListeningSection(q.sectionId) ? `
            <button type="button" class="btn btn-secondary" id="btn-tts-speak">
              🔊 Nghe đọc (EN)
            </button>
          ` : ""}
          ${isBlindEligible ? `
            <button type="button" class="btn btn-secondary" id="btn-toggle-blind-audio" title="Ẩn chữ câu hỏi & đáp án giống thi TOEIC thật">
              ${store.getBlindAudioMode() ? "🙈 Nghe mù: BẬT" : "👁️ Nghe mù: TẮT"}
            </button>
          ` : ""}
          <button type="button" class="btn btn-secondary" id="btn-hint" ${turnState.usedHint || turnState.submitted ? "disabled" : ""}>
            Gợi ý
          </button>
          <button type="button" class="btn btn-secondary" id="btn-open-formula-modal">
            📖 Tra công thức
          </button>
          <button type="button" class="btn btn-primary" id="btn-submit" ${!turnState.selectedOptionId || turnState.submitted ? "disabled" : ""}>
            Nộp đáp án <span class="kbd" style="margin-left:0.25rem;">Enter</span>
          </button>
          ${turnState.submitted ? `
            <button type="button" class="btn btn-primary" id="btn-next">
              ${isLast ? "Xem tổng kết lượt" : "Câu tiếp theo →"} <span class="kbd" style="margin-left:0.25rem;">Enter</span>
            </button>
          ` : ""}
        </div>

        ${feedbackHtml}
      </article>
    `;
  }

  appRoot.innerHTML = controlsHtml + bodyHtml;
  if (turnState) turnState.justFailedShake = false;
  bindVariantEvents();
}

function submitVariantTurn() {
  if (!turnState || turnState.appType !== "variant" || !turnState.selectedOptionId || turnState.submitted) {
    return;
  }
  const v = turnState.item;
  const elapsedSec = activeTimer ? activeTimer.stop() : 0;
  const isCorrect = gradeOption(v, turnState.selectedOptionId);

  const res = store.recordSubmission({
    submissionKey: turnState.submissionKey,
    appType: "variant",
    questionId: v.id,
    sourceQuestionId: v.sourceQuestionId || v.id,
    sectionId: v.sectionId,
    selectedOptionId: turnState.selectedOptionId,
    isCorrect,
    durationSeconds: elapsedSec,
    usedHint: turnState.usedHint
  });

  turnState.submitted = true;
  turnState.result = res;

  if (!res.duplicate) {
    varSession.stats.answered += 1;
    varSession.stats.totalSeconds += res.attempt.durationSeconds;
    if (isCorrect) {
      varSession.stats.correct += 1;
      sound.playCorrect();
      cozy?.onAnswerSubmitted({ isCorrect: true });
    } else {
      varSession.stats.wrong += 1;
      turnState.justFailedShake = true;
      sound.playWrong();
      cozy?.onAnswerSubmitted({ isCorrect: false });
    }
    if (turnState.usedHint) varSession.stats.hintsUsed += 1;
  }

  renderCurrentRoute();
}

function advanceVariantTurn() {
  if (!turnState || turnState.appType !== "variant" || !turnState.submitted) return;
  if (varSession.index + 1 < varSession.queue.length) {
    varSession.index += 1;
    startQuestionTurn("variant", varSession.queue[varSession.index]);
  } else {
    stopActiveTimer();
    turnState = null;
    varSession.completed = true;
    cozy?.onSessionCompleted();
  }
  renderCurrentRoute();
}

function bindVariantEvents() {
  const secSelect = document.getElementById("var-section-filter");
  if (secSelect) {
    secSelect.addEventListener("change", () => {
      startNewVariantSession({ sectionId: secSelect.value });
      router.navigate("variants", { section: secSelect.value });
    });
  }

  const countSelect = document.getElementById("var-count-filter");
  if (countSelect) {
    countSelect.addEventListener("change", () => {
      const val = countSelect.value === "all" ? "all" : Number(countSelect.value);
      startNewVariantSession({ countLimit: val });
      router.navigate("variants", { section: varSession.sectionId });
    });
  }

  const restartBtn = document.getElementById("btn-var-restart");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      startNewVariantSession();
      router.navigate("variants", { section: varSession.sectionId });
    });
  }

  const newSessionBtn = document.getElementById("btn-var-new-session");
  if (newSessionBtn) {
    newSessionBtn.addEventListener("click", () => {
      startNewVariantSession();
      renderCurrentRoute();
    });
  }

  const resetBtn = document.getElementById("btn-var-reset-filter");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      startNewVariantSession({ sectionId: "all", countLimit: 10 });
      router.navigate("variants", { section: "all" });
    });
  }

  if (!turnState || turnState.appType !== "variant") return;

  document.querySelectorAll(".option-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (turnState.submitted) return;
      turnState.selectedOptionId = btn.getAttribute("data-option-id");
      renderCurrentRoute();
    });
  });

  const ttsBtn = document.getElementById("btn-tts-speak");
  if (ttsBtn) {
    ttsBtn.addEventListener("click", () => {
      speakListeningQuestion(turnState.item, turnState.displayOptions);
    });
  }

  const hintBtn = document.getElementById("btn-hint");
  if (hintBtn) {
    hintBtn.addEventListener("click", () => {
      if (turnState.submitted || turnState.usedHint) return;
      turnState.usedHint = true;
      renderCurrentRoute();
    });
  }

  const formulaModalBtn = document.getElementById("btn-open-formula-modal");
  if (formulaModalBtn) {
    formulaModalBtn.addEventListener("click", () => {
      const skillId = classifyQuestionSkill(turnState.item);
      openFormulaDialog(getSkillMeta(skillId).guideId);
    });
  }

  const submitBtn = document.getElementById("btn-submit");
  if (submitBtn) {
    submitBtn.addEventListener("click", submitVariantTurn);
  }

  const nextBtn = document.getElementById("btn-next");
  if (nextBtn) {
    nextBtn.addEventListener("click", advanceVariantTurn);
  }

  const compareBtn = document.getElementById("btn-compare-original");
  if (compareBtn) {
    compareBtn.addEventListener("click", () => {
      turnState.showOriginalCompare = !turnState.showOriginalCompare;
      renderCurrentRoute();
    });
  }
}

// ==================== GLOBAL KEYBOARD SHORTCUTS (1–4 & Enter) ====================
document.addEventListener("keydown", (ev) => {
  const tag = ev.target?.tagName?.toLowerCase();
  if (tag === "input" || tag === "select" || tag === "textarea") return;
  if (!turnState) return;

  if (ev.key >= "1" && ev.key <= "4") {
    if (turnState.submitted) return;
    const idx = Number(ev.key) - 1;
    const chosen = turnState.displayOptions[idx];
    if (chosen) {
      ev.preventDefault();
      turnState.selectedOptionId = chosen.id;
      renderCurrentRoute();
    }
    return;
  }

  if (ev.key === "r" || ev.key === "R") {
    if (isListeningSection(turnState.item?.sectionId)) {
      ev.preventDefault();
      speakListeningQuestion(turnState.item, turnState.displayOptions);
    }
    return;
  }

  if (ev.key === "Enter") {
    if (!turnState.submitted && turnState.selectedOptionId) {
      ev.preventDefault();
      if (turnState.appType === "original") submitOriginalTurn();
      else submitVariantTurn();
    } else if (turnState.submitted) {
      ev.preventDefault();
      if (turnState.appType === "original") advanceOriginalTurn();
      else advanceVariantTurn();
    }
  }
});

function renderCurrentRoute() {
  if (!questionBank) return;
  const route = router.current();
  syncTopbar(route.view);
  if (route.view === "hub") {
    renderHub();
  } else if (route.view === "original") {
    renderOriginalView(route);
  } else if (route.view === "variants") {
    renderVariantsView(route);
  } else if (route.view === "mock") {
    tdcViews?.renderMockView();
  } else if (route.view === "vocab") {
    tdcViews?.renderVocabView();
  } else if (route.view === "tricks") {
    renderTricksView(route);
  } else if (route.view === "formulas") {
    renderFormulasView(route);
  }
  const hasReadingSplit = Boolean(
    (route.view === "original" || route.view === "variants") &&
    (turnState?.item?.sectionId === "part-7" || turnState?.item?.sectionId === "part-6" || turnState?.item?.passageId)
  );
  cozy?.setView(route.view, { readingSplit: hasReadingSplit });
}

async function init() {
  cozy = createCozyExperience({
    store,
    onThemeChange: (next) => applyTheme(next)
  });
  tdcViews = createTdcViews({
    appRoot,
    store,
    createSubmissionKey,
    getEligibleOriginals: () => eligibleOriginals,
    getPassageMap: () => passageMap,
    onSoundCorrect: () => sound.playCorrect(),
    onSoundWrong: () => sound.playWrong(),
    onMascotEvent: (evt) => cozy?.triggerMascotEvent?.(evt)
  });
  applyTheme(store.getTheme());
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("change", () => {
      const next = themeToggleBtn.value;
      store.setTheme(next);
      applyTheme(next);
    });
  }

  if (backupImportInput) {
    backupImportInput.addEventListener("change", () => {
      const f = backupImportInput.files?.[0];
      if (f) importAllProgressBackup(f);
      backupImportInput.value = "";
    });
  }

  if (soundSwitch) {
    soundSwitch.checked = store.getSoundEnabled();
    soundSwitch.addEventListener("change", () => {
      store.setSoundEnabled(soundSwitch.checked);
    });
  }

  document.getElementById("btn-stay-immortal")?.addEventListener("click", () => {
    ascensionDialog?.close();
    renderCurrentRoute();
  });

  document.getElementById("btn-ascension-reincarnate")?.addEventListener("click", () => {
    openReincarnateConfirm();
  });

  document.getElementById("btn-cancel-reincarnate")?.addEventListener("click", () => {
    reincarnateDialog?.close();
  });

  document.getElementById("btn-confirm-reincarnate")?.addEventListener("click", () => {
    store.reincarnate();
    reincarnateDialog?.close();
    origSession.queue = [];
    turnState = null;
    router.navigate("hub");
    renderCurrentRoute();
  });

  document.getElementById("btn-close-formula-dialog")?.addEventListener("click", () => {
    formulaDialog?.close();
  });

  store.subscribe(() => {
    if (soundSwitch) soundSwitch.checked = store.getSoundEnabled();
    cloudSync?.schedulePush(400);
  });

  window.addEventListener("tanh:gongfa-updated", () => {
    cloudSync?.schedulePush(400);
  });

  const cloudSyncBtn = document.getElementById("btn-cloud-sync");
  const cloudSyncLabel = document.getElementById("cloud-sync-label");
  cloudSync = createCloudSync({
    storageKey: STORAGE_KEY,
    gongfaKey: GONGFA_STORAGE_KEY,
    noteKey: PERSONAL_NOTE_KEY,
    onRemoteApplied: () => {
      store.reloadFromStorage();
      applyTheme(store.getTheme());
      if (soundSwitch) soundSwitch.checked = store.getSoundEnabled();
      renderCurrentRoute();
    },
    onStatusChange: (st) => {
      if (!cloudSyncBtn || !cloudSyncLabel) return;
      cloudSyncBtn.dataset.syncState = st.state;
      if (st.state === "signed-out") {
        cloudSyncLabel.textContent = "Đăng nhập";
        cloudSyncBtn.title = "Đăng nhập Google để đồng bộ tiến độ giữa mọi thiết bị";
        cloudSyncBtn.style.borderColor = "";
      } else if (st.state === "syncing") {
        cloudSyncLabel.textContent = "Đang lưu...";
        cloudSyncBtn.title = st.label;
      } else if (st.state === "synced") {
        cloudSyncLabel.textContent = "Đã đồng bộ";
        cloudSyncBtn.title = `Đang đồng bộ: ${st.user?.email || "Google"}\nBấm để đồng bộ ngay hoặc đăng xuất`;
        cloudSyncBtn.style.borderColor = "var(--accent-jade, #5eead4)";
      } else {
        cloudSyncLabel.textContent = "Lỗi sync";
        cloudSyncBtn.title = `${st.label}${st.error ? ": " + st.error : ""}\nBấm để thử lại`;
        cloudSyncBtn.style.borderColor = "var(--accent-seal, #e05260)";
      }
    }
  });

  cloudSyncBtn?.addEventListener("click", () => {
    const user = cloudSync.getUser();
    if (!user) {
      cloudSync.signIn();
      return;
    }
    const wantLogout = confirm(
      `Đang đồng bộ đám mây với tài khoản:\n${user.email || user.displayName || "Google"}\n\n• Bấm OK để ĐĂNG XUẤT\n• Bấm Cancel để giữ đăng nhập & đồng bộ lại ngay`
    );
    if (wantLogout) {
      cloudSync.logout();
    } else {
      cloudSync.pushNow();
    }
  });

  router.subscribe(() => {
    renderCurrentRoute();
  });

  try {
    const [qRes, vRes] = await Promise.all([
      fetch("./data/question-bank.json"),
      fetch("./data/variant-bank.json")
    ]);
    if (!qRes.ok) throw new Error(`HTTP ${qRes.status} khi tải question-bank.json`);
    questionBank = await qRes.json();
    variantBank = vRes.ok ? await vRes.json() : { passages: [], variants: [] };

    eligibleOriginals = questionBank.questions.filter(q => q.eligibleForPractice);
    verifiedVariants = (variantBank.variants || []).filter(v => v.status === "verified");
    allItemsById = new Map([
      ...eligibleOriginals.map(q => [q.id, q]),
      ...verifiedVariants.map(v => [v.id, v])
    ]);
    passageMap = new Map(questionBank.passages.map(p => [p.id, p]));
    variantPassageMap = new Map((variantBank.passages || []).map(p => [p.id, p]));

    renderCurrentRoute();
  } catch (err) {
    appRoot.innerHTML = `
      <section class="card">
        <h2>Không thể tải dữ liệu</h2>
        <p class="muted">${escapeHtml(err.message)}</p>
        <p class="muted">Hãy khởi chạy máy chủ cục bộ bằng lệnh: <code>node server.mjs</code> trong thư mục <code>E:\\AI\\Tanh</code>.</p>
      </section>
    `;
  }
}

window.__TUTIEN_APP__ = {
  store,
  router,
  getActiveTimer: () => activeTimer,
  getTurnState: () => turnState,
  getOrigSession: () => origSession,
  getCozy: () => cozy
};

init();
