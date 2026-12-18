import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore, createSubmissionKey } from "../src/store.js";
import { REALMS, getRealm } from "../src/realms.js";
import {
  getQuestionWeight,
  buildOriginalSession,
  prepareDisplayOptions,
  gradeOption
} from "../src/practice-engine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bank = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "question-bank.json"), "utf8"));
const eligible = bank.questions.filter(q => q.eligibleForPractice);
const passageMap = new Map(bank.passages.map(p => [p.id, p]));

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

// 1. All 542 real eligible questions have hints, explanations, and linked passages
test("All 542 eligible questions have non-empty hints, explanations, and valid passages", () => {
  assert.equal(eligible.length, 542);
  for (const q of eligible) {
    assert.ok(q.hint && q.hint.trim().length >= 15, `Missing hint on ${q.id}`);
    assert.ok(q.explanation && q.explanation.trim().length >= 15, `Missing explanation on ${q.id}`);
    assert.ok(!/\([ABCD]\)/i.test(q.hint), `Letter leak in hint on ${q.id}`);
    if (q.sectionId === "part-6" || q.sectionId === "part-7") {
      assert.ok(passageMap.has(q.passageId), `Missing passage for ${q.id}`);
    }
  }
});

// 2. All 11 Realm names match SRS exactly
test("11 Cultivation Realms match SRS order and lock at level 10", () => {
  const expectedNames = [
    "Phàm Nhân", "Luyện Khí", "Trúc Cơ", "Kim Đan", "Nguyên Anh",
    "Hóa Thần", "Luyện Hư", "Hợp Thể", "Đại Thừa", "Độ Kiếp", "Đại La Kim Tiên"
  ];
  assert.deepEqual(REALMS.map(r => r.name), expectedNames);
  assert.equal(getRealm(0).name, "Phàm Nhân");
  assert.equal(getRealm(10).name, "Đại La Kim Tiên");
  assert.equal(getRealm(10).lockedIcon, "🔒");
});

// 3. Level 0 floor, climb to 10 & lock, wrong after lock, hint logging (M3.3 & M3.4)
test("Boundary levels 0 and 10, wrong after lock, and hint usage with normal streak rules", () => {
  const store = createStore(createMemoryStorage());
  const q = eligible[0]; // p5-pr1-q101

  // Wrong at level 0 -> stays 0, totalWrong = 1
  const r0 = store.recordSubmission({
    submissionKey: createSubmissionKey("original", q.id, "k0"),
    appType: "original",
    questionId: q.id,
    sectionId: q.sectionId,
    selectedOptionId: "A",
    isCorrect: false,
    durationSeconds: 5,
    usedHint: false
  });
  assert.equal(r0.questionState.streak, 0);
  assert.equal(r0.questionState.locked, false);
  assert.equal(r0.questionState.totalWrong, 1);

  // Climb 0 -> 10 (with hints on odd turns -> still earns +1)
  for (let step = 1; step <= 10; step++) {
    const r = store.recordSubmission({
      submissionKey: createSubmissionKey("original", q.id, `up_${step}`),
      appType: "original",
      questionId: q.id,
      sectionId: q.sectionId,
      selectedOptionId: q.correctOptionId,
      isCorrect: true,
      durationSeconds: 6,
      usedHint: step % 2 === 1
    });
    assert.equal(r.questionState.streak, step);
    assert.equal(r.questionState.locked, step === 10);
    assert.equal(r.attempt.usedHint, step % 2 === 1);
  }

  // Wrong AFTER locked at level 10 -> totalWrong increases, streak stays 10 & locked stays true
  const rAfterLock = store.recordSubmission({
    submissionKey: createSubmissionKey("original", q.id, "wrong_after_lock"),
    appType: "original",
    questionId: q.id,
    sectionId: q.sectionId,
    selectedOptionId: "A",
    isCorrect: false,
    durationSeconds: 8,
    usedHint: true
  });
  assert.equal(rAfterLock.questionState.streak, 10, "Streak must remain 10 after lock");
  assert.equal(rAfterLock.questionState.locked, true, "Must remain locked");
  assert.equal(rAfterLock.questionState.totalWrong, 2, "totalWrong must still increment");

  // Duplicate submission guard with real question ID
  const dup = store.recordSubmission({
    submissionKey: createSubmissionKey("original", q.id, "wrong_after_lock"),
    appType: "original",
    questionId: q.id,
    sectionId: q.sectionId,
    selectedOptionId: "A",
    isCorrect: false,
    durationSeconds: 8,
    usedHint: true
  });
  assert.equal(dup.duplicate, true);
  assert.equal(store.getOriginalQuestionState(q.id).totalWrong, 2);
});

