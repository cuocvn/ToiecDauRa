import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore, createSubmissionKey } from "../src/store.js";
import {
  buildVariantSession,
  getVariantsForSource,
  prepareDisplayOptions,
  gradeOption
} from "../src/practice-engine.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const qBank = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "question-bank.json"), "utf8"));
const vBank = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "variant-bank.json"), "utf8"));

const eligibleMap = new Map(qBank.questions.filter(q => q.eligibleForPractice).map(q => [q.id, q]));
const vPassageMap = new Map(vBank.passages.map(p => [p.id, p]));
const variants = vBank.variants.filter(v => v.status === "verified");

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

// 1. Structural integrity of all 123 verified variants
test("All 123 variants link to eligible originals, have unique IDs, skills, hints, explanations, and valid passages", () => {
  assert.equal(variants.length, 123);
  const seen = new Set();
  for (const v of variants) {
    assert.ok(!seen.has(v.id), `Duplicate variant id ${v.id}`);
    seen.add(v.id);
    const orig = eligibleMap.get(v.sourceQuestionId);
    assert.ok(orig, `Invalid sourceQuestionId ${v.sourceQuestionId}`);
    assert.equal(v.sectionId, orig.sectionId);
    assert.ok(v.skill && v.skill.length >= 5);
    assert.ok(v.hint && v.hint.length >= 15);
    assert.ok(v.explanation && v.explanation.length >= 15);
    assert.equal(v.options.length, 4);
    assert.ok(v.options.some(o => o.id === v.correctOptionId));
    if (v.sectionId === "part-6" || v.sectionId === "part-7") {
      assert.ok(vPassageMap.has(v.passageId), `Missing variant passage ${v.passageId}`);
    }
  }
});

// 2. Section filter, count limit (10 vs all), and no duplicates (M4.3)
test("buildVariantSession respects section filter, 10/all limit, and zero duplicates", () => {
  const store = createStore(createMemoryStorage());
  const ten = buildVariantSession(variants, store, { sectionId: "all", countLimit: 10 });
  assert.equal(ten.length, 10);
  assert.equal(new Set(ten.map(v => v.id)).size, 10);

  const allP5 = buildVariantSession(variants, store, { sectionId: "part-5", countLimit: "all" });
  const allP6 = buildVariantSession(variants, store, { sectionId: "part-6", countLimit: "all" });
  const allP7 = buildVariantSession(variants, store, { sectionId: "part-7", countLimit: "all" });
  assert.equal(allP5.length, 73);
  assert.equal(allP6.length, 26);
  assert.equal(allP7.length, 24);
});

// 3. Priority order: unseen -> previously wrong -> cleanly correct (M4.3)
test("buildVariantSession prioritizes unseen first, then previously wrong, then cleanly correct", () => {
  const store = createStore(createMemoryStorage());
  const sample = variants.slice(0, 6);
  // 0, 1: cleanly correct
  for (const idx of [0, 1]) {
    store.recordSubmission({
      submissionKey: createSubmissionKey("variant", sample[idx].id, "ok"),
      appType: "variant",
      questionId: sample[idx].id,
      sourceQuestionId: sample[idx].sourceQuestionId,
      sectionId: sample[idx].sectionId,
      selectedOptionId: sample[idx].correctOptionId,
      isCorrect: true,
      durationSeconds: 5
    });
  }
  // 2, 3: previously wrong
  for (const idx of [2, 3]) {
    const wrongOpt = sample[idx].options.find(o => o.id !== sample[idx].correctOptionId);
    store.recordSubmission({
      submissionKey: createSubmissionKey("variant", sample[idx].id, "err"),
      appType: "variant",
      questionId: sample[idx].id,
      sourceQuestionId: sample[idx].sourceQuestionId,
      sectionId: sample[idx].sectionId,
      selectedOptionId: wrongOpt.id,
      isCorrect: false,
      durationSeconds: 6
    });
  }
  // 4, 5: unseen

  const ordered = buildVariantSession(sample, store, { sectionId: "all", countLimit: "all" });
  const top2 = new Set([ordered[0].id, ordered[1].id]);
  const mid2 = new Set([ordered[2].id, ordered[3].id]);
  const bot2 = new Set([ordered[4].id, ordered[5].id]);

  assert.deepEqual(top2, new Set([sample[4].id, sample[5].id]), "Unseen variants must come first");
  assert.deepEqual(mid2, new Set([sample[2].id, sample[3].id]), "Previously wrong variants must come second");
  assert.deepEqual(bot2, new Set([sample[0].id, sample[1].id]), "Cleanly correct variants must come last");
});

// 4. Two-way linkage + strict isolation from original realm progress (M4.4 & M4.5)
test("Submitting variant updates variant stats ONLY and never alters linked original streak/locked", () => {
  const store = createStore(createMemoryStorage());
  const linked = getVariantsForSource(variants, "p5-pr1-q101");
  assert.equal(linked.length, 1);
  assert.equal(linked[0].id, "var-p5-pr1-q101-1");
  assert.equal(getVariantsForSource(variants, "p7-pr1-q155").length, 0);

  // First climb original p5-pr1-q101 to streak 2
  for (let i = 1; i <= 2; i++) {
    store.recordSubmission({
      submissionKey: createSubmissionKey("original", "p5-pr1-q101", `orig_${i}`),
      appType: "original",
      questionId: "p5-pr1-q101",
      sectionId: "part-5",
      selectedOptionId: "C",
      isCorrect: true,
      durationSeconds: 7
    });
  }
  assert.equal(store.getOriginalQuestionState("p5-pr1-q101").streak, 2);

  // Now submit linked variant both wrong and right -> original streak must remain 2!
  const v = linked[0];
  store.recordSubmission({
    submissionKey: createSubmissionKey("variant", v.id, "v1"),
    appType: "variant",
    questionId: v.id,
    sourceQuestionId: v.sourceQuestionId,
    sectionId: v.sectionId,
    selectedOptionId: "A",
    isCorrect: false,
    durationSeconds: 10,
    usedHint: true
  });
  store.recordSubmission({
    submissionKey: createSubmissionKey("variant", v.id, "v2"),
    appType: "variant",
    questionId: v.id,
    sourceQuestionId: v.sourceQuestionId,
    sectionId: v.sectionId,
    selectedOptionId: v.correctOptionId,
    isCorrect: true,
    durationSeconds: 8,
    usedHint: false
  });

  const origState = store.getOriginalQuestionState("p5-pr1-q101");
  assert.equal(origState.streak, 2, "Original streak must NOT change when practicing linked variant");
  assert.equal(origState.totalCorrect, 2);
  assert.equal(origState.totalWrong, 0);
  assert.equal(store.getAppStats("variant").total, 2);
  assert.equal(store.getAppStats("variant").correct, 1);
  assert.equal(store.getAppStats("variant").wrong, 1);
});

// 5. Safe shuffling on variant with [1]-[4]
test("Variant with [1]-[4] preserves option order and grades accurately", () => {
  const v = variants.find(x => x.id === "var-p7-pr1-q167-1");
  assert.ok(v);
  assert.equal(v.shuffleSafe, false);
  const disp = prepareDisplayOptions(v);
  assert.deepEqual(disp.map(o => o.text), ["[1]", "[2]", "[3]", "[4]"]);
  assert.equal(gradeOption(v, "D"), true);
});

console.log(`\nALL ${passed} MODULE 4 TESTS PASSED.`);
