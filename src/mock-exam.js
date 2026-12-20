/**
 * Full 120-minute Mock Exam Engine for Ôn Tiếng Anh Tu Tiên:
 * - Preset 1: TDC VOL 7 / VOL 9 (10-30-30-30-40-12-48 = 200 câu · 120 phút · Mục tiêu 120/200)
 * - Preset 2: TOEIC Hiện hành (6-25-39-30-30-16-54 = 200 câu · 120 phút)
 * - Preset 3: Mini Test TDC nhanh (50 câu · 30 phút)
 * - Custom: Tùy chỉnh số câu từng Part 1–7 và tổng thời gian
 */

export const MOCK_PARTS = [
  { id: "part-1", label: "Part 1", desc: "Mô tả tranh", skill: "listening" },
  { id: "part-2", label: "Part 2", desc: "Hỏi đáp", skill: "listening" },
  { id: "part-3", label: "Part 3", desc: "Hội thoại", skill: "listening" },
  { id: "part-4", label: "Part 4", desc: "Bài nói ngắn", skill: "listening" },
  { id: "part-5", label: "Part 5", desc: "Hoàn thành câu", skill: "reading" },
  { id: "part-6", label: "Part 6", desc: "Hoàn thành đoạn văn", skill: "reading" },
  { id: "part-7", label: "Part 7", desc: "Đọc hiểu", skill: "reading" }
];

export const MOCK_PRESETS = {
  "tdc-vol7": {
    id: "tdc-vol7",
    name: "TDC VOL 7 / VOL 9 (Chuẩn đầu ra)",
    badge: "⭐ Khuyên dùng cho TDC",
    description: "Cấu trúc chuẩn tài liệu ôn thi Trường CĐ Công nghệ Thủ Đức: 40 câu Part 5, 10 câu Part 1, 30 câu Part 2.",
    durationMinutes: 120,
    counts: { "part-1": 10, "part-2": 30, "part-3": 30, "part-4": 30, "part-5": 40, "part-6": 12, "part-7": 48 },
    targets: { "part-1": 8, "part-2": 20, "part-3": 14, "part-4": 13, "part-5": 30, "part-6": 8, "part-7": 27 }
  },
  "toeic-modern": {
    id: "toeic-modern",
    name: "TOEIC Hiện hành (Format mới)",
    badge: "IIG / ETS Mới",
    description: "Cấu trúc TOEIC quốc tế hiện hành: 6-25-39-30-30-16-54 (200 câu · 120 phút).",
    durationMinutes: 120,
    counts: { "part-1": 6, "part-2": 25, "part-3": 39, "part-4": 30, "part-5": 30, "part-6": 16, "part-7": 54 },
    targets: { "part-1": 5, "part-2": 17, "part-3": 19, "part-4": 13, "part-5": 23, "part-6": 11, "part-7": 32 }
  },
  "tdc-mini": {
    id: "tdc-mini",
    name: "Mini Test TDC Nhanh (50 câu)",
    badge: "⚡ 30 phút",
    description: "Đề rút gọn 1/4 đúng tỷ lệ TDC VOL 7 — luyện cảm giác phòng thi nhanh trong 30 phút.",
    durationMinutes: 30,
    counts: { "part-1": 3, "part-2": 8, "part-3": 6, "part-4": 6, "part-5": 12, "part-6": 3, "part-7": 12 },
    targets: { "part-1": 2, "part-2": 5, "part-3": 3, "part-4": 3, "part-5": 9, "part-6": 2, "part-7": 6 }
  },
  "tdc-reading": {
    id: "tdc-reading",
    name: "Full Reading TDC (100 câu · 75p)",
    badge: "📖 40-12-48",
    description: "Chuyên luyện tốc độ 75 phút Reading chuẩn TDC: 40 câu Part 5 + 12 câu Part 6 + 48 câu Part 7.",
    durationMinutes: 75,
    counts: { "part-1": 0, "part-2": 0, "part-3": 0, "part-4": 0, "part-5": 40, "part-6": 12, "part-7": 48 },
    targets: { "part-1": 0, "part-2": 0, "part-3": 0, "part-4": 0, "part-5": 30, "part-6": 8, "part-7": 27 }
  }
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Build an ordered mock exam question list preserving passage grouping
 * for Part 3, 4, 6, 7 so questions sharing a passage always stay together.
 */
export function buildMockExamQuestions(eligibleOriginals, counts) {
  const result = [];
  const groupedParts = new Set(["part-3", "part-4", "part-6", "part-7"]);

  for (const part of MOCK_PARTS) {
    const need = Math.max(0, Number(counts[part.id]) || 0);
    if (need === 0) continue;

    const pool = eligibleOriginals.filter(q => q.sectionId === part.id);
    if (pool.length === 0) continue;

    let picked = [];
    if (groupedParts.has(part.id)) {
      const byPassage = new Map();
      const standalone = [];
      for (const q of pool) {
        if (q.passageId) {
          if (!byPassage.has(q.passageId)) byPassage.set(q.passageId, []);
          byPassage.get(q.passageId).push(q);
        } else {
          standalone.push(q);
        }
      }
      const groups = shuffle(Array.from(byPassage.values())).map(g =>
        g.sort((a, b) => (a.questionNumber || 0) - (b.questionNumber || 0))
      );
      for (const g of groups) {
        if (picked.length >= need) break;
        for (const q of g) {
          if (picked.length < need) picked.push(q);
        }
      }
      if (picked.length < need && standalone.length > 0) {
        for (const q of shuffle(standalone)) {
          if (picked.length < need) picked.push(q);
        }
      }
    } else {
      picked = shuffle(pool).slice(0, need);
    }

    for (const q of picked) {
      result.push({
        examIndex: result.length + 1,
        sectionId: part.id,
        question: q
      });
    }
  }

  return result;
}

/**
 * Estimate standard TOEIC score (5–495 per section, 10–990 total) from raw correct ratio.
 */
export function estimateToeicScore(correct, total) {
  if (total <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, correct / total));
  const raw = Math.round((5 + ratio * 490) / 5) * 5;
  return Math.max(5, Math.min(495, raw));
}

