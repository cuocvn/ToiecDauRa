/**
 * Cultivation Analytics for Module 5:
 * - Linh Khí (M5.2): lockedCount / totalEligible * 100%
 * - Giám Định Linh Căn (M5.3): evaluated after 5 original attempts in current cycle
 * - Phân tích 10 Đại Cảnh Giới × 10 Tầng & 10 lần gần nhất + Nhận xét tự động
 */
import { REALMS, getRealm } from "./realms.js";

export const LINH_CAN_MIN_ATTEMPTS = 5;
export const WEAK_ACCURACY_THRESHOLD = 80;

export const LINH_CAN_TIERS = [
  { name: "Hỗn Độn Thần Căn",     minAccuracy: 95, maxAvgSec: 15, badgeClass: "linhcan-god" },
  { name: "Thiên Linh Căn",       minAccuracy: 85, maxAvgSec: 20, badgeClass: "linhcan-heaven" },
  { name: "Song Linh Căn",        minAccuracy: 75, maxAvgSec: 25, badgeClass: "linhcan-dual" },
  { name: "Ngũ Hành Tạp Linh Căn", minAccuracy: 60, maxAvgSec: 35, badgeClass: "linhcan-five" },
  { name: "Phế Linh Căn",         minAccuracy: 0,  maxAvgSec: Infinity, badgeClass: "linhcan-base" }
];

export function computeLinhKhi(eligibleQuestionIds, store) {
  const eligibleCount = eligibleQuestionIds.length;
  if (eligibleCount === 0) {
    return {
      eligibleCount: 0,
      lockedCount: 0,
      percent: 0,
      displayText: "Chưa có dữ liệu",
      isAscended: false
    };
  }
  const lockedCount = store.getLockedCount(eligibleQuestionIds);
  const percent = Math.round((lockedCount / eligibleCount) * 1000) / 10;
  return {
    eligibleCount,
    lockedCount,
    percent,
    displayText: `${percent.toFixed(1)}%`,
    isAscended: lockedCount === eligibleCount
  };
}

export function evaluateLinhCan(attempts, cycleId) {
  const cycleOrigAttempts = (attempts || []).filter(
    a => a.appType === "original" && (a.cycleId || 1) === cycleId
  );
  const count = cycleOrigAttempts.length;
  if (count < LINH_CAN_MIN_ATTEMPTS) {
    return {
      ready: false,
      count,
      required: LINH_CAN_MIN_ATTEMPTS,
      accuracy: null,
      avgSeconds: null,
      tier: null
    };
  }

  const correct = cycleOrigAttempts.filter(a => a.isCorrect).length;
  const accuracy = Math.round((correct / count) * 1000) / 10;
  const totalSec = cycleOrigAttempts.reduce((sum, a) => sum + (Number(a.durationSeconds) || 0), 0);
  const avgSeconds = Math.round((totalSec / count) * 10) / 10;

  let matched = LINH_CAN_TIERS[LINH_CAN_TIERS.length - 1];
  for (const tier of LINH_CAN_TIERS) {
    if (accuracy >= tier.minAccuracy && avgSeconds <= tier.maxAvgSec) {
      matched = tier;
      break;
    }
  }

  return {
    ready: true,
    count,
    required: LINH_CAN_MIN_ATTEMPTS,
    accuracy,
    avgSeconds,
    tier: matched
  };
}

/**
 * Analyze all 542 original questions across:
 * - 10 Major Realms (Phàm Nhân + Luyện Khí .. Đại La Kim Tiên)
 * - Last-10-attempts accuracy per question (< 80% weak, 80-99% solid, 100% perfect)
 * - Per-section weakness breakdown + actionable Vietnamese remarks
 */
