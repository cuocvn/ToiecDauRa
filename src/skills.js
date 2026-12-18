/**
 * Skill Taxonomy, Performance Evaluator & TOEIC Formula Cheat Sheet.
 * Classifies all 387 original questions + 123 variants into 8 TOEIC skill categories
 * and provides a structured formula reference accessible from Hub and during practice.
 */

export const SKILL_CATEGORIES = [
  { id: "word_form",          name: "Từ loại (N / V / Adj / Adv)",         guideId: "word-form" },
  { id: "verb_tense_voice",   name: "Thì & Thể bị động",                   guideId: "tenses-voice" },
  { id: "prep_conj",          name: "Giới từ & Liên từ",                   guideId: "prep-conj" },
  { id: "pronoun",            name: "Đại từ & Sở hữu",                     guideId: "pronouns" },
  { id: "vocab_collocation",  name: "Từ vựng & Cụm cố định (Collocation)", guideId: "collocations" },
  { id: "sentence_insertion", name: "Chèn câu & Mạch văn (Part 6–7)",      guideId: "reading-listening" },
  { id: "reading_comp",       name: "Đọc hiểu & Suy luận (Part 7)",        guideId: "reading-listening" },
  { id: "listening_skills",   name: "Nghe hiểu TOEIC (Part 1–4)",          guideId: "reading-listening" }
];

const PRONOUN_SET = new Set([
  "he", "him", "his", "himself", "she", "her", "hers", "herself",
  "they", "them", "their", "theirs", "themselves", "i", "we", "you",
  "it", "its", "our", "your", "everyone", "those", "whoever", "enough",
  "each other", "bac.h other", "someone", "anyone"
]);

const CONNECTOR_SET = new Set([
  "at", "on", "in", "for", "to", "by", "with", "of", "from", "down", "around", "about",
  "within", "during", "before", "while", "since", "whenever", "although", "unless",
  "whether", "except", "however", "furthermore", "therefore", "consequently", "meanwhile",
  "likewise", "instead", "instead of", "rather", "soon", "after all", "that is", "as well",
  "as well as", "in addition to", "only if", "whereas", "because of", "or", "either", "both",
  "each", "all", "every", "any", "so", "like", "that", "who", "which", "in case", "seldom",
  "now", "there", "below", "finally", "sometimes", "hourly", "afterward", "perhaps", "here",
  "even", "when", "still", "yet", "provided", "whichever", "nevertheless", "altogether",
  "in order that", "especially", "fortunately", "regarding", "though", "until", "despite",
  "past", "over", "against", "onto", "as", "such as", "as if"
]);

export function classifyQuestionSkill(q) {
  if (!q) return "vocab_collocation";
  if (q.sectionId === "part-1" || q.sectionId === "part-2" || q.sectionId === "part-3" || q.sectionId === "part-4") {
    return "listening_skills";
  }

  const texts = (q.options || []).map(o => String(o.text || "").trim());
  const lower = texts.map(t => t.toLowerCase());

  if (lower.includes("[1]") && lower.includes("[2]")) {
    return "sentence_insertion";
  }

  if (q.sectionId === "part-7") {
    if (/closest in meaning to/i.test(q.stem || "")) return "vocab_collocation";
    return "reading_comp";
  }

  const avgWords = texts.length > 0
    ? texts.reduce((s, t) => s + t.split(/\s+/).length, 0) / texts.length
    : 1;
  if (avgWords >= 4) return "sentence_insertion";

  if (lower.filter(t => PRONOUN_SET.has(t)).length >= 3) return "pronoun";
  if (lower.filter(t => CONNECTOR_SET.has(t)).length >= 3) return "prep_conj";

  // Check shared root prefix (>= 4 chars across >= 3 options)
  const roots = lower.map(t =>
    t.replace(/^(to |is |are |was |were |will |has been |have |can be |should be |had |that are |that had been |and being )/, "").slice(0, 4)
  );
  const counts = {};
  for (const r of roots) counts[r] = (counts[r] || 0) + 1;
  const maxShared = Math.max(0, ...Object.values(counts));
  if (maxShared >= 3) {
    const hasAux = lower.some(t => /\b(is|are|was|were|will|has been|have|can be|should be|had|to )\b/.test(t));
    const hasAdv = lower.some(t => /ly$/.test(t));
    const hasNounSuffix = lower.some(t => /(tion|ment|ness|ity|ance|ence|er|or|ism|ist)$/.test(t));
    if (hasAux && !hasAdv && !hasNounSuffix) return "verb_tense_voice";
    const exp = String(q.explanation || "").toLowerCase();
    if (/\b(past simple|present perfect|passive voice|future tense|finite past)\b/.test(exp)) {
      return "verb_tense_voice";
    }
    return "word_form";
  }

  return "vocab_collocation";
}

