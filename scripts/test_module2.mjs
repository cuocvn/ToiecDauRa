import assert from "node:assert/strict";
import { createStore, createSubmissionKey, STORAGE_KEY } from "../src/store.js";
import { createQuestionTimer } from "../src/timer.js";
import { parseRoute, buildHash } from "../src/router.js";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear()
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Router & Section Filter (M2.1)
test("Router parses Hub, Original, Variants and section filters accurately", () => {
  assert.deepEqual(parseRoute(""), { view: "hub", section: "all", q: null });
  assert.deepEqual(parseRoute("#hub"), { view: "hub", section: "all", q: null });
  assert.deepEqual(parseRoute("#original?section=part-5"), { view: "original", section: "part-5", q: null });
  assert.deepEqual(parseRoute("#variants?section=part-7&q=var-p7-pr1-q147-1"), {
    view: "variants",
    section: "part-7",
    q: "var-p7-pr1-q147-1"
  });
  assert.equal(buildHash("original", { section: "part-6" }), "#original?section=part-6");
  assert.equal(buildHash("hub"), "#hub");
});

// 2. Separate Original vs Variant Progress + Reload Persistence (M2.2, M2.3, Acceptance)
test("Submitting original + linked variant saves separately and original streak changes only once across reload", () => {
  const storage = createMemoryStorage();
  const store1 = createStore(storage);

  const origKey = createSubmissionKey("original", "p5-pr1-q101", "turn1");
  const r1 = store1.recordSubmission({
    submissionKey: origKey,
    appType: "original",
    questionId: "p5-pr1-q101",
    sectionId: "part-5",
    selectedOptionId: "C",
    isCorrect: true,
    durationSeconds: 12,
    usedHint: false
  });
  assert.equal(r1.duplicate, false);
  assert.equal(r1.questionState.streak, 1);

  const varKey = createSubmissionKey("variant", "var-p5-pr1-q101-1", "turn2");
  const r2 = store1.recordSubmission({
    submissionKey: varKey,
    appType: "variant",
    questionId: "var-p5-pr1-q101-1",
    sourceQuestionId: "p5-pr1-q101",
    sectionId: "part-5",
    selectedOptionId: "C",
    isCorrect: true,
    durationSeconds: 9,
    usedHint: true
  });
  assert.equal(r2.duplicate, false);

  // Simulate full browser reload / close-and-reopen
  const store2 = createStore(storage);
  const origState = store2.getOriginalQuestionState("p5-pr1-q101");
  const varState = store2.getVariantQuestionState("var-p5-pr1-q101-1");
  assert.equal(origState.streak, 1, "Original streak must change only once (not affected by variant)");
  assert.equal(origState.totalCorrect, 1);
  assert.equal(varState.totalCorrect, 1);
  assert.equal(store2.getAppStats("original").total, 1);
  assert.equal(store2.getAppStats("variant").total, 1);
  assert.equal(store2.getTotalStudySeconds(), 21);
  assert.equal(store2.getState().attempts[1].usedHint, true);
});

// 3. Strict Idempotency on Duplicate Submit / Reload (M2.3)
test("Repeated submissions with same submissionKey only record once", () => {
  const storage = createMemoryStorage();
  const store = createStore(storage);
  const key = createSubmissionKey("original", "p5-pr1-q102", "fixed_nonce");

  const first = store.recordSubmission({
    submissionKey: key,
    appType: "original",
    questionId: "p5-pr1-q102",
    sectionId: "part-5",
    selectedOptionId: "B",
    isCorrect: true,
    durationSeconds: 7,
    usedHint: false
  });
  const second = store.recordSubmission({
    submissionKey: key,
    appType: "original",
    questionId: "p5-pr1-q102",
    sectionId: "part-5",
    selectedOptionId: "B",
    isCorrect: true,
    durationSeconds: 7,
    usedHint: false
  });

  // Also test after reload
  const reloadedStore = createStore(storage);
  const third = reloadedStore.recordSubmission({
    submissionKey: key,
    appType: "original",
    questionId: "p5-pr1-q102",
    sectionId: "part-5",
    selectedOptionId: "B",
    isCorrect: true,
    durationSeconds: 7,
    usedHint: false
  });

  assert.equal(first.duplicate, false);
  assert.equal(second.duplicate, true);
  assert.equal(third.duplicate, true);
  assert.equal(reloadedStore.getState().attempts.length, 1);
  assert.equal(reloadedStore.getOriginalQuestionState("p5-pr1-q102").streak, 1);
});

// 4. Active Timer pauses when tab is hidden (M2.4)
test("Question timer pauses while document is hidden and resumes when visible", () => {
  let fakeNow = 10000;
  const listeners = new Map();
  const fakeDoc = {
    hidden: false,
    visibilityState: "visible",
    addEventListener(ev, fn) { listeners.set(ev, fn); },
    removeEventListener(ev) { listeners.delete(ev); }
  };

  const timer = createQuestionTimer({ doc: fakeDoc, nowFn: () => fakeNow });
  timer.start();

  // 5 seconds active
  fakeNow += 5000;
  assert.equal(timer.getElapsedSeconds(), 5);

  // Tab hidden for 60 seconds
  fakeDoc.hidden = true;
  fakeDoc.visibilityState = "hidden";
  listeners.get("visibilitychange")();
  assert.equal(timer.isPaused(), true);
  fakeNow += 60000;
  assert.equal(timer.getElapsedSeconds(), 5, "Timer must not advance while hidden");

  // Tab visible again for 3 seconds
  fakeDoc.hidden = false;
  fakeDoc.visibilityState = "visible";
  listeners.get("visibilitychange")();
  assert.equal(timer.isPaused(), false);
  fakeNow += 3000;

  const finalSec = timer.stop();
  assert.equal(finalSec, 8);
});

// 5. Shared Sound Toggle persistence (M2.4)
test("Shared sound toggle persists across reload", () => {
  const storage = createMemoryStorage();
  const store1 = createStore(storage);
  assert.equal(store1.getSoundEnabled(), true);

  store1.setSoundEnabled(false);
  assert.equal(store1.getSoundEnabled(), false);

  const store2 = createStore(storage);
  assert.equal(store2.getSoundEnabled(), false);

  store2.toggleSound();
  const store3 = createStore(storage);
  assert.equal(store3.getSoundEnabled(), true);
  assert.ok(storage.getItem(STORAGE_KEY));
});

console.log(`\nALL ${passed} MODULE 2 TESTS PASSED.`);