export function gradeMockExam(items, answers, presetTargets = null) {
  const byPart = {};
  for (const p of MOCK_PARTS) {
    byPart[p.id] = {
      id: p.id,
      label: p.label,
      desc: p.desc,
      skill: p.skill,
      total: 0,
      answered: 0,
      correct: 0,
      wrong: 0,
      target: presetTargets ? (presetTargets[p.id] || 0) : 0
    };
  }

  let totalCorrect = 0;
  let totalAnswered = 0;
  let listenCorrect = 0;
  let listenTotal = 0;
  let readCorrect = 0;
  let readTotal = 0;

  const details = items.map(item => {
    const q = item.question;
    const chosen = answers[item.examIndex] || null;
    const correctId = q.correctOptionId || q.suggestedOptionId || "A";
    const isCorrect = Boolean(chosen && chosen === correctId);

    const bucket = byPart[item.sectionId];
    if (bucket) {
      bucket.total += 1;
      if (chosen) bucket.answered += 1;
      if (isCorrect) bucket.correct += 1;
      else bucket.wrong += 1;
    }

    if (chosen) totalAnswered += 1;
    if (isCorrect) totalCorrect += 1;

    if (bucket?.skill === "listening") {
      listenTotal += 1;
      if (isCorrect) listenCorrect += 1;
    } else {
      readTotal += 1;
      if (isCorrect) readCorrect += 1;
    }

    return {
      examIndex: item.examIndex,
      sectionId: item.sectionId,
      question: q,
      chosen,
      correctId,
      isCorrect
    };
  });

  // Compute proportional target if custom
  for (const p of MOCK_PARTS) {
    const b = byPart[p.id];
    if (b.total > 0 && !presetTargets) {
      b.target = Math.ceil(b.total * 0.6);
    }
  }

  const totalQuestions = items.length;
  const targetTotal = Object.values(byPart).reduce((s, b) => s + (b.total > 0 ? b.target : 0), 0);
  const listenScore = listenTotal > 0 ? estimateToeicScore(listenCorrect, listenTotal) : 0;
  const readScore = readTotal > 0 ? estimateToeicScore(readCorrect, readTotal) : 0;

  return {
    totalQuestions,
    totalAnswered,
    totalCorrect,
    totalWrong: totalQuestions - totalCorrect,
    accuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 1000) / 10 : 0,
    targetTotal,
    passedTarget: totalCorrect >= targetTotal,
    listenCorrect,
    listenTotal,
    listenScore,
    readCorrect,
    readTotal,
    readScore,
    estimatedTotalScore: listenScore + readScore,
    byPart,
    details
  };
}

export function formatCountdown(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