export function analyzeOriginalCultivation(eligibleQuestions, store) {
  const realmDist = REALMS.map(r => ({
    majorIndex: r.level,
    name: r.name,
    bg: r.bg,
    fg: r.fg,
    border: r.border,
    count: 0
  }));

  const sectionStats = new Map();
  let practicedCount = 0;
  let weakUnder80Count = 0;
  let solid80To99Count = 0;
  let perfect100Count = 0;
  let sumRecentAcc = 0;
  let sumLevels = 0;
  let highestLevel = 0;

  for (const q of eligibleQuestions || []) {
    const st = store.getOriginalQuestionState(q.id);
    const r = getRealm(st.streak);
    if (realmDist[r.majorIndex]) {
      realmDist[r.majorIndex].count += 1;
    }
    sumLevels += r.totalLevel;
    if (r.totalLevel > highestLevel) highestLevel = r.totalLevel;

    if (!sectionStats.has(q.sectionId)) {
      sectionStats.set(q.sectionId, { sectionId: q.sectionId, total: 0, practiced: 0, weak: 0, accSum: 0 });
    }
    const sec = sectionStats.get(q.sectionId);
    sec.total += 1;

    if (st.recentCount > 0) {
      practicedCount += 1;
      sec.practiced += 1;
      sec.accSum += st.recentAccuracy;
      sumRecentAcc += st.recentAccuracy;

      if (st.recentAccuracy < WEAK_ACCURACY_THRESHOLD) {
        weakUnder80Count += 1;
        sec.weak += 1;
      } else if (st.recentAccuracy >= 100) {
        perfect100Count += 1;
      } else {
        solid80To99Count += 1;
      }
    }
  }

  const totalQuestions = (eligibleQuestions || []).length;
  const overallRecentAccuracy = practicedCount > 0
    ? Math.round((sumRecentAcc / practicedCount) * 10) / 10
    : null;
  const avgLevel = totalQuestions > 0 ? Math.round((sumLevels / totalQuestions) * 10) / 10 : 0;

  const sectionRows = Array.from(sectionStats.values()).map(s => ({
    ...s,
    avgAccuracy: s.practiced > 0 ? Math.round((s.accSum / s.practiced) * 10) / 10 : null
  }));

  const weakestSection = sectionRows
    .filter(s => s.weak > 0)
    .sort((a, b) => b.weak - a.weak || (a.avgAccuracy ?? 100) - (b.avgAccuracy ?? 100))[0] || null;

  const remarks = [];
  if (practicedCount === 0) {
    remarks.push("Bạn chưa tu luyện câu nào trong bộ 542 câu. Hãy bắt đầu với chế độ Luyện Công (20 câu/lượt) để khởi đầu Luyện Khí Tầng 1!");
  } else {
    const coveragePct = Math.round((practicedCount / Math.max(1, totalQuestions)) * 1000) / 10;
    const highestRealm = getRealm(highestLevel);
    remarks.push(`Đã chạm tới ${practicedCount}/${totalQuestions} câu (${coveragePct}%). Cảnh giới cao nhất hiện đạt: ${highestRealm.fullLabel}.`);

    if (overallRecentAccuracy >= 90) {
      remarks.push(`Độ ổn định 10 lần gần nhất rất xuất sắc (${overallRecentAccuracy}%). Bạn đang giữ phong độ cao để đột phá các đại cảnh giới tiếp theo.`);
    } else if (overallRecentAccuracy >= 80) {
      remarks.push(`Độ chính xác trung bình 10 lần gần nhất đạt ${overallRecentAccuracy}% (tốt). Hãy tiếp tục duy trì và vá nốt các câu hay sai để lên Trúc Cơ / Kim Đan.`);
    } else {
      remarks.push(`Độ chính xác trung bình 10 lần gần nhất mới đạt ${overallRecentAccuracy}% (<80%). Nên ưu tiên chế độ "Ôn câu yếu (<80%)" trước khi mở rộng thêm câu mới.`);
    }

    if (weakUnder80Count > 0) {
      const partHint = weakestSection ? ` (tập trung nhiều nhất ở ${weakestSection.sectionId.toUpperCase()} với ${weakestSection.weak} câu)` : "";
      remarks.push(`Hiện có ${weakUnder80Count} câu có tỷ lệ đúng 10 lần gần nhất dưới 80%${partHint} — bấm nút "Ôn ngay câu yếu (<80%)" để kéo toàn bộ lên trên 80%!`);
    } else {
      remarks.push("Tuyệt vời! Toàn bộ các câu bạn đã làm đều đang giữ tỷ lệ đúng 10 lần gần nhất ≥ 80% — không có câu yếu tồn đọng.");
    }
  }

  return {
    totalQuestions,
    practicedCount,
    unseenCount: totalQuestions - practicedCount,
    weakUnder80Count,
    solid80To99Count,
    perfect100Count,
    overallRecentAccuracy,
    avgLevel,
    highestLevel,
    realmDist,
    sectionRows,
    weakestSection,
    remarks
  };
}
