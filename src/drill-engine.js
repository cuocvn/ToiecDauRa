/**
 * Cultivation Drill Engine ("Tu Luyện Công Pháp")
 * - 20 distinct same-structure TOEIC questions for each of the 26 Tricks + 12 Tenses (760 total).
 * - Mastery progression based on average accuracy of the last 5 attempts:
 *     >= 80% -> Tầng 8 (Xuất Thần Nhập Hóa)
 *     >= 90% -> Tầng 9 (Đăng Phong Tạo Cực)
 *     = 100% -> Tầng 10 · ✨ Đại Viên Mãn
 * - Persists totalRuns & recent history in localStorage.
 */

export const GONGFA_STORAGE_KEY = "tanh_gongfa_progress_v1";

export function createGongfaStore(storage = globalThis.localStorage) {
  function loadAll() {
    try {
      const raw = storage?.getItem(GONGFA_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveAll(data) {
    try {
      storage?.setItem(GONGFA_STORAGE_KEY, JSON.stringify(data));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("tanh:gongfa-updated"));
      }
    } catch {
      // ignore quota errors
    }
  }

  function computeMastery(entry) {
    const totalRuns = Number(entry?.totalRuns) || 0;
    const history = Array.isArray(entry?.history) ? entry.history : [];
    const recent5 = history.slice(-5);

    if (totalRuns === 0 || recent5.length === 0) {
      return {
        totalRuns: 0,
        recent5: [],
        avg5: 0,
        level: 0,
        label: "Tầng 0 · Chưa Nhập Môn",
        shortLabel: "Tầng 0",
        tierClass: "gongfa-0"
      };
    }

    const sum = recent5.reduce((acc, r) => acc + (Number(r.accuracy) || 0), 0);
    const avg5 = Math.round((sum / recent5.length) * 10) / 10;

    let level = 1;
    let label = "Tầng 1 · Nhập Môn";
    let tierClass = "gongfa-low";

    if (avg5 >= 100) {
      level = 10;
      label = "✨ Đại Viên Mãn (100%)";
      tierClass = "gongfa-max";
    } else if (avg5 >= 90) {
      level = 9;
      label = "Tầng 9 · Đăng Phong Tạo Cực";
      tierClass = "gongfa-9";
    } else if (avg5 >= 80) {
      level = 8;
      label = "Tầng 8 · Xuất Thần Nhập Hóa";
      tierClass = "gongfa-8";
    } else if (avg5 >= 70) {
      level = 7; label = "Tầng 7 · Cận Đỉnh"; tierClass = "gongfa-mid";
    } else if (avg5 >= 60) {
      level = 6; label = "Tầng 6 · Tinh Thông"; tierClass = "gongfa-mid";
    } else if (avg5 >= 50) {
      level = 5; label = "Tầng 5 · Thuần Thục"; tierClass = "gongfa-mid";
    } else if (avg5 >= 40) {
      level = 4; label = "Tầng 4 · Khởi Sắc"; tierClass = "gongfa-low";
    } else if (avg5 >= 30) {
      level = 3; label = "Tầng 3 · Sơ Thành"; tierClass = "gongfa-low";
    } else if (avg5 >= 20) {
      level = 2; label = "Tầng 2 · Tập Sự"; tierClass = "gongfa-low";
    }

    return {
      totalRuns,
      recent5,
      avg5,
      level,
      label,
      shortLabel: level === 10 ? "✨ Đại Viên Mãn" : `Tầng ${level}`,
      tierClass
    };
  }

  function getMastery(drillId) {
    const all = loadAll();
    return computeMastery(all[drillId]);
  }

  function recordRun(drillId, { correct, total }) {
    const safeTotal = Math.max(1, Number(total) || 1);
    const safeCorrect = Math.max(0, Math.min(safeTotal, Number(correct) || 0));
    const accuracy = Math.round((safeCorrect / safeTotal) * 1000) / 10;

    const all = loadAll();
    const prev = all[drillId] || { totalRuns: 0, history: [] };
    const prevMastery = computeMastery(prev);

    const nextEntry = {
      totalRuns: (Number(prev.totalRuns) || 0) + 1,
      history: [...(Array.isArray(prev.history) ? prev.history : []), {
        accuracy,
        correct: safeCorrect,
        total: safeTotal,
        at: Date.now()
      }].slice(-20)
    };

    all[drillId] = nextEntry;
    saveAll(all);

    const nextMastery = computeMastery(nextEntry);
    return {
      accuracy,
      prevLevel: prevMastery.level,
      mastery: nextMastery,
      leveledUp: nextMastery.level > prevMastery.level
    };
  }

  function getAllSummary(drillIds) {
    const all = loadAll();
    let t8 = 0, t9 = 0, max = 0, totalRuns = 0;
    for (const id of drillIds) {
      const m = computeMastery(all[id]);
      totalRuns += m.totalRuns;
      if (m.level === 10) max++;
      else if (m.level === 9) t9++;
      else if (m.level === 8) t8++;
    }
    return { total: drillIds.length, t8, t9, max, totalRuns };
  }

  return { getMastery, recordRun, getAllSummary };
}

// ==================== 20-QUESTION GENERATORS (760 QUESTIONS) ====================

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeItem(stem, correct, distractors, explain) {
  return { stem, correct, options: [correct, ...distractors], explain };
}

// Shared 20 diverse business subjects + verb sets for tense drills
const TENSE_SCENARIOS = [
  { s: "The finance team", p: false, v0: "review", vs: "reviews", v2: "reviewed", v3: "reviewed", ving: "reviewing", obj: "the quarterly expense reports" },
  { s: "Our engineers", p: true, v0: "test", vs: "tests", v2: "tested", v3: "tested", ving: "testing", obj: "the updated mobile application" },
  { s: "Ms. Chen", p: false, v0: "prepare", vs: "prepares", v2: "prepared", v3: "prepared", ving: "preparing", obj: "the client presentation slides" },
  { s: "The warehouse staff", p: true, v0: "inspect", vs: "inspects", v2: "inspected", v3: "inspected", ving: "inspecting", obj: "all incoming shipments" },
  { s: "The marketing director", p: false, v0: "approve", vs: "approves", v2: "approved", v3: "approved", ving: "approving", obj: "the seasonal advertising budget" },
  { s: "Our customer service agents", p: true, v0: "handle", vs: "handles", v2: "handled", v3: "handled", ving: "handling", obj: "international warranty claims" },
  { s: "The HR department", p: false, v0: "organize", vs: "organizes", v2: "organized", v3: "organized", ving: "organizing", obj: "orientation sessions for new hires" },
  { s: "Two senior auditors", p: true, v0: "check", vs: "checks", v2: "checked", v3: "checked", ving: "checking", obj: "the annual payroll records" },
  { s: "Mr. Tanaka", p: false, v0: "update", vs: "updates", v2: "updated", v3: "updated", ving: "updating", obj: "the inventory database" },
  { s: "The logistics coordinators", p: true, v0: "schedule", vs: "schedules", v2: "scheduled", v3: "scheduled", ving: "scheduling", obj: "cross-border freight deliveries" },
  { s: "The regional branch", p: false, v0: "submit", vs: "submits", v2: "submitted", v3: "submitted", ving: "submitting", obj: "its monthly sales summary" },
  { s: "Our software developers", p: true, v0: "fix", vs: "fixes", v2: "fixed", v3: "fixed", ving: "fixing", obj: "critical security issues" },
  { s: "The safety inspector", p: false, v0: "check", vs: "checks", v2: "checked", v3: "checked", ving: "checking", obj: "the emergency exit signs" },
  { s: "The sales representatives", p: true, v0: "contact", vs: "contacts", v2: "contacted", v3: "contacted", ving: "contacting", obj: "potential corporate accounts" },
  { s: "The operations manager", p: false, v0: "monitor", vs: "monitors", v2: "monitored", v3: "monitored", ving: "monitoring", obj: "factory output levels" },
  { s: "Our legal advisors", p: true, v0: "draft", vs: "drafts", v2: "drafted", v3: "drafted", ving: "drafting", obj: "the vendor partnership agreements" },
  { s: "The training center", p: false, v0: "offer", vs: "offers", v2: "offered", v3: "offered", ving: "offering", obj: "weekend certification workshops" },
  { s: "The maintenance technicians", p: true, v0: "service", vs: "services", v2: "serviced", v3: "serviced", ving: "servicing", obj: "the office air conditioning units" },
  { s: "The chief accountant", p: false, v0: "verify", vs: "verifies", v2: "verified", v3: "verified", ving: "verifying", obj: "every supplier invoice" },
  { s: "Our research analysts", p: true, v0: "evaluate", vs: "evaluates", v2: "evaluated", v3: "evaluated", ving: "evaluating", obj: "regional consumer feedback" }
];

function buildTenseDrill(tenseId) {
  const cues = {
    "tense-present-simple": ["every Friday", "every month", "regularly", "on Mondays", "every morning", "twice a week", "every quarter", "annually", "every week", "routinely"],
    "tense-present-continuous": ["right now", "at the moment", "currently", "at present", "this week", "today", "as we speak", "for the time being", "this afternoon", "at this moment"],
    "tense-present-perfect": ["since January", "for three years", "recently", "already", "over the past six months", "so far this year", "since last quarter", "for several weeks", "lately", "since 2023"],
    "tense-present-perfect-continuous": ["for two hours", "since 8:00 A.M.", "all morning", "for the past three weeks", "since Monday", "all afternoon", "for over a month", "since early spring", "for five days straight", "since last Tuesday"],
    "tense-past-simple": ["yesterday", "last Friday", "two weeks ago", "in 2024", "last month", "earlier today", "last Tuesday", "three days ago", "last quarter", "in March"],
    "tense-past-continuous": ["at 3:00 P.M. yesterday", "when the alarm went off", "when the client arrived", "at noon yesterday", "while the power went out", "when the manager called", "at 9:00 A.M. last Monday", "when the storm began", "while the guests entered", "at this time yesterday"],
    "tense-past-perfect": ["before the meeting started", "by the time the director arrived", "before the deadline passed", "prior to yesterday's audit", "before the guests checked in", "by 5:00 P.M. yesterday", "before the system shut down", "by the time the flight landed", "before the office closed", "prior to last week's launch"],
    "tense-past-perfect-continuous": ["for two hours before the meeting started", "for three years before moving to Seoul", "for six months before the launch", "all morning before the client arrived", "for five weeks before the audit began", "for an hour before the power returned", "for four years before the merger", "all week before the report was due", "for ten days before the shipment arrived", "for two months before the store opened"],
    "tense-future-simple": ["tomorrow morning", "next Monday", "next week", "shortly", "next month", "soon", "starting next Friday", "in the near future", "next quarter", "this coming Wednesday"],
    "tense-future-continuous": ["at 10:00 A.M. tomorrow", "at this time next week", "at 2:00 P.M. next Friday", "all morning tomorrow", "at noon next Monday", "at this time tomorrow", "all afternoon next Tuesday", "at 9:00 A.M. next Wednesday", "during the seminar tomorrow", "at 4:00 P.M. next Thursday"],
    "tense-future-perfect": ["by next Friday", "by the end of this month", "by 5:00 P.M. tomorrow", "by the time the client arrives", "by the end of the quarter", "by next December", "by the time the store opens", "by Monday morning", "by the end of the year", "by noon next Thursday"],
    "tense-future-perfect-continuous": ["for ten years by next December", "for five hours by 3:00 P.M.", "for six months by the end of June", "for three years by next spring", "for two weeks by this Friday", "for eight years by next October", "for four hours by noon tomorrow", "for nine months by the end of the year", "for twelve years by next July", "for three months by next Monday"]
  };

  const cueList = cues[tenseId] || cues["tense-present-simple"];

  return TENSE_SCENARIOS.map((sc, i) => {
    const cue = cueList[i % cueList.length];
    const bePres = sc.p ? "are" : "is";
    const bePast = sc.p ? "were" : "was";
    const havePres = sc.p ? "have" : "has";
    const presForm = sc.p ? sc.v0 : sc.vs;

    switch (tenseId) {
      case "tense-present-simple":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          presForm,
          [sc.v2, `will ${sc.v0}`, `${bePres} ${sc.ving}`],
          `Dấu hiệu '${cue}' chỉ thói quen/lịch trình lặp lại → Hiện tại đơn (${sc.p ? "chủ ngữ số nhiều giữ V0" : "chủ ngữ số ít thêm s/es"}): '${presForm}'.`
        );
      case "tense-present-continuous":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `${bePres} ${sc.ving}`,
          [presForm, sc.v2, `will ${sc.v0}`],
          `Dấu hiệu '${cue}' chỉ hành động đang diễn ra ngay lúc này → Hiện tại tiếp diễn: '${bePres} ${sc.ving}'.`
        );
      case "tense-present-perfect":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `${havePres} ${sc.v3}`,
          [sc.v2, `will ${sc.v0}`, `${bePres} ${sc.ving}`],
          `Dấu hiệu '${cue}' nối từ quá khứ tới hiện tại → Hiện tại hoàn thành: '${havePres} ${sc.v3}'.`
        );
      case "tense-present-perfect-continuous":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `${havePres} been ${sc.ving}`,
          [sc.v2, `will ${sc.v0}`, presForm],
          `Dấu hiệu '${cue}' nhấn mạnh quá trình liên tục kéo dài tới hiện tại → Hiện tại hoàn thành tiếp diễn: '${havePres} been ${sc.ving}'.`
        );
      case "tense-past-simple":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          sc.v2,
          [presForm, `will ${sc.v0}`, `${havePres} ${sc.v3}`],
          `Dấu hiệu '${cue}' là mốc thời gian quá khứ đã chấm dứt → Quá khứ đơn: '${sc.v2}'.`
        );
      case "tense-past-continuous":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `${bePast} ${sc.ving}`,
          [presForm, `will ${sc.v0}`, `${havePres} ${sc.v3}`],
          `Dấu hiệu '${cue}' chỉ hành động đang diễn ra tại 1 thời điểm/sự kiện trong quá khứ → Quá khứ tiếp diễn: '${bePast} ${sc.ving}'.`
        );
      case "tense-past-perfect":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `had ${sc.v3}`,
          [presForm, `will ${sc.v0}`, `${bePres} ${sc.ving}`],
          `Dấu hiệu '${cue}' chỉ hành động hoàn tất TRƯỚC một mốc quá khứ → Quá khứ hoàn thành: 'had ${sc.v3}'.`
        );
      case "tense-past-perfect-continuous":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `had been ${sc.ving}`,
          [presForm, `will ${sc.v0}`, `${bePres} ${sc.ving}`],
          `Dấu hiệu '${cue}' nhấn mạnh thời lượng liên tục trước 1 mốc quá khứ → Quá khứ hoàn thành tiếp diễn: 'had been ${sc.ving}'.`
        );
      case "tense-future-simple":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `will ${sc.v0}`,
          [sc.v2, `had ${sc.v3}`, `${bePast} ${sc.ving}`],
          `Dấu hiệu '${cue}' chỉ kế hoạch/thông báo trong tương lai → Tương lai đơn: 'will ${sc.v0}'.`
        );
      case "tense-future-continuous":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `will be ${sc.ving}`,
          [sc.v2, `had ${sc.v3}`, presForm],
          `Dấu hiệu '${cue}' chỉ hành động sẽ đang diễn ra tại 1 thời điểm cụ thể trong tương lai → Tương lai tiếp diễn: 'will be ${sc.ving}'.`
        );
      case "tense-future-perfect":
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `will have ${sc.v3}`,
          [sc.v2, `had ${sc.v3}`, `${bePres} ${sc.ving}`],
          `Dấu hiệu '${cue}' (by + mốc tương lai) chỉ hành động hoàn tất trước mốc đó → Tương lai hoàn thành: 'will have ${sc.v3}'.`
        );
      case "tense-future-perfect-continuous":
      default:
        return makeItem(
          `${sc.s} ______ ${sc.obj} ${cue}.`,
          `will have been ${sc.ving}`,
          [sc.v2, presForm, `had ${sc.v3}`],
          `Dấu hiệu '${cue}' (for + khoảng + by + mốc tương lai) → Tương lai hoàn thành tiếp diễn: 'will have been ${sc.ving}'.`
        );
    }
  });
}

