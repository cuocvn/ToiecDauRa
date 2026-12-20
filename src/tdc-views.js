/**
 * UI Controllers for:
 * 1. Mock Exam View (#mock): 120-min TDC VOL 7 / TOEIC Modern / Custom Mock Test
 * 2. Vocab & 5-Second Word-Form Reflex View (#vocab): 20 TDC Topics (400 words) + 5s Game
 */

import {
  MOCK_PARTS,
  MOCK_PRESETS,
  buildMockExamQuestions,
  gradeMockExam,
  formatCountdown
} from "./mock-exam.js";
import {
  TDC_VOCAB_TOPICS,
  TOTAL_VOCAB_COUNT,
  getWordForm5sRound
} from "./vocab-bank.js";

function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function speakText(text, rate = 1.0) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text || ""));
    u.lang = "en-US";
    u.rate = rate;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore speech errors
  }
}

export function createTdcViews({
  appRoot,
  store,
  createSubmissionKey,
  getEligibleOriginals,
  getPassageMap,
  onSoundCorrect,
  onSoundWrong,
  onMascotEvent
}) {
  // ==================== MOCK EXAM STATE ====================
  const mockState = {
    phase: "setup", // "setup" | "running" | "result"
    presetId: "tdc-vol7",
    customCounts: { ...MOCK_PRESETS["tdc-vol7"].counts },
    durationMinutes: 120,
    blindAudio: true,
    items: [],
    answers: {},
    flagged: new Set(),
    currentIdx: 0,
    remainingSec: 0,
    startedAt: 0,
    timerId: null,
    result: null,
    reviewFilter: "all" // "all" | "wrong"
  };

  function stopMockTimer() {
    if (mockState.timerId) {
      clearInterval(mockState.timerId);
      mockState.timerId = null;
    }
  }

  function startMockExam() {
    const eligible = getEligibleOriginals();
    const items = buildMockExamQuestions(eligible, mockState.customCounts);
    if (items.length === 0) {
      alert("Vui lòng chọn ít nhất 1 câu hỏi để bắt đầu thi thử.");
      return;
    }
    stopMockTimer();
    mockState.phase = "running";
    mockState.items = items;
    mockState.answers = {};
    mockState.flagged = new Set();
    mockState.currentIdx = 0;
    mockState.remainingSec = Math.max(60, Math.round((Number(mockState.durationMinutes) || 120) * 60));
    mockState.startedAt = Date.now();
    mockState.result = null;
    mockState.reviewFilter = "all";

    mockState.timerId = setInterval(() => {
      mockState.remainingSec = Math.max(0, mockState.remainingSec - 1);
      const el = document.getElementById("mock-countdown-clock");
      if (el) {
        el.textContent = formatCountdown(mockState.remainingSec);
        el.style.color = mockState.remainingSec <= 300 ? "var(--accent-seal, #e05260)" : "";
      }
      if (mockState.remainingSec <= 0) {
        finishMockExam(true);
      }
    }, 1000);

    onMascotEvent?.("start_study");
    renderMockView();
  }

  function finishMockExam(autoSubmitted = false) {
    stopMockTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const preset = MOCK_PRESETS[mockState.presetId] || null;
    const isExactPreset =
      preset &&
      MOCK_PARTS.every(p => (mockState.customCounts[p.id] || 0) === (preset.counts[p.id] || 0));

    const graded = gradeMockExam(
      mockState.items,
      mockState.answers,
      isExactPreset ? preset.targets : null
    );
    mockState.result = graded;
    mockState.phase = "result";

    // Sync every answered question into main store (which auto-syncs to Firebase!)
    const elapsedSec = Math.max(1, Math.round((Date.now() - mockState.startedAt) / 1000));
    const perQSec = Math.max(5, Math.round(elapsedSec / Math.max(1, graded.totalAnswered)));
    const batchNonce = `mock_${Date.now()}`;
    for (const d of graded.details) {
      if (!d.chosen) continue;
      try {
        store.recordSubmission({
          submissionKey: createSubmissionKey("original", d.question.id, `${batchNonce}_${d.examIndex}`),
          appType: "original",
          questionId: d.question.id,
          sectionId: d.sectionId,
          selectedOptionId: d.chosen,
          isCorrect: d.isCorrect,
          durationSeconds: perQSec,
          usedHint: false
        });
      } catch {
        // ignore duplicate/edge errors
      }
    }

    if (graded.passedTarget) onSoundCorrect?.();
    onMascotEvent?.("session_complete");
    if (autoSubmitted) {
      alert("Hết giờ làm bài! Hệ thống đã tự động nộp và chấm điểm bài thi thử của bạn.");
    }
    renderMockView();
  }

  function renderMockView() {
    if (mockState.phase === "running") {
      renderMockRunning();
      return;
    }
    if (mockState.phase === "result" && mockState.result) {
      renderMockResult();
      return;
    }
    renderMockSetup();
  }

  function renderMockSetup() {
    const eligible = getEligibleOriginals();
    const availByPart = {};
    for (const p of MOCK_PARTS) {
      availByPart[p.id] = eligible.filter(q => q.sectionId === p.id).length;
    }
    const totalSelected = MOCK_PARTS.reduce((s, p) => s + (Number(mockState.customCounts[p.id]) || 0), 0);

    appRoot.innerHTML = `
      <section class="card">
        <div class="toolbar" style="margin-bottom:0.5rem;">
          <div>
            <h1 style="margin:0; font-size:1.35rem;">🎯 Phòng Thi Thử 120 Phút (TDC VOL 7 &amp; TOEIC)</h1>
            <p class="muted" style="margin:0.25rem 0 0; font-size:0.9rem;">
              Tự động bốc đề từ <strong>${eligible.length} câu gốc</strong>, gom liền mạch các đoạn hội thoại/đọc hiểu, chấm điểm đối chiếu mốc đạt <strong>120/200 TDC</strong> và tự lưu câu sai lên Cloud để ôn lại.
            </p>
          </div>
          <span class="badge badge-jade">${totalSelected} câu · ${mockState.durationMinutes} phút</span>
        </div>

        <div class="stat-row" style="margin:0.85rem 0;">
          ${Object.values(MOCK_PRESETS).map(pr => {
            const active = mockState.presetId === pr.id;
            return `
              <button type="button" class="card mock-preset-card" data-preset="${pr.id}" style="text-align:left; cursor:pointer; padding:0.8rem; border:2px solid ${active ? "var(--accent-jade, #5eead4)" : "var(--border-subtle, rgba(255,255,255,0.12))"};">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.3rem;">
                  <strong style="font-size:0.95rem;">${esc(pr.name)}</strong>
                </div>
                <span class="badge" style="font-size:0.75rem;">${esc(pr.badge)}</span>
                <p class="muted" style="margin:0.4rem 0 0; font-size:0.8rem; line-height:1.4;">${esc(pr.description)}</p>
              </button>
            `;
          }).join("")}
        </div>

        <div class="remarks-box" style="margin:0.8rem 0;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.6rem; margin-bottom:0.6rem;">
            <strong>Tùy chỉnh số câu từng Part &amp; Thời gian</strong>
            <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
              <label style="font-size:0.85rem;">
                Thời gian (phút):
                <input id="mock-duration-input" type="number" min="5" max="180" value="${mockState.durationMinutes}" style="width:72px; padding:0.25rem 0.4rem; border-radius:6px; border:1px solid var(--border-subtle); background:var(--surface-1); color:inherit;">
              </label>
              <label style="font-size:0.85rem; display:inline-flex; align-items:center; gap:0.35rem; cursor:pointer;">
                <input id="mock-blind-audio" type="checkbox" ${mockState.blindAudio ? "checked" : ""}>
                Ẩn chữ Part 1–4 (Nghe như thi thật)
              </label>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:0.55rem;">
            ${MOCK_PARTS.map(p => {
              const maxAvail = availByPart[p.id] || 0;
              const val = Math.min(maxAvail, Number(mockState.customCounts[p.id]) || 0);
              return `
                <div style="padding:0.55rem 0.65rem; border-radius:10px; background:rgba(128,128,128,0.08); border:1px solid var(--border-subtle);">
                  <div style="font-weight:700; font-size:0.85rem;">${p.label} <span class="muted" style="font-weight:400;">(${p.desc})</span></div>
                  <div style="display:flex; align-items:center; justify-content:space-between; margin-top:0.35rem; gap:0.4rem;">
                    <input type="number" class="mock-part-count" data-part="${p.id}" min="0" max="${maxAvail}" value="${val}" style="width:66px; padding:0.2rem 0.35rem; border-radius:6px; border:1px solid var(--border-subtle); background:var(--surface-1); color:inherit;">
                    <span class="muted" style="font-size:0.76rem;">/ ${maxAvail} sẵn có</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="actions-row" style="margin-top:0.9rem;">
          <button type="button" class="btn btn-primary" id="btn-start-mock" ${totalSelected === 0 ? "disabled" : ""}>
            🚀 Bắt đầu Thi Thử (${totalSelected} câu · ${mockState.durationMinutes} phút)
          </button>
        </div>
      </section>
    `;

    appRoot.querySelectorAll(".mock-preset-card").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.preset;
        const pr = MOCK_PRESETS[id];
        if (!pr) return;
        mockState.presetId = id;
        mockState.durationMinutes = pr.durationMinutes;
        mockState.customCounts = { ...pr.counts };
        renderMockView();
      });
    });

    appRoot.querySelectorAll(".mock-part-count").forEach(inp => {
      inp.addEventListener("change", () => {
        const pId = inp.dataset.part;
        const max = Number(inp.max) || 0;
        const v = Math.max(0, Math.min(max, Math.floor(Number(inp.value) || 0)));
        mockState.customCounts[pId] = v;
        mockState.presetId = "custom";
        renderMockView();
      });
    });

    document.getElementById("mock-duration-input")?.addEventListener("change", (e) => {
      mockState.durationMinutes = Math.max(5, Math.min(180, Math.floor(Number(e.target.value) || 120)));
      renderMockView();
    });

    document.getElementById("mock-blind-audio")?.addEventListener("change", (e) => {
      mockState.blindAudio = Boolean(e.target.checked);
    });

    document.getElementById("btn-start-mock")?.addEventListener("click", startMockExam);
  }

  function renderMockRunning() {
    const item = mockState.items[mockState.currentIdx];
    if (!item) return;
    const q = item.question;
    const passageMap = getPassageMap();
    const passage = q.passageId ? passageMap.get(q.passageId) : null;
    const isListening = ["part-1", "part-2", "part-3", "part-4"].includes(item.sectionId);
    const chosen = mockState.answers[item.examIndex] || null;
    const isFlagged = mockState.flagged.has(item.examIndex);
    const answeredCount = Object.keys(mockState.answers).length;
    const partInfo = MOCK_PARTS.find(p => p.id === item.sectionId);

    const buildTtsScript = () => {
      const parts = [];
      if (passage?.text) parts.push(passage.text);
      if (item.sectionId === "part-1") {
        for (const opt of q.options) parts.push(`${opt.label}. ${opt.text}`);
      } else if (item.sectionId === "part-2") {
        parts.push(q.stem);
        for (const opt of q.options) parts.push(`${opt.label}. ${opt.text}`);
      } else {
        parts.push(q.stem);
      }
      return parts.join(". ");
    };

    appRoot.innerHTML = `
      <section class="card" style="padding:0.75rem 1rem; margin-bottom:0.8rem;">
        <div class="toolbar" style="margin:0;">
          <div style="display:flex; align-items:center; gap:0.65rem; flex-wrap:wrap;">
            <span class="badge badge-jade">${esc(partInfo?.label || item.sectionId)} · Câu ${item.examIndex}/${mockState.items.length}</span>
            <span class="muted" style="font-size:0.86rem;">Đã làm: <strong>${answeredCount}/${mockState.items.length}</strong></span>
          </div>
          <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
            <strong id="mock-countdown-clock" style="font-size:1.1rem; font-variant-numeric:tabular-nums; ${mockState.remainingSec <= 300 ? "color:var(--accent-seal);" : ""}">
              ⏱ ${formatCountdown(mockState.remainingSec)}
            </strong>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-mock-flag">${isFlagged ? "🚩 Đã gắn cờ" : "🏳️ Gắn cờ"}</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-mock-submit">Nộp bài</button>
          </div>
        </div>
      </section>

      <div style="display:grid; grid-template-columns:minmax(0, 1fr) 260px; gap:0.9rem; align-items:start;" class="mock-exam-grid">
        <section class="card">
          ${q.photo ? `<div style="margin-bottom:0.8rem; text-align:center;"><img src="${esc(q.photo)}" alt="Part 1 photo" style="max-width:100%; max-height:320px; border-radius:10px; border:1px solid var(--border-subtle);"></div>` : ""}

          ${isListening ? `
            <div style="margin-bottom:0.8rem; display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-mock-play-audio">🔊 Nghe câu ${item.examIndex} (TTS)</button>
              <span class="muted" style="font-size:0.8rem;">${mockState.blindAudio ? "Chế độ Nghe mù như thi thật (kịch bản sẽ hiện sau khi nộp bài)" : "Đang hiện kịch bản"}</span>
            </div>
          ` : ""}

          ${passage && (!isListening || !mockState.blindAudio) ? `
            <div class="remarks-box" style="margin-bottom:0.85rem; max-height:320px; overflow:auto; white-space:pre-wrap; font-size:0.9rem; line-height:1.55;">
              ${passage.title ? `<div style="font-weight:700; margin-bottom:0.35rem;">${esc(passage.title)}</div>` : ""}
              ${esc(passage.text || "")}
              ${Array.isArray(passage.images) ? passage.images.map(img => `<img src="${esc(img.path || img)}" alt="Passage image" style="max-width:100%; margin-top:0.5rem; border-radius:8px;">`).join("") : ""}
            </div>
          ` : ""}

          ${(!isListening || !mockState.blindAudio || (item.sectionId !== "part-1" && item.sectionId !== "part-2")) ? `
            <p style="font-size:1.02rem; font-weight:600; margin:0 0 0.75rem; line-height:1.5;">
              Câu ${item.examIndex}. ${esc(q.stem)}
            </p>
          ` : `
            <p style="font-size:0.95rem; margin:0 0 0.75rem;" class="muted">
              Bấm nút <strong>🔊 Nghe</strong> ở trên và chọn đáp án đúng nhất.
            </p>
          `}

          <div style="display:flex; flex-direction:column; gap:0.5rem;">
            ${q.options.map(opt => {
              const selected = chosen === opt.id;
              const hideOptText = isListening && mockState.blindAudio && (item.sectionId === "part-1" || item.sectionId === "part-2");
              return `
                <button type="button" class="option-btn mock-opt-btn ${selected ? "selected" : ""}" data-opt="${esc(opt.id)}" style="text-align:left; padding:0.7rem 0.9rem; border-radius:10px; border:2px solid ${selected ? "var(--accent-jade, #5eead4)" : "var(--border-subtle)"}; background:${selected ? "rgba(94,234,212,0.12)" : "transparent"}; color:inherit; cursor:pointer;">
                  <strong>${esc(opt.label)}.</strong> ${hideOptText ? `<span class="muted">(Nghe âm thanh)</span>` : esc(opt.text)}
                </button>
              `;
            }).join("")}
          </div>

          <div class="actions-row" style="margin-top:1rem; justify-content:space-between;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-mock-prev" ${mockState.currentIdx === 0 ? "disabled" : ""}>← Câu trước</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-mock-next" ${mockState.currentIdx >= mockState.items.length - 1 ? "disabled" : ""}>Câu tiếp →</button>
          </div>
        </section>

        <aside class="card" style="padding:0.75rem;">
          <div style="font-weight:700; font-size:0.88rem; margin-bottom:0.5rem;">Phiếu trả lời (${answeredCount}/${mockState.items.length})</div>
          <div style="display:grid; grid-template-columns:repeat(5, 1fr); gap:0.3rem; max-height:380px; overflow:auto;">
            ${mockState.items.map((it, idx) => {
              const ans = mockState.answers[it.examIndex];
              const flg = mockState.flagged.has(it.examIndex);
              const isCur = idx === mockState.currentIdx;
              const bg = ans ? "rgba(94,234,212,0.22)" : "rgba(128,128,128,0.1)";
              const border = isCur
                ? "2px solid var(--accent-gold, #f5c469)"
                : flg
                  ? "2px solid var(--accent-seal, #e05260)"
                  : "1px solid var(--border-subtle)";
              return `
                <button type="button" class="mock-jump-btn" data-idx="${idx}" style="padding:0.3rem 0; font-size:0.76rem; font-weight:600; border-radius:6px; background:${bg}; border:${border}; color:inherit; cursor:pointer;">
                  ${it.examIndex}${ans ? `·${ans}` : ""}
                </button>
              `;
            }).join("")}
          </div>
          <button type="button" class="btn btn-seal-outline btn-sm" id="btn-mock-abort" style="width:100%; margin-top:0.75rem;">Hủy phiên thi</button>
        </aside>
      </div>
    `;

    appRoot.querySelectorAll(".mock-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        mockState.answers[item.examIndex] = btn.dataset.opt;
        renderMockRunning();
      });
    });

    appRoot.querySelectorAll(".mock-jump-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        mockState.currentIdx = Number(btn.dataset.idx) || 0;
        renderMockRunning();
      });
    });

    document.getElementById("btn-mock-prev")?.addEventListener("click", () => {
      if (mockState.currentIdx > 0) {
        mockState.currentIdx -= 1;
        renderMockRunning();
      }
    });

    document.getElementById("btn-mock-next")?.addEventListener("click", () => {
      if (mockState.currentIdx < mockState.items.length - 1) {
        mockState.currentIdx += 1;
        renderMockRunning();
      }
    });

    document.getElementById("btn-mock-flag")?.addEventListener("click", () => {
      if (mockState.flagged.has(item.examIndex)) mockState.flagged.delete(item.examIndex);
      else mockState.flagged.add(item.examIndex);
      renderMockRunning();
    });

    document.getElementById("btn-mock-play-audio")?.addEventListener("click", () => {
      speakText(buildTtsScript(), store.getTtsRate());
    });

    document.getElementById("btn-mock-submit")?.addEventListener("click", () => {
      const unanswered = mockState.items.length - Object.keys(mockState.answers).length;
      const msg = unanswered > 0
        ? `Bạn còn ${unanswered} câu chưa chọn đáp án. Bạn có chắc chắn muốn nộp bài ngay bây giờ không?`
        : "Bạn đã làm hết tất cả các câu! Nộp bài và chấm điểm ngay nhé?";
      if (confirm(msg)) finishMockExam(false);
    });

    document.getElementById("btn-mock-abort")?.addEventListener("click", () => {
      if (confirm("Hủy phiên thi thử hiện tại và quay lại màn hình chọn đề?")) {
        stopMockTimer();
        mockState.phase = "setup";
        renderMockView();
      }
    });
  }

  function renderMockResult() {
    const r = mockState.result;
    const filteredDetails = mockState.reviewFilter === "wrong"
      ? r.details.filter(d => !d.isCorrect)
      : r.details;

    appRoot.innerHTML = `
      <section class="card">
        <div class="toolbar" style="margin-bottom:0.6rem;">
          <div>
            <h1 style="margin:0; font-size:1.35rem;">
              ${r.passedTarget ? "🎉 ĐẠT MỤC TIÊU AN TOÀN!" : "📊 KẾT QUẢ THI THỬ — CẦN CÀY THÊM"}
            </h1>
            <p class="muted" style="margin:0.2rem 0 0; font-size:0.88rem;">
              Toàn bộ câu đúng/sai đã tự động lưu vào tiến độ &amp; đồng bộ Cloud để bạn ôn lại các câu sai.
            </p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-mock-new">Thi đề mới</button>
        </div>

        <div class="stat-row" style="margin-bottom:0.85rem;">
          <div class="stat-box">
            <span class="stat-label">Đúng / Tổng</span>
            <span class="stat-value" style="color:${r.passedTarget ? "var(--accent-jade)" : "var(--accent-seal)"};">${r.totalCorrect}/${r.totalQuestions} (${r.accuracy}%)</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Mục tiêu an toàn</span>
            <span class="stat-value">${r.targetTotal}/${r.totalQuestions}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Điểm TOEIC ước tính</span>
            <span class="stat-value">${r.estimatedTotalScore}/990</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Nghe / Đọc</span>
            <span class="stat-value">${r.listenScore} / ${r.readScore}</span>
          </div>
        </div>

        <div class="remarks-box" style="margin-bottom:0.9rem;">
          <strong style="display:block; margin-bottom:0.45rem;">Đối chiếu từng Part với mục tiêu TDC</strong>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:0.45rem;">
            ${MOCK_PARTS.filter(p => r.byPart[p.id].total > 0).map(p => {
              const b = r.byPart[p.id];
              const ok = b.correct >= b.target;
              return `
                <div style="padding:0.5rem 0.65rem; border-radius:8px; background:rgba(128,128,128,0.08); border:1px solid ${ok ? "var(--accent-jade, #5eead4)" : "var(--accent-seal, #e05260)"};">
                  <div style="font-weight:700; font-size:0.85rem;">${b.label}: ${b.correct}/${b.total} ${ok ? "✅" : "⚠️"}</div>
                  <div class="muted" style="font-size:0.76rem;">Mục tiêu: ≥ ${b.target}/${b.total}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="toolbar" style="margin-bottom:0.6rem;">
          <h2 style="margin:0; font-size:1.05rem;">Xem lại đáp án (${filteredDetails.length} câu)</h2>
          <div class="actions-row">
            <button type="button" class="btn btn-sm ${mockState.reviewFilter === "all" ? "btn-primary" : "btn-secondary"}" id="btn-rev-all">Tất cả (${r.details.length})</button>
            <button type="button" class="btn btn-sm ${mockState.reviewFilter === "wrong" ? "btn-primary" : "btn-secondary"}" id="btn-rev-wrong">Chỉ câu sai (${r.totalWrong})</button>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:0.55rem; max-height:520px; overflow:auto;">
          ${filteredDetails.map(d => {
            const exp = d.question.explanationVi || d.question.explanation || "";
            const chosenOpt = d.question.options.find(o => o.id === d.chosen);
            const correctOpt = d.question.options.find(o => o.id === d.correctId);
            return `
              <div style="padding:0.65rem 0.8rem; border-radius:10px; border:1px solid ${d.isCorrect ? "rgba(94,234,212,0.35)" : "rgba(224,82,96,0.45)"}; background:rgba(128,128,128,0.06);">
                <div style="font-weight:700; font-size:0.88rem; margin-bottom:0.25rem;">
                  ${d.isCorrect ? "✅" : "❌"} Câu ${d.examIndex} (${d.sectionId.toUpperCase()}): ${esc(d.question.stem)}
                </div>
                <div style="font-size:0.84rem;">
                  Bạn chọn: <strong>${d.chosen ? `${d.chosen}. ${esc(chosenOpt?.text || "")}` : "(Bỏ trống)"}</strong> ·
                  Đáp án đúng: <strong style="color:var(--accent-jade);">${d.correctId}. ${esc(correctOpt?.text || "")}</strong>
                </div>
                ${exp ? `<div class="muted" style="font-size:0.8rem; margin-top:0.25rem;">💡 ${esc(exp)}</div>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;

    document.getElementById("btn-mock-new")?.addEventListener("click", () => {
      mockState.phase = "setup";
      renderMockView();
    });
    document.getElementById("btn-rev-all")?.addEventListener("click", () => {
      mockState.reviewFilter = "all";
      renderMockResult();
    });
    document.getElementById("btn-rev-wrong")?.addEventListener("click", () => {
      mockState.reviewFilter = "wrong";
      renderMockResult();
    });
  }

  // ==================== VOCAB & 5S WORD-FORM GAME STATE ====================
  const vocabState = {
    tab: "topics", // "topics" | "game5s"
    selectedTopicId: TDC_VOCAB_TOPICS[0].id,
    searchQuery: "",
    // 5-second Word Form Reflex Game
    gamePhase: "idle", // "idle" | "playing" | "done"
    gameQuestions: [],
    gameIdx: 0,
    gameScore: 0,
    gameCombo: 0,
    gameMaxCombo: 0,
    gameTimeLeftMs: 5000,
    gameTimerId: null,
    gameLastFeedback: null
  };

  function stopGameTimer() {
    if (vocabState.gameTimerId) {
      clearInterval(vocabState.gameTimerId);
      vocabState.gameTimerId = null;
    }
  }

  function startWordForm5sGame(count = 15) {
    stopGameTimer();
    vocabState.tab = "game5s";
    vocabState.gamePhase = "playing";
    vocabState.gameQuestions = getWordForm5sRound(count);
    vocabState.gameIdx = 0;
    vocabState.gameScore = 0;
    vocabState.gameCombo = 0;
    vocabState.gameMaxCombo = 0;
    vocabState.gameLastFeedback = null;
    startQuestion5sTimer();
    renderVocabView();
  }

  function startQuestion5sTimer() {
    stopGameTimer();
    vocabState.gameTimeLeftMs = 5000;
    const started = Date.now();
    vocabState.gameTimerId = setInterval(() => {
      const elapsed = Date.now() - started;
      vocabState.gameTimeLeftMs = Math.max(0, 5000 - elapsed);
      const bar = document.getElementById("wf5s-timer-fill");
      const txt = document.getElementById("wf5s-timer-text");
      if (bar) bar.style.width = `${(vocabState.gameTimeLeftMs / 5000) * 100}%`;
      if (txt) txt.textContent = `${(vocabState.gameTimeLeftMs / 1000).toFixed(1)}s`;
      if (vocabState.gameTimeLeftMs <= 0) {
        handleWordForm5sAnswer(null);
      }
    }, 50);
  }

  function handleWordForm5sAnswer(optId) {
    stopGameTimer();
    const q = vocabState.gameQuestions[vocabState.gameIdx];
    if (!q) return;
    const isCorrect = Boolean(optId && optId === q.correctId);
    if (isCorrect) {
      vocabState.gameScore += 1;
      vocabState.gameCombo += 1;
      vocabState.gameMaxCombo = Math.max(vocabState.gameMaxCombo, vocabState.gameCombo);
      onSoundCorrect?.();
    } else {
      vocabState.gameCombo = 0;
      onSoundWrong?.();
    }
    vocabState.gameLastFeedback = {
      isCorrect,
      timedOut: optId === null,
      chosenId: optId,
      correctId: q.correctId,
      correctText: q.correctText,
      targetPos: q.targetPos,
      tip: q.tip
    };
    renderVocabView();
  }

  function renderVocabView() {
    appRoot.innerHTML = `
      <section class="card" style="margin-bottom:0.85rem;">
        <div class="toolbar" style="margin-bottom:0.5rem;">
          <div>
            <h1 style="margin:0; font-size:1.35rem;">📚 Kho ${TOTAL_VOCAB_COUNT} Từ Vựng TDC (20 Chủ Đề) &amp; Phản Xạ 5 Giây</h1>
            <p class="muted" style="margin:0.2rem 0 0; font-size:0.88rem;">
              Từ vựng bám sát 20 chủ đề trọng tâm chuẩn đầu ra TDC + mini-game bấm từ loại 5 giây săn trọn 40 câu Part 5.
            </p>
          </div>
          <div class="actions-row">
            <button type="button" class="btn btn-sm ${vocabState.tab === "topics" ? "btn-primary" : "btn-secondary"}" id="btn-tab-topics">20 Chủ đề (${TOTAL_VOCAB_COUNT} từ)</button>
            <button type="button" class="btn btn-sm ${vocabState.tab === "game5s" ? "btn-primary" : "btn-secondary"}" id="btn-tab-game5s">⚡ Game Từ Loại 5 Giây</button>
          </div>
        </div>
      </section>
      <div id="vocab-sub-root"></div>
    `;

    document.getElementById("btn-tab-topics")?.addEventListener("click", () => {
      stopGameTimer();
      vocabState.tab = "topics";
      renderVocabView();
    });
    document.getElementById("btn-tab-game5s")?.addEventListener("click", () => {
      vocabState.tab = "game5s";
      renderVocabView();
    });

    const subRoot = document.getElementById("vocab-sub-root");
    if (!subRoot) return;
    if (vocabState.tab === "game5s") renderWordForm5sSub(subRoot);
    else renderVocabTopicsSub(subRoot);
  }

  function renderVocabTopicsSub(subRoot) {
    const q = vocabState.searchQuery.trim().toLowerCase();
    const activeTopic = TDC_VOCAB_TOPICS.find(t => t.id === vocabState.selectedTopicId) || TDC_VOCAB_TOPICS[0];

    let wordsToShow = [];
    if (q) {
      for (const t of TDC_VOCAB_TOPICS) {
        for (const item of t.words) {
          if (
            item.word.toLowerCase().includes(q) ||
            item.vi.toLowerCase().includes(q) ||
            item.tip.toLowerCase().includes(q)
          ) {
            wordsToShow.push({ ...item, topicTitle: t.title });
          }
        }
      }
    } else {
      wordsToShow = activeTopic.words.map(item => ({ ...item, topicTitle: activeTopic.title }));
    }

    subRoot.innerHTML = `
      <section class="card">
        <div style="display:flex; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.75rem; align-items:center;">
          <input id="vocab-search-input" type="search" value="${esc(vocabState.searchQuery)}" placeholder="Tìm nhanh từ tiếng Anh hoặc nghĩa tiếng Việt trong 400 từ..." style="flex:1; min-width:220px; padding:0.5rem 0.75rem; border-radius:8px; border:1px solid var(--border-subtle); background:var(--surface-1); color:inherit;">
          <span class="badge">${wordsToShow.length} từ hiển thị</span>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:0.35rem; margin-bottom:0.9rem;">
          ${TDC_VOCAB_TOPICS.map(t => {
            const active = !q && t.id === activeTopic.id;
            return `
              <button type="button" class="btn btn-sm ${active ? "btn-primary" : "btn-secondary"} vocab-topic-chip" data-topic="${t.id}" style="font-size:0.78rem; padding:0.3rem 0.55rem;">
                ${t.icon} ${esc(t.title)}
              </button>
            `;
          }).join("")}
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:0.55rem;">
          ${wordsToShow.map(item => `
            <div style="padding:0.65rem 0.75rem; border-radius:10px; border:1px solid var(--border-subtle); background:rgba(128,128,128,0.06); display:flex; flex-direction:column; gap:0.2rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
                <strong style="font-size:0.98rem;">${esc(item.word)} <span class="muted" style="font-weight:400; font-size:0.78rem;">(${esc(item.pos)})</span></strong>
                <button type="button" class="btn btn-secondary btn-sm vocab-speak-btn" data-word="${esc(item.word)}" title="Nghe phát âm" style="padding:0.15rem 0.45rem; font-size:0.78rem;">🔊</button>
              </div>
              <div style="font-size:0.86rem;">${esc(item.vi)}</div>
              ${item.tip ? `<div class="muted" style="font-size:0.76rem;">💡 ${esc(item.tip)}</div>` : ""}
            </div>
          `).join("")}
        </div>
      </section>
    `;

    const searchEl = document.getElementById("vocab-search-input");
    searchEl?.addEventListener("input", () => {
      vocabState.searchQuery = searchEl.value;
      renderVocabTopicsSub(subRoot);
      const nextInput = document.getElementById("vocab-search-input");
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    });

    subRoot.querySelectorAll(".vocab-topic-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        vocabState.searchQuery = "";
        vocabState.selectedTopicId = btn.dataset.topic;
        renderVocabTopicsSub(subRoot);
      });
    });

    subRoot.querySelectorAll(".vocab-speak-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        speakText(btn.dataset.word, store.getTtsRate());
      });
    });
  }

  function renderWordForm5sSub(subRoot) {
    if (vocabState.gamePhase === "idle") {
      subRoot.innerHTML = `
        <section class="card" style="text-align:center; padding:1.5rem 1rem;">
          <h2 style="margin:0 0 0.4rem;">⚡ Nhận Diện Từ Loại Trong 5 Giây (Part 5 TDC)</h2>
          <p class="muted" style="max-width:560px; margin:0 auto 1rem; font-size:0.9rem;">
            Đề TDC có tới <strong>40 câu Part 5</strong>! Nhìn trước-sau chỗ trống và đuôi từ loại để chốt đáp án trong <strong>5 giây</strong> mà không cần dịch hết câu.
          </p>
          <div class="actions-row" style="justify-content:center;">
            <button type="button" class="btn btn-primary" id="btn-wf5s-start-15">⚡ Chơi nhanh 15 câu (5s/câu)</button>
            <button type="button" class="btn btn-secondary" id="btn-wf5s-start-30">🔥 Thử thách 30 câu</button>
          </div>
        </section>
      `;
      document.getElementById("btn-wf5s-start-15")?.addEventListener("click", () => startWordForm5sGame(15));
      document.getElementById("btn-wf5s-start-30")?.addEventListener("click", () => startWordForm5sGame(30));
      return;
    }

    if (vocabState.gamePhase === "done") {
      const total = vocabState.gameQuestions.length;
      const pct = Math.round((vocabState.gameScore / Math.max(1, total)) * 100);
      subRoot.innerHTML = `
        <section class="card" style="text-align:center; padding:1.4rem 1rem;">
          <h2 style="margin:0 0 0.5rem;">${pct >= 80 ? "🏆 Phản xạ Part 5 đỉnh cao!" : "💪 Cố thêm xíu nữa là đạt chuẩn 5s!"}</h2>
          <div class="stat-row" style="max-width:480px; margin:0.8rem auto;">
            <div class="stat-box"><span class="stat-label">Đúng</span><span class="stat-value" style="color:var(--accent-jade);">${vocabState.gameScore}/${total} (${pct}%)</span></div>
            <div class="stat-box"><span class="stat-label">Combo cao nhất</span><span class="stat-value">🔥 ${vocabState.gameMaxCombo}</span></div>
          </div>
          <div class="actions-row" style="justify-content:center; margin-top:0.8rem;">
            <button type="button" class="btn btn-primary" id="btn-wf5s-replay">Chơi lại vòng mới</button>
          </div>
        </section>
      `;
      document.getElementById("btn-wf5s-replay")?.addEventListener("click", () => startWordForm5sGame(total));
      return;
    }

    const q = vocabState.gameQuestions[vocabState.gameIdx];
    const fb = vocabState.gameLastFeedback;

    subRoot.innerHTML = `
      <section class="card">
        <div class="toolbar" style="margin-bottom:0.5rem;">
          <span class="badge badge-jade">Câu ${vocabState.gameIdx + 1}/${vocabState.gameQuestions.length}</span>
          <span>Điểm: <strong>${vocabState.gameScore}</strong> · Combo: <strong>🔥 ${vocabState.gameCombo}</strong></span>
          <strong id="wf5s-timer-text" style="font-variant-numeric:tabular-nums;">${(vocabState.gameTimeLeftMs / 1000).toFixed(1)}s</strong>
        </div>
        <div class="linhkhi-bar" style="margin-bottom:0.85rem;">
          <div id="wf5s-timer-fill" class="linhkhi-fill" style="width:${(vocabState.gameTimeLeftMs / 5000) * 100}%; transition:none;"></div>
        </div>

        <p style="font-size:1.12rem; font-weight:700; margin:0 0 0.85rem; line-height:1.5;">
          ${esc(q.stem)}
        </p>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:0.55rem;">
          ${q.options.map(opt => {
            let border = "var(--border-subtle)";
            let bg = "transparent";
            if (fb) {
              if (opt.id === fb.correctId) {
                border = "var(--accent-jade, #5eead4)";
                bg = "rgba(94,234,212,0.16)";
              } else if (opt.id === fb.chosenId && !fb.isCorrect) {
                border = "var(--accent-seal, #e05260)";
                bg = "rgba(224,82,96,0.16)";
              }
            }
            return `
              <button type="button" class="wf5s-opt-btn" data-opt="${opt.id}" ${fb ? "disabled" : ""} style="padding:0.75rem 0.9rem; border-radius:10px; border:2px solid ${border}; background:${bg}; color:inherit; font-size:0.96rem; text-align:left; cursor:${fb ? "default" : "pointer"};">
                <strong>${opt.id}.</strong> ${esc(opt.text)}
              </button>
            `;
          }).join("")}
        </div>

        ${fb ? `
          <div class="remarks-box" style="margin-top:0.85rem; border-left:3px solid ${fb.isCorrect ? "var(--accent-jade)" : "var(--accent-seal)"};">
            <strong>${fb.isCorrect ? "✅ Chính xác!" : fb.timedOut ? "⏰ Hết 5 giây!" : "❌ Chưa đúng!"}</strong>
            Cần: <strong>${esc(fb.targetPos)}</strong> → <strong>${esc(fb.correctId)}. ${esc(fb.correctText)}</strong>
            <div class="muted" style="font-size:0.84rem; margin-top:0.2rem;">💡 ${esc(fb.tip)}</div>
            <div style="margin-top:0.65rem;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-wf5s-next">
                ${vocabState.gameIdx + 1 >= vocabState.gameQuestions.length ? "Xem kết quả" : "Câu tiếp theo →"}
              </button>
            </div>
          </div>
        ` : ""}
      </section>
    `;

    subRoot.querySelectorAll(".wf5s-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => handleWordForm5sAnswer(btn.dataset.opt));
    });

    document.getElementById("btn-wf5s-next")?.addEventListener("click", () => {
      vocabState.gameLastFeedback = null;
      if (vocabState.gameIdx + 1 >= vocabState.gameQuestions.length) {
        vocabState.gamePhase = "done";
        renderVocabView();
      } else {
        vocabState.gameIdx += 1;
        startQuestion5sTimer();
        renderVocabView();
      }
    });
  }

  return {
    renderMockView,
    renderVocabView,
    cleanupTimers: () => {
      stopMockTimer();
      stopGameTimer();
    }
  };
}

/**
 * Compute dynamic countdown to next Jan 12 exam date & build the 3-stage TDC Daily Plan HTML
 * for the Hub dashboard.
 */
export function buildTdcRoadmapHtml({ todayCount = 0, dueCount = 0, weakCount = 0 } = {}) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Target: upcoming Jan 12 (if today is after Jan 12 of current year, target Jan 12 next year)
  let examDate = new Date(now.getFullYear(), 0, 12);
  if (todayStart > examDate) {
    examDate = new Date(now.getFullYear() + 1, 0, 12);
  }
  const daysLeft = Math.max(0, Math.round((examDate - todayStart) / (24 * 60 * 60 * 1000)));

  let stageIdx = 1;
  let stageTitle = "Chặng 1 · Tam giác ăn điểm dễ (Part 1 · 2 · 5)";
  let stageGoal = "Mục tiêu chặng: Chắc 60+ câu nền (Part 1: 8/10 · Part 2: 22/30 · Part 5: 32/40)";
  let dailyTarget = 25;
  let steps = [
    {
      badge: "Bước 1 · 2 phút",
      title: "Khởi động Game Từ Loại 5 Giây",
      desc: "Chơi 1 vòng 15 câu phản xạ đuôi từ loại để vào nhịp Part 5 (40 câu TDC).",
      href: "#vocab",
      btn: "Chơi Game 5s →"
    },
    {
      badge: `Bước 2 · 20 phút (${Math.min(todayCount, dailyTarget)}/${dailyTarget} câu)`,
      title: dueCount > 0
        ? `Ôn ${dueCount} câu đến hạn + cày Part 5 / Part 2`
        : weakCount > 0
          ? `Vá ${weakCount} câu yếu <80% + cày Part 5 / Part 2`
          : "Cày trọng tâm Part 5 (40 câu) & Part 2 (30 câu)",
      desc: "Làm trước, sai câu nào gắn thẻ Sổ lỗi 10 giây rồi xem giải thích ngay.",
      href: "#original?section=part-5",
      btn: "Luyện Part 5 →"
    },
    {
      badge: "Bước 3 · 10 phút",
      title: "Học 1 bài Trick & Nghe 10 từ Part 1",
      desc: "Ưu tiên Trick Tầng Hạ–Trung & 10 động từ hành động mô tả tranh Part 1.",
      href: "#tricks",
      btn: "Mở Trick & Tips →"
    }
  ];

  if (daysLeft <= 6) {
    stageIdx = 3;
    stageTitle = "Chặng 3 · Nước rút Thực chiến 120 phút";
    stageGoal = "Mục tiêu chặng: Giữ vững ≥ 120/200 câu, rèn sức bền 2 tiếng & quét sạch câu sai";
    dailyTarget = 30;
    steps = [
      {
        badge: "Bước 1 · Thực chiến",
        title: "Thi thử Full 120p TDC VOL 7 (2 ngày/đề)",
        desc: "Bấm giờ đúng 10-30-30-30-40-12-48, rèn kỷ luật tối đa 15p cho 40 câu Part 5.",
        href: "#mock",
        btn: "Vào phòng thi →"
      },
      {
        badge: `Bước 2 · Quét lỗ hổng (${weakCount} câu yếu)`,
        title: "Ôn sạch toàn bộ câu sai & câu yếu <80%",
        desc: "Không học dàn trải kiến thức mới — chỉ vá triệt để câu từng làm sai.",
        href: "#original",
        btn: "Ôn câu yếu →"
      },
      {
        badge: "Bước 3 · 5 phút giữ phản xạ",
        title: "1 vòng Game 5s + lướt Cẩm nang & Trick",
        desc: "Giữ tinh thần thoải mái, ngủ đủ giấc trước ngày thi 12/01.",
        href: "#vocab",
        btn: "Giữ phản xạ 5s →"
      }
    ];
  } else if (daysLeft <= 14) {
    stageIdx = 2;
    stageTitle = "Chặng 2 · Tăng tốc Part 6–7 & Nghe Part 3–4";
    stageGoal = "Mục tiêu chặng: Kéo Part 6 (8/12) + Part 7 (27/48) + Nghe Part 3–4 (27/60)";
    dailyTarget = 25;
    steps = [
      {
        badge: "Bước 1 · 5 phút",
        title: "Game 5s + 1 chủ đề từ vựng TDC",
        desc: "Giữ phản xạ Part 5 và nạp thêm từ vựng Văn phòng / Hợp đồng / Sân bay.",
        href: "#vocab",
        btn: "Mở Từ vựng & 5s →"
      },
      {
        badge: `Bước 2 · 20 phút (${Math.min(todayCount, dailyTarget)}/${dailyTarget} câu)`,
        title: "Luyện quét từ khóa Part 7 & 3 Vùng Nghe Part 3–4",
        desc: "Đọc câu hỏi trước khi đọc đoạn văn; bật nghe mù Part 3–4 rồi soi bẫy đổi ý.",
        href: "#original?section=part-7",
        btn: "Luyện Part 7 →"
      },
      {
        badge: "Bước 3 · 30 phút (2–3 lần/tuần)",
        title: "Làm Mini Test TDC 50 câu hoặc Full Reading 75p",
        desc: "Kiểm tra tiến độ so với mốc an toàn 120/200 để biết Part nào cần đẩy thêm.",
        href: "#mock",
        btn: "Thi Mini Test →"
      }
    ];
  }

  const countdownLabel = daysLeft === 0
    ? "🔥 Hôm nay thi 12/01 — Tự tin chiến thắng!"
    : `⏳ Còn ${daysLeft} ngày tới ngày thi 12/01`;

  return `
    <section class="card" id="hub-tdc-roadmap" aria-label="Lộ trình ôn thi TDC tới ngày 12/01">
      <div class="toolbar" style="margin-bottom:0.55rem;">
        <div>
          <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.2rem;">
            <span class="badge badge-jade">${esc(countdownLabel)}</span>
            <span class="badge">Mục tiêu: ≥ 120/200 TDC VOL 7</span>
          </div>
          <h2 style="margin:0; font-size:1.08rem;">🎯 ${esc(stageTitle)}</h2>
          <p class="muted" style="margin:0.18rem 0 0; font-size:0.84rem;">${esc(stageGoal)}</p>
        </div>
        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
          <span class="badge ${stageIdx === 1 ? "badge-jade" : ""}" style="${stageIdx === 1 ? "font-weight:700;" : "opacity:0.65;"}">Chặng 1 (21–28/12)</span>
          <span class="badge ${stageIdx === 2 ? "badge-jade" : ""}" style="${stageIdx === 2 ? "font-weight:700;" : "opacity:0.65;"}">Chặng 2 (29/12–05/01)</span>
          <span class="badge ${stageIdx === 3 ? "badge-jade" : ""}" style="${stageIdx === 3 ? "font-weight:700;" : "opacity:0.65;"}">Chặng 3 (06–12/01)</span>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:0.65rem; margin-top:0.65rem;">
        ${steps.map(st => `
          <div style="padding:0.75rem 0.85rem; border-radius:12px; border:1px solid var(--border-subtle); background:rgba(128,128,128,0.06); display:flex; flex-direction:column; justify-content:space-between; gap:0.55rem;">
            <div>
              <span class="badge" style="font-size:0.74rem; margin-bottom:0.35rem; display:inline-block;">${esc(st.badge)}</span>
              <div style="font-weight:700; font-size:0.93rem; margin-bottom:0.2rem;">${esc(st.title)}</div>
              <div class="muted" style="font-size:0.81rem; line-height:1.45;">${esc(st.desc)}</div>
            </div>
            <div>
              <a href="${st.href}" class="btn btn-secondary btn-sm">${esc(st.btn)}</a>
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