export function getSkillMeta(skillId) {
  return SKILL_CATEGORIES.find(c => c.id === skillId) || SKILL_CATEGORIES[4];
}

/**
 * Compute per-skill evaluation across all recorded attempts (both original & variant).
 */
export function evaluateSkills(attempts, itemLookupMap) {
  const buckets = new Map();
  for (const cat of SKILL_CATEGORIES) {
    buckets.set(cat.id, {
      ...cat,
      total: 0,
      correct: 0,
      wrong: 0,
      totalSeconds: 0,
      accuracy: null,
      avgSeconds: null,
      levelLabel: "Chưa đủ dữ liệu",
      levelClass: "badge"
    });
  }

  for (const att of attempts || []) {
    const item = itemLookupMap.get(att.questionId);
    const catId = item ? classifyQuestionSkill(item) : (
      att.sectionId === "part-1" || att.sectionId === "part-2" || att.sectionId === "part-3" || att.sectionId === "part-4"
        ? "listening_skills"
        : att.sectionId === "part-7"
          ? "reading_comp"
          : "vocab_collocation"
    );
    const b = buckets.get(catId);
    if (!b) continue;
    b.total += 1;
    if (att.isCorrect) b.correct += 1;
    else b.wrong += 1;
    b.totalSeconds += Number(att.durationSeconds) || 0;
  }

  const rows = [];
  for (const b of buckets.values()) {
    if (b.total > 0) {
      b.accuracy = Math.round((b.correct / b.total) * 1000) / 10;
      b.avgSeconds = Math.round((b.totalSeconds / b.total) * 10) / 10;
    }
    if (b.total < 3) {
      b.levelLabel = b.total === 0 ? "Chưa làm" : `Mới ${b.total} lượt`;
      b.levelClass = "badge";
    } else if (b.accuracy >= 85) {
      b.levelLabel = "Vững";
      b.levelClass = "badge badge-jade";
    } else if (b.accuracy >= 65) {
      b.levelLabel = "Khá — cần rèn thêm";
      b.levelClass = "badge skill-mid";
    } else {
      b.levelLabel = "Cần ưu tiên ôn";
      b.levelClass = "badge badge-warn";
    }
    rows.push(b);
  }

  // Pick weakest category among those with >= 2 attempts (or lowest accuracy overall)
  const attempted = rows.filter(r => r.total > 0).sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong);
  const weakest = attempted.length > 0 && attempted[0].accuracy < 85 ? attempted[0] : null;

  return { rows, weakest };
}

/**
 * Complete TOEIC Formula & Structure Reference (Cẩm Nang Công Thức)
 */