// 4. Luyện Công weighting & count cap (M3.1)
test("Luyện Công caps at 20 unique questions, uses all when < 20, and favors low-streak weights", () => {
  assert.equal(getQuestionWeight(0), 10);
  assert.equal(getQuestionWeight(5), 5);
  assert.equal(getQuestionWeight(9), 1);
  assert.equal(getQuestionWeight(10), 0.2);

  const store = createStore(createMemoryStorage());
  const sessionAll = buildOriginalSession(eligible, store, { mode: "luyen_cong", sectionId: "all" });
  assert.equal(sessionAll.length, 20);
  assert.equal(new Set(sessionAll.map(q => q.id)).size, 20, "No duplicates in Luyện Công");

  // Pool < 20 -> returns all available
  const smallPool = eligible.slice(0, 12);
  const sessionSmall = buildOriginalSession(smallPool, store, { mode: "luyen_cong", sectionId: "all" });
  assert.equal(sessionSmall.length, 12);

  // Statistical weighting check: lock 100 questions at level 10, leave 20 at level 0
  for (let i = 0; i < 100; i++) {
    const q = eligible[i];
    for (let s = 1; s <= 10; s++) {
      store.recordSubmission({
        submissionKey: createSubmissionKey("original", q.id, `lock_${s}`),
        appType: "original",
        questionId: q.id,
        sectionId: q.sectionId,
        selectedOptionId: q.correctOptionId,
        isCorrect: true,
        durationSeconds: 3
      });
    }
  }
  const weightedSession = buildOriginalSession(eligible.slice(0, 120), store, { mode: "luyen_cong", sectionId: "all" });
  const unlockedPicked = weightedSession.filter(q => !store.getOriginalQuestionState(q.id).locked).length;
  assert.ok(unlockedPicked >= 12, `Expected majority unlocked questions picked, got ${unlockedPicked}/20`);
});

// 5. Đột Phá & Tùy Chọn filters + empty state (M3.2)
test("Đột Phá excludes locked level-10 questions; Tùy Chọn filters section, realm, and count", () => {
  const store = createStore(createMemoryStorage());
  // Lock 3 questions in part-6 (which has 32 eligible)
  const p6 = eligible.filter(q => q.sectionId === "part-6");
  for (let i = 0; i < 3; i++) {
    for (let s = 1; s <= 10; s++) {
      store.recordSubmission({
        submissionKey: createSubmissionKey("original", p6[i].id, `p6l_${s}`),
        appType: "original",
        questionId: p6[i].id,
        sectionId: "part-6",
        selectedOptionId: p6[i].correctOptionId,
        isCorrect: true,
        durationSeconds: 4
      });
    }
  }

  const dotPhaP6 = buildOriginalSession(eligible, store, { mode: "dot_pha", sectionId: "part-6" });
  assert.equal(dotPhaP6.length, 29, "Đột Phá must exclude the 3 locked questions");
  assert.ok(dotPhaP6.every(q => !store.getOriginalQuestionState(q.id).locked));

  const customLocked = buildOriginalSession(eligible, store, { mode: "tuy_chon", sectionId: "part-6", realmFilter: "locked", countLimit: 10 });
  assert.equal(customLocked.length, 3);

  const customEmpty = buildOriginalSession(eligible, store, { mode: "tuy_chon", sectionId: "part-5", realmFilter: "locked", countLimit: 10 });
  assert.equal(customEmpty.length, 0, "Empty filter must yield 0 questions");

  const customCount50 = buildOriginalSession(eligible, store, { mode: "tuy_chon", sectionId: "all", realmFilter: "all", countLimit: 50 });
  assert.equal(customCount50.length, 50);
});

// 6. Safe option shuffling & grading by stable option.id (M3.5)
test("Safe option shuffling preserves order for shuffleSafe=false and grades by stable option.id", () => {
  const unsafeQs = eligible.filter(q => q.shuffleSafe === false);
  assert.equal(unsafeQs.length, 4, "Expected 4 verified shuffleSafe=false questions (p7-pr1-q167, p7-pr1-q171, p7-pr2-q164, p7-pr2-q175)");

  for (const q of unsafeQs) {
    for (let trial = 0; trial < 10; trial++) {
      const disp = prepareDisplayOptions(q);
      assert.deepEqual(disp.map(o => o.text), ["[1]", "[2]", "[3]", "[4]"], `Order must stay fixed for ${q.id}`);
    }
  }

  // For a shuffleSafe=true question, force deterministic reverse RNG and verify grading by stable option.id
  const safeQ = eligible.find(q => q.id === "p5-pr1-q101"); // correctOptionId = "C" ("encouraged")
  let orderChanged = false;
  for (let trial = 0; trial < 25; trial++) {
    const disp = prepareDisplayOptions(safeQ);
    if (disp.map(o => o.id).join("") !== "ABCD") orderChanged = true;
    const correctDisplayOpt = disp.find(o => o.text === "encouraged");
    assert.equal(gradeOption(safeQ, correctDisplayOpt.id), true);
    const wrongDisplayOpt = disp.find(o => o.text !== "encouraged");
    assert.equal(gradeOption(safeQ, wrongDisplayOpt.id), false);
  }
  assert.equal(orderChanged, true, "Shuffling should change option display order across trials");
});

console.log(`\nALL ${passed} MODULE 3 TESTS PASSED ON REAL DATA.`);
