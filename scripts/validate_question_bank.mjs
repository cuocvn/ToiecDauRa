import fs from "node:fs";
import path from "node:path";

const WORKSPACE = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const BANK_PATH = path.join(WORKSPACE, "data", "question-bank.json");

const bank = JSON.parse(fs.readFileSync(BANK_PATH, "utf8"));
const errors = [];
const warnings = [];

// 1. Check duplicate IDs
const checkUnique = (items, label) => {
  const seen = new Set();
  for (const item of items) {
    if (!item.id || typeof item.id !== "string") {
      errors.push(`${label}: missing or invalid id`);
      continue;
    }
    if (seen.has(item.id)) {
      errors.push(`${label}: duplicate id "${item.id}"`);
    }
    seen.add(item.id);
  }
  return seen;
};

const sectionIds = checkUnique(bank.sections, "sections");
const passageIds = checkUnique(bank.passages, "passages");
const questionIds = checkUnique(bank.questions, "questions");

// 2. Check all 62 source images exist
const actualJpgs = fs.readdirSync(WORKSPACE).filter(f => f.toLowerCase().endsWith(".jpg"));
if (bank.imageInventory.length !== actualJpgs.length) {
  errors.push(`imageInventory count (${bank.imageInventory.length}) != actual jpg files in workspace (${actualJpgs.length})`);
}
for (const img of bank.imageInventory) {
  const full = path.resolve(WORKSPACE, img.path);
  if (!fs.existsSync(full)) {
    errors.push(`Missing inventory image file: ${img.path}`);
  }
}

// 3. Validate passages
const passageMap = new Map(bank.passages.map(p => [p.id, p]));
for (const p of bank.passages) {
  if (!sectionIds.has(p.sectionId)) errors.push(`Passage ${p.id}: invalid sectionId ${p.sectionId}`);
  if (!p.content || p.content.trim().length < 20) errors.push(`Passage ${p.id}: empty or too short content`);
  if (!p.sources || p.sources.length === 0) errors.push(`Passage ${p.id}: missing sources`);
  for (const s of p.sources) {
    if (!fs.existsSync(path.resolve(WORKSPACE, s.image))) {
      errors.push(`Passage ${p.id}: missing source image ${s.image}`);
    }
  }
}

// 4. Validate every question
for (const q of bank.questions) {
  if (!sectionIds.has(q.sectionId)) errors.push(`Question ${q.id}: invalid sectionId ${q.sectionId}`);
  if (!q.stem || !q.stem.trim()) errors.push(`Question ${q.id}: missing stem`);
  const expectedOptCount = q.sectionId === "part-2" ? 3 : 4;
  if (!Array.isArray(q.options) || q.options.length !== expectedOptCount) {
    errors.push(`Question ${q.id}: must have exactly ${expectedOptCount} options`);
  } else {
    const optIds = new Set();
    for (const opt of q.options) {
      if (!opt.id || !opt.text || !opt.text.trim()) {
        errors.push(`Question ${q.id}: empty option id or text`);
      }
      if (optIds.has(opt.id)) errors.push(`Question ${q.id}: duplicate option id ${opt.id}`);
      optIds.add(opt.id);
    }
    if (q.eligibleForPractice) {
      if (q.status !== "verified") errors.push(`Question ${q.id}: eligibleForPractice=true but status=${q.status}`);
      if (!optIds.has(q.correctOptionId)) errors.push(`Question ${q.id}: correctOptionId ${q.correctOptionId} not in options`);
    } else {
      if (q.status !== "needs_verification") errors.push(`Question ${q.id}: eligibleForPractice=false but status=${q.status}`);
      if (q.correctOptionId !== null) errors.push(`Question ${q.id}: needs_verification must have correctOptionId=null`);
      if (!q.verificationReasons || q.verificationReasons.length === 0) {
        errors.push(`Question ${q.id}: needs_verification missing verificationReasons`);
      }
    }
    if (!optIds.has(q.suggestedOptionId)) {
      errors.push(`Question ${q.id}: suggestedOptionId ${q.suggestedOptionId} not in options`);
    }
  }

  // Passage linkage check for Part 6 & Part 7
  if (q.sectionId === "part-6" || q.sectionId === "part-7") {
    if (!q.passageId || !passageIds.has(q.passageId)) {
      errors.push(`Question ${q.id}: missing or invalid passageId "${q.passageId}"`);
    } else if (q.sectionId === "part-6") {
      const p = passageMap.get(q.passageId);
      if (!p.content.includes(`(${q.questionNumber})`)) {
        errors.push(`Question ${q.id}: passage ${q.passageId} missing blank marker (${q.questionNumber})`);
      }
    }
  }

  // Sentence insertion shuffleSafe check
  if (q.options.some(o => o.text === "[1]") && q.shuffleSafe !== false) {
    errors.push(`Question ${q.id}: position-referenced options [1]-[4] must set shuffleSafe=false`);
  }

  // Part 1 cropped photo existence check
  if (q.sectionId === "part-1") {
    if (!q.photo || !fs.existsSync(path.resolve(WORKSPACE, q.photo))) {
      errors.push(`Question ${q.id}: missing Part 1 cropped photo ${q.photo}`);
    }
  }

  // Source image existence
  if (!q.sources || q.sources.length === 0) {
    errors.push(`Question ${q.id}: missing source image references`);
  } else {
    for (const s of q.sources) {
      if (!fs.existsSync(path.resolve(WORKSPACE, s.image))) {
        errors.push(`Question ${q.id}: source image does not exist: ${s.image}`);
      }
    }
  }
}

// 5. Summary count consistency
const eligibleCount = bank.questions.filter(q => q.eligibleForPractice).length;
const needsCount = bank.questions.filter(q => !q.eligibleForPractice).length;
if (bank.summary.eligibleForPracticeCount !== eligibleCount) {
  errors.push(`summary.eligibleForPracticeCount (${bank.summary.eligibleForPracticeCount}) != actual (${eligibleCount})`);
}
if (bank.summary.needsVerificationCount !== needsCount) {
  errors.push(`summary.needsVerificationCount (${bank.summary.needsVerificationCount}) != actual (${needsCount})`);
}
if (bank.summary.totalUniqueReadingQuestions !== bank.questions.length) {
  errors.push(`summary.totalUniqueReadingQuestions mismatch`);
}
for (const sec of bank.sections) {
  const secQs = bank.questions.filter(q => q.sectionId === sec.id);
  const secEl = secQs.filter(q => q.eligibleForPractice).length;
  const secNv = secQs.length - secEl;
  if (sec.totalUnique !== secQs.length || sec.eligibleForPractice !== secEl || sec.needsVerification !== secNv) {
    errors.push(`Section ${sec.id} counts mismatch`);
  }
}

console.log("=== Validation Report ===");
console.log(`Images verified: ${bank.imageInventory.length}/${actualJpgs.length}`);
console.log(`Passages verified: ${passageIds.size}`);
console.log(`Unique reading questions: ${questionIds.size}`);
console.log(`  - Eligible for practice (verified): ${eligibleCount}`);
console.log(`  - Needs verification: ${needsCount}`);
for (const sec of bank.sections) {
  console.log(`  - ${sec.id}: ${sec.totalUnique} total (${sec.eligibleForPractice} eligible, ${sec.needsVerification} needs_verification)`);
}
console.log(`Errors: ${errors.length} | Warnings: ${warnings.length}`);

if (errors.length > 0) {
  console.error("\nERRORS:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}
console.log("\nALL CHECKS PASSED.");