export const FORMULA_GUIDE = [
  {
    id: "exam-anatomy",
    title: "0. Giải Phẫu Dạng Đề & Cách Đáp Án Sắp Xếp",
    summary: "Nhìn 4 phương án trong 3 giây để biết ngay câu này đang kiểm tra cấu trúc gì và bẫy nằm ở đâu.",
    items: [
      {
        name: "Dạng 1: 4 phương án cùng 1 gốc từ (Từ loại — Word Form)",
        formula: "Ví dụ: protect / protects / protective / protectively → Nhìn từ liền trước & liền sau chỗ trống",
        clues: "Không cần dịch cả câu! Chốt khung cú pháp: mạo từ/sở hữu + [Adj] + [N]; V/Adj + [Adv]; Giới từ + [V-ing] + Tân ngữ.",
        example: "Cách bẫy: gài 1 danh từ, 1 động từ, 1 tính từ, 1 trạng từ; chỉ có duy nhất 1 từ loại khớp đúng vị trí."
      },
      {
        name: "Dạng 2: 4 dạng chia của cùng 1 động từ (Thì & Bị động)",
        formula: "Ví dụ: inspect / inspected / are inspecting / are inspected → Xét 3 bước: V chính → Mốc thời gian → Chủ/Bị động",
        clues: "Bước 1: câu thiếu V chính hay chỉ cần rút gọn (V-ing/V3)? Bước 2: quá khứ / hiện tại / tương lai? Bước 3: sau chỗ trống có tân ngữ (chủ động) hay by/with/to (bị động)?",
        example: "Cách bẫy: đưa dạng V-ing đứng một mình (không có 'be' → không làm V chính được) hoặc đảo ngược chủ động/bị động."
      },
      {
        name: "Dạng 3: 4 đại từ hoặc lượng từ",
        formula: "Ví dụ: he / him / his / himself  hoặc  Each / Every / All / Much → Soi từ ngay sau chỗ trống",
        clues: "Sau chỗ trống là Danh từ → Tính từ sở hữu (his/her/their). Sau 'by' → Phản thân (-self/-selves). Trước V số ít → Each/Every; trước V số nhiều → All.",
        example: "Cách bẫy: bẫy nhầm giữa 'their' (cần N sau) với 'them/themselves', hoặc nhầm 'All' với 'Each' trước danh từ số ít."
      },
      {
        name: "Dạng 4: 4 giới từ / liên từ / trạng từ nối",
        formula: "Ví dụ: During / Although / As long as / In addition → Soi vế sau là Cụm danh từ (NP) hay Mệnh đề (S + V)",
        clues: "Bước 1 loại sai loại cú pháp (Giới từ đi với NP/V-ing; Liên từ đi với S + V). Bước 2 chốt quan hệ ý: nguyên nhân, thời gian, nhượng bộ hay bổ sung.",
        example: "Cách bẫy: trộn 2 giới từ + 2 liên từ cùng nghĩa (ví dụ Because of vs Because, During vs While, Despite vs Although)."
      },
      {
        name: "Dạng 5: 4 từ vựng khác nghĩa (Cùng từ loại)",
        formula: "Ví dụ: remind / refer / refresh / repeat → Đọc động từ/danh từ đứng sát chỗ trống để bắt Collocation",
        clues: "4 từ đều đúng ngữ pháp nếu đặt riêng, nhưng chỉ 1 từ đi cặp tự nhiên trong ngữ cảnh công sở (renew a contract, yield profits, strictly enforced).",
        example: "Cách bẫy: đưa từ quen mặt nhưng sai ngữ cảnh thương mại (ví dụ 'politely deciding' thay vì 'ultimately deciding')."
      },
      {
        name: "Dạng 6: Cách bẫy đáp án ở Part 6–7 & Listening Part 3–4",
        formula: "Đáp án đúng = Paraphrase (đồng nghĩa) | Đáp án sai = Lặp nguyên từ nhưng đổi sai chủ thể / số liệu / phủ định",
        clues: "Câu chèn [1]–[4] luôn bám đại từ quy chiếu (It/They/The best one). Câu hàm ý '\"...\"' không dịch nghĩa đen mà đọc câu ngay trước để hiểu mục đích.",
        example: "Trong bài viết 'over the allocated budget' → đáp án đúng paraphrase thành 'more expensive than planned'."
      }
    ]
  },
  {
    id: "tenses-voice",
    title: "1. Thì & Thể Bị Động (Tenses & Passive Voice)",
    summary: "Cách chốt nhanh thì động từ theo mốc thời gian và phân biệt chủ động / bị động trong 10 giây.",
    items: [
      {
        name: "Quá khứ đơn (Past Simple)",
        formula: "S + V2 / V-ed  (Bị động: S + was/were + V3/V-ed)",
        clues: "yesterday, last week/month/July, ago, in 2020, mệnh đề 'When she held...'",
        example: "Last week, three staff members volunteered at the local library's book sale."
      },
      {
        name: "Hiện tại đơn (Present Simple)",
        formula: "S + V(s/es)  (Bị động: S + am/is/are + V3/V-ed)",
        clues: "always, usually, typically, every day/morning, several times a year, sự thật/quy định",
        example: "All of Milville's restaurants are inspected several times a year by the city health department."
      },
      {
        name: "Hiện tại hoàn thành (Present Perfect)",
        formula: "S + have/has + V3/V-ed  (Bị động: S + have/has + been + V3/V-ed)",
        clues: "since, for + khoảng thời gian, already, recently, so far, over the past...",
        example: "The renovated company gym has been equipped with free weights."
      },
      {
        name: "Tương lai & Động từ khuyết thiếu (Future & Modals)",
        formula: "S + will/can/should/must + V0  (Bị động: ... + be + V3/V-ed)",
        clues: "tomorrow, next week/month, upcoming, by + mốc tương lai, within the next...",
        example: "The upcoming career fair will be attended by more than 100 employers."
      },
      {
        name: "Mẹo phân biệt Chủ động vs Bị động",
        formula: "Sau chỗ trống có Tân ngữ (N/NP) → Chủ động | Có 'by / with / to / dấu chấm' → Bị động",
        clues: "Kiểm tra chủ ngữ là người (thường chủ động) hay vật/sự kiện (thường bị động)",
        example: "Ms. Toba encouraged [her sales staff] (chủ động) vs. Photographs should be sent [to the director] (bị động)."
      },
      {
        name: "Rút gọn mệnh đề quan hệ (Participle)",
        formula: "Danh từ + V-ing (chủ động)  |  Danh từ + V3/V-ed (bị động)",
        clues: "Thường nằm giữa 2 dấu phẩy hoặc đứng ngay sau danh từ (located at..., submitted by...)",
        example: "Pat and Kenny's Barbershop, located at 3949 Grand Street, has been named the best..."
      }
    ]
  },
  {
    id: "word-form",
    title: "2. Công Thức Từ Loại (Word Form: N / V / Adj / Adv)",
    summary: "Gặp 4 phương án cùng gốc từ: nhìn thẳng từ đứng trước & sau chỗ trống, không cần dịch cả câu.",
    items: [
      {
        name: "Vị trí Danh từ (Noun)",
        formula: "a / an / the / sở hữu (his/her/their/'s) / tính từ + [Noun]  |  [Noun] + V chính",
        clues: "Đuôi hay gặp: -tion, -ment, -ness, -ity, -ance, -ence, -al (proposal), -er/-or (chỉ người)",
        example: "It is the catering director's obligation to inform the chef. / Attendance at the conference is mandatory."
      },
      {
        name: "Vị trí Tính từ (Adjective)",
        formula: "a / an / the / sở hữu + [Adj] + Noun  |  be / become / seem / remain + [Adj]",
        clues: "Đuôi hay gặp: -ive, -al, -able/-ible, -ous, -ful, -ic, -ant/-ent, V-ed (signed, updated)",
        example: "Wet suits are made with a protective layer. / Clients' records are confidential."
      },
      {
        name: "Vị trí Trạng từ (Adverb)",
        formula: "V + [Adv]  |  [Adv] + Adj / V3-ed  |  be + [Adv] + V3/Adj  |  will + [Adv] + V0",
        clues: "Đuôi -ly (safely, actively, quickly, directly, particularly, strictly, fully)",
        example: "Employees are actively involved. / Mayor Trent will personally help plant flowers."
      },
      {
        name: "Danh động từ (Gerund) sau Giới từ",
        formula: "Giới từ (of / for / about / by / before / instead of) + [V-ing] + Tân ngữ",
        clues: "Nếu sau chỗ trống còn cụm danh từ làm tân ngữ → chọn V-ing, không chọn Noun thường",
        example: "Ms. Turner is in charge of improving [the organization of records]."
      },
      {
        name: "Động từ nguyên mẫu chỉ mục đích (To-infinitive)",
        formula: "S + V + O + [to + V0]  (để làm gì)",
        clues: "Sau 'created to...', 'voted to...', 'offers services to...'",
        example: "Aberdeen Bank offers a range of financial services to meet the needs of its customers."
      }
    ]
  },
  {
    id: "pronouns",
    title: "3. Đại Từ & Từ Hạn Định (Pronouns & Determiners)",
    summary: "Chốt ngay theo vị trí cú pháp (trước động từ, sau động từ, trước danh từ hay sau 'by').",
    items: [
      {
        name: "Tính từ sở hữu (Possessive Determiner)",
        formula: "his / her / their / our / its / your + [Danh từ]",
        clues: "Ngay sau chỗ trống là danh từ chưa có mạo từ (ideas, customers, current project, garments)",
        example: "Mr. Nakamura will discuss his ideas. / Several banks allow their customers to pay bills."
      },
      {
        name: "Đại từ phản thân (Reflexive)",
        formula: "by + myself / himself / herself / themselves  (= tự làm một mình)",
        clues: "Xuất hiện 'by' ngay trước chỗ trống ở cuối câu/vế câu",
        example: "The software allows staff to handle many tasks by themselves."
      },
      {
        name: "Đại từ chỉ định 'Those' + rút gọn / so sánh",
        formula: "Those + V-ing / V3 / Adj (= những người...)  |  the same as + those of...",
        clues: "Thay cho danh từ số nhiều đã nhắc ở trước hoặc chỉ nhóm người chung",
        example: "Those interested in learning more should attend. / The components are the same as those of earlier models."
      },
      {
        name: "Lượng từ (Each / Every / All)",
        formula: "Each / Every + Danh từ số ít + V số ít  |  All + Danh từ số nhiều / không đếm được + V số nhiều",
        clues: "Nhìn động từ 'is' hay 'are' ngay phía sau để chốt số ít hay số nhiều",
        example: "Each theater is decorated... vs. All staff are asked..."
      }
    ]
  },
  {
    id: "prep-conj",
    title: "4. Giới Từ, Liên Từ & Trạng Từ Nối",
    summary: "Nguyên tắc vàng: Giới từ + Cụm danh từ (NP/V-ing); Liên từ + Mệnh đề đầy đủ (S + V).",
    items: [
      {
        name: "Thời gian: During vs While / Within / Over / Until / At",
        formula: "During / Within / Over + NP  |  While / Until / Whenever + S + V  |  At + giờ chính xác",
        clues: "at 6:00 A.M.; during the sale/summer; within 2-3 days; over the next two weeks; while/until + S + V",
        example: "During the year-end sale (NP) vs. while the academy transitions (S+V)."
      },
      {
        name: "Nguyên nhân – Kết quả",
        formula: "Since / As + S + V (vì)  |  Because of + NP  |  Therefore / Consequently (do đó)",
        clues: "Therefore đứng đầu câu + dấu phẩy; consequently đứng giữa 'and ___ V' hoặc 'have ___ V3'",
        example: "Since we increased our Internet speed... / Sales have consequently increased."
      },
      {
        name: "Nhượng bộ & Thay thế",
        formula: "Although / While + S + V  |  Despite + NP  |  Instead of + V-ing/NP",
        clues: "Đọc 2 vế xem có trái ngược nhau hoặc thay cái này bằng cái kia không",
        example: "Instead of driving their cars, workers should use the bus lines."
      },
      {
        name: "Bổ sung thông tin",
        formula: "In addition to + NP  |  ... as well as ...  |  ... as well (cuối câu)  |  Moreover, S + V",
        clues: "Liệt kê thêm tiện ích, nhóm đối tượng hoặc quyền lợi tương tự",
        example: "In addition to two floors of offices... / The new tenant will receive a free month as well."
      },
      {
        name: "Cặp cấu trúc cố định (Correlative)",
        formula: "so + Adj/Adv + that + S + V  |  either A or B  |  not A or B  |  such as + ví dụ",
        clues: "Thấy 'so + adj' tìm 'that'; thấy 'or' tìm 'either'; thấy danh sách ví dụ tìm 'such as'",
        example: "Mr. Tanaka was so pleased ... that he canceled updates. / visiting either X or Y."
      }
    ]
  },
  {
    id: "collocations",
    title: "5. Cụm Từ Vựng & Collocations Hay Gặp Trong Bộ Đề",
    summary: "Học thuộc nguyên cụm để bật đáp án Part 5–6 trong 5 giây mà không cần dịch từng chữ.",
    items: [
      {
        name: "Giới từ đi kèm cố định",
        formula: "informed about | contingent on | pleased with | accessible to | inquire about | proceed with | drop by 20% | in appreciation for | one of + N(số nhiều)",
        clues: "Nhìn trực tiếp giới từ đứng ngay sau (hoặc trước) chỗ trống",
        example: "Promotion is contingent on approval. / Prices are expected to drop by 20 percent."
      },
      {
        name: "Cụm Kinh doanh & Hợp đồng",
        formula: "renew a contract | proposed merger | yield higher profits | from a financial perspective | charge [someone] a fee | special offers",
        clues: "Ngữ cảnh họp ban giám đốc, tài chính, hợp đồng, khuyến mãi",
        example: "They decided not to renew the contract. / Advice will ultimately yield higher profits."
      },
      {
        name: "Cụm Vận hành & Đời sống công sở",
        formula: "at regular intervals | strictly enforced | widely anticipated | loyal base of customers | text alert | in the near future | come equipped with | popular attractions",
        clues: "Các tính từ/trạng từ đi cặp quen thuộc trong thông báo công ty",
        example: "Checked at regular intervals. / The policy is strictly enforced. / Cars come equipped with an alarm."
      }
    ]
  },
  {
    id: "reading-listening",
    title: "6. Chiến Thuật Part 6–7 & Listening Part 3–4",
    summary: "Công thức xử lý nhanh các dạng câu đặc thù: Chèn câu [1]–[4], Hàm ý, Biểu đồ và Paraphrase.",
    items: [
      {
        name: "Câu chèn câu vào đoạn (Part 6 & Part 7 [1]–[4])",
        formula: "Soi đại từ quy chiếu (It / They / This / The best one / These cards) + Từ nối (Also / As well / In other words)",
        clues: "Câu chèn luôn nối trực tiếp với danh từ hoặc con số vừa nhắc ở câu đứng LIỀN TRƯỚC",
        example: "'each of you will receive a bonus.' → 'It will appear in your accounts on Friday.'"
      },
      {
        name: "Câu hỏi hàm ý (What does X imply / mean when saying \"...\")",
        formula: "Đọc câu liền trước trích dẫn → Suy ra mục đích giao tiếp (từ chối khéo / bất ngờ / cảnh báo / đồng ý)",
        clues: "Không chọn đáp án dịch sát nghĩa đen từng từ trong ngoặc kép",
        example: "'I have a conference call at 8 A.M.' → She cannot work because of some noise."
      },
      {
        name: "Câu kết hợp Biểu đồ / Bảng / Bản đồ (Part 3–4 & Part 7)",
        formula: "Đọc tiêu đề + 2 cột của bảng trước → Nối thông tin nghe/đọc ở cột 1 sang đáp án ở cột 2",
        clues: "Chú ý từ phủ định ('NOT included') và mốc số liệu ('fewer than' vs 'more than', 'under $10')",
        example: "Hỏi giá < $10 trong menu → dò thẳng cột giá thấy Seafood chowder ($5/$8)."
      }
    ]
  }
];

