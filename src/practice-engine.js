/**
 * Practice Engine for Module 3 — App Luyện đề gốc.
 * Pure functions for filtering, weighted sampling (M3.1), Breakthrough/Custom/Weak(<80%) modes,
 * and safe option shuffling (M3.5).
 */
import { MAX_REALM_LEVEL, getRealm } from "./realms.js";

export function getQuestionWeight(streak = 0) {
  const lvl = Math.max(0, Math.min(MAX_REALM_LEVEL, Number(streak) || 0));
  return lvl >= MAX_REALM_LEVEL ? 0.2 : Math.max(1, MAX_REALM_LEVEL - lvl);
}

export function shuffleArray(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Weighted sampling without replacement (M3.1 Luyện Công).
 */
export function pickWeightedWithoutReplacement(pool, maxCount, weightFn, rng = Math.random) {
  const remaining = [...pool];
  const limit = Math.min(maxCount, remaining.length);
  const selected = [];

  for (let k = 0; k < limit; k++) {
    const weights = remaining.map(item => Math.max(0.0001, Number(weightFn(item)) || 0.0001));
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    let r = rng() * totalWeight;
    let chosenIdx = remaining.length - 1;
    for (let i = 0; i < remaining.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        chosenIdx = i;
        break;
      }
    }
    selected.push(remaining[chosenIdx]);
    remaining.splice(chosenIdx, 1);
  }
  return selected;
}

export function filterOriginalQuestions(eligibleQuestions, store, { sectionId = "all", realmFilter = "all" } = {}) {
  return eligibleQuestions.filter(q => {
    if (sectionId && sectionId !== "all" && q.sectionId !== sectionId) {
      return false;
    }
    if (!realmFilter || realmFilter === "all") return true;

    const st = store.getOriginalQuestionState(q.id);
    if (realmFilter === "srs_due") {
      return typeof st.nextReviewAt === "number" && st.nextReviewAt <= Date.now();
    }
    if (realmFilter === "weak_80") {
      return st.recentCount > 0 && st.recentAccuracy < 80;
    }
    if (realmFilter === "unlocked") return !st.locked && st.streak < MAX_REALM_LEVEL;
    if (realmFilter === "locked") return st.locked || st.streak >= MAX_REALM_LEVEL;

    const exactMajor = Number(realmFilter);
    if (Number.isInteger(exactMajor) && exactMajor >= 0 && exactMajor <= 10) {
      return getRealm(st.streak).majorIndex === exactMajor;
    }
    return true;
  });
}

/**
 * Build a session queue for Luyện đề gốc (M3.1 & M3.2).
 * modes:
 * - "luyen_cong": up to 20 unique questions, weighted by (100 - streak) and 0.2 for locked 100.
 * - "on_cau_yeu": all practiced questions with last-10 accuracy < 80%, sorted lowest accuracy first.
 * - "dot_pha": all unlocked questions (streak < 100) in section scope.
 * - "tuy_chon": section + major-realm/weak filter + countLimit (10 | 20 | 50 | "all").
 */
export function buildOriginalSession(
  eligibleQuestions,
  store,
  {
    mode = "luyen_cong",
    sectionId = "all",
    realmFilter = "all",
    countLimit = 20,
    rng = Math.random
  } = {}
) {
  if (mode === "luyen_cong") {
    const pool = filterOriginalQuestions(eligibleQuestions, store, { sectionId, realmFilter: "all" });
    return pickWeightedWithoutReplacement(
      pool,
      20,
      q => getQuestionWeight(store.getOriginalQuestionState(q.id).streak),
      rng
    );
  }

  if (mode === "srs_due") {
    const pool = filterOriginalQuestions(eligibleQuestions, store, { sectionId, realmFilter: "srs_due" });
    return [...pool].sort((a, b) => {
      const sa = store.getOriginalQuestionState(a.id);
      const sb = store.getOriginalQuestionState(b.id);
      return (sa.nextReviewAt || 0) - (sb.nextReviewAt || 0) || (sa.recentAccuracy ?? 0) - (sb.recentAccuracy ?? 0);
    });
  }

  if (mode === "on_cau_yeu") {
    const pool = filterOriginalQuestions(eligibleQuestions, store, { sectionId, realmFilter: "weak_80" });
    return [...pool].sort((a, b) => {
      const sa = store.getOriginalQuestionState(a.id);
      const sb = store.getOriginalQuestionState(b.id);
      return (sa.recentAccuracy ?? 0) - (sb.recentAccuracy ?? 0) || sa.streak - sb.streak;
    });
  }

  if (mode === "dot_pha") {
    const pool = filterOriginalQuestions(eligibleQuestions, store, { sectionId, realmFilter: "unlocked" });
    return shuffleArray(pool, rng);
  }

  // "tuy_chon"
  const pool = filterOriginalQuestions(eligibleQuestions, store, { sectionId, realmFilter });
  const shuffled = shuffleArray(pool, rng);
  if (countLimit === "all") return shuffled;
  const numericLimit = Number(countLimit);
  if (!Number.isFinite(numericLimit) || numericLimit <= 0) return shuffled;
  return shuffled.slice(0, Math.min(numericLimit, shuffled.length));
}

/**
 * Prepare display options with safe shuffling (M3.5).
 * Preserves original order when shuffleSafe === false (e.g., [1]..[4] or "Both A and B").
 * Grading always checks option.id === question.correctOptionId.
 */
export function prepareDisplayOptions(question, rng = Math.random) {
  if (!question || !Array.isArray(question.options)) return [];
  if (question.shuffleSafe === false) {
    return question.options.map(opt => ({ ...opt }));
  }
  return shuffleArray(question.options.map(opt => ({ ...opt })), rng);
}

export function gradeOption(question, selectedOptionId) {
  return Boolean(question && selectedOptionId && selectedOptionId === question.correctOptionId);
}

/**
 * Build a session queue for Luyện dạng mới (M4.3):
 * - Filter by sectionId ("all" or specific section)
 * - No duplicate variants in a session
 * - Prioritize unseen variants first, then previously wrong variants (latest wrong first),
 *   then previously correct variants.
 * - countLimit: 10 or "all"
 */
export function buildVariantSession(
  verifiedVariants,
  store,
  { sectionId = "all", countLimit = 10, rng = Math.random } = {}
) {
  const pool = verifiedVariants.filter(v => {
    if (sectionId && sectionId !== "all" && v.sectionId !== sectionId) return false;
    return true;
  });

  const unseen = [];
  const lastWrong = [];
  const everWrong = [];
  const cleanCorrect = [];

  for (const v of pool) {
    const st = store.getVariantQuestionState(v.id);
    const total = (st.totalCorrect || 0) + (st.totalWrong || 0);
    if (total === 0) {
      unseen.push(v);
    } else if (st.lastResult === "wrong") {
      lastWrong.push(v);
    } else if ((st.totalWrong || 0) > 0) {
      everWrong.push(v);
    } else {
      cleanCorrect.push(v);
    }
  }

  const ordered = [
    ...shuffleArray(unseen, rng),
    ...shuffleArray(lastWrong, rng),
    ...shuffleArray(everWrong, rng),
    ...shuffleArray(cleanCorrect, rng)
  ];

  if (countLimit === "all") return ordered;
  const numericLimit = Number(countLimit);
  if (!Number.isFinite(numericLimit) || numericLimit <= 0) return ordered;
  return ordered.slice(0, Math.min(numericLimit, ordered.length));
}

export function getVariantsForSource(verifiedVariants, sourceQuestionId) {
  return verifiedVariants.filter(v => v.sourceQuestionId === sourceQuestionId);
}
