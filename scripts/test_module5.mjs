import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore, createSubmissionKey } from "../src/store.js";
import { computeLinhKhi, evaluateLinhCan } from "../src/cultivation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const qBank = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "question-bank.json"), "utf8"));
const eligible = qBank.questions.filter(q => q.eligibleForPractice);
const eligibleIds = eligible.map(q => q.id);

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v))
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Linh Khí empty & partial calculation (M5.2)
test("Linh Khí handles empty bank and uses full eligible denominator (542)", () => {
  const store = createStore(createMemoryStorage());
  assert.equal(computeLinhKhi([], store).displayText, "Chưa có dữ liệu");
  const lk0 = computeLinhKhi(eligibleIds, store);
  assert.equal(lk0.eligibleCount, 542);
  assert.equal(lk0.lockedCount, 0);
  assert.equal(lk0.displayText, "0.0%");
  assert.equal(lk0.isAscended, false);
});

// 2. Giám Định Linh Căn threshold (5 original attempts in current cycle) and all 5 tiers (M5.3)
test("Giám Định Linh Căn requires 5 original attempts in current cycle and evaluates all 5 tiers top-down", () => {
  const mkAttempt = (ok, sec, appType = "original", cycleId = 1) => ({
    appType, isCorrect: ok, durationSeconds: sec, cycleId
  });

  // 4 original + 10 variant -> still not ready!
  const underThreshold = [
    mkAttempt(true, 10), mkAttempt(true, 10), mkAttempt(true, 10), mkAttempt(true, 10),
    mkAttempt(true, 5, "variant"), mkAttempt(true, 5, "variant")
  ];
  assert.equal(evaluateLinhCan(underThreshold, 1).ready, false);
  assert.equal(evaluateLinhCan(underThreshold, 1).count, 4);

  // Hỗn Độn Thần Căn: >= 95% & <= 15s (5/5 = 100%, avg 12s)
  const god = Array.from({ length: 5 }, () => mkAttempt(true, 12));
  assert.equal(evaluateLinhCan(god, 1).tier.name, "Hỗn Độn Thần Căn");

  // Thiên Linh Căn: >= 85% & <= 20s (9/10 = 90%, avg 18s)
  const heaven = [...Array.from({ length: 9 }, () => mkAttempt(true, 18)), mkAttempt(false, 18)];
  assert.equal(evaluateLinhCan(heaven, 1).tier.name, "Thiên Linh Căn");

  // Song Linh Căn: >= 75% & <= 25s (4/5 = 80%, avg 22s)
  const dual = [...Array.from({ length: 4 }, () => mkAttempt(true, 22)), mkAttempt(false, 22)];
  assert.equal(evaluateLinhCan(dual, 1).tier.name, "Song Linh Căn");

  // Ngũ Hành Tạp Linh Căn: >= 60% & <= 35s (3/5 = 60%, avg 30s)
  const five = [...Array.from({ length: 3 }, () => mkAttempt(true, 30)), mkAttempt(false, 30), mkAttempt(false, 30)];
  assert.equal(evaluateLinhCan(five, 1).tier.name, "Ngũ Hành Tạp Linh Căn");

  // Phế Linh Căn: 100% accuracy but slow (40s avg > 35s)
  const slow = Array.from({ length: 5 }, () => mkAttempt(true, 40));
  assert.equal(evaluateLinhCan(slow, 1).tier.name, "Phế Linh Căn");

  // Phế Linh Căn: fast (10s) but low accuracy (40% < 60%)
  const lowAcc = [mkAttempt(true, 10), mkAttempt(true, 10), mkAttempt(false, 10), mkAttempt(false, 10), mkAttempt(false, 10)];
  assert.equal(evaluateLinhCan(lowAcc, 1).tier.name, "Phế Linh Căn");
});