/**
 * 36 High-Frequency TOEIC Irregular Verbs (V1 - V2 - V3)
 */
export const IRREGULAR_VERBS = [
  { v1: "hold",       v2: "held",       v3: "held",       meaning: "tổ chức (họp/sự kiện), giữ",   note: "When she held her last meeting / be held at" },
  { v1: "lead",       v2: "led",        v3: "led",        meaning: "dẫn đến, lãnh đạo",            note: "has led to a decrease (chú ý 'lead' cũng là tính từ: lead designer)" },
  { v1: "send",       v2: "sent",       v3: "sent",       meaning: "gửi đi",                       note: "can be sent to / should be sent" },
  { v1: "build",      v2: "built",      v3: "built",      meaning: "xây dựng, tạo dựng",           note: "has steadily built a loyal base / cars built by" },
  { v1: "choose",     v2: "chose",      v3: "chosen",     meaning: "lựa chọn",                     note: "you have chosen / have chosen a safe way" },
  { v1: "write",      v2: "wrote",      v3: "written",    meaning: "viết, soạn thảo",              note: "articles written specifically for / handbook was written" },
  { v1: "rise",       v2: "rose",       v3: "risen",      meaning: "tăng lên, thăng tiến",         note: "rose through the ranks (nội động từ, không dùng bị động)" },
  { v1: "meet",       v2: "met",        v3: "met",        meaning: "đáp ứng (nhu cầu), gặp gỡ",    note: "criteria that must be met / to meet the needs" },
  { v1: "leave",      v2: "left",       v3: "left",       meaning: "rời đi, để lại",               note: "trucks leave the warehouse / leave it on the shelf" },
  { v1: "pay",        v2: "paid",       v3: "paid",       meaning: "thanh toán, trả lương",        note: "to be paid in advance / pays well" },
  { v1: "sell",       v2: "sold",       v3: "sold",       meaning: "bán, bán hết",                 note: "was sold at a discounted price / sell out every year" },
  { v1: "begin",      v2: "began",      v3: "begun",      meaning: "bắt đầu",                      note: "before the seminar began / began selling" },
  { v1: "make",       v2: "made",       v3: "made",       meaning: "tạo ra, thực hiện",            note: "can be made online / are made with" },
  { v1: "take",       v2: "took",       v3: "taken",      meaning: "mất (thời gian), nhận, thực hiện", note: "take place (diễn ra) / take advantage of" },
  { v1: "give",       v2: "gave",       v3: "given",      meaning: "đưa, trao tặng",               note: "were given tea mugs / Given her experience (Xét về...)" },
  { v1: "find",       v2: "found",      v3: "found",      meaning: "tìm thấy, nhận thấy",          note: "products that are found in cars (đừng nhầm với 'found–founded': thành lập!)" },
  { v1: "bring",      v2: "brought",    v3: "brought",    meaning: "mang lại, đưa ra",             note: "bringing new products to the market" },
  { v1: "keep",       v2: "kept",       v3: "kept",       meaning: "giữ, duy trì",                 note: "keep overhead costs in check / keeps divers warm" },
  { v1: "spend",      v2: "spent",      v3: "spent",      meaning: "chi tiêu, dành thời gian",     note: "spend less on advertising" },
  { v1: "speak",      v2: "spoke",      v3: "spoken",     meaning: "nói chuyện, phát biểu",        note: "speak to a representative" },
  { v1: "become",     v2: "became",     v3: "become",     meaning: "trở thành",                    note: "became the manager / has become popular" },
  { v1: "come",       v2: "came",       v3: "come",       meaning: "đến, đi kèm",                  note: "come equipped with / come immediately" },
  { v1: "run",        v2: "ran",        v3: "run",        meaning: "vận hành, điều hành, hết",     note: "family-run business / runs out of propane" },
  { v1: "grow",       v2: "grew",       v3: "grown",      meaning: "phát triển, trồng trọt",       note: "organically grown produce" },
  { v1: "win",        v2: "won",        v3: "won",        meaning: "giành được (hợp đồng/giải)",   note: "won a contract / has won several awards" },
  { v1: "set",        v2: "set",        v3: "set",        meaning: "thiết lập, mở (cửa hàng)",     note: "has set up a store / set up experimental plots (3 cột giống nhau)" },
  { v1: "cut",        v2: "cut",        v3: "cut",        meaning: "cắt giảm",                     note: "cut costs / cut waste (3 cột giống nhau)" },
  { v1: "cost",       v2: "cost",       v3: "cost",       meaning: "tốn chi phí",                  note: "3 cột giống nhau (không thêm -ed)" },
  { v1: "broadcast",  v2: "broadcast",  v3: "broadcast",  meaning: "phát sóng",                    note: "can be broadcast starting Monday (3 cột giống nhau)" },
  { v1: "shrink",     v2: "shrank",     v3: "shrunk",     meaning: "co rút (vải), thu hẹp",        note: "dryer heat may cause it to shrink" },
  { v1: "hang",       v2: "hung",       v3: "hung",       meaning: "treo, phơi",                   note: "be hung to air dry / hang up signs" },
  { v1: "tell",       v2: "told",       v3: "told",       meaning: "nói, thông báo",               note: "we've been told that before / be told about" },
  { v1: "show",       v2: "showed",     v3: "shown",      meaning: "cho thấy, xuất trình",         note: "show a form of ID / as shown in the chart" },
  { v1: "buy",        v2: "bought",     v3: "bought",     meaning: "mua",                          note: "bought a new warehouse" },
  { v1: "drive",      v2: "drove",      v3: "driven",     meaning: "lái xe, thúc đẩy",             note: "driving their cars / miles a vehicle has been driven" },
  { v1: "understand", v2: "understood", v3: "understood", meaning: "hiểu rõ",                      note: "better understand day-to-day operations" }
];

