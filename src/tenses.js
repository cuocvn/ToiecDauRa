/**
 * 12 Important English Tenses for TOEIC & General Mastery.
 * Each tense includes affirmative/negative/question/passive forms, usage, signal words,
 * TOEIC example, and links to a 20-question cultivation drill.
 */

export const TWELVE_TENSES = [
  {
    id: "tense-present-simple",
    group: "Hiện tại",
    order: 1,
    name: "1. Hiện tại đơn (Present Simple)",
    priority: "🔥 Siêu hay ra TOEIC",
    formula: "S + V(s/es)  |  Phủ định: S + do/does not + V0  |  Bị động: S + am/is/are + V3",
    usage: "Diễn tả thói quen, lịch trình cố định (tàu/xe/họp), quy định công ty, sự thật hiển nhiên.",
    clues: "every day/week/month, always, usually, often, regularly, annually, on Mondays",
    example: "The finance department reviews all expense reports every Friday."
  },
  {
    id: "tense-present-continuous",
    group: "Hiện tại",
    order: 2,
    name: "2. Hiện tại tiếp diễn (Present Continuous)",
    priority: "🔥 Rất hay ra",
    formula: "S + am/is/are + V-ing  |  Bị động: S + am/is/are + being + V3",
    usage: "Hành động đang diễn ra ngay lúc nói, dự án tạm thời đang triển khai, hoặc kế hoạch chắc chắn sắp tới.",
    clues: "now, right now, at the moment, currently, presently, at present, this week",
    example: "Our engineers are currently testing the updated mobile application."
  },
  {
    id: "tense-present-perfect",
    group: "Hiện tại",
    order: 3,
    name: "3. Hiện tại hoàn thành (Present Perfect)",
    priority: "🔥 Siêu hay ra TOEIC",
    formula: "S + have/has + V3/ed  |  Bị động: S + have/has + been + V3",
    usage: "Hành động bắt đầu trong quá khứ và kéo dài tới hiện tại, hoặc vừa xảy ra còn ảnh hưởng tới hiện tại.",
    clues: "since + mốc, for + khoảng, recently, lately, already, yet, just, so far, over the past/last + thời gian",
    example: "Sales have increased by 18 percent over the past six months."
  },
  {
    id: "tense-present-perfect-continuous",
    group: "Hiện tại",
    order: 4,
    name: "4. Hiện tại hoàn thành tiếp diễn (Present Perfect Continuous)",
    priority: "⭐ Trung bình",
    formula: "S + have/has + been + V-ing",
    usage: "Nhấn mạnh tính LIÊN TỤC của hành động bắt đầu từ quá khứ và vẫn đang tiếp diễn đến hiện tại.",
    clues: "for + khoảng thời gian, since + mốc, all morning/day, how long",
    example: "The team has been working on the merger proposal since January."
  },
  {
    id: "tense-past-simple",
    group: "Quá khứ",
    order: 5,
    name: "5. Quá khứ đơn (Past Simple)",
    priority: "🔥 Siêu hay ra TOEIC",
    formula: "S + V2/ed  |  Phủ định: S + did not + V0  |  Bị động: S + was/were + V3",
    usage: "Hành động đã xảy ra và chấm dứt hoàn toàn tại một thời điểm xác định trong quá khứ.",
    clues: "yesterday, last week/month/year, ... ago, in 2022, earlier today, previously",
    example: "The board approved the renovation budget last Tuesday."
  },
  {
    id: "tense-past-continuous",
    group: "Quá khứ",
    order: 6,
    name: "6. Quá khứ tiếp diễn (Past Continuous)",
    priority: "⭐ Trung bình",
    formula: "S + was/were + V-ing  |  Bị động: S + was/were + being + V3",
    usage: "Hành động đang diễn ra tại 1 thời điểm cụ thể trong quá khứ, hoặc đang xảy ra thì hành động khác xen vào (when + V2).",
    clues: "at 3 P.M. yesterday, while + S + was/were V-ing, when + S + V2",
    example: "We were discussing the contract when the fire alarm went off."
  },
  {
    id: "tense-past-perfect",
    group: "Quá khứ",
    order: 7,
    name: "7. Quá khứ hoàn thành (Past Perfect)",
    priority: "🔥 Hay ra câu khó",
    formula: "S + had + V3/ed  |  Bị động: S + had + been + V3",
    usage: "Hành động xảy ra và hoàn tất TRƯỚC một hành động/mốc thời gian khác trong quá khứ.",
    clues: "before / by the time + S + V2, after + S + had V3, prior to + mốc quá khứ, already (trong bối cảnh quá khứ)",
    example: "By the time the client arrived, Ms. Lin had already prepared the presentation."
  },
  {
    id: "tense-past-perfect-continuous",
    group: "Quá khứ",
    order: 8,
    name: "8. Quá khứ hoàn thành tiếp diễn (Past Perfect Continuous)",
    priority: "🧠 Nâng cao",
    formula: "S + had + been + V-ing",
    usage: "Nhấn mạnh khoảng thời gian liên tục của hành động xảy ra TRƯỚC một mốc/hành động khác trong quá khứ.",
    clues: "for + khoảng thời gian + before/when + S + V2",
    example: "She had been managing the Tokyo branch for five years before she moved to Seoul."
  },
  {
    id: "tense-future-simple",
    group: "Tương lai",
    order: 9,
    name: "9. Tương lai đơn (Future Simple)",
    priority: "🔥 Siêu hay ra TOEIC",
    formula: "S + will + V0  |  Bị động: S + will + be + V3",
    usage: "Dự đoán, thông báo kế hoạch/chính sách sắp áp dụng, cam kết hoặc lời đề nghị trong tương lai.",
    clues: "tomorrow, next week/month/year, soon, shortly, in the near future, upcoming, starting next Monday",
    example: "The new parking policy will take effect next Monday."
  },
  {
    id: "tense-future-continuous",
    group: "Tương lai",
    order: 10,
    name: "10. Tương lai tiếp diễn (Future Continuous)",
    priority: "⭐ Trung bình",
    formula: "S + will + be + V-ing",
    usage: "Hành động sẽ ĐANG diễn ra tại một thời điểm xác định trong tương lai.",
    clues: "at this time tomorrow, at 10 A.M. next Friday, all next week",
    example: "At 9 A.M. tomorrow, our director will be meeting with overseas investors."
  },
  {
    id: "tense-future-perfect",
    group: "Tương lai",
    order: 11,
    name: "11. Tương lai hoàn thành (Future Perfect)",
    priority: "🔥 Hay ra câu khó",
    formula: "S + will + have + V3/ed  |  Bị động: S + will + have + been + V3",
    usage: "Hành động sẽ HOÀN TẤT TRƯỚC một mốc thời gian hoặc hành động khác trong tương lai.",
    clues: "by + mốc tương lai (by next Friday, by the end of the year), by the time + S + V(hiện tại đơn)",
    example: "By the end of this quarter, the team will have completed all three projects."
  },
  {
    id: "tense-future-perfect-continuous",
    group: "Tương lai",
    order: 12,
    name: "12. Tương lai hoàn thành tiếp diễn (Future Perfect Continuous)",
    priority: "🧠 Nâng cao",
    formula: "S + will + have + been + V-ing",
    usage: "Nhấn mạnh khoảng thời gian liên tục mà hành động đã kéo dài tính tới một mốc trong tương lai.",
    clues: "by + mốc tương lai + for + khoảng thời gian",
    example: "By December, Mr. Park will have been working at this company for ten years."
  }
];