// 3. Full Ascension 100% -> Popup once per cycle -> Luân Hồi Trùng Sinh preserving history (M5.4 & M5.5)
test("Locking all 143 questions triggers 100% Ascension once per cycle; Luân Hồi resets realms but keeps history & variants", () => {
  const storage = createMemoryStorage();
  const store = createStore(storage);

  // Add 1 variant attempt first
  store.recordSubmission({
    submissionKey: createSubmissionKey("variant", "var-p5-pr1-q101-1", "v1"),
    appType: "variant",
    questionId: "var-p5-pr1-q101-1",
    sourceQuestionId: "p5-pr1-q101",
    sectionId: "part-5",
    selectedOptionId: "C",
    isCorrect: true,
    durationSeconds: 11,
    usedHint: false
  });

  // Lock 142 questions at level 10
  for (let i = 0; i < eligible.length - 1; i++) {
    const q = eligible[i];
    for (let s = 1; s <= 10; s++) {
      store.recordSubmission({
        submissionKey: createSubmissionKey("original", q.id, `l_${s}`),
        appType: "original",
        questionId: q.id,
        sectionId: q.sectionId,
        selectedOptionId: q.correctOptionId,
        isCorrect: true,
        durationSeconds: 10
      });
    }
  }
  assert.equal(computeLinhKhi(eligibleIds, store).isAscended, false);

  // Lock the final 143rd question!
  const lastQ = eligible[eligible.length - 1];
  for (let s = 1; s <= 10; s++) {
    store.recordSubmission({
      submissionKey: createSubmissionKey("original", lastQ.id, `l_${s}`),
      appType: "original",
      questionId: lastQ.id,
      sectionId: lastQ.sectionId,
      selectedOptionId: lastQ.correctOptionId,
      isCorrect: true,
      durationSeconds: 10
    });
  }

  const lk100 = computeLinhKhi(eligibleIds, store);
  assert.equal(lk100.lockedCount, 542);
  assert.equal(lk100.displayText, "100.0%");
  assert.equal(lk100.isAscended, true);
  assert.equal(store.hasShownAscensionPopup(1), false);

  // Popup opens once -> mark shown -> reload -> must NOT open again in cycle 1
  store.markAscensionPopupShown(1);
  const reloaded1 = createStore(storage);
  assert.equal(reloaded1.hasShownAscensionPopup(1), true);
  assert.equal(computeLinhKhi(eligibleIds, reloaded1).isAscended, true);
  assert.equal(evaluateLinhCan(reloaded1.getState().attempts, 1).tier.name, "Hỗn Độn Thần Căn");

  const attemptsBeforeReinc = reloaded1.getState().attempts.length;
  const studyTimeBeforeReinc = reloaded1.getTotalStudySeconds();

  // Execute Luân Hồi Trùng Sinh!
  const newCycle = reloaded1.reincarnate();
  assert.equal(newCycle, 2);

  // Reload again to verify persistence
  const reloaded2 = createStore(storage);
  assert.equal(reloaded2.getState().cycleId, 2);
  const lkAfter = computeLinhKhi(eligibleIds, reloaded2);
  assert.equal(lkAfter.lockedCount, 0);
  assert.equal(lkAfter.displayText, "0.0%");
  assert.equal(lkAfter.isAscended, false);

  // Original states reset streak/locked to 0/false, but history & variant stats preserved!
  assert.equal(reloaded2.getOriginalQuestionState(lastQ.id).streak, 0);
  assert.equal(reloaded2.getOriginalQuestionState(lastQ.id).locked, false);
  assert.equal(reloaded2.getState().attempts.length, attemptsBeforeReinc);
  assert.equal(reloaded2.getTotalStudySeconds(), studyTimeBeforeReinc);
  assert.equal(reloaded2.getAppStats("variant").correct, 1);
  assert.equal(reloaded2.getVariantQuestionState("var-p5-pr1-q101-1").totalCorrect, 1);

  // Linh Căn in cycle 2 waits for 5 new original attempts!
  const lcCycle2 = evaluateLinhCan(reloaded2.getState().attempts, 2);
  assert.equal(lcCycle2.ready, false);
  assert.equal(lcCycle2.count, 0);
});

console.log(`\nALL ${passed} MODULE 5 TESTS PASSED.`);