/**
 * Priority Vocabulary Note extracted directly from the actual 387-question exam bank
 * (ranked by real frequency across stems, options, and 41 passages/graphics).
 */
export const PRIORITY_VOCAB = [
  { word: "employee / staff",       count: 61, priority: "high",   meaning: "nhân viên, đội ngũ nhân sự",        collocation: "current employees, all staff are asked, employee handbook" },
  { word: "company / corporate",    count: 56, priority: "high",   meaning: "công ty, thuộc tập đoàn",           collocation: "company headquarters, corporate security, corporate level" },
  { word: "work / working",         count: 48, priority: "high",   meaning: "công việc, làm việc",               collocation: "work toward a goal, work hours, repair work" },
  { word: "store / shop",           count: 42, priority: "high",   meaning: "cửa hàng, cửa hiệu",                collocation: "department store, retail store, brick-and-mortar store" },
  { word: "customer / client",      count: 41, priority: "high",   meaning: "khách hàng",                        collocation: "loyal base of customers, customer survey, client records" },
  { word: "change / changes",       count: 26, priority: "high",   meaning: "thay đổi, điều chỉnh",              collocation: "major changes, last-minute changes, change in location" },
  { word: "office",                 count: 25, priority: "high",   meaning: "văn phòng, phòng ban",              collocation: "personnel office, main office, box office" },
  { word: "event",                  count: 24, priority: "high",   meaning: "sự kiện",                           collocation: "special event, in advance of the event, attend an event" },
  { word: "team",                   count: 24, priority: "high",   meaning: "đội nhóm, ban",                     collocation: "management team, research team, technical support team" },
  { word: "product / products",     count: 24, priority: "high",   meaning: "sản phẩm",                          collocation: "product launch, new products, product presentation" },
  { word: "service / services",     count: 23, priority: "high",   meaning: "dịch vụ",                           collocation: "customer service, financial services, honest service" },
  { word: "meeting",                count: 21, priority: "high",   meaning: "cuộc họp",                          collocation: "hold a meeting, monthly meeting, schedule a meeting" },
  { word: "project",                count: 21, priority: "high",   meaning: "dự án",                             collocation: "project manager, modernization project, under budget" },
  { word: "business",               count: 18, priority: "medium", meaning: "kinh doanh, doanh nghiệp",          collocation: "business conference, business districts, family-run business" },
  { word: "information",            count: 17, priority: "medium", meaning: "thông tin (danh từ không đếm được)", collocation: "provide information, contact information, detailed information" },
  { word: "building",               count: 17, priority: "medium", meaning: "tòa nhà, công trình",               collocation: "office building, historic building, building project" },
  { word: "department",             count: 16, priority: "medium", meaning: "phòng ban, sở/bộ",                  collocation: "personnel department, accounting department, health department" },
  { word: "equipment",              count: 15, priority: "medium", meaning: "thiết bị (không đếm được)",         collocation: "audio equipment, exercise equipment, additional equipment" },
  { word: "price / prices",         count: 15, priority: "medium", meaning: "giá cả, mức giá",                   collocation: "price increase, wholesale prices, fair pricing" },
  { word: "schedule / scheduled",   count: 15, priority: "medium", meaning: "lịch trình, được lên lịch",         collocation: "scheduled presenters, work schedule, schedule a visit" },
  { word: "order / orders",         count: 14, priority: "medium", meaning: "đơn hàng, đặt hàng",                collocation: "place an order, wholesale orders, order supplies" },
  { word: "research",               count: 13, priority: "medium", meaning: "nghiên cứu",                        collocation: "Market Research, research findings, research scientist" },
  { word: "manager",                count: 12, priority: "medium", meaning: "quản lý, trưởng phòng",             collocation: "project manager, facility manager, production manager" },
  { word: "offer / offers",         count: 12, priority: "medium", meaning: "cung cấp, ưu đãi/khuyến mãi",       collocation: "special offers, offer valid through, decline an offer" },
  { word: "delivery / delivered",   count: 11, priority: "medium", meaning: "giao hàng, chuyển phát",            collocation: "expedited delivery, delivery of supplies, be delivered to" },
  { word: "advertising",            count: 11, priority: "medium", meaning: "quảng cáo",                         collocation: "advertising campaign, advertising markets, advertising strategy" },
  { word: "sales",                  count: 11, priority: "medium", meaning: "doanh số, bán hàng",                collocation: "sales staff, exceed sales target, ticket sales" },
  { word: "request / requested",    count: 11, priority: "medium", meaning: "yêu cầu, đề nghị",                  collocation: "request an appointment, request a refund, last-minute request" },
  { word: "contract / agreement",   count: 10, priority: "normal", meaning: "hợp đồng, thỏa thuận",              collocation: "renew a contract, signed contract, rental agreement" },
  { word: "budget / cost",          count: 10, priority: "normal", meaning: "ngân sách, chi phí",                collocation: "over the allocated budget, under budget, shipping cost" },
  { word: "conference / seminar",   count: 10, priority: "normal", meaning: "hội nghị, hội thảo",                collocation: "annual technology conference, business conference" },
  { word: "policy / guidelines",    count: 9,  priority: "normal", meaning: "chính sách, hướng dẫn",             collocation: "strictly enforced policy, return policy, established guidelines" }
];