// 26 Trick Drill Banks (each returns 20 distinct same-structure items)
const TRICK_DRILL_BANKS = {
  "ha-word-form": () => [
    ["Please handle client files ______ to maintain privacy.", "confidentially", ["confide", "confidential", "confidentiality"], "Bổ nghĩa cho động từ 'handle' → Trạng từ đuôi -ly."],
    ["The company announced a ______ increase in annual revenue.", "significant", ["significantly", "significance", "signify"], "Đứng giữa 'a' và danh từ 'increase' → Tính từ."],
    ["All visitors must obtain written ______ before entering the lab.", "approval", ["approve", "approved", "approvingly"], "Đứng sau tính từ 'written' làm tân ngữ → Danh từ (đuôi -al đặc biệt)."],
    ["The new software operates much more ______ than the old version.", "efficiently", ["efficient", "efficiency", "efficiencies"], "Bổ nghĩa cho động từ 'operates' → Trạng từ."],
    ["Customer ______ is our highest priority at every branch.", "satisfaction", ["satisfy", "satisfactory", "satisfactorily"], "Đứng sau danh từ ghép 'Customer ___' làm chủ ngữ → Danh từ."],
    ["The manager spoke ______ about the upcoming merger.", "optimistically", ["optimistic", "optimism", "optimist"], "Bổ nghĩa cho động từ 'spoke' → Trạng từ."],
    ["We are looking for a ______ candidate with five years of experience.", "reliable", ["rely", "reliably", "reliability"], "Đứng giữa 'a' và danh từ 'candidate' → Tính từ."],
    ["The renovation will improve workplace ______ across the building.", "safety", ["safe", "safely", "safest"], "Đứng sau danh từ 'workplace' làm tân ngữ → Danh từ."],
    ["Employees should inspect the machinery ______ before each shift.", "carefully", ["careful", "care", "carefulness"], "Bổ nghĩa cho động từ 'inspect' → Trạng từ."],
    ["The board reached a ______ decision after three hours of debate.", "final", ["finally", "finalize", "finality"], "Đứng giữa 'a' và danh từ 'decision' → Tính từ."],
    ["Thank you for your ______ response to our warranty inquiry.", "prompt", ["promptly", "promptness", "prompted"], "Đứng giữa tính từ sở hữu 'your' và danh từ 'response' → Tính từ."],
    ["The keynote speaker delivered an ______ presentation on green energy.", "informative", ["inform", "information", "informatively"], "Đứng giữa 'an' và danh từ 'presentation' → Tính từ."],
    ["All invoices are processed ______ by our accounting software.", "automatically", ["automatic", "automate", "automation"], "Bổ nghĩa cho động từ bị động 'are processed' → Trạng từ."],
    ["The store offers a wide ______ of ergonomic office chairs.", "selection", ["select", "selective", "selectively"], "Đứng sau 'a wide ___ of' → Danh từ."],
    ["Our team worked ______ to meet the Friday launch deadline.", "diligently", ["diligent", "diligence", "diligences"], "Bổ nghĩa cho động từ 'worked' → Trạng từ."],
    ["The hotel's ______ location near the airport attracts business travelers.", "convenient", ["convenience", "conveniently", "conveniences"], "Đứng giữa sở hữu cách 'hotel's' và danh từ 'location' → Tính từ."],
    ["Please submit your ______ for the conference before May 10.", "registration", ["register", "registered", "registering"], "Đứng sau tính từ sở hữu 'your' → Danh từ."],
    ["The updated guidelines are ______ clear and easy to follow.", "remarkably", ["remarkable", "remark", "remarks"], "Đứng trước tính từ 'clear' để bổ nghĩa → Trạng từ."],
    ["We appreciated the technician's ______ assistance with the server.", "timely", ["time", "times", "timing"], "Bẫy -ly là TÍNH TỪ! 'timely' (kịp thời) đứng trước danh từ 'assistance'."],
    ["Full ______ with the new data policy is required by law.", "compliance", ["comply", "compliant", "compliantly"], "Đứng sau tính từ 'Full' làm chủ ngữ → Danh từ."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-pronouns": () => [
    ["The interns completed the inventory audit by ______.", "themselves", ["they", "them", "their"], "'by + đại từ phản thân' = tự làm một mình; 'interns' số nhiều → themselves."],
    ["Ms. Park forgot to sign ______ travel reimbursement form.", "her", ["she", "hers", "herself"], "Đứng ngay trước cụm danh từ 'travel reimbursement form' → Tính từ sở hữu 'her'."],
    ["Please forward the updated schedule to ______ as soon as possible.", "him", ["he", "his", "himself"], "Đứng sau giới từ 'to' → Đại từ tân ngữ 'him'."],
    ["______ will announce the quarterly sales winners at noon.", "They", ["Them", "Their", "Themselves"], "Đứng đầu câu làm chủ ngữ trước động từ 'will announce' → 'They'."],
    ["The CEO ______ attended the ribbon-cutting ceremony.", "himself", ["he", "him", "his"], "Nhấn mạnh ngay sau chủ ngữ 'The CEO' → Đại từ phản thân 'himself'."],
    ["Our branch doubled ______ online orders during the holiday sale.", "its", ["it", "it's", "itself"], "Đứng trước cụm danh từ 'online orders' → Tính từ sở hữu 'its' (không có dấu nháy!)."],
    ["Could you ask ______ to review the contract before Friday?", "them", ["they", "their", "themselves"], "Đứng sau động từ 'ask' làm tân ngữ → 'them'."],
    ["All passengers must keep ______ boarding passes ready at the gate.", "their", ["they", "them", "theirs"], "Đứng ngay trước danh từ 'boarding passes' → Tính từ sở hữu 'their'."],
    ["The new printer turns ______ off after thirty minutes of inactivity.", "itself", ["it", "its", "them"], "Chủ ngữ = Tân ngữ (máy in tự tắt chính nó) → Đại từ phản thân 'itself'."],
    ["Mr. Gomez designed the exhibition booth all by ______.", "himself", ["he", "him", "his"], "'by + đại từ phản thân' với 'Mr. Gomez' → 'himself'."],
    ["We invited ______ to join the regional leadership summit.", "her", ["she", "hers", "herself"], "Đứng sau động từ 'invited' làm tân ngữ → 'her'."],
    ["Your proposal is strong, and ______ is ready for review too.", "ours", ["our", "us", "ourselves"], "Thay cho 'our proposal' (không có danh từ phía sau) → Đại từ sở hữu 'ours'."],
    ["______ should submit receipts within five business days.", "You", ["Your", "Yours", "Yourself"], "Đứng đầu câu làm chủ ngữ trước 'should submit' → 'You'."],
    ["The director thanked ______ for finishing the project ahead of schedule.", "us", ["we", "our", "ourselves"], "Đứng sau động từ 'thanked' làm tân ngữ → 'us'."],
    ["Please verify that ______ contact details are accurate in the directory.", "your", ["you", "yours", "yourself"], "Đứng trước cụm danh từ 'contact details' → Tính từ sở hữu 'your'."],
    ["The software updates ______ automatically overnight.", "itself", ["it", "its", "they"], "Chủ ngữ 'The software' tự cập nhật chính nó → 'itself'."],
    ["Everyone must bring ______ own laptop to the coding workshop.", "their", ["they", "them", "themselves"], "Đứng trước 'own laptop' → Tính từ sở hữu 'their'."],
    ["Between you and ______, the new office layout looks much brighter.", "me", ["I", "my", "myself"], "Đứng sau giới từ 'Between' → Đại từ tân ngữ 'me'."],
    ["The candidates introduced ______ to the hiring panel.", "themselves", ["they", "them", "their"], "Chủ ngữ và tân ngữ cùng 1 nhóm người → 'themselves'."],
    ["Dr. Patel shared ______ research findings at the symposium.", "his", ["he", "him", "himself"], "Đứng ngay trước cụm danh từ 'research findings' → Tính từ sở hữu 'his'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-conj-vs-prep": () => [
    ["______ the heavy rain, the outdoor festival proceeded on schedule.", "Despite", ["Although", "Because", "While"], "Sau chỗ trống là cụm danh từ 'the heavy rain' (không có V chia thì) → chọn Giới từ 'Despite'."],
    ["______ the train was delayed, Mr. Kim arrived in time for the meeting.", "Although", ["Despite", "During", "Because of"], "Sau chỗ trống là mệnh đề đầy đủ (S: the train + V: was delayed) → chọn Liên từ 'Although'."],
    ["The flight was canceled ______ severe weather conditions.", "because of", ["because", "although", "while"], "Sau chỗ trống là cụm danh từ 'severe weather conditions' → chọn Giới từ 'because of'."],
    ["Please silence your mobile phones ______ the keynote presentation.", "during", ["while", "although", "because"], "Sau chỗ trống là cụm danh từ 'the keynote presentation' → chọn Giới từ 'during'."],
    ["______ she was reviewing the budget, she noticed a calculation error.", "While", ["During", "Despite", "Because of"], "Sau chỗ trống là mệnh đề (she was reviewing) → chọn Liên từ 'While'."],
    ["Sales grew steadily ______ the economic downturn.", "in spite of", ["even though", "whereas", "unless"], "Sau chỗ trống là cụm danh từ 'the economic downturn' → chọn Giới từ 'in spite of'."],
    ["We cannot process the refund ______ you provide the original receipt.", "unless", ["despite", "during", "due to"], "Sau chỗ trống là mệnh đề (you provide) + nghĩa 'trừ khi' → Liên từ 'unless'."],
    ["The seminar was postponed ______ low registration numbers.", "due to", ["because", "though", "while"], "Sau chỗ trống là cụm danh từ 'low registration numbers' → chọn Giới từ 'due to'."],
    ["______ the manual is detailed, several users still called support.", "Even though", ["Despite", "In spite of", "During"], "Sau chỗ trống là mệnh đề (the manual is detailed) → chọn Liên từ 'Even though'."],
    ["The store remained closed ______ the electrical repairs.", "during", ["while", "although", "since"], "Sau chỗ trống là cụm danh từ 'the electrical repairs' → chọn Giới từ 'during'."],
    ["Production paused ______ a key machine needed maintenance.", "because", ["because of", "due to", "despite"], "Sau chỗ trống là mệnh đề (a key machine needed) → chọn Liên từ 'because'."],
    ["The product sold out quickly; ______, we ordered a second batch.", "therefore", ["although", "despite", "during"], "Đứng sau dấu (;) và trước dấu (,) chỉ kết quả → Trạng từ nối 'therefore'."],
    ["The hotel was fully booked; ______, they found us rooms nearby.", "however", ["although", "despite", "because"], "Đứng sau dấu (;) và trước dấu (,) chỉ đối lập → Trạng từ nối 'however'."],
    ["______ the high shipping costs, overseas orders rose by 15%.", "Despite", ["Although", "Whereas", "Because"], "Sau chỗ trống là cụm danh từ 'the high shipping costs' → Giới từ 'Despite'."],
    ["You should back up your files ______ the system crashes unexpectedly.", "in case", ["despite", "during", "due to"], "Sau chỗ trống là mệnh đề (the system crashes) + nghĩa 'phòng khi' → 'in case'."],
    ["______ our downtown store closes at 8 P.M., the airport shop stays open 24 hours.", "Whereas", ["During", "Despite", "Because of"], "Sau chỗ trống là mệnh đề chỉ sự tương phản → Liên từ 'Whereas'."],
    ["Traffic was rerouted ______ the marathon on Main Street.", "owing to", ["because", "although", "unless"], "Sau chỗ trống là cụm danh từ 'the marathon' → Giới từ 'owing to' (= because of)."],
    ["Employees may work remotely ______ they attend the weekly Monday call.", "as long as", ["despite", "during", "due to"], "Sau chỗ trống là mệnh đề + nghĩa 'miễn là' → Liên từ 'as long as'."],
    ["______ the software upgrade, temporary login errors may occur.", "During", ["While", "Although", "Since"], "Sau chỗ trống là cụm danh từ 'the software upgrade' → Giới từ 'During'."],
    ["We extended the sale ______ customer demand exceeded expectations.", "since", ["due to", "despite", "during"], "Sau chỗ trống là mệnh đề (customer demand exceeded) + nghĩa 'bởi vì' → Liên từ 'since'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-correlative-pairs": () => [
    ["The app works smoothly on ______ iOS and Android smartphones.", "both", ["either", "neither", "whether"], "Phía sau có 'and' → cặp cố định 'both A and B'."],
    ["You may pay by either credit card ______ bank transfer.", "or", ["and", "nor", "but"], "Phía trước có 'either' → cặp cố định 'either A or B'."],
    ["Neither the manager ______ the assistant was available for comment.", "nor", ["or", "and", "but"], "Phía trước có 'Neither' → cặp cố định 'neither A nor B'."],
    ["The hotel offers not only free breakfast ______ complimentary airport shuttles.", "but also", ["and also", "or also", "nor also"], "Phía trước có 'not only' → cặp cố định 'not only A but also B'."],
    ["The workshop runs from 9:00 A.M. ______ 4:30 P.M.", "to", ["and", "or", "with"], "Phía trước có 'from' → cặp cố định 'from A to B'."],
    ["Please choose between the morning session ______ the afternoon session.", "and", ["or", "to", "nor"], "Phía trước có 'between' → cặp cố định 'between A and B' (cẩn thận bẫy 'to/or'!)."],
    ["We haven't decided ______ to host the event indoors or outdoors.", "whether", ["both", "neither", "between"], "Phía sau có 'or' trong câu phân vân → 'whether ... or'."],
    ["______ Ms. Lee nor Mr. Sato has signed the revised lease yet.", "Neither", ["Either", "Both", "Not only"], "Phía sau có 'nor' → cặp cố định 'Neither A nor B'."],
    ["Candidates must submit ______ a resume and two reference letters.", "both", ["either", "neither", "whether"], "Phía sau có 'and' → 'both A and B'."],
    ["You can ______ pick up your order in store or have it delivered.", "either", ["both", "neither", "between"], "Phía sau có 'or' → 'either A or B'."],
    ["The new policy affects not only full-time staff ______ part-time contractors.", "but also", ["or else", "as well", "nor"], "Phía trước có 'not only' → 'not only A but also B'."],
    ["Ticket prices range ______ $25 to $120 depending on seating.", "from", ["between", "both", "either"], "Phía sau có 'to' → 'from A to B'."],
    ["The discount applies ______ all four regional branches.", "among", ["between", "both", "either"], "Có 4 đối tượng ('all four branches', ≥ 3) → dùng 'among', không dùng 'between'."],
    ["Both the hardware ______ the warranty are covered in this package.", "and", ["or", "nor", "to"], "Phía trước có 'Both' → 'both A and B'."],
    ["Please let us know whether you prefer tea ______ coffee.", "or", ["and", "nor", "to"], "Phía trước có 'whether' → 'whether A or B'."],
    ["The shuttle stops ______ Terminal 1 and Terminal 2 every ten minutes.", "between", ["from", "among", "neither"], "Phía sau có 2 địa điểm nối bằng 'and' → 'between A and B'."],
    ["Neither the flight ______ the hotel reservation can be refunded.", "nor", ["or", "and", "but"], "Phía trước có 'Neither' → 'neither A nor B'."],
    ["Either the IT lead ______ a senior developer will join the call.", "or", ["nor", "and", "to"], "Phía trước có 'Either' → 'either A or B'."],
    ["The tour includes ______ a museum pass and a harbor cruise.", "both", ["either", "neither", "from"], "Phía sau có 'and' → 'both A and B'."],
    ["Our office is open ______ Monday to Saturday.", "from", ["between", "both", "either"], "Phía sau có 'to' → 'from A to B'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-time-place-prep": () => [
    ["All expense reports must be submitted ______ Friday at 5:00 P.M.", "by", ["until", "within", "during"], "Hành động nộp hoàn thành trước hạn chót → dùng 'by'."],
    ["The customer service desk remains open ______ 9:00 P.M. on weekdays.", "until", ["by", "within", "at"], "Trạng thái mở cửa kéo dài liên tục tới 9h tối → dùng 'until'."],
    ["You will receive a confirmation e-mail ______ 24 hours of booking.", "within", ["by", "until", "on"], "Đi với khoảng thời gian '24 hours' (= trong vòng) → 'within'."],
    ["The board meeting will begin promptly ______ 10:30 A.M.", "at", ["on", "in", "by"], "Giờ cụ thể → dùng 'at'."],
    ["Our annual trade conference takes place ______ October 14.", "on", ["in", "at", "within"], "Ngày tháng cụ thể → dùng 'on'."],
    ["The new factory is scheduled to open ______ September.", "in", ["on", "at", "until"], "Tháng (không có ngày) → dùng 'in'."],
    ["Free Wi-Fi is available ______ the entire convention center.", "throughout", ["within", "until", "at"], "Nghĩa 'khắp suốt cả' không gian/thời gian → 'throughout'."],
    ["Please return the signed contract ______ three business days.", "within", ["until", "at", "on"], "Khoảng thời gian 'three business days' → 'within'."],
    ["Registration will stay open ______ the end of the week.", "until", ["by", "within", "in"], "'stay open' kéo dài liên tục tới cuối tuần → 'until'."],
    ["The contractor promised to finish painting ______ noon tomorrow.", "by", ["until", "within", "during"], "Hành động 'finish' hoàn thành trước mốc 'noon' → 'by'."],
    ["The keynote speech will be delivered ______ the morning.", "in", ["on", "at", "until"], "Buổi trong ngày ('the morning/afternoon') → 'in'."],
    ["We moved into our downtown headquarters ______ 2023.", "in", ["on", "at", "by"], "Năm → dùng 'in'."],
    ["Deliveries are not accepted ______ Sundays.", "on", ["in", "at", "within"], "Thứ trong tuần → dùng 'on'."],
    ["The café serves lunch starting ______ noon.", "at", ["on", "in", "within"], "'at noon / at night / at midnight' → dùng 'at'."],
    ["Sales remained strong ______ the holiday season.", "throughout", ["within", "at", "on"], "Kéo dài suốt cả mùa lễ → 'throughout'."],
    ["Guests must check out of their rooms ______ 11:00 A.M.", "by", ["until", "within", "during"], "Hạn chót trả phòng → 'by'."],
    ["Wait here ______ the receptionist calls your name.", "until", ["by", "within", "during"], "Hành động 'wait' kéo dài liên tục cho tới lúc được gọi → 'until'."],
    ["All defective items can be exchanged ______ 30 days of purchase.", "within", ["by", "until", "on"], "Khoảng thời gian '30 days' → 'within'."],
    ["The quarterly review is scheduled ______ Wednesday afternoon.", "on", ["in", "at", "within"], "Có thứ trong tuần ('Wednesday afternoon') → dùng 'on'."],
    ["The security system operates continuously ______ the night.", "throughout", ["within", "by", "on"], "Suốt cả đêm → 'throughout'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-part1-photo-rule": () => [
    ["Ảnh: Phòng họp trống (không có người) với ghế xếp quanh bàn. Câu nào đúng?", "Chairs have been arranged around a conference table.", ["Chairs are being arranged by staff.", "People are seated around a table.", "A presenter is pointing at a screen."], "Ảnh không có người → loại ngay 'are being arranged' và các câu có người."],
    ["Ảnh: Một người phụ nữ đang mặc sẵn áo khoác đi bộ trên phố.", "A woman is wearing a coat outdoors.", ["A woman is putting on a coat.", "A coat is hanging on a rack.", "A woman is folding a jacket."], "'wearing' = đang mặc sẵn trên người; 'putting on' = đang xỏ tay mặc vào."],
    ["Ảnh: Quầy bánh trống có nhiều ổ bánh mì xếp trên kệ.", "Loaves of bread are displayed on shelves.", ["A baker is baking bread.", "Bread is being sliced on a board.", "Customers are paying at a register."], "Ảnh trống → ưu tiên 'are displayed' (trạng thái), loại 'is being sliced'."],
    ["Ảnh: Hai kỹ sư đội mũ bảo hộ đang nhìn vào bản vẽ trên bàn.", "Two workers are examining a document.", ["The workers are climbing a ladder.", "A building is being demolished.", "Tools are being packed into a truck."], "Quan sát đúng động từ chính của 2 người: examining a document."],
    ["Ảnh: Nhiều chiếc thuyền neo đậu yên ắng dọc bến tàu (không có người).", "Boats are tied up along a dock.", ["Passengers are boarding a ferry.", "Boats are being painted by crew.", "Swimmers are diving into the water."], "Ảnh không có người → chọn 'are tied up', loại 'being painted'."],
    ["Ảnh: Người đàn ông đứng đẩy xe đẩy chở thùng hàng trong kho.", "A man is pushing a loaded cart.", ["A man is seated at a desk.", "Boxes are falling off a shelf.", "A truck is being unloaded outdoors."], "Động từ chính khớp ảnh: pushing a loaded cart."],
    ["Ảnh: Căn phòng trống có nhiều chậu cây đặt dọc bệ cửa sổ.", "Potted plants have been placed along a windowsill.", ["A gardener is watering flowers.", "Plants are being trimmed with shears.", "Windows are being washed from outside."], "Ảnh trống → loại 'being trimmed / being washed', chọn 'have been placed'."],
    ["Ảnh: Người phụ nữ ngồi trước máy tính xách tay và đang gõ phím.", "A woman is typing on a laptop computer.", ["A woman is repairing a printer.", "A laptop is closed on a desk.", "A woman is standing by a whiteboard."], "Hành động rõ ràng: typing on a laptop."],
    ["Ảnh: Hàng ô tô đậu ngay ngắn dọc theo hàng rào gỗ.", "Vehicles are parked along a wooden fence.", ["Drivers are exiting their cars.", "Cars are being washed in a lot.", "Traffic is moving across a bridge."], "Ảnh tĩnh không có người → chọn 'are parked', loại 'being washed'."],
    ["Ảnh: Nhân viên siêu thị đang xếp hộp lên kệ cao.", "A clerk is stocking merchandise on a shelf.", ["A shopper is pushing a stroller.", "The shelves are completely empty.", "A clerk is mopping the aisle."], "Hành động chính: stocking merchandise on a shelf."],
    ["Ảnh: Quán cà phê vỉa hè trống với dù che nắng đang mở.", "Umbrellas are open over outdoor tables.", ["Waiters are serving coffee to guests.", "Umbrellas are being folded up.", "Diners are reading menus."], "Ảnh trống → chọn trạng thái 'are open', loại 'being folded'."],
    ["Ảnh: Người đàn ông cúi xuống buộc dây giày trên ghế băng công viên.", "A man is bending down near a bench.", ["A man is jogging along a path.", "A man is sweeping fallen leaves.", "A bench is being repainted."], "Quan sát tư thế chính: bending down near a bench."],
    ["Ảnh: Bức tranh đóng khung treo trên tường phía trên ghế sofa (phòng trống).", "A framed picture hangs above a sofa.", ["A worker is hanging a frame.", "A sofa is being moved through a door.", "Guests are chatting in a lounge."], "Ảnh trống → chọn trạng thái 'hangs above', loại 'is being moved'."],
    ["Ảnh: Người phụ nữ cầm điện thoại áp lên tai và ghi chép vào sổ.", "A woman is talking on the phone while taking notes.", ["A woman is plugging in a monitor.", "A woman is handing out brochures.", "A telephone is being repaired."], "Khớp đúng 2 hành động: talking on the phone + taking notes."],
    ["Ảnh: Bãi cỏ công viên có con đường lát gạch uốn lượn (không có người).", "A paved walkway runs through a grassy area.", ["People are picnicking on the lawn.", "Grass is being mowed by a worker.", "Bicycles are leaning against a tree."], "Ảnh phong cảnh trống → loại ngay câu có người và 'being mowed'."],
    ["Ảnh: Đầu bếp đang khuấy nồi súp trong bếp nhà hàng.", "A chef is stirring a pot on a stove.", ["A chef is washing dishes in a sink.", "Customers are ordering at a counter.", "Plates are stacked on a dining table."], "Động từ chính khớp ảnh: stirring a pot."],
    ["Ảnh: Hai đồng nghiệp bắt tay nhau trước cửa phòng họp.", "Two colleagues are shaking hands near a doorway.", ["Two people are carrying a box.", "A door is being locked from outside.", "Everyone is seated around a desk."], "Hành động rõ ràng: shaking hands."],
    ["Ảnh: Kệ sách thư viện đầy sách ngăn nắp (không có người).", "Books are lined up neatly on shelves.", ["Students are reading at a table.", "Books are being sorted into boxes.", "A librarian is stamping a card."], "Ảnh trống → chọn 'are lined up', loại 'being sorted'."],
    ["Ảnh: Người đàn ông đang đứng trên thang gấp thay bóng đèn trần.", "A man is standing on a stepladder.", ["A man is carrying a ladder outdoors.", "A lamp is placed on the floor.", "A man is painting a wooden door."], "Khớp vật thể & tư thế: standing on a stepladder."],
    ["Ảnh: Nhiều chiếc ghế tựa đặt trên bãi biển hướng ra biển (không có người).", "Chairs have been set up facing the water.", ["Swimmers are walking into the ocean.", "Chairs are being folded by lifeguards.", "Boats are sailing under a bridge."], "Ảnh không có người → chọn 'have been set up', loại 'being folded'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-part2-wh-first2": () => [
    ["Where is the quarterly budget meeting being held?", "In Conference Room B on the third floor.", ["Yes, it was a great meeting.", "Last Tuesday afternoon."], "'Where' hỏi địa điểm → chọn nơi chốn; cấm chọn Yes/No."],
    ["Who is responsible for updating the client directory?", "Rachel from the marketing team.", ["By five o'clock today.", "Yes, the directory is updated."], "'Who' hỏi người → chọn tên người/bộ phận."],
    ["When will the renovated lobby reopen?", "Early next Monday morning.", ["Near the main elevator.", "Yes, it looks very modern."], "'When' hỏi thời gian → chọn mốc thời gian."],
    ["Would you like coffee or tea with breakfast?", "Tea, please.", ["Yes, I would like that.", "At eight o'clock."], "Câu hỏi lựa chọn 'A or B' → chọn 1 phương án, cấm chọn Yes/No."],
    ["Why was the morning flight delayed?", "Because of heavy fog at the airport.", ["At Gate 14.", "Yes, it arrived early."], "'Why' hỏi lý do → chọn câu nêu nguyên nhân."],
    ["How often do the supply trucks arrive?", "Twice a week, on Mondays and Thursdays.", ["Yes, the warehouse is full.", "They carry office paper."], "'How often' hỏi tần suất → chọn 'Twice a week'."],
    ["What time does the shuttle leave for the station?", "Every twenty minutes starting at seven.", ["It is across from the hotel.", "Yes, I have a ticket."], "'What time' hỏi giờ giấc → chọn lịch chạy."],
    ["Which supplier offered the lowest quote?", "GreenBox Solutions gave us the best rate.", ["Yes, we ordered ten boxes.", "Yesterday morning."], "'Which supplier' → nêu tên nhà cung cấp."],
    ["How many people registered for the seminar?", "Nearly forty so far.", ["In the main auditorium.", "Yes, I signed up."], "'How many' → chọn con số."],
    ["How long will the road construction last?", "At least three weeks.", ["About two kilometers wide.", "Near the post office."], "'How long' (bao lâu) → chọn khoảng thời gian."],
    ["Where can I pick up my replacement ID badge?", "At the front desk in Building A.", ["No, I didn't lose it.", "Tomorrow at noon."], "'Where' → chọn địa điểm cụ thể."],
    ["Who designed the logo for our new app?", "An outside graphic design agency.", ["Yes, it's free to download.", "Next month."], "'Who' có thể trả lời bằng tên công ty/nhóm."],
    ["When is the deadline for travel receipts?", "By the last Friday of each month.", ["In the top drawer.", "Yes, the trip was expensive."], "'When' → chọn hạn chót."],
    ["Should we meet on Wednesday or Thursday?", "Either day works for me.", ["Yes, I attended the meeting.", "In Room 302."], "Câu hỏi lựa chọn 'or' → 'Either day' chuẩn ETS, cấm chọn Yes/No."],
    ["How far is the convention center from here?", "Just a ten-minute walk.", ["It starts on Monday.", "Yes, it is very large."], "'How far' → khoảng cách / thời gian đi bộ."],
    ["What kind of food should we order for lunch?", "Sandwiches and salads are always popular.", ["At twelve-thirty.", "Yes, I'm hungry."], "'What kind' → nêu loại đồ ăn."],
    ["Why did the store close early tonight?", "They are hosting a private event.", ["It's close to the subway.", "Yes, I bought a jacket."], "'Why' → nêu lý do; tránh bẫy đồng âm 'close (gần)'."],
    ["Who is leading the tour for the interns?", "Jason from public relations.", ["At ten o'clock sharp.", "Yes, they enjoyed it."], "'Who' → chọn tên người."],
    ["Where did you store the extra copy paper?", "In the supply closet down the hall.", ["Please make twenty copies.", "Last Wednesday."], "'Where' → chọn vị trí cất giữ."],
    ["When did you send the final invoice?", "Right before I left yesterday.", ["By express courier.", "Yes, it was paid."], "'When did' → chọn mốc quá khứ."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-part7-scan-wh": () => [
    ["Email Subject: 'ID Badge Renewal'. Câu hỏi: What is the purpose of the e-mail?", "To inform staff about updating security cards", ["To announce a cafeteria menu", "To cancel a building tour", "To schedule a job interview"], "Đọc Subject 'ID Badge Renewal' → Paraphrase: security cards + updating."],
    ["Memo: 'The parking garage will close on May 12 for repaving.' Hỏi: When will the garage close?", "On May 12", ["For two weeks", "Every Sunday", "At midnight"], "Quét từ khóa cứng 'close' → thấy ngay ngày 'May 12'."],
    ["Coupon: 'Save 25% on all winter coats. Valid until November 30.' Hỏi: What item is discounted?", "Winter coats", ["All footwear", "Summer jackets", "Handbags"], "Quét từ khóa '25%' → 'winter coats'."],
    ["Job Posting: 'Send your resume to hr@apexcorp.com by June 5.' Hỏi: How should applicants apply?", "By e-mailing a resume", ["By calling the office", "By visiting in person", "By mailing a postcard"], "Quét từ khóa 'resume' → gửi tới địa chỉ email."],
    ["Notice: 'Conference Room C is reserved for Dr. Lin from 2 P.M. to 4 P.M.' Hỏi: Who reserved Room C?", "Dr. Lin", ["The IT team", "All interns", "The building guard"], "Quét tên riêng cạnh 'Room C' → Dr. Lin."],
    ["Receipt: 'Subtotal: $80 | Shipping: Free | Total Paid: $80.' Hỏi: How much was charged for delivery?", "Nothing (Free)", ["$80", "$10", "$8"], "Quét dòng 'Shipping' → Free (= Nothing)."],
    ["Email: 'Please contact Mark Evans at extension 304 for badge issues.' Hỏi: Who handles badge issues?", "Mark Evans", ["The reception desk", "The sales director", "An outside vendor"], "Quét từ khóa 'badge issues' → tên riêng Mark Evans."],
    ["Schedule: '10:00 A.M. Opening Remarks — Hall A | 11:30 A.M. Lunch — Patio.' Hỏi: Where is lunch served?", "On the patio", ["In Hall A", "In the lobby", "On the roof"], "Quét từ khóa 'Lunch' → Patio."],
    ["Text Message: 'Sarah: Our flight is delayed until 6:15 P.M.' Hỏi: What problem does Sarah mention?", "A flight delay", ["Lost luggage", "A canceled hotel", "Heavy traffic"], "Quét cụm 'delayed' → A flight delay."],
    ["Ad: 'Join FitLife Gym this week and pay zero enrollment fee!' Hỏi: What is offered to new members?", "A waived sign-up fee", ["Free personal training", "A free gym bag", "50% off monthly dues"], "Paraphrase: 'zero enrollment fee' = 'waived sign-up fee'."],
    ["Memo Subject: 'New Printer Installed on Floor 4'. Hỏi: What is the memo mainly about?", "New office equipment", ["A staff promotion", "A parking change", "An office relocation"], "Đọc Subject → New Printer = New office equipment."],
    ["Letter: 'Your warranty covers parts and labor for two years from purchase.' Hỏi: How long is the warranty?", "Two years", ["Six months", "One year", "Lifetime"], "Quét từ khóa 'warranty' → two years."],
    ["Article: 'GreenBus will launch three electric routes in Galway next spring.' Hỏi: Where will the routes operate?", "In Galway", ["In Dublin", "In London", "In Cork"], "Quét địa danh cạnh 'electric routes' → Galway."],
    ["Email: 'Lunch will be provided by Bella Pasta Catering.' Hỏi: What will Bella Pasta provide?", "A meal for attendees", ["Audio equipment", "Printed brochures", "Shuttle buses"], "Quét tên riêng 'Bella Pasta Catering' → Lunch (= a meal)."],
    ["Directory: 'Room 201: Payroll | Room 205: Legal | Room 210: IT Support.' Hỏi: Where is the Legal office?", "Room 205", ["Room 201", "Room 210", "Room 200"], "Quét từ khóa 'Legal' → Room 205."],
    ["Notice: 'Visitors must sign in at the front desk and wear a guest pass.' Hỏi: What must visitors do?", "Register at reception", ["Call ahead", "Leave bags outside", "Pay an entry fee"], "Paraphrase: 'sign in at the front desk' = 'register at reception'."],
    ["Webpage: 'Orders over $50 qualify for free express shipping.' Hỏi: When is express shipping free?", "When spending over $50", ["On weekends only", "For VIP members only", "On first orders only"], "Quét từ khóa 'free express shipping' → Orders over $50."],
    ["Email: 'Please complete the employee survey before Friday.' Hỏi: What are staff asked to do?", "Fill out a questionnaire", ["Attend a seminar", "Update passwords", "Clean their desks"], "Paraphrase: 'complete the survey' = 'fill out a questionnaire'."],
    ["Sign: 'Library Hours: Mon–Fri 8 A.M.–8 P.M. | Sat 9 A.M.–5 P.M. | Sun Closed.' Hỏi: When is the library closed?", "On Sundays", ["On Saturdays", "After 5 P.M. daily", "On Mondays"], "Quét từ khóa 'Closed' → Sun (On Sundays)."],
    ["Memo: 'Bring your ID card to receive a 15% staff discount at the café.' Hỏi: How do staff get the discount?", "By showing an ID card", ["By using a coupon", "By paying cash", "By ordering online"], "Quét từ khóa 'discount' → Bring your ID card."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  // ==================== TẦNG TRUNG (10 BANKS x 20) ====================
  "trung-tense-passive": () => [
    ["The updated safety manual ______ to all branch managers last Friday.", "was sent", ["sends", "sent", "has sent"], "'last Friday' (quá khứ) + chủ ngữ vật 'manual' + không có tân ngữ sau → Bị động quá khứ đơn: was sent."],
    ["All defective products ______ free of charge under our warranty.", "are replaced", ["replace", "replacing", "replaced"], "Chủ ngữ vật 'products' + không có tân ngữ phía sau → Bị động hiện tại đơn: are replaced."],
    ["The new bridge ______ by the end of next year.", "will be completed", ["will complete", "completed", "completes"], "'next year' (tương lai) + chủ ngữ vật 'bridge' → Bị động tương lai: will be completed."],
    ["Three additional technicians ______ since last month.", "have been hired", ["hired", "have hired", "are hiring"], "'since last month' (HTHT) + được thuê (bị động) → have been hired."],
    ["The conference room ______ right now for the board meeting.", "is being prepared", ["prepares", "prepared", "has prepared"], "'right now' (tiếp diễn) + chủ ngữ vật 'room' → Bị động tiếp diễn: is being prepared."],
    ["Mr. Rivera ______ the regional sales team for over ten years.", "has led", ["was led", "is led", "leading"], "'for over ten years' (HTHT) + phía sau CÓ tân ngữ 'the regional sales team' → Chủ động: has led."],
    ["The quarterly report ______ by the finance director yesterday.", "was approved", ["approved", "approves", "has approved"], "'yesterday' + có 'by the finance director' → Bị động quá khứ đơn: was approved."],
    ["All attendees ______ to wear name badges during the summit.", "are required", ["require", "requiring", "required"], "Cấu trúc bị động quen thuộc: be required to V."],
    ["The shipment ______ to the wrong warehouse two days ago.", "was delivered", ["delivered", "delivers", "is delivered"], "'two days ago' + chủ ngữ vật 'shipment' → was delivered."],
    ["Our website ______ tomorrow morning between 2 A.M. and 4 A.M.", "will be updated", ["will update", "updates", "updated"], "'tomorrow morning' + chủ ngữ vật 'website' → will be updated."],
    ["The marketing team ______ a new campaign next week.", "will launch", ["will be launched", "launched", "was launched"], "'next week' + CÓ tân ngữ 'a new campaign' → Chủ động: will launch."],
    ["Several errors ______ during yesterday's software test.", "were found", ["found", "find", "have found"], "'yesterday's' + chủ ngữ vật số nhiều 'Several errors' → were found."],
    ["The contract ______ by both parties before the meeting ended.", "had been signed", ["signed", "has signed", "signs"], "'before ... ended' (QKHT) + có 'by both parties' → had been signed."],
    ["Every package ______ carefully before leaving the facility.", "is inspected", ["inspects", "inspecting", "inspected"], "Chủ ngữ vật 'Every package' + quy trình chung → is inspected."],
    ["The company ______ two new stores in Osaka last quarter.", "opened", ["was opened", "opens", "is opened"], "'last quarter' + CÓ tân ngữ 'two new stores' → Chủ động quá khứ đơn: opened."],
    ["Free refreshments ______ in the lobby after the lecture.", "will be served", ["will serve", "served", "serving"], "Chủ ngữ vật 'refreshments' + không có tân ngữ → will be served."],
    ["The old elevators ______ at the moment.", "are being replaced", ["replace", "replaced", "have replaced"], "'at the moment' + chủ ngữ vật số nhiều → are being replaced."],
    ["All applications ______ through the online portal.", "must be submitted", ["must submit", "submitting", "submitted"], "Chủ ngữ vật 'applications' + động từ khuyết thiếu → must be submitted."],
    ["Ms. Patel ______ the client's inquiry ten minutes ago.", "answered", ["was answered", "answers", "has answered"], "'ten minutes ago' + CÓ tân ngữ 'the client's inquiry' → Chủ động: answered."],
    ["The annual awards banquet ______ at the Grand Hotel every December.", "is held", ["holds", "held", "is holding"], "'every December' + chủ ngữ vật 'banquet' → Bị động: is held."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-verb-prep": () => [
    ["All contractors must comply ______ the factory's safety guidelines.", "with", ["to", "for", "at"], "Cụm cố định: comply WITH (tuân thủ theo)."],
    ["Over fifty candidates applied ______ the senior analyst position.", "for", ["to", "with", "on"], "apply FOR + vị trí/công việc (apply TO + công ty)."],
    ["Employees are encouraged to participate ______ the wellness program.", "in", ["on", "at", "for"], "Cụm cố định: participate IN (tham gia vào)."],
    ["Please respond ______ this e-mail before 5:00 P.M. today.", "to", ["for", "with", "at"], "Cụm cố định: respond TO (phản hồi lại)."],
    ["Small businesses often rely ______ local suppliers for fast delivery.", "on", ["in", "at", "with"], "Cụm cố định: rely ON (phụ thuộc/tin cậy vào)."],
    ["The welcome kit consists ______ a badge, a map, and a handbook.", "of", ["in", "with", "from"], "Cụm cố định: consist OF (bao gồm)."],
    ["Every department contributed ______ the charity fundraiser.", "to", ["for", "with", "on"], "Cụm cố định: contribute TO (đóng góp vào)."],
    ["Please notify the HR office ______ any change in your address.", "of", ["to", "for", "with"], "Cụm cố định: notify + người + OF (thông báo cho ai về)."],
    ["The hotel provides guests ______ complimentary airport transfers.", "with", ["for", "to", "of"], "Cụm cố định: provide + người + WITH + vật."],
    ["Our firm specializes ______ commercial real estate law.", "in", ["on", "at", "for"], "Cụm cố định: specialize IN (chuyên về)."],
    ["Several customers inquired ______ the upcoming holiday hours.", "about", ["for", "to", "with"], "Cụm cố định: inquire ABOUT (hỏi thông tin về)."],
    ["She decided to apply ______ three international banks after graduation.", "to", ["for", "with", "on"], "apply TO + công ty/tổ chức."],
    ["We apologize ______ the inconvenience caused by the delay.", "for", ["to", "with", "about"], "apologize FOR + sự việc (apologize TO + người)."],
    ["The director thanked the crew ______ their hard work.", "for", ["to", "with", "of"], "thank + người + FOR + việc gì."],
    ["Please inform all passengers ______ the gate change immediately.", "of", ["to", "for", "at"], "inform + người + OF/ABOUT."],
    ["This training module focuses ______ effective client communication.", "on", ["in", "at", "for"], "focus ON (tập trung vào)."],
    ["The warranty does not protect ______ accidental water damage.", "against", ["with", "to", "in"], "protect AGAINST/FROM (bảo vệ khỏi)."],
    ["Our team succeeded ______ reducing production waste by 15%.", "in", ["on", "at", "for"], "succeed IN + V-ing (thành công trong việc)."],
    ["Please refrain ______ using mobile phones inside the theater.", "from", ["of", "with", "to"], "refrain FROM + V-ing (kiềm chế/không làm gì)."],
    ["The committee agreed ______ the revised construction schedule.", "on", ["for", "at", "in"], "agree ON + kế hoạch/điều khoản (đồng thuận về)."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-adj-prep-to-ving": () => [
    ["Employees with one year of service are eligible ______ the health bonus.", "for", ["with", "on", "at"], "be eligible FOR + danh từ (đủ điều kiện nhận)."],
    ["Our team is committed to ______ energy consumption by 20%.", "reducing", ["reduce", "reduces", "reduced"], "Bẫy 'committed to' + V-ing ('to' là giới từ!)."],
    ["Ms. Gomez is responsible ______ managing all overseas accounts.", "for", ["to", "with", "of"], "be responsible FOR + N/V-ing (chịu trách nhiệm về)."],
    ["Ticket prices are subject ______ change without prior notice.", "to", ["for", "with", "on"], "be subject TO (có thể thay đổi / chịu sự điều chỉnh của)."],
    ["Please review the agenda prior to ______ the board meeting.", "attending", ["attend", "attended", "attends"], "Bẫy 'prior to' + V-ing/N (= trước khi)."],
    ["We look forward to ______ with your company next quarter.", "working", ["work", "worked", "works"], "Bẫy 'look forward to' + V-ing!"],
    ["All technicians should be familiar ______ the updated safety code.", "with", ["to", "for", "of"], "be familiar WITH (quen thuộc với)."],
    ["Staff members must be aware ______ the new security procedures.", "of", ["for", "with", "to"], "be aware OF (biết rõ về)."],
    ["The new printer is capable ______ printing 60 pages per minute.", "of", ["to", "for", "with"], "be capable OF + V-ing (có khả năng)."],
    ["Parking spaces are available ______ all registered seminar guests.", "to", ["with", "of", "in"], "available TO + người (có sẵn cho ai)."],
    ["Our foundation is dedicated to ______ local education programs.", "supporting", ["support", "supported", "supports"], "Bẫy 'dedicated to' + V-ing!"],
    ["She is well qualified ______ the position of regional manager.", "for", ["with", "at", "on"], "be qualified FOR + vị trí."],
    ["Several residents objected to ______ the new highway near the park.", "building", ["build", "built", "builds"], "Bẫy 'object to' + V-ing (phản đối việc)!"],
    ["The director was pleased ______ the team's quarterly performance.", "with", ["for", "to", "of"], "be pleased WITH (hài lòng với)."],
    ["In addition to ______ reports, interns assist with client calls.", "preparing", ["prepare", "prepared", "prepares"], "Bẫy 'In addition to' + V-ing/N!"],
    ["New hires quickly become used to ______ the inventory software.", "using", ["use", "used", "uses"], "Bẫy 'be/become used to' + V-ing (quen với việc)!"],
    ["Guests who are interested ______ the city tour should sign up now.", "in", ["on", "at", "for"], "be interested IN (quan tâm tới)."],
    ["The museum is famous ______ its collection of ancient ceramics.", "for", ["with", "to", "of"], "be famous FOR (nổi tiếng về)."],
    ["This software version is compatible ______ older operating systems.", "with", ["to", "for", "on"], "be compatible WITH (tương thích với)."],
    ["Applicants must be eligible ______ work in the European Union.", "to", ["for", "with", "of"], "Sau chỗ trống là động từ nguyên mẫu 'work' → 'eligible TO + V0'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-business-collocations": () => [
    ["Please ______ your original receipt when returning any merchandise.", "enclose", ["attend", "conduct", "specialize"], "'enclose a receipt' = đính kèm hóa đơn."],
    ["Our team worked overtime to ______ the Friday project deadline.", "meet", ["see", "catch", "visit"], "'meet a deadline' = kịp hạn chót."],
    ["Customers can ______ an order online 24 hours a day.", "place", ["put", "do", "run"], "'place an order' = đặt hàng."],
    ["The marketing agency will ______ a survey of 500 shoppers.", "conduct", ["make", "attend", "enclose"], "'conduct a survey' = tiến hành khảo sát."],
    ["Please call the hotel desk to ______ a reservation in advance.", "make", ["do", "submit", "issue"], "'make a reservation' = đặt chỗ."],
    ["All applicants must ______ their forms before May 15.", "submit", ["attend", "meet", "conduct"], "'submit a form/application' = nộp đơn."],
    ["Members can ______ their annual subscription on our website.", "renew", ["issue", "enclose", "place"], "'renew a subscription/contract' = gia hạn."],
    ["The store will ______ a full refund for any damaged item.", "issue", ["attend", "meet", "conduct"], "'issue a refund' = hoàn tiền."],
    ["All work was completed in ______ with local building codes.", "accordance", ["charge", "behalf", "advantage"], "'in accordance with' = tuân theo."],
    ["Ms. Lin is in ______ of the downtown customer support center.", "charge", ["behalf", "accordance", "reply"], "'in charge of' = phụ trách."],
    ["I am writing on ______ of the entire management team.", "behalf", ["charge", "accordance", "front"], "'on behalf of' = thay mặt cho."],
    ["Employees should take ______ of the free language classes.", "advantage", ["charge", "behalf", "notice"], "'take advantage of' = tận dụng."],
    ["Over 200 delegates will ______ the international energy summit.", "attend", ["place", "issue", "enclose"], "'attend a summit/conference' = tham dự."],
    ["The accounting team will ______ a routine audit next Monday.", "conduct", ["enclose", "place", "meet"], "'conduct an audit' = tiến hành kiểm toán."],
    ["Please ______ the updated price list to your e-mail.", "attach", ["attend", "meet", "conduct"], "'attach a file/list to an e-mail' = đính kèm."],
    ["Security will ______ temporary visitor badges at the lobby.", "issue", ["renew", "conduct", "meet"], "'issue a badge' = cấp thẻ."],
    ["We need to ______ an appointment with the legal advisor.", "make", ["do", "place", "enclose"], "'make an appointment' = đặt lịch hẹn."],
    ["The firm plans to ______ a new line of electric bicycles.", "launch", ["attend", "enclose", "meet"], "'launch a product/line' = ra mắt sản phẩm."],
    ["Please ______ your attendance by clicking the link below.", "confirm", ["enclose", "issue", "conduct"], "'confirm attendance' = xác nhận tham dự."],
    ["The board will ______ a final decision on the merger tomorrow.", "reach", ["do", "place", "enclose"], "'reach/make a decision' = đưa ra quyết định."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-confusable-words": () => [
    ["The new parking policy will take ______ on the first of next month.", "effect", ["affect", "effective", "effectively"], "'take effect' = có hiệu lực ('affect' là động từ)."],
    ["All stores are open daily ______ on national holidays.", "except", ["accept", "expect", "aspect"], "'except' = ngoại trừ ('accept' = chấp nhận)."],
    ["The hybrid car is much more ______ to drive in city traffic.", "economical", ["economic", "economy", "economize"], "'economical' = tiết kiệm ('economic' = thuộc kinh tế)."],
    ["We invested a ______ amount of time in staff training.", "considerable", ["considerate", "consider", "consideration"], "'considerable' = đáng kể ('considerate' = chu đáo)."],
    ["Please ______ all staff to bring their ID badges tomorrow.", "remind", ["remember", "remain", "remark"], "'remind + người + to V' = nhắc ai làm gì ('remember' = tự nhớ)."],
    ["The charity hopes to ______ $50,000 for local schools.", "raise", ["rise", "arose", "risen"], "'raise + tân ngữ ($50,000)' = gây quỹ/nâng lên ('rise' tự tăng, không có O)."],
    ["There is ______ enough time to finish the report before noon.", "hardly", ["hard", "harden", "hardship"], "'hardly' = hầu như không (khác 'hard' = chăm chỉ/khó)."],
    ["Have you spoken with our London supplier ______?", "lately", ["late", "later", "latest"], "'lately' = gần đây (đi với Hiện tại hoàn thành; khác 'late' = muộn)."],
    ["Weather delays may ______ delivery times this week.", "affect", ["effect", "effective", "effectively"], "Cần động từ sau 'may' → 'affect' (ảnh hưởng tới)."],
    ["We are pleased to ______ your invitation to the trade fair.", "accept", ["except", "expect", "excerpt"], "'accept an invitation' = chấp nhận lời mời."],
    ["The country's ______ growth exceeded forecasts this quarter.", "economic", ["economical", "economically", "economize"], "'economic growth' = tăng trưởng kinh tế."],
    ["It was very ______ of her to bring coffee for the whole team.", "considerate", ["considerable", "considerably", "consider"], "'considerate' = chu đáo, ân cần."],
    ["Fuel prices are expected to ______ slightly this winter.", "rise", ["raise", "raised", "raising"], "Không có tân ngữ phía sau → 'rise' (tự tăng)."],
    ["Please ______ the receptionist if you need a parking pass.", "tell", ["say", "speak", "talk"], "'tell + NGƯỜI' (không cần 'to'; 'say/speak' phải có 'to')."],
    ["I ______ meeting Dr. Chen at last year's conference.", "remember", ["remind", "reminded", "reminder"], "Tự nhớ lại việc đã làm → 'remember + V-ing'."],
    ["The entire team worked ______ to complete the store remodel.", "hard", ["hardly", "hardship", "hardest"], "'work hard' = làm việc chăm chỉ (không dùng 'hardly')."],
    ["Our technician arrived ten minutes ______ due to traffic.", "late", ["lately", "latest", "latter"], "Đến muộn 10 phút → 'late'."],
    ["Could you ______ me your stapler for a second?", "lend", ["borrow", "rent", "hire"], "'lend + người + vật' = cho ai mượn ('borrow' = đi mượn)."],
    ["The manager ______ that the office would close early.", "said", ["told", "spoke", "talked"], "Không có tân ngữ chỉ người trước 'that' → 'said that'."],
    ["The new policy had a positive ______ on employee morale.", "effect", ["affect", "affected", "affecting"], "Đứng sau 'a positive ___' → cần Danh từ 'effect'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-comparisons": () => [
    ["The redesigned delivery route is ______ more efficient than the old one.", "significantly", ["very", "too", "so"], "Nhấn mạnh so sánh hơn → dùng 'significantly / much / far / even', cấm 'very'."],
    ["This is the ______ successful product launch in our company's history.", "most", ["more", "much", "very"], "Có 'the ___ ... in our company's history' → So sánh nhất: 'the most'."],
    ["Our new printer operates twice as ______ as the previous model.", "fast", ["faster", "fastest", "more fast"], "So sánh bằng 'twice as + Adv nguyên mẫu + as' → 'fast'."],
    ["The downtown branch is ______ larger than our airport kiosk.", "much", ["very", "so", "many"], "Nhấn mạnh so sánh hơn 'larger than' → 'much'."],
    ["Of all the proposals submitted, Apex Corp's bid was the ______.", "lowest", ["lower", "low", "more low"], "'Of all the proposals' + 'the' → So sánh nhất: 'lowest'."],
    ["The ______ you book your flight, the cheaper the ticket will be.", "earlier", ["early", "earliest", "more early"], "So sánh kép 'The + so sánh hơn ..., the + so sánh hơn ...' → 'earlier'."],
    ["Online orders grew ______ faster this quarter than expected.", "even", ["very", "too", "most"], "Nhấn mạnh so sánh hơn 'faster than' → 'even'."],
    ["The hotel's service was not as ______ as the brochure promised.", "reliable", ["more reliable", "most reliable", "reliably"], "So sánh bằng 'not as + Adj nguyên mẫu + as' → 'reliable'."],
    ["Ms. Cho is the ______ experienced engineer on the project.", "most", ["more", "much", "far"], "So sánh nhất với 'the' → 'most'."],
    ["Shipping by sea is ______ less expensive than air freight.", "far", ["very", "so", "too"], "Nhấn mạnh so sánh hơn 'less expensive than' → 'far'."],
    ["This laptop weighs ______ than two kilograms.", "less", ["least", "little", "few"], "Có 'than' → so sánh hơn: 'less than'."],
    ["Our customer satisfaction score is ______ higher than last year's.", "considerably", ["very", "too", "such"], "Nhấn mạnh so sánh hơn 'higher than' → 'considerably'."],
    ["That was by far the ______ conference we have ever attended.", "best", ["better", "good", "well"], "'by far the + so sánh nhất' → 'best'."],
    ["The revised manual is much ______ to read than the original.", "easier", ["easy", "easiest", "more easy"], "Có 'much ___ ... than' → so sánh hơn: 'easier'."],
    ["The new warehouse has three times as ______ space as the old one.", "much", ["many", "more", "most"], "'space' không đếm được trong 'as ___ as' → 'much'."],
    ["Please choose the ______ convenient time slot for your interview.", "most", ["more", "very", "much"], "Sau 'the' chọn tính từ dài so sánh nhất → 'most'."],
    ["The conference room is ______ quieter since the windows were replaced.", "a lot", ["very", "too", "many"], "Nhấn mạnh so sánh hơn 'quieter' → 'a lot'."],
    ["The more features we add, the ______ the app becomes.", "slower", ["slow", "slowest", "more slow"], "So sánh kép 'The more ..., the + so sánh hơn' → 'slower'."],
    ["Today's attendance was ______ than we had anticipated.", "greater", ["great", "greatest", "more great"], "Có 'than' → so sánh hơn 'greater'."],
    ["Among the three vendors, BlueLine offers the ______ delivery speed.", "fastest", ["faster", "fast", "more fast"], "'Among the three' + 'the' → So sánh nhất 'fastest'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-quantifiers": () => [
    ["One of the main advantages of the app ______ its simple interface.", "is", ["are", "were", "have been"], "'One of the + N số nhiều + V số ít' → chủ ngữ chính là 'One' → 'is'."],
    ["______ employee must complete the annual cybersecurity course.", "Every", ["All", "Many", "Several"], "'employee' là danh từ đếm được số ít → chọn 'Every'."],
    ["A large number of clients ______ already switched to paperless billing.", "have", ["has", "is", "was"], "'A number of + N số nhiều + V số nhiều' → 'have'."],
    ["The number of online subscribers ______ increased by 30% this year.", "has", ["have", "are", "were"], "'The number of + N số nhiều + V số ít' → 'has'."],
    ["______ of the conference rooms are equipped with video screens.", "Most", ["Almost", "Every", "Each"], "Phía sau có 'of the' + V số nhiều 'are' → 'Most of the'."],
    ["We need to hire ______ technician to cover the night shift.", "another", ["other", "others", "the others"], "'another + N số ít' (technician) → 'another'."],
    ["Please let us know if you have any ______ questions about the bill.", "other", ["another", "others", "every"], "'other + N số nhiều' (questions) → 'other'."],
    ["______ of the two proposals met our budget requirements.", "Neither", ["All", "Many", "Every"], "Có 'of the two' (2 đối tượng) → 'Neither'."],
    ["There is very ______ information available about the merger yet.", "little", ["few", "many", "several"], "'information' không đếm được → chọn 'little'."],
    ["______ participants received a certificate at the end of the course.", "All", ["Every", "Each", "Much"], "'participants' là danh từ số nhiều → chọn 'All'."],
    ["Each of the regional branches ______ its own training budget.", "manages", ["manage", "are managing", "were managing"], "'Each of the + N số nhiều + V số ít' → 'manages'."],
    ["Only a ______ seats remain for Saturday's keynote lecture.", "few", ["little", "much", "less"], "'seats' đếm được số nhiều → 'a few'."],
    ["______ employees prefer flexible working hours.", "Most", ["Most of", "Almost", "Every"], "Trước danh từ số nhiều không có 'the' → dùng 'Most' (không dùng 'Most of'!)."],
    ["We spent a great deal of ______ redesigning the company website.", "time", ["hours", "days", "weeks"], "'a great deal of + N không đếm được' → 'time'."],
    ["______ of the applicants had prior experience in logistics.", "Several", ["Every", "Much", "Another"], "'Several of the + N số nhiều' → 'Several'."],
    ["Two delivery vans arrived early, and ______ arrived an hour later.", "the others", ["another", "other", "every"], "Phần còn lại đã xác định (không có N sau) → 'the others'."],
    ["Neither of the elevators ______ working this morning.", "is", ["are", "were", "have been"], "'Neither of the + N số nhiều + V số ít' → 'is'."],
    ["______ budget report must be signed by the department head.", "Each", ["All", "Many", "Several"], "'budget report' số ít → 'Each'."],
    ["We received ______ feedback from customers after the launch.", "much", ["many", "few", "several"], "'feedback' không đếm được → 'much'."],
    ["Both of the new printers ______ connected to the office network.", "are", ["is", "was", "has been"], "'Both of the + N số nhiều + V số nhiều' → 'are'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-part2-indirect": () => [
    ["Why don't we reschedule the call for tomorrow afternoon?", "Let me check if I'm free after two.", ["Because the phone is ringing.", "The client called yesterday."], "'Why don't we...' là lời đề nghị → loại ngay 'Because...'."],
    ["How much does it cost to rent the exhibition hall?", "You'll need to check with the events coordinator.", ["About two hundred guests attended.", "It's across from the park."], "Câu trả lời gián tiếp chuyển người khác ('check with...') rất hay đúng trong ETS."],
    ["Has HR approved your vacation request yet?", "She hasn't replied to my e-mail yet.", ["I'm flying to Tokyo.", "On the second floor."], "Trả lời gián tiếp thay cho 'No': chưa nhận được phản hồi."],
    ["Aren't you attending Mr. Kim's retirement dinner?", "I wouldn't miss it for the world.", ["He retired from banking.", "At the Riverside Hotel."], "Thành ngữ TOEIC: 'wouldn't miss it for the world' = chắc chắn sẽ đi."],
    ["Where did you leave the keys to the van?", "I handed them to Sarah at reception.", ["The van leaves at noon.", "Yes, the door is locked."], "Trả lời gián tiếp bằng việc đã đưa cho ai; tránh bẫy lặp 'leave/leaves'."],
    ["Did anyone call while I was in the meeting?", "Just a courier asking for the delivery address.", ["The meeting went smoothly.", "Yes, I called you earlier."], "Nêu thẳng người gọi thay vì chỉ nói Yes."],
    ["The photocopier is jamming again.", "Try using the one on the fourth floor instead.", ["I'll buy some strawberry jam.", "Yes, fifty copies please."], "Câu trần thuật báo lỗi → giải pháp; tránh bẫy đồng âm 'jamming/jam'."],
    ["Which candidate did the committee select?", "They haven't made a final decision yet.", ["The committee meets weekly.", "Yes, she is qualified."], "Đáp án 'chưa quyết định' luôn cực an toàn ở Part 2."],
    ["Can I borrow your phone charger?", "Of course, it's right on my desk.", ["There is no extra charge.", "I bought it last year."], "Tránh bẫy đồng âm 'charger / charge'."],
    ["I haven't received the tracking number for my order.", "Let me look up your order in our system.", ["The train is on Track 4.", "Yes, it was a large order."], "Tránh bẫy đồng âm 'tracking / Track'."],
    ["Could you lower the volume on the speakerphone?", "Sorry about that, I'll turn it down.", ["Sales volume rose 10%.", "The phone is on the desk."], "Tránh bẫy đa nghĩa 'volume (âm lượng vs doanh số)'."],
    ["Did you book a single or double room?", "He requested a single room with a desk.", ["Yes, I read that book.", "For three nights."], "Tránh bẫy đồng âm 'book (đặt phòng vs sách)'."],
    ["We're running low on printer toner.", "I'll place an order with our vendor today.", ["Yes, I went running today.", "The printer is brand new."], "Tránh bẫy lặp từ 'running'."],
    ["You're presenting the sales figures first, right?", "Actually, Hannah asked to go before me.", ["Sales rose twelve percent.", "In Conference Room A."], "Câu hỏi đuôi → đính chính nhẹ bằng 'Actually...'."],
    ["Who left this umbrella by the door?", "It might belong to one of our clients.", ["The door is on your left.", "Yes, it might rain."], "Tránh bẫy đa nghĩa 'left (để lại vs bên trái)'."],
    ["Should we take a taxi or the hotel shuttle?", "The shuttle is free for hotel guests.", ["Yes, the airport is busy.", "At Terminal 2."], "Ủng hộ gián tiếp phương án 'shuttle' bằng lợi ích."],
    ["When is the annual fire drill scheduled?", "We'll get a notice from security soon.", ["Use the emergency stairs.", "Yes, it happens yearly."], "Trả lời gián tiếp cho 'When': sắp có thông báo."],
    ["Isn't the quarterly newsletter going out today?", "We pushed it back to Monday morning.", ["It is four pages long.", "I watch the news daily."], "Câu hỏi phủ định → xác nhận đã dời lịch ('pushed it back')."],
    ["Could you pass me that stapler?", "Here you go.", ["I passed the exam.", "We need more staples."], "Tránh bẫy đồng âm 'pass / passed'."],
    ["Why don't we order lunch from the café across the street?", "Sounds good—do you have their menu?", ["Because I'm not hungry.", "Across from the bank."], "'Why don't we...' = lời rủ rê → loại ngay 'Because...'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-part34-zones": () => [
    ["Vùng 1 (Đầu đoạn): 'Hello, I'm calling from Harbor Hotel about your reservation.' Hỏi: Where does the man work?", "At a hotel", ["At an airline", "At a travel agency", "At a bank"], "Thông tin nghề nghiệp/nơi làm luôn nằm ở 2 câu đầu (Vùng 1)."],
    ["Vùng 2 (Chuyển ý): 'We planned to ship on Monday, BUT the truck broke down.' Hỏi: What problem is mentioned?", "A vehicle malfunction", ["A missing invoice", "A staff shortage", "Bad weather"], "Đáp án nằm ngay SAU từ chuyển ý 'BUT' + paraphrase 'truck broke down' = 'vehicle malfunction'."],
    ["Vùng 3 (Cuối đoạn): 'Let me e-mail you the revised floor plan right away.' Hỏi: What will the woman do next?", "Send a document electronically", ["Visit the factory", "Call a contractor", "Print a brochure"], "Cụm báo hiệu cuối đoạn 'Let me...' + paraphrase 'e-mail' = 'send electronically'."],
    ["Vùng 1: 'Welcome everyone to our annual employee safety workshop.' Hỏi: What is the purpose of the talk?", "To introduce a training session", ["To announce a store opening", "To celebrate a retirement", "To review quarterly profits"], "Câu mở đầu bài nói Part 4 luôn nêu rõ chủ đề/mục đích."],
    ["Vùng 2: 'Normally tickets are $30; HOWEVER, today they are half off.' Hỏi: What is special about today?", "Admission is discounted", ["The museum is closed", "A tour is canceled", "Parking is full"], "Đáp án nằm SAU 'HOWEVER' + paraphrase 'half off' = 'discounted'."],
    ["Vùng 3: 'Why don't you check with David in accounting?' Hỏi: What does the man suggest?", "Speaking with a colleague", ["Checking the website", "Filing a refund", "Waiting until Monday"], "'Why don't you...' ở cuối đoạn báo hiệu lời khuyên/đề xuất."],
    ["Vùng 1: 'Hi, I bought this blender here last week and it stopped working.' Hỏi: Why is the woman talking to the man?", "To report a faulty product", ["To apply for a job", "To ask for directions", "To order spare parts"], "Vùng 1 nêu ngay lý do: máy xay bị hỏng = faulty product."],
    ["Vùng 2: 'The presenter was ready, UNFORTUNATELY his flight was canceled.' Hỏi: Why was the session postponed?", "A speaker could not arrive", ["The room was too small", "The projector broke", "Too few people registered"], "Sau 'UNFORTUNATELY': chuyến bay diễn giả bị hủy → speaker could not arrive."],
    ["Vùng 3: 'Make sure to sign the attendance sheet before you leave.' Hỏi: What are listeners reminded to do?", "Record their presence", ["Return name badges", "Submit a survey", "Pay a fee"], "'Make sure to...' cuối bài nói = nhắc nhở hành động tiếp theo."],
    ["Vùng 1: 'Good morning, listeners! Traffic on Highway 9 is backed up.' Hỏi: Who is the speaker?", "A radio announcer", ["A bus driver", "A police officer", "A mechanic"], "Mở đầu 'Good morning, listeners!' → phát thanh viên radio."],
    ["Vùng 2: 'We have blue folders in stock; ACTUALLY, we just ran out of the green ones.' Hỏi: What item is unavailable?", "Green folders", ["Blue folders", "Red binders", "Copy paper"], "Bẫy đổi ý sau 'ACTUALLY' → hết loại màu xanh lá."],
    ["Vùng 3: 'I'll go grab the updated price list from my office.' Hỏi: What will the man probably do next?", "Retrieve a document", ["Call a supplier", "Schedule a delivery", "Update a website"], "'I'll...' ở cuối đoạn chỉ hành động kế tiếp: grab = retrieve."],
    ["Vùng 1: 'Thanks for calling City Dental Clinic. How can I help you?' Hỏi: Where does the speaker work?", "At a medical office", ["At a pharmacy", "At a fitness center", "At a hotel"], "2 giây đầu nghe ngay 'City Dental Clinic' = medical office."],
    ["Vùng 2: 'The patio looks lovely, BUT the forecast predicts rain at noon.' Hỏi: What concern does the woman raise?", "Possible bad weather", ["High catering costs", "Not enough chairs", "Loud street noise"], "Sau 'BUT' nêu mối lo ngại về thời tiết."],
    ["Vùng 3: 'Could you please pass out these handouts to the group?' Hỏi: What is the listener asked to do?", "Distribute written materials", ["Collect money", "Set up microphones", "Turn off the lights"], "Paraphrase: 'pass out handouts' = 'distribute written materials'."],
    ["Vùng 1: 'Attention shoppers, our bakery is offering fresh bread at 20% off.' Hỏi: Where is this announcement made?", "In a supermarket", ["At an airport", "In a library", "At a bank"], "'Attention shoppers' → thông báo trong siêu thị."],
    ["Vùng 2: 'I thought the deadline was Friday, ACTUALLY it was moved up to Wednesday.' Hỏi: When is the project due?", "On Wednesday", ["On Friday", "On Monday", "Next week"], "Đáp án đúng nằm SAU 'ACTUALLY' (dời lên thứ Tư)."],
    ["Vùng 3: 'Please remain seated until the bus comes to a complete stop.' Hỏi: What should passengers do?", "Stay in their seats", ["Show their tickets", "Grab their bags now", "Exit from the rear"], "Hướng dẫn cuối bài nói: remain seated = stay in their seats."],
    ["Vùng 1: 'We're interviewing three finalists for the marketing role today.' Hỏi: What are the speakers discussing?", "Hiring a new employee", ["Launching an ad", "Moving offices", "Ordering laptops"], "Vùng 1 nêu chủ đề chính: phỏng vấn tuyển dụng."],
    ["Vùng 3: 'I'll send you a calendar invite for 3 P.M. tomorrow.' Hỏi: What will the woman do next?", "Schedule a meeting", ["Cancel an order", "Book a hotel", "Print a report"], "'I'll send a calendar invite' = lên lịch họp."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-paraphrase": () => [
    ["Trong bài: 'Guests receive a complimentary breakfast.' Từ đồng nghĩa của 'complimentary' là?", "Free of charge", ["Expensive", "Optional", "Delayed"], "complimentary = free / at no charge (miễn phí)."],
    ["Trong bài: 'The seminar has been postponed until June.' Từ đồng nghĩa của 'postponed' là?", "Rescheduled for a later date", ["Canceled permanently", "Moved indoors", "Shortened"], "postpone = delay / reschedule for a later date."],
    ["Trong bài: 'Customers can purchase tickets online.' Từ đồng nghĩa của 'purchase' là?", "Buy", ["Refund", "Print", "Exchange"], "purchase = buy (mua)."],
    ["Trong bài: 'The outdoor concert was called off.' Từ đồng nghĩa của 'called off' là?", "Canceled", ["Announced", "Recorded", "Extended"], "call off = cancel (hủy bỏ)."],
    ["Trong bài: 'All personnel must wear safety glasses.' Từ đồng nghĩa của 'personnel' là?", "Staff members", ["Visitors", "Suppliers", "Customers"], "personnel = employees / staff members."],
    ["Trong bài: 'Items are available at a reduced rate.' Từ đồng nghĩa của 'reduced rate' là?", "Discounted price", ["Full cost", "Fixed salary", "High fee"], "reduced rate = discount / lower price."],
    ["Trong bài: 'Please inquire about group packages.' Từ đồng nghĩa của 'inquire about' là?", "Ask for information regarding", ["Pay for", "Complain about", "Cancel"], "inquire about = ask about (hỏi thông tin)."],
    ["Trong bài: 'The contract must be revised before signing.' Từ đồng nghĩa của 'revised' là?", "Modified / Updated", ["Destroyed", "Printed", "Ignored"], "revise = modify / update (chỉnh sửa)."],
    ["Trong bài: 'Safety checks are conducted annually.' Từ đồng nghĩa của 'annually' là?", "Once a year", ["Every month", "Every week", "Twice a day"], "annually = every year / once a year."],
    ["Trong bài: 'Please wrap up the discussion by 4 P.M.' Từ đồng nghĩa của 'wrap up' là?", "Finish / Complete", ["Begin", "Interrupt", "Record"], "wrap up = finish / complete (kết thúc)."],
    ["Trong bài: 'Applicants must submit their portfolios.' Từ đồng nghĩa của 'submit' là?", "Turn in / Hand in", ["Review", "Copy", "Discard"], "submit = hand in / turn in (nộp)."],
    ["Trong bài: 'The elevator is undergoing maintenance.' Từ đồng nghĩa của 'maintenance' là?", "Repair / Servicing", ["Decoration", "Removal", "Inspection only"], "maintenance = repair / servicing (bảo trì/sửa chữa)."],
    ["Trong bài: 'Participants should register before Friday.' Từ đồng nghĩa của 'register' là?", "Sign up", ["Check out", "Drop by", "Log off"], "register = sign up (đăng ký)."],
    ["Trong bài: 'The store is located adjacent to the station.' Từ đồng nghĩa của 'adjacent to' là?", "Next to", ["Far from", "Inside", "Underneath"], "adjacent to = next to (ngay cạnh)."],
    ["Trong bài: 'We offer a wide assortment of teas.' Từ đồng nghĩa của 'assortment' là?", "Variety / Selection", ["Shortage", "Discount", "Delivery"], "assortment = variety / selection (sự đa dạng)."],
    ["Trong bài: 'Attendance at the briefing is mandatory.' Từ đồng nghĩa của 'mandatory' là?", "Required", ["Optional", "Free", "Brief"], "mandatory = required / compulsory (bắt buộc)."],
    ["Trong bài: 'The vendor will reimburse travel costs.' Từ đồng nghĩa của 'reimburse' là?", "Pay back / Refund", ["Increase", "Estimate", "Borrow"], "reimburse = pay back / refund (hoàn trả chi phí)."],
    ["Trong bài: 'Our warehouse has ample storage space.' Từ đồng nghĩa của 'ample' là?", "Plenty of / More than enough", ["Limited", "Expensive", "Empty"], "ample = plenty of (dồi dào, rộng rãi)."],
    ["Trong bài: 'The new software will streamline billing.' Từ đồng nghĩa của 'streamline' là?", "Make more efficient", ["Complicate", "Delay", "Replace staff"], "streamline = simplify / make more efficient (tinh gọn)."],
    ["Trong bài: 'Please notify us prior to arrival.' Từ đồng nghĩa của 'prior to' là?", "Before", ["After", "During", "Without"], "prior to = before (trước khi)."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  // ==================== TẦNG CAO (8 BANKS x 20) ====================
  "cao-participle-reduction": () => [
    ["All applications ______ after October 15 will not be considered.", "received", ["receive", "receiving", "are received"], "Câu đã có V chính 'will not be considered' → rút gọn bị động (được nhận): received."],
    ["______ in downtown Seattle, the hotel offers easy access to transit.", "Located", ["Locating", "Locate", "To locate"], "Chủ ngữ sau dấu phẩy 'the hotel' ĐƯỢC tọa lạc → rút gọn bị động: Located."],
    ["Employees ______ to attend the workshop should register online.", "wishing", ["wished", "wish", "are wishing"], "Câu đã có V chính 'should register'; 'Employees' chủ động muốn tham dự → V-ing: wishing."],
    ["The proposal ______ by the marketing team won unanimous approval.", "submitted", ["submitting", "submit", "was submitted"], "Câu đã có V chính 'won' + có 'by the marketing team' → rút gọn bị động: submitted."],
    ["______ the final report early, Ms. Lin left the office at four.", "Finishing", ["Finished", "Finish", "To be finished"], "'Ms. Lin' chủ động hoàn thành + CÓ tân ngữ 'the final report' → V-ing: Finishing."],
    ["The keynote speech was so ______ that everyone applauded loudly.", "inspiring", ["inspired", "inspire", "inspiration"], "Bài phát biểu GÂY RA cảm hứng (bản chất vật) → tính từ V-ing: inspiring."],
    ["Customers were ______ with the speed of the replacement service.", "satisfied", ["satisfying", "satisfy", "satisfaction"], "Khách hàng CẢM THẤY hài lòng (cảm xúc người) → tính từ V-ed: satisfied."],
    ["Any items ______ on the bus will be kept at the lost-and-found.", "left", ["leaving", "leave", "are left"], "Câu đã có V chính 'will be kept'; đồ vật bị bỏ quên → rút gọn bị động: left."],
    ["The technician ______ the server is from our headquarters.", "repairing", ["repaired", "repairs", "is repairing"], "Câu đã có V chính 'is' + CÓ tân ngữ 'the server' → rút gọn chủ động: repairing."],
    ["______ with the previous model, the new phone has twice the battery life.", "Compared", ["Comparing", "Compare", "To compare"], "Chủ ngữ 'the new phone' ĐƯỢC so sánh với mẫu cũ → rút gọn bị động: Compared."],
    ["Passengers ______ on Flight 402 should proceed to Gate B.", "traveling", ["traveled", "travel", "are traveling"], "Câu đã có V chính 'should proceed'; hành khách chủ động di chuyển → traveling."],
    ["The building ______ in 1920 has recently been restored.", "constructed", ["constructing", "construct", "was constructed"], "Câu đã có V chính 'has been restored'; tòa nhà ĐƯỢC xây → constructed."],
    ["We received an ______ number of responses to our job ad.", "overwhelming", ["overwhelmed", "overwhelm", "overwhelms"], "Số lượng gây choáng ngợp → tính từ V-ing: overwhelming."],
    ["______ by the positive reviews, the café opened a second branch.", "Encouraged", ["Encouraging", "Encourage", "To encourage"], "Có 'by the positive reviews' (bị động) → Encouraged."],
    ["The manual ______ in the box explains all setup steps.", "included", ["including", "include", "is included"], "Câu đã có V chính 'explains'; sách ĐƯỢC kèm trong hộp → included."],
    ["Guests ______ dietary restrictions should inform the caterer.", "having", ["had", "have", "are having"], "Câu đã có V chính 'should inform' + CÓ tân ngữ 'dietary restrictions' → having."],
    ["The results of the consumer survey were quite ______.", "surprising", ["surprised", "surprise", "surprisingly"], "Kết quả GÂY ngạc nhiên → tính từ V-ing: surprising."],
    ["Products ______ online can be returned to any retail store.", "purchased", ["purchasing", "purchase", "are purchased"], "Câu đã có V chính 'can be returned'; sản phẩm ĐƯỢC mua → purchased."],
    ["______ from the train station, the museum is only five minutes away.", "Walking", ["Walked", "Walk", "To walk"], "Hành động chủ động đi bộ → Walking."],
    ["The data ______ during the audit confirmed our budget projections.", "collected", ["collecting", "collect", "was collected"], "Câu đã có V chính 'confirmed'; dữ liệu ĐƯỢC thu thập → collected."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-relative-clauses": () => [
    ["The warehouse ______ we visited last week will be expanded.", "which", ["where", "whose", "what"], "'we visited' THIẾU tân ngữ (visited cái gì?) → phải dùng WHICH, không dùng 'where'!"],
    ["The branch ______ Ms. Chen works was recently renovated.", "where", ["which", "whose", "what"], "'Ms. Chen works' là mệnh đề ĐẦY ĐỦ (work là nội động từ) → dùng trạng từ quan hệ WHERE."],
    ["We hired a consultant ______ expertise in logistics is unmatched.", "whose", ["who", "whom", "which"], "Đứng trước danh từ 'expertise' chỉ sở hữu → WHOSE."],
    ["The conference, ______ is held annually in May, attracts 800 guests.", "which", ["that", "what", "where"], "Sau dấu phẩy (,) CẤM dùng 'that' → dùng WHICH."],
    ["Please tell us ______ you think of the redesigned homepage.", "what", ["which", "that", "whose"], "Không có danh từ phía trước + nghĩa 'điều mà' (= the thing that) → WHAT."],
    ["The manager to ______ you addressed the letter is on leave.", "whom", ["who", "that", "whose"], "Đứng ngay sau giới từ 'to' chỉ người → dùng WHOM (cấm 'who/that')."],
    ["The hotel in ______ the delegates are staying is near the bay.", "which", ["that", "where", "what"], "Sau giới từ 'in' chỉ vật/nơi chốn → 'in WHICH' (= where)."],
    ["Anyone ______ wishes to join the committee should contact HR.", "who", ["whom", "whose", "which"], "Làm chủ ngữ chỉ người trước động từ 'wishes' → WHO."],
    ["The company ______ logo won the design award is based in Osaka.", "whose", ["which", "that", "where"], "Đứng trước danh từ 'logo' chỉ sở hữu (logo của công ty) → WHOSE."],
    ["This is the exact report ______ the board requested yesterday.", "that", ["where", "whose", "what"], "Mệnh đề xác định thiếu tân ngữ của 'requested' → THAT (hoặc which)."],
    ["The city ______ the trade fair will take place has great transit.", "where", ["which", "whose", "what"], "'the trade fair will take place' đã đầy đủ S+V → WHERE."],
    ["The printer, ______ we bought only a month ago, needs repair.", "which", ["that", "what", "whose"], "Sau dấu phẩy (,) → cấm 'that', chọn WHICH."],
    ["She is the engineer ______ led the solar panel project.", "who", ["whom", "whose", "which"], "Làm chủ ngữ trước động từ 'led' chỉ người → WHO."],
    ["We need to decide ______ steps to take next.", "which", ["who", "where", "whom"], "Đứng trước 'steps' trong câu lựa chọn → WHICH."],
    ["The supplier from ______ we buy packaging raised its prices.", "whom", ["who", "that", "whose"], "Sau giới từ 'from' chỉ người/bên đối tác → WHOM."],
    ["That is precisely ______ our customers have been asking for.", "what", ["that", "which", "where"], "Không có danh từ phía trước, làm tân ngữ cho 'asking for' → WHAT."],
    ["The museum ______ houses the ancient manuscripts closes at six.", "which", ["where", "whose", "what"], "Thiếu CHỦ NGỮ trước động từ 'houses' → dùng WHICH (không dùng 'where' dù là nơi chốn!)."],
    ["Employees ______ badges have expired must visit security.", "whose", ["who", "whom", "which"], "Đứng trước danh từ 'badges' chỉ sở hữu → WHOSE."],
    ["The day ______ we launched the app was our busiest ever.", "when", ["which", "whose", "what"], "'we launched the app' đã đầy đủ S+V+O, thay cho ngày → WHEN."],
    ["The reason ______ the flight was delayed remains unclear.", "why", ["which", "what", "whose"], "Sau 'The reason' + mệnh đề đầy đủ → WHY."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-conditionals-inversion": () => [
    ["______ you require further assistance, please call our support line.", "Should", ["Had", "Were", "Did"], "Đảo ngữ điều kiện loại 1 (V0 'require' + vế mệnh lệnh 'please call') → SHOULD."],
    ["______ we known about the traffic jam, we would have left earlier.", "Had", ["Should", "Were", "If"], "Đảo ngữ điều kiện loại 3 ('known' V3 + 'would have left') → HAD."],
    ["______ I in your position, I would accept the promotion.", "Were", ["Should", "Had", "Was"], "Đảo ngữ điều kiện loại 2 ('would accept') → WERE."],
    ["______ the shipment arrive early, store it in Warehouse B.", "Should", ["Had", "Were", "Does"], "Đảo ngữ điều kiện loại 1 (V0 'arrive' + mệnh lệnh 'store') → SHOULD."],
    ["______ the client to cancel the order, a 10% fee would apply.", "Were", ["Should", "Had", "If"], "Đảo ngữ điều kiện loại 2 ('Were + S + to V0, ... would V0') → WERE."],
    ["______ the team checked the figures, the error would have been avoided.", "Had", ["Should", "Were", "Did"], "Đảo ngữ loại 3 ('checked' V3 + 'would have been avoided') → HAD."],
    ["You may exchange the item ______ that you keep the receipt.", "provided", ["unless", "despite", "should"], "'provided (that)' = miễn là (thay cho If)."],
    ["______ you have any questions about your invoice, e-mail billing.", "Should", ["Had", "Were", "Do"], "Đảo ngữ loại 1 trang trọng cuối email → SHOULD."],
    ["______ we to expand into Europe, we would need local partners.", "Were", ["Should", "Had", "Are"], "Đảo ngữ loại 2: 'Were + S + to V0, ... would V0'."],
    ["______ the weather been clearer, the outdoor event would have succeeded.", "Had", ["Should", "Were", "Has"], "Đảo ngữ loại 3: 'Had + S + V3 (been), ... would have V3'."],
    ["______ any equipment malfunction, notify maintenance immediately.", "Should", ["Had", "Were", "Does"], "Đảo ngữ loại 1: 'Should + S + V0 (malfunction)'."],
    ["If the software ______ tested earlier, the bug would not have occurred.", "had been", ["was", "were", "has been"], "Điều kiện loại 3 bị động ('would not have occurred') → had been."],
    ["We will offer free shipping ______ your order exceeds $100.", "as long as", ["despite", "unless", "had"], "'as long as' = miễn là (tương đương If)."],
    ["______ Mr. Sato not missed his train, he would have joined the panel.", "Had", ["Should", "Were", "Did"], "Đảo ngữ loại 3 phủ định: 'Had + S + not + V3' (không dùng didn't!)."],
    ["______ you need to reschedule, please give us 24 hours' notice.", "Should", ["Had", "Were", "Will"], "Đảo ngữ loại 1: 'Should you need...'."],
    ["If our branch ______ more space, we would hire five more designers.", "had", ["has", "will have", "has had"], "Điều kiện loại 2 ('would hire') → V2 quá khứ giả định: 'had'."],
    ["Bring an umbrella ______ it rains during the outdoor tour.", "in case", ["despite", "unless", "had"], "'in case' = phòng khi."],
    ["______ the budget approved tomorrow, construction will begin in May.", "Should ... be (hoặc If)", ["Had", "Were", "Unless"], "Điều kiện loại 1 với tương lai 'will begin' → dùng If / Should...be."],
    ["______ they offered a lower quote, we would have signed with them.", "Had", ["Should", "Were", "Have"], "Đảo ngữ loại 3 ('would have signed') → HAD."],
    ["______ the printer jam again, call IT at extension 205.", "Should", ["Had", "Were", "Does"], "Đảo ngữ loại 1 (V0 'jam' + mệnh lệnh 'call') → SHOULD."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-subjunctive": () => [
    ["The auditor recommended that the department ______ its records immediately.", "review", ["reviews", "reviewed", "reviewing"], "Thức giả định: 'recommended that + S + V nguyên mẫu' (không chia theo chủ ngữ số ít)."],
    ["It is essential that every passenger ______ a valid passport.", "carry", ["carries", "carried", "carrying"], "'It is essential that + S + V0' → carry."],
    ["The safety policy requires that hard hats ______ worn on site.", "be", ["are", "were", "being"], "Bị động thức giả định: 'requires that + S + BE + V3'."],
    ["Ms. Park insisted that the contract ______ signed before Friday.", "be", ["is", "was", "will be"], "'insisted that + S + BE + V3' → be."],
    ["The director suggested that the team ______ the launch by one week.", "postpone", ["postpones", "postponed", "postponing"], "'suggested that + S + V0' → postpone."],
    ["It is mandatory that all staff ______ the security briefing.", "attend", ["attends", "attended", "attending"], "'It is mandatory that + S + V0' → attend."],
    ["The client requested that the invoice ______ sent by express mail.", "be", ["is", "was", "has been"], "Bị động giả định: 'requested that + S + BE + V3'."],
    ["Management demanded that the vendor ______ the defective units.", "replace", ["replaces", "replaced", "replacing"], "'demanded that + S + V0' → replace."],
    ["It is imperative that the report ______ contain any errors.", "not", ["doesn't", "didn't", "isn't"], "Phủ định thức giả định: 'that + S + NOT + V0' (không dùng doesn't!)."],
    ["The committee proposed that Mr. Lee ______ the new task force.", "lead", ["leads", "led", "leading"], "'proposed that + S + V0' → lead."],
    ["HR advised that each applicant ______ two reference letters.", "provide", ["provides", "provided", "providing"], "'advised that + S + V0' → provide."],
    ["It is vital that the backup server ______ tested every Sunday.", "be", ["is", "was", "will be"], "Bị động giả định: 'It is vital that + S + BE + V3'."],
    ["The doctor recommended that she ______ from lifting heavy boxes.", "refrain", ["refrains", "refrained", "refraining"], "'recommended that + S + V0' → refrain."],
    ["Our lawyer insisted that the clause ______ clarified in writing.", "be", ["is", "was", "has been"], "Bị động giả định: 'insisted that + S + BE + V3'."],
    ["It is necessary that every guest ______ in at the front desk.", "sign", ["signs", "signed", "signing"], "'It is necessary that + S + V0' → sign."],
    ["The board urged that the branch ______ operating costs by 10%.", "reduce", ["reduces", "reduced", "reducing"], "'urged that + S + V0' → reduce."],
    ["The manual specifies that the machine ______ cleaned weekly.", "be", ["is", "was", "being"], "Bị động giả định: 'specifies that + S + BE + V3'."],
    ["The supervisor requested that nobody ______ the lab without gloves.", "enter", ["enters", "entered", "entering"], "'requested that + S + V0' → enter."],
    ["It is crucial that the shipment ______ before the store opens.", "arrive", ["arrives", "arrived", "arriving"], "'It is crucial that + S + V0' → arrive."],
    ["The contract stipulates that payment ______ made within 30 days.", "be", ["is", "was", "will be"], "'stipulates that + S + BE + V3' → be."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-causative-verb-patterns": () => [
    ["The office manager will have the air conditioner ______ before summer.", "inspected", ["inspect", "inspecting", "to inspect"], "Gây khiến bị động: 'have + [VẬT] + V3' → inspected."],
    ["Ms. Lin had an assistant ______ the client invitations.", "mail", ["mailed", "mailing", "to mail"], "Gây khiến chủ động: 'have + [NGƯỜI] + V0' → mail."],
    ["We got a local agency ______ our company website.", "to redesign", ["redesign", "redesigning", "redesigned"], "'get + [NGƯỜI] + TO V0' → to redesign."],
    ["The director will get the contract ______ by our legal team.", "reviewed", ["review", "to review", "reviewing"], "'get + [VẬT] + V3' → reviewed."],
    ["The new software enables employees ______ expenses from their phones.", "to submit", ["submit", "submitting", "submitted"], "'enable + O + TO V0' → to submit."],
    ["The manager let the interns ______ early on Friday.", "leave", ["to leave", "leaving", "left"], "'let + O + V0' → leave."],
    ["The strict deadline made the entire team ______ overtime.", "work", ["to work", "working", "worked"], "'make + O + V0' → work."],
    ["We strongly recommend ______ your flight at least two weeks ahead.", "booking", ["to book", "book", "booked"], "'recommend + V-ing' (khi không có tân ngữ người) → booking."],
    ["The company decided to discontinue ______ the older printer model.", "manufacturing", ["to manufacture", "manufacture", "manufactured"], "'discontinue + V-ing' → manufacturing."],
    ["Please avoid ______ large attachments to the group mailing list.", "sending", ["to send", "send", "sent"], "'avoid + V-ing' → sending."],
    ["The workshop helped new hires ______ the accounting software faster.", "learn", ["learning", "learned", "learns"], "'help + O + (to) V0' → learn."],
    ["The board is considering ______ a branch in Singapore.", "opening", ["to open", "open", "opened"], "'consider + V-ing' → opening."],
    ["Our policy does not allow visitors ______ photos in the lab.", "to take", ["take", "taking", "taken"], "'allow + O + TO V0' → to take."],
    ["I need to have my laptop ______ before the business trip.", "repaired", ["repair", "to repair", "repairing"], "'have + [VẬT: laptop] + V3' → repaired."],
    ["The supervisor encouraged staff ______ in the safety seminar.", "to participate", ["participate", "participating", "participated"], "'encourage + O + TO V0' → to participate."],
    ["They postponed ______ the new store until next spring.", "opening", ["to open", "open", "opened"], "'postpone + V-ing' → opening."],
    ["The receptionist had the courier ______ the package at the desk.", "leave", ["to leave", "leaving", "left"], "'have + [NGƯỜI: courier] + V0' → leave."],
    ["We reminded all guests ______ their parking tickets validated.", "to have", ["having", "had", "have"], "'remind + O + TO V0' → to have."],
    ["Would you mind ______ the conference room door?", "closing", ["to close", "close", "closed"], "'mind + V-ing' → closing."],
    ["The HR manager advised her ______ for the leadership role.", "to apply", ["apply", "applying", "applied"], "'advise + O + TO V0' → to apply."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-sentence-insertion": () => [
    ["Câu cần chèn: 'However, this discount does not apply to custom orders.' Nên đặt sau câu nào?", "All items are 20% off this week.", ["Our store is located on Oak Street.", "Thank you for visiting our shop.", "We open at 9 A.M. daily."], "Móc xích: 'this discount' + 'However' → phải đứng ngay sau câu nói về giảm giá."],
    ["Câu trước: 'We recently upgraded our online billing portal.' Câu nào nối tiếp mượt nhất?", "As a result, customers can now pay invoices in seconds.", ["The café menu changes every Friday.", "Parking is free behind the building.", "Last year's picnic was rained out."], "Móc xích: 'As a result' nối kết quả trực tiếp của việc nâng cấp cổng thanh toán."],
    ["Câu cần chèn: 'These badges must be worn visibly at all times.' Nên đặt sau câu nào?", "New security passes will be issued on Monday.", ["The cafeteria serves hot lunch.", "Our CEO is visiting Tokyo.", "Annual reviews begin in May."], "Móc xích đại từ: 'These badges' = 'New security passes' vừa nhắc ở câu trước."],
    ["Câu sau chỗ trống: 'Therefore, please back up all your files before Friday.' Câu cần điền nói về?", "The IT team will perform a full server upgrade this weekend.", ["Our office is hiring two interns.", "The holiday party starts at six.", "New coffee machines have arrived."], "Soi câu PHÍA SAU: 'Therefore, back up files' → nguyên nhân là bảo trì/nâng cấp máy chủ."],
    ["Câu cần chèn: 'In addition, participants will receive a printed workbook.' Nên đặt sau câu nào?", "The workshop fee includes lunch and refreshments.", ["The building has three elevators.", "Please park in Lot C.", "The train arrives at 8:15."], "'In addition' bổ sung thêm quyền lợi đi kèm phí workshop."],
    ["Câu cần chèn: 'Unfortunately, that model is currently out of stock.' Nên đặt sau câu nào?", "Thank you for ordering the Turbo Blender X2.", ["Our store opened in 2010.", "Delivery takes two days.", "We accept all major cards."], "'that model' + 'Unfortunately' nối ngay sau tên sản phẩm khách đặt."],
    ["Câu sau chỗ trống: 'For this reason, we have hired three extra support agents.' Câu cần điền nói về?", "Customer inquiry volume has doubled over the past quarter.", ["The office lobby was repainted.", "Our website won a design award.", "Tickets are sold at the door."], "Soi câu sau 'For this reason' → nguyên nhân phải là lượng yêu cầu khách tăng gấp đôi."],
    ["Câu cần chèn: 'They will be glad to answer any questions you may have.' Nên đặt sau câu nào?", "Our regional managers will attend the open house.", ["The brochure has ten pages.", "Free Wi-Fi is available.", "The meeting ended early."], "Đại từ 'They' thay cho danh từ số nhiều chỉ người 'Our regional managers'."],
    ["Câu trước: 'The bridge closure has delayed several morning routes.' Câu nối tiếp hợp lý nhất?", "Consequently, buses may arrive up to ten minutes late.", ["The library has new computers.", "Tickets cost five dollars.", "Summer classes start in June."], "'Consequently' nêu hệ quả trực tiếp của việc đóng cầu."],
    ["Câu cần chèn: 'Such feedback helps us improve our service quality.' Nên đặt sau câu nào?", "We appreciate the detailed comments you shared in our survey.", ["The store closes at 9 P.M.", "Receipts are sent by e-mail.", "Parking passes expire soon."], "'Such feedback' = 'the detailed comments' ở câu ngay trước."],
    ["Câu sau chỗ trống: 'Instead, it will be held in the Grand Ballroom.' Câu cần điền nói về?", "The awards dinner will no longer take place on the patio.", ["Guests should wear formal attire.", "Parking is complimentary.", "Dinner starts at seven."], "'Instead' (thay vào đó) → câu trước phải nói địa điểm cũ bị hủy/đổi."],
    ["Câu cần chèn: 'He brings over fifteen years of finance experience.' Nên đặt sau câu nào?", "Please welcome David Cho as our new chief accountant.", ["Our office has fifty staff.", "The budget is due Friday.", "Sales rose 12% last year."], "Đại từ 'He' nối ngay sau câu giới thiệu 'David Cho'."],
    ["Câu trước: 'Our downtown branch is undergoing major renovations.' Câu nối tiếp tự nhiên nhất?", "During this time, customers may visit our Northside store.", ["We sell organic coffee beans.", "The website is easy to use.", "All staff wear blue uniforms."], "'During this time' nối mạch thời gian của đợt cải tạo."],
    ["Câu cần chèn: 'Otherwise, your reservation will be released automatically.' Nên đặt sau câu nào?", "Please confirm your booking before 6:00 P.M.", ["Breakfast is served at seven.", "The hotel has a swimming pool.", "Check-in begins at noon."], "'Otherwise' (nếu không thì) nối ngay sau yêu cầu xác nhận trước 6h."],
    ["Câu sau chỗ trống: 'This change will reduce paper waste by 40 percent.' Câu cần điền nói về?", "Starting May 1, all pay stubs will be delivered electronically.", ["The break room has new chairs.", "Our team won an award.", "Parking fees remain unchanged."], "'This change' + 'reduce paper waste' → chuyển sang phiếu lương điện tử."],
    ["Câu cần chèn: 'For example, you can now track shipments in real time.' Nên đặt sau câu nào?", "Our updated mobile app introduces several helpful features.", ["The app is blue and white.", "Store hours are posted online.", "Returns require a receipt."], "'For example' minh họa cho 'several helpful features'."],
    ["Câu trước: 'Registration for the seminar closed yesterday.' Câu nối tiếp hợp lý nhất?", "However, a few seats may still open on the waiting list.", ["The speaker is from Canada.", "Coffee will be provided.", "Room 204 is upstairs."], "'However' mở ra ngoại lệ sau thông báo đã đóng đăng ký."],
    ["Câu cần chèn: 'If you have already paid, please disregard this notice.' Nên đặt ở vị trí nào trong thư nhắc thanh toán?", "Ở câu kết cuối thư (sau lời nhắc hạn thanh toán).", ["Ở ngay dòng tiêu đề.", "Trước lời chào Dear Customer.", "Ở giữa bảng giá sản phẩm."], "Câu miễn trừ thanh toán luôn đứng ở cuối thư nhắc nợ TOEIC."],
    ["Câu sau chỗ trống: 'Both options include a two-year warranty.' Câu cần điền nói về?", "Customers may choose between the Standard and Pro packages.", ["The store is closed Sunday.", "Shipping is free today.", "Our hotline is open 24/7."], "'Both options' đòi hỏi câu trước phải vừa nêu đúng 2 lựa chọn."],
    ["Câu cần chèn: 'It will remain on display until the end of August.' Nên đặt sau câu nào?", "The museum just unveiled a rare ceramic sculpture.", ["Tickets cost twelve dollars.", "No flash photos are allowed.", "The gift shop sells books."], "'It' thay cho danh từ số ít 'a rare ceramic sculpture'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-graphic-intent": () => [
    ["Biểu đồ Giá: Standard $20 (no lunch) | Deluxe $35 (includes lunch). Nghe: 'I'll take the one with lunch.' Hỏi: Khách trả bao nhiêu?", "$35", ["$20", "$55", "$15"], "4 đáp án là cột Giá → nghe cột Quyền lợi ('with lunch') → gióng sang $35."],
    ["Bảng Chuyến bay: FL102 Boston (On Time) | FL205 Chicago (Delayed) | FL308 Miami (Boarding). Nghe: 'The flight to Chicago is delayed.' Hỏi: Chuyến nào bị hoãn?", "FL205", ["FL102", "FL308", "FL400"], "Nghe 'Chicago / delayed' → gióng ngang sang cột mã chuyến bay: FL205."],
    ["Bản đồ phố: [Bank] — [Café] — [Library]. Nghe: 'Meet me at the place right next to the bank.' Hỏi: Họ gặp nhau ở đâu?", "The Café", ["The Bank", "The Library", "The Park"], "Bẫy lặp từ 'Bank'! Nghe kỹ giới từ 'next to the bank' → Café."],
    ["Ý ngầm: Nam: 'Can you help me move these boxes?' Nữ: 'I'm about to head into a client meeting.' Nữ có ý gì?", "She cannot help right now.", ["She wants to carry the boxes.", "The meeting is canceled.", "She needs more boxes."], "Đọc câu hỏi ngay trước (nhờ bê đồ) → viện cớ sắp họp = từ chối khéo."],
    ["Lịch trình: 9:00 Keynote | 10:30 Workshop A | 1:00 Panel | 3:00 Closing. Nghe: 'We have to skip the session right after lunch.' Hỏi: Bỏ qua mục nào?", "The 1:00 Panel", ["Keynote", "Workshop A", "Closing"], "Gióng khung giờ sau trưa (1:00) → Panel."],
    ["Ý ngầm: Nữ: 'Did you finish the budget?' Nam: 'It's been sitting on your desk since 9 A.M.' Nam có ý gì?", "He already completed and delivered it.", ["He forgot to do it.", "He lost the report.", "He needs more time."], "Câu trích dẫn trả lời câu hỏi 'Did you finish?' → đã làm xong từ sáng."],
    ["Danh bạ: Room 101 HR | Room 104 IT | Room 108 Billing. Nghe: 'My laptop won't connect to Wi-Fi.' Hỏi: Nên tới phòng nào?", "Room 104", ["Room 101", "Room 108", "Room 100"], "Sự cố Wi-Fi/laptop → bộ phận IT → gióng sang Room 104."],
    ["Ý ngầm: Nam: 'Should we order 50 chairs?' Nữ: 'Only 25 people signed up.' Nữ có ý gì?", "50 chairs is too many.", ["They need 75 chairs.", "The event is sold out.", "She will buy the chairs."], "Phản bác nhẹ đề xuất 50 ghế bằng con số thực tế chỉ 25 người."],
    ["Bảng Giảm giá: 1–9 cái ($10/cái) | 10–49 cái ($8/cái) | 50+ cái ($6/cái). Nghe: 'Let's order thirty mugs.' Hỏi: Đơn giá mỗi cái?", "$8", ["$10", "$6", "$30"], "30 cái nằm trong khung 10–49 → gióng sang đơn giá $8."],
    ["Ý ngầm: Nữ: 'The printer is broken again.' Nam: 'Not again!' Nam thể hiện thái độ gì?", "Frustration / Annoyance", ["Excitement", "Relief", "Agreement to buy"], "'Not again!' sau tin máy hỏng lại nữa → sự bực bội/ngán ngẩm."],
    ["Bảng Lịch tàu: Express 8:00 (Nonstop) | Local 8:15 (5 stops). Nghe: 'I want the fastest train with no stops.' Hỏi: Đi chuyến mấy giờ?", "8:00", ["8:15", "8:30", "9:00"], "Nghe 'no stops' (= Nonstop) → gióng sang giờ 8:00."],
    ["Ý ngầm: Nam: 'Do you think Mark will finish by noon?' Nữ: 'He has never missed a deadline.' Nữ có ý gì?", "She is confident Mark will finish on time.", ["Mark is always late.", "Mark quit his job.", "The deadline was moved."], "Khen chưa bao giờ trễ hạn → tin tưởng Mark sẽ xong đúng giờ."],
    ["Bản đồ phòng: Cửa vào → Bàn lễ tân → Sảnh A (trái) | Sảnh B (phải). Nghe: 'Turn right after the reception desk.' Hỏi: Đi vào đâu?", "Hall B", ["Hall A", "Reception", "Exit"], "Gióng hướng 'right after reception' → Hall B."],
    ["Ý ngầm: Nữ: 'Shall we take a cab to the hotel?' Nam: 'It's only two blocks away.' Nam có ý gì?", "They should walk instead of taking a cab.", ["The hotel is very far.", "Cabs are very cheap.", "He is lost."], "Nhắc chỉ cách 2 dãy nhà → gợi ý đi bộ cho gần."],
    ["Bảng Gói cước: Basic 5GB ($15) | Plus 20GB ($25) | Pro Unlimited ($40). Nghe: 'I stream lots of video, so I need unlimited data.' Hỏi: Chọn gói nào?", "Pro ($40)", ["Basic ($15)", "Plus ($25)", "None"], "Nghe 'unlimited data' → gióng sang gói Pro ($40)."],
    ["Ý ngầm: Nam: 'Can we move the launch to Monday?' Nữ: 'The brochures are already printed with Tuesday's date.' Nữ có ý gì?", "Changing the date is impractical.", ["She likes Monday better.", "The brochures are lost.", "The launch is canceled."], "Nêu lý do đã in xong tờ rơi ngày thứ Ba → không nên đổi lịch."],
    ["Biểu đồ Doanh thu: Q1 $100k | Q2 $140k | Q3 $120k | Q4 $180k. Nghe: 'Sales dipped slightly right after our strong second quarter.' Hỏi: Nhắc tới quý nào?", "Q3", ["Q1", "Q2", "Q4"], "'right after Q2' + 'dipped' (giảm nhẹ từ 140k xuống 120k) → Q3."],
    ["Ý ngầm: Nữ: 'Is this the right size box?' Nam: 'That looks like it'll fit nicely.' Nam có ý gì?", "He approves of the box choice.", ["The box is too small.", "He wants a larger box.", "The box is damaged."], "'fit nicely' = vừa vặn → đồng ý chọn chiếc hộp đó."],
    ["Bảng Phòng họp: Oak (8 người) | Pine (15 người) | Maple (40 người). Nghe: 'Thirty guests confirmed attendance.' Hỏi: Phải đặt phòng nào?", "Maple", ["Oak", "Pine", "Lobby"], "30 khách → chỉ phòng Maple (sức chứa 40) đủ chỗ."],
    ["Ý ngầm: Nam: 'I forgot to bring my umbrella.' Nữ: 'Look at the bright blue sky!' Nữ có ý gì?", "He won't need an umbrella today.", ["It is about to rain.", "She has an extra umbrella.", "They should stay inside."], "Chỉ trời xanh nắng đẹp → trấn an rằng hôm nay không mưa đâu."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-inference-multi-passage": () => [
    ["Đoạn 1 (Email): 'I'm registering on May 10.' Đoạn 2 (Web): 'Fee: $100 ($80 before May 15).' Hỏi: Người gửi trả bao nhiêu?", "$80", ["$100", "$20", "$180"], "Nối chéo 2 đoạn: ngày May 10 < hạn May 15 → hưởng mức ưu đãi $80."],
    ["Bài viết: 'Ms. Sato transferred from our Osaka office last March.' Suy luận nào ĐÚNG?", "She previously worked in Osaka.", ["She is moving to Osaka soon.", "She founded the Osaka branch.", "She dislikes traveling."], "Suy luận 1 bước trực tiếp từ 'transferred from Osaka'."],
    ["Đoạn 1 (Hóa đơn): 'Item #B40 — Paid $45.' Đoạn 2 (Chính sách): 'Items under $50 incur a $5 return fee.' Hỏi: Trả lại #B40 mất phí bao nhiêu?", "$5", ["Free", "$45", "$50"], "Nối chéo: $45 < $50 → áp dụng mức phí trả hàng $5."],
    ["Email: 'Unlike last year, all sessions will be recorded for staff who cannot attend.' Suy luận nào ĐÚNG?", "Last year's sessions were not recorded.", ["Nobody will attend this year.", "The recordings cost extra.", "Attendance is mandatory."], "Chú ý từ tương phản 'Unlike last year' → suy ngược lại năm ngoái không ghi hình."],
    ["Đoạn 1 (Lịch): 'Room 202: Closed for painting on Tue.' Đoạn 2 (Email): 'Our Tuesday team meeting has been moved to Room 205.' Hỏi: Bình thường họp ở phòng nào?", "Room 202", ["Room 205", "Room 200", "The lobby"], "Nối chéo: thứ Ba phòng 202 đóng cửa nên cuộc họp thứ Ba phải dời sang 205 → bình thường họp ở 202."],
    ["Memo: 'Parking permits are issued only to employees who work at least 30 hours a week.' Suy luận về thực tập sinh làm 15 giờ/tuần?", "They do not qualify for a parking permit.", ["They get free permits.", "They work on weekends.", "They must pay $30."], "15 giờ < 30 giờ → không đủ điều kiện cấp thẻ đậu xe."],
    ["Đoạn 1 (Email): 'I ordered the Deluxe Plan.' Đoạn 2 (Bảng giá): 'Deluxe Plan includes free setup + 24/7 support.' Hỏi: Khách được quyền lợi nào?", "Round-the-clock technical support", ["Free hardware", "A 50% discount", "In-person training"], "Nối chéo gói Deluxe → 24/7 support = round-the-clock support."],
    ["Quảng cáo: 'Celebrating 25 years of serving Portland since 2001!' Suy luận về công ty?", "It has operated in Portland for over two decades.", ["It opened last year.", "It is closing soon.", "It has 25 branches."], "25 năm = over two decades (suy luận chính xác không quá đà)."],
    ["Đoạn 1 (Chú thích *): '*Coupon not valid on sale items.' Đoạn 2 (Giỏ hàng): 'Jacket (On Sale $60) + Hat ($20).' Hỏi: Dùng coupon 10% cho món nào?", "Only the hat", ["Both items", "Only the jacket", "Neither item"], "Chú ý dấu sao (*) cuối coupon: không áp dụng hàng sale → chỉ giảm giá cho Hat."],
    ["Email: 'Since our supplier in Milan closed, we have switched to a local factory.' Suy luận nào ĐÚNG?", "The company used to buy from Italy.", ["The Milan factory expanded.", "Local factories are more expensive.", "Production has stopped."], "Milan thuộc Ý + 'used to buy' suy ra trực tiếp từ việc chuyển nhà cung cấp."],
    ["Đoạn 1 (Đơn xin việc): 'Fluent in Spanish and French.' Đoạn 2 (Tin tuyển dụng): 'Bilingual applicants receive priority.' Suy luận về ứng viên?", "The applicant will likely receive priority review.", ["The applicant is rejected.", "The job requires Japanese.", "The applicant lives in Spain."], "Nối chéo: nói 2 ngoại ngữ = bilingual → được ưu tiên."],
    ["Bài báo: 'After adding bike racks, employee cycling doubled.' Suy luận nào ĐÚNG?", "More staff now commute by bicycle.", ["Car parking was removed.", "The company sells bikes.", "Cycling is mandatory."], "'cycling doubled' → nhiều nhân viên đi xe đạp hơn."],
    ["Đoạn 1 (Email gửi 14/6): 'Please reply within 3 business days.' Đoạn 2 (Lịch): 'June 14 is Friday.' Hỏi: Hạn chót trả lời là thứ mấy?", "Wednesday (June 19)", ["Monday (June 17)", "Saturday (June 15)", "Sunday (June 16)"], "Nối chéo lịch: 3 ngày làm việc (bỏ T7/CN) sau T6 là T2, T3, T4 (June 19)."],
    ["Thư: 'We regret that we cannot offer you the position at this time, but we will keep your resume on file.' Suy luận?", "The applicant was not hired for the current role.", ["The applicant got the job.", "The company lost the resume.", "The position was canceled."], "Cấu trúc từ chối tuyển dụng lịch sự chuẩn TOEIC."],
    ["Đoạn 1 (Menu): 'Gluten-free pasta available on request (+$2).' Đoạn 2 (Email): 'Two of our guests have gluten allergies.' Hỏi: Cần làm gì khi đặt tiệc?", "Request gluten-free pasta for two guests", ["Cancel the dinner", "Bring outside food", "Order only salad"], "Nối chéo dị ứng gluten với ghi chú trên menu."],
    ["Email: 'Please use the side entrance while the front lobby carpet is being replaced.' Suy luận?", "The front entrance is temporarily unavailable.", ["The building is closed.", "The side door is locked.", "New desks are arriving."], "Đang thay thảm sảnh chính → lối vào chính tạm thời không dùng được."],
    ["Đoạn 1 (Thẻ thành viên): 'Gold Member since 2022.' Đoạn 2 (Quyền lợi): 'Gold Members enter the lounge for free.' Hỏi: Chủ thẻ trả phí phòng chờ bao nhiêu?", "$0 (Free)", ["$25", "$10", "$50"], "Nối chéo hạng Gold → miễn phí phòng chờ."],
    ["Báo cáo: 'Although foot traffic fell 5%, online sales surged 40%.' Suy luận về tổng doanh thu?", "Online channels drove the company's growth.", ["The store went bankrupt.", "In-store visits increased.", "The website crashed."], "Doanh số online tăng mạnh 40% bù đắp cho khách trực tiếp."],
    ["Đoạn 1 (Thông báo): 'Shuttle leaves every 30 min starting 7:00 A.M.' Đoạn 2 (Tin nhắn): 'I just missed the 8:00 shuttle!' Hỏi: Chuyến tiếp theo lúc mấy giờ?", "8:30 A.M.", ["8:15 A.M.", "9:00 A.M.", "7:30 A.M."], "Nối chéo: cách 30 phút sau 8:00 → 8:30 A.M."],
    ["Email: 'Our director is out of the country until Monday, so Mr. Wu will sign urgent forms.' Suy luận về Mr. Wu?", "He has temporary signing authority.", ["He is traveling abroad.", "He is the new CEO.", "He refuses to sign forms."], "Được ủy quyền ký giấy tờ khẩn trong lúc giám đốc đi công tác."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-tdc-exam-pacing": () => [
    ["Cấu trúc đề ôn chuẩn đầu ra TDC VOL 7 gồm bao nhiêu câu Part 5?", "40 câu", ["30 câu", "20 câu", "50 câu"], "TDC VOL 7 theo cấu trúc TOEIC cũ: Part 5 có 40 câu (nhiều hơn TOEIC hiện hành 10 câu)."],
    ["Theo cấu trúc TDC VOL 7, Part 1 (Mô tả tranh) có bao nhiêu câu?", "10 câu", ["6 câu", "15 câu", "20 câu"], "TDC VOL 7 & VOL 9 có 10 câu Part 1 (mục tiêu ăn chắc 8/10)."],
    ["Theo cấu trúc TDC VOL 7, Part 2 (Hỏi đáp) có bao nhiêu câu?", "30 câu", ["25 câu", "40 câu", "20 câu"], "Part 2 theo TDC VOL 7 có 30 câu (mục tiêu an toàn 20/30)."],
    ["Tổng thời gian phần Reading (100 câu) là 75 phút. Bạn nên dành tối đa bao nhiêu phút cho 40 câu Part 5?", "Khoảng 15 phút", ["35 phút", "45 phút", "5 phút"], "40 câu × ~22 giây ≈ 15 phút để còn đủ thời gian cho Part 6 (7p) và 48 câu Part 7 (53p)."],
    ["Nếu gặp một câu Part 5 suy nghĩ quá 20 giây vẫn chưa chắc chắn, chiến thuật tốt nhất là gì?", "Chọn phương án nghi ngờ nhất và chuyển câu ngay", ["Dừng lại nghĩ thêm 3 phút cho chắc", "Bỏ trống không tô đáp án", "Quay lại kiểm tra Part 1"], "Không bao giờ sa lầy ở Part 5 để giữ thời gian cho 48 câu Part 7 dễ tìm từ khóa hơn."],
    ["Trong lúc băng đọc hướng dẫn (Directions) của Part 3 & 4, bạn nên làm gì?", "Đọc trước 3 câu hỏi đầu tiên và gạch chân từ khóa", ["Ngồi nghỉ nhắm mắt", "Tô lại phiếu Part 1", "Đọc trước Part 7"], "Tận dụng thời gian đọc hướng dẫn giúp bạn biết trước cần nghe thông tin gì."],
    ["Mục tiêu luyện tập an toàn được đề xuất cho bài thi TDC 200 câu là bao nhiêu câu đúng?", "120/200 câu", ["60/200 câu", "195/200 câu", "80/200 câu"], "Mốc 120/200 tạo khoảng dự phòng vững chắc (Part 1: 8, P2: 20, P3: 14, P4: 13, P5: 30, P6: 8, P7: 27)."],
    ["Theo cấu trúc TDC VOL 7, Part 6 và Part 7 lần lượt có bao nhiêu câu?", "12 câu Part 6 và 48 câu Part 7", ["16 câu Part 6 và 54 câu Part 7", "20 câu Part 6 và 40 câu Part 7", "10 câu Part 6 và 50 câu Part 7"], "Cấu trúc TDC VOL 7: Part 5 (40) + Part 6 (12) + Part 7 (48) = 100 câu Reading."],
    ["Khi làm Part 3–4 (3 câu/đoạn), cách tô phiếu nào giúp tránh lỡ nhịp đoạn tiếp theo?", "Đặt ngón tay/chấm nhẹ 3 đáp án rồi tô nhanh 1 lượt khi hết đoạn", ["Tô thật tròn từng câu ngay giữa lúc băng đang đọc", "Đợi hết cả 30 câu mới nhớ lại để tô", "Bỏ qua câu 3 của mỗi đoạn"], "Đánh dấu nhanh rồi tô gọn 3 câu giúp không bỏ sót câu hỏi tiếp theo."],
    ["Phần nào chiếm nhiều câu nhất (40 câu) và có thể tăng điểm nhanh nhất bằng công thức 5–10 giây?", "Part 5", ["Part 4", "Part 6", "Part 1"], "Part 5 có 40 câu trong đề TDC, rất nhiều câu từ loại/giới từ/đại từ giải trong 5–10 giây."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "ha-articles-uncountable": () => [
    ["The new factory requires modern ______ to boost output.", "equipment", ["equipments", "an equipment", "equip"], "'equipment' là danh từ KHÔNG đếm được → không thêm -s, không dùng a/an."],
    ["Ms. Tran offered very helpful ______ during the budget review.", "advice", ["advices", "an advice", "advise"], "'advice' (lời khuyên) là danh từ không đếm được → không có 'advices' hay 'an advice'."],
    ["Please allow at least ______ hour to complete the security check.", "an", ["a", "many", "few"], "'hour' có âm 'h' câm, đọc bắt đầu bằng nguyên âm /aʊ/ → dùng 'an'."],
    ["He graduated from ______ university in Ho Chi Minh City.", "a", ["an", "few", "several"], "'university' đọc bắt đầu bằng phụ âm /juː/ → dùng 'a', không dùng 'an'."],
    ["All technicians must follow the new ______ regulations strictly.", "safety", ["safely", "safe", "safest"], "Cụm danh từ ghép (N + N) kinh điển TOEIC: 'safety regulations' (quy định an toàn)."],
    ["The latest economic ______ from headquarters is very encouraging.", "news", ["new", "newses", "a news"], "'news' là danh từ không đếm được luôn có đuôi -s và chia động từ số ít ('is')."],
    ["We received positive ______ feedback after launching the mobile app.", "customer", ["customers", "customary", "custom"], "Danh từ ghép 'customer feedback': danh từ đứng trước bổ nghĩa giữ ở dạng số ít."],
    ["Additional ______ about the internship will be posted on the website.", "information", ["informations", "an information", "inform"], "'information' không đếm được → không bao giờ thêm -s."],
    ["The hotel provides free ______ storage for guests arriving early.", "luggage", ["luggages", "a luggage", "luggaging"], "'luggage' (hành lý) là danh từ không đếm được → chọn luggage."],
    ["______ quality of the printed brochures exceeded our expectations.", "The", ["A", "An", "Many"], "Danh từ đã được xác định bởi cụm 'of the printed brochures' → dùng mạo từ 'The'."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-part1-action-vocab": () => [
    ["Tranh: Một người phụ nữ đang với tay lấy hộp hồ sơ trên giá cao. Cụm từ đúng?", "reaching for a box", ["leaning against a box", "sitting on a box", "sweeping a box"], "'reach for' = với tay lấy."],
    ["Tranh: Một người đàn ông đang đứng tựa lưng vào lan can. Cụm từ đúng?", "leaning against a railing", ["climbing over a railing", "painting a railing", "carrying a railing"], "'lean against' = dựa/tựa vào."],
    ["Tranh: Nhiều chiếc thùng carton đang được xếp chồng lên nhau trong kho.", "Boxes are stacked in the warehouse.", ["Boxes are being opened by a worker.", "A worker is carrying boxes.", "Boxes are hanging from the ceiling."], "'stacked' = được xếp chồng lên nhau (mô tả trạng thái đồ vật, không có người)."],
    ["Tranh: Một nhân viên đang kiểm tra kỹ tờ bản vẽ kỹ thuật trên bàn.", "examining a document", ["folding a document", "mailing a document", "erasing a document"], "'examine / inspect' = xem xét, kiểm tra kỹ."],
    ["Tranh: Nhiều chiếc ghế xếp ngay ngắn thành hàng trong hội trường.", "Chairs are lined up in rows.", ["Chairs are being repaired.", "People are moving chairs.", "Chairs are piled in a corner."], "'lined up in rows' = xếp thành hàng ngay ngắn."],
    ["Tranh: Tòa nhà được bao quanh bởi rất nhiều cây xanh.", "The building is surrounded by trees.", ["Trees are being planted now.", "People are climbing trees.", "Leaves are being swept."], "'surrounded by' = được bao quanh bởi."],
    ["Tranh: Người bán hàng đang sắp xếp hoa quả lên quầy trưng bày.", "arranging fruit on a display", ["eating fruit at a table", "weighing boxes on a scale", "washing the floor"], "'arrange' = sắp xếp, bày biện."],
    ["Tranh: Một người đang mặc sẵn áo khoác (không phải đang xỏ tay mặc vào). Dùng từ nào?", "He is wearing a jacket.", ["He is putting on a jacket.", "He is taking off a jacket.", "He is hanging a jacket."], "'wearing' chỉ trạng thái đang mặc sẵn; 'putting on' là hành động đang xỏ vào."],
    ["Tranh: Hai đồng nghiệp đang ngồi đối diện nhau qua bàn họp.", "facing each other across a table", ["walking away from a table", "standing behind a curtain", "carrying a table"], "'facing each other' = ngồi/đứng đối diện nhau."],
    ["Tranh: Một chiếc xe đạp đang được dựng dựa vào bức tường gạch.", "A bicycle is leaning against a brick wall.", ["A man is riding a bicycle.", "A bicycle is being repaired.", "Bicycles are parked on a bridge."], "'leaning against' dùng được cho cả người lẫn đồ vật dựng tựa vào tường."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-part2-statement-choice": () => [
    ["Nghe (A or B): 'Would you like to sit indoors or on the patio?'", "On the patio, please.", ["Yes, I sat there.", "At two o'clock."], "Câu hỏi lựa chọn 'A or B' → loại Yes/No và thời gian, chọn 1 trong 2 phương án."],
    ["Nghe (Statement): 'The air conditioner in Room 302 isn't working.'", "I'll call maintenance right away.", ["Yes, it works well.", "No, Room 302 is big."], "Câu trần thuật nêu sự cố → phản hồi hợp lý nhất là hành động xử lý sự cố."],
    ["Nghe (Tag): 'You reserved the projector for the workshop, didn't you?'", "Yes, I booked it this morning.", ["In the main hall.", "By express mail."], "Câu hỏi đuôi xử lý như câu Yes/No bình thường."],
    ["Nghe (Suggestion): 'Why don't we review the slides before lunch?'", "That's a great idea.", ["Because I ate lunch.", "Next to the lobby."], "'Why don't we...?' là lời đề nghị (không phải hỏi lý do!) → loại đáp án 'Because...'."],
    ["Nghe (A or B): 'Should I email the contract or hand-deliver it?'", "Either way is fine with me.", ["Yes, I signed it.", "For three weeks."], "Câu hỏi lựa chọn rất hay có đáp án 'Either is fine' (cách nào cũng được)."],
    ["Nghe (Statement): 'I'm running ten minutes late for the client meeting.'", "Thanks for letting me know.", ["It's ten dollars.", "He ran a marathon."], "Câu kể thông báo đi trễ → đáp án cảm ơn đã báo trước; loại bẫy lặp từ 'ten / ran'."],
    ["Nghe (Negative): 'Didn't Mr. Park already approve the travel budget?'", "No, he's still reviewing it.", ["At the airport.", "The travel agency."], "Câu hỏi phủ định trả lời thẳng sự thật: No, ông ấy vẫn đang xem xét."],
    ["Nghe (Suggestion): 'How about moving the desk closer to the window?'", "Sure, I'll help you lift it.", ["About two meters wide.", "Yes, the window is open."], "'How about + V-ing' là lời đề nghị → chọn đáp án đồng ý kèm hành động hỗ trợ."],
    ["Nghe (Statement): 'We've sold out of the medium-sized jackets.'", "Let me check the warehouse inventory.", ["Yes, I bought a medium.", "The jacket is blue."], "Câu kể báo hết hàng → phản hồi kiểm tra kho là tự nhiên và sát ngữ cảnh nhất."],
    ["Nghe (A or B): 'Did you take the train or drive to the conference?'", "Neither — I flew here.", ["Yes, the train was fast.", "In the conference room."], "Câu hỏi A or B có thể trả lời 'Neither' kèm phương án thứ 3."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "trung-conjunctive-adverbs-linking": () => [
    ["The deadline is tight; ______, the team is confident they will finish on time.", "however", ["although", "despite", "because"], "Có dấu chấm phẩy (;) trước và dấu phẩy (,) sau → chọn Trạng từ nối 'however', loại Liên từ 'although/because'."],
    ["Please keep the emergency exit ______ at all times.", "clear", ["clearly", "clarity", "clearing"], "Cấu trúc 'keep + O + Adj' → chọn Tính từ 'clear'."],
    ["Despite rising costs, the company remained ______ throughout the year.", "profitable", ["profitably", "profit", "profitability"], "'remain' là động từ nối (linking verb) → đi với Tính từ 'profitable'."],
    ["Submit your expense receipts by Friday; ______, reimbursement will be delayed.", "otherwise", ["although", "unless", "despite"], "'otherwise' (= nếu không thì) là trạng từ nối đứng giữa dấu (;) và (,)."],
    ["Clients found the new online booking system remarkably ______.", "convenient", ["conveniently", "convenience", "convene"], "Cấu trúc 'find + O + Adj' → chọn Tính từ 'convenient' (trạng từ 'remarkably' chỉ bổ nghĩa cho Adj)."],
    ["Sales grew by 25% last quarter. ______, management approved a year-end bonus.", "Therefore", ["Because", "Since", "Although"], "Đứng đầu câu mới, có dấu phẩy phía sau → chọn Trạng từ nối chỉ kết quả 'Therefore'."],
    ["The proposed schedule seems ______ for all participating departments.", "reasonable", ["reasonably", "reason", "reasoning"], "'seem' là động từ nối → phía sau cần Tính từ 'reasonable'."],
    ["The new software will make daily inventory tracking much ______.", "easier", ["easily", "ease", "easiness"], "Cấu trúc 'make + O + Adj (so sánh hơn)' → chọn 'easier'."],
    ["The conference venue is spacious; ______, it is only five minutes from the station.", "moreover", ["in addition to", "despite", "while"], "Sau dấu (;) và trước dấu (,) bổ sung ý → chọn Trạng từ nối 'moreover'."],
    ["The board considers the expansion plan financially ______.", "viable", ["viably", "viability", "vying"], "Cấu trúc 'consider + O + Adj' → chọn Tính từ 'viable' (khả thi)."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3])),

  "cao-part34-change-mind-speaker": () => [
    ["Nam: 'Let's book the hall for Tuesday.' Nữ: 'Actually, the keynote speaker arrives Wednesday, so let's do Thursday.' Hỏi: Sự kiện tổ chức thứ mấy?", "Thursday", ["Tuesday", "Wednesday", "Friday"], "Bẫy đổi ý 'Actually...' → chốt thông tin cuối cùng: Thursday."],
    ["Bài nói: 'The tour originally cost $50, but today it is discounted to $35.' Hỏi: Khách trả bao nhiêu hôm nay?", "$35", ["$50", "$15", "$85"], "Thông tin cũ ($50) bị thay thế bởi giá hiện tại sau 'but today' ($35)."],
    ["Nam: 'I can print the flyers.' Nữ: 'I'll email the invite list.' Hỏi: What does the WOMAN offer to do?", "Send invitations by e-mail", ["Print the flyers", "Reserve the venue", "Order snacks"], "Bẫy Man vs Woman: Câu hỏi hỏi WOMAN → chọn lời của người nữ (email invite list)."],
    ["Bài nói: 'Flight 415 to Gate 14 has been moved to Gate 40.' Hỏi: Hành khách phải đến cổng nào?", "Gate 40", ["Gate 14", "Gate 415", "Gate 4"], "Bẫy đổi cổng + số dễ nhầm âm 14 (fourTEEN) vs 40 (FORty) → Gate 40."],
    ["Nữ: 'Should we order sandwiches?' Nam: 'Let's get pasta instead — we had sandwiches yesterday.' Hỏi: Họ sẽ đặt món gì?", "Pasta", ["Sandwiches", "Soup", "Salad"], "Từ tín hiệu đổi ý 'instead' → chọn món mới là Pasta."],
    ["Bài nói: 'Please return forms to Room 203. Wait — Room 203 is being painted, so drop them at the front desk.' Hỏi: Nộp đơn ở đâu?", "At the front desk", ["In Room 203", "By postal mail", "In the parking lot"], "Tín hiệu sửa thông tin 'Wait — ... so' → chốt đáp án mới: front desk."],
    ["Nam: 'I'll pick up the client from the station.' Nữ: 'Great, I'll prepare the conference room.' Hỏi: What will the MAN do next?", "Meet a visitor at the station", ["Set up the conference room", "Cancel the meeting", "Book a hotel"], "Câu hỏi hỏi MAN → khóa đúng lời người nam (pick up the client)."],
    ["Bài nói: 'The webinar starts at 3:00 P.M., not 2:00 P.M. as printed on the old brochure.' Hỏi: Hội thảo bắt đầu lúc mấy giờ?", "3:00 P.M.", ["2:00 P.M.", "1:00 P.M.", "5:00 P.M."], "Thông tin đúng được nhấn mạnh trước 'not 2:00 P.M.' → 3:00 P.M."],
    ["Nữ: 'I planned to take the 8:15 train, but I missed it, so I'm taking the 8:50 one.' Hỏi: Cô ấy đi chuyến lúc mấy giờ?", "8:50", ["8:15", "8:00", "9:15"], "Bẫy số 15 vs 50 + từ đổi kế hoạch 'but I missed it, so...' → 8:50."],
    ["Nam: 'Could you review my budget draft?' Nữ: 'I'm swamped today, ask Ken instead.' Hỏi: Người nữ gợi ý gì?", "Have a colleague check the draft", ["Review it immediately", "Cancel the budget", "Submit it without review"], "Người nữ từ chối vì bận ('swamped') và chỉ sang Ken (a colleague)."]
  ].map(r => makeItem(r[0], r[1], r[2], r[3]))
};

export function getDrillQuestions(drillId) {
  let raw = [];
  if (String(drillId).startsWith("tense-")) {
    raw = buildTenseDrill(drillId);
  } else if (TRICK_DRILL_BANKS[drillId]) {
    raw = TRICK_DRILL_BANKS[drillId]();
  }

  // Shuffle question order & each question's option order on every run so user truly learns
  const shuffledQs = shuffleArray(raw);
  return shuffledQs.map((item, idx) => {
    const opts = shuffleArray(item.options);
    const labels = ["A", "B", "C", "D"];
    const formattedOpts = opts.map((text, oIdx) => ({
      id: labels[oIdx] || String(oIdx + 1),
      text,
      isCorrect: text === item.correct
    }));
    const correctOpt = formattedOpts.find(o => o.isCorrect);
    return {
      index: idx + 1,
      stem: item.stem,
      options: formattedOpts,
      correctId: correctOpt ? correctOpt.id : "A",
      correctText: item.correct,
      explain: item.explain
    };
  });
}

export function getAllDrillIds() {
  return [
    ...Object.keys(TRICK_DRILL_BANKS),
    "tense-present-simple",
    "tense-present-continuous",
    "tense-present-perfect",
    "tense-present-perfect-continuous",
    "tense-past-simple",
    "tense-past-continuous",
    "tense-past-perfect",
    "tense-past-perfect-continuous",
    "tense-future-simple",
    "tense-future-continuous",
    "tense-future-perfect",
    "tense-future-perfect-continuous"
  ];
}

/**
 * Interleaved Mix (Fix Bẫy 2 — Blocked Practice):
 * Mixes questions from multiple different tricks/tenses so the learner must identify
 * the grammar/strategy type on their own, just like in the real TOEIC exam.
 */
export function getInterleavedMixQuestions(poolType = "all", count = 20) {
  const allIds = getAllDrillIds();
  const targetIds = poolType === "tenses"
    ? allIds.filter(id => id.startsWith("tense-"))
    : poolType === "tricks"
      ? allIds.filter(id => !id.startsWith("tense-"))
      : allIds;

  const shuffledIds = shuffleArray(targetIds);
  const picked = [];
  const usedStems = new Set();

  // Round-robin across shuffled topics so consecutive questions come from different structures
  let round = 0;
  while (picked.length < count && round < 5) {
    for (const id of shuffledIds) {
      if (picked.length >= count) break;
      const bank = getDrillQuestions(id);
      const candidate = bank.find(q => !usedStems.has(q.stem));
      if (candidate) {
        usedStems.add(candidate.stem);
        picked.push({
          ...candidate,
          index: picked.length + 1,
          sourceDrillId: id
        });
      }
    }
    round++;
  }

  return picked;
}
