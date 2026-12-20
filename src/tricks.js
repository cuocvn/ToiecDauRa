/**
 * TOEIC Tricks, Tips & Word Pairings organized into 3 Mastery Tiers:
 * - Tầng Hạ (Nhập môn): Ngắn, dễ học, gặp dày đặc — ưu tiên cứu điểm liệt & ăn điểm nhanh.
 * - Tầng Trung (Cốt lõi): Cần thiết, gặp nhiều ở mọi đề — Collocations, bẫy nghĩa, 3 vùng nghe, paraphrase.
 * - Tầng Cao (Bản chất): Khó, cần hiểu sâu bản chất — Rút gọn, đảo ngữ, giả định, chèn câu, suy luận chéo.
 */

export const TRICK_TIERS = [
  // ==================== TẦNG HẠ ====================
  {
    id: "tier-ha",
    level: "Hạ",
    badge: "Tầng Hạ · Nhập Môn",
    tabLabel: "Tầng Hạ (Dễ · Hay ra)",
    themeClass: "tier-ha",
    title: "Tầng Hạ — Ngắn, Dễ Học, Gặp Dày Đặc (Ăn chắc điểm liệt)",
    subtitle: "Học thuộc nhanh trong 1–2 ngày. Tập trung những quy tắc nhìn 1–2 từ là chọn được ngay trong 5–10 giây mà không cần dịch hết câu.",
    practiceHref: "#original?section=part-5",
    practiceLabel: "Luyện ngay Part 5 →",
    tricks: [
      {
        id: "ha-word-form",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Từ loại 10 giây (Word Form: N / V / Adj / Adv)",
        tag: "⚡ Ăn điểm 5s",
        whatItIs: "4 đáp án có cùng gốc từ nhưng khác đuôi (safety / safe / safeness / safely).",
        whereUsed: [
          "a / an / the / sở hữu (his, their, our...) + (Adv) + Adj + N",
          "Giới từ (in, on, at, of, for, by, with...) + N / V-ing",
          "be / become / remain / seem / feel + Adj",
          "V + Adv (hoặc Adv + V / Adv + Adj / Adv + V3)"
        ],
        pairings: [
          "Đuôi Danh từ (N): -tion, -sion, -ment, -ness, -ity, -ance, -ence, -er/-or",
          "Đuôi Tính từ (Adj): -al, -ive, -ous, -able/-ible, -ful, -less, -ic",
          "Đuôi Trạng từ (Adv): Adj + -ly (quickly, carefully, significantly)",
          "Đuôi Động từ (V): -ize/-ise, -ate, -ify, -en"
        ],
        trap: "Đuôi -ly nhưng là TÍNH TỪ: friendly, timely, costly, weekly, monthly, likely. Đuôi -al nhưng là DANH TỪ: proposal, approval, arrival, renewal, manual.",
        example: {
          question: "All staff members must handle client records ______ to protect privacy.",
          options: ["A. confide", "B. confidential", "C. confidentially", "D. confidentiality"],
          answer: "C. confidentially",
          explain: "Câu đã đủ S + V (must handle) + O (client records). Chỗ trống đứng cuối bổ nghĩa cho động từ 'handle' → chọn Trạng từ đuôi -ly: confidentially."
        }
      },
      {
        id: "ha-pronouns",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Đại từ 4 cột & Cụm 'by + oneself' (Ăn chắc 100%)",
        tag: "⚡ Không bao giờ sai",
        whatItIs: "4 đáp án cùng 1 ngôi nhân xưng (he / him / his / himself; they / them / their / themselves).",
        whereUsed: [
          "Chủ ngữ (he, she, they, we) → đứng TRƯỚC động từ chia thì",
          "Tân ngữ (him, her, them, us) → đứng SAU động từ hoặc SAU giới từ",
          "Tính từ sở hữu (his, her, their, our, its) → đứng NGAY TRƯỚC Danh từ",
          "Đại từ phản thân (himself, themselves...) → đứng sau 'by' (= tự làm một mình) hoặc khi S = O"
        ],
        pairings: [
          "by + himself / herself / themselves / itself = tự làm một mình",
          "Tính từ sở hữu + Danh từ: his report, their office, its policy",
          "Động từ / Giới từ + Tân ngữ: inform them, contact him, for us",
          "Đại từ sở hữu (his, hers, theirs, ours) = KHÔNG có danh từ phía sau"
        ],
        trap: "Thấy ngay sau chỗ trống là Danh từ (vd: ___ proposal) → 100% chọn Tính từ sở hữu (his/their/our), không bao giờ chọn chủ ngữ/tân ngữ.",
        example: {
          question: "The new interns completed the entire inventory check by ______.",
          options: ["A. they", "B. them", "C. their", "D. themselves"],
          answer: "D. themselves",
          explain: "Cụm cố định 'by + đại từ phản thân' = tự làm. Chủ ngữ 'The new interns' số nhiều → chọn D (themselves)."
        }
      },
      {
        id: "ha-conj-vs-prep",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Liên từ (+ S+V) vs Giới từ (+ N/V-ing)",
        tag: "🔥 Ra dày nhất Part 5",
        whatItIs: "4 đáp án có nghĩa giống nhau nhưng 1 bên là Liên từ, 1 bên là Giới từ.",
        whereUsed: [
          "Liên từ (Conjunction) + MỆNH ĐỀ (có S + V chia thì)",
          "Giới từ (Preposition) + CỤM DANH TỪ / V-ing (KHÔNG có V chia thì)",
          "Trạng từ nối (However, Therefore, Furthermore) → đứng đầu câu sau dấu (.) hoặc (;) và CÓ DẤU PHẨY (,) phía sau"
        ],
        pairings: [
          "Although / Though / Even though (+ S+V)  ≠  Despite / In spite of (+ N/V-ing)",
          "Because / Since / As (+ S+V)  ≠  Because of / Due to / Owing to (+ N/V-ing)",
          "While / Whereas (+ S+V)  ≠  During (+ N)",
          "Unless (+ S+V) = If... not (Trừ khi)"
        ],
        trap: "Đừng dịch vội! Quét sau chỗ trống xem có ĐỘNG TỪ CHIA THÌ không. Không có V chia thì → loại hết Liên từ, chọn Giới từ ngay.",
        example: {
          question: "______ the heavy rain, the outdoor product launch proceeded as scheduled.",
          options: ["A. Although", "B. Despite", "C. Because", "D. While"],
          answer: "B. Despite",
          explain: "Sau chỗ trống là cụm danh từ 'the heavy rain' (không có V chia thì) → loại A, C, D (liên từ). Chọn B (Despite)."
        }
      },
      {
        id: "ha-correlative-pairs",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Cặp từ đi đôi bắt buộc (Correlative Pairs)",
        tag: "⚡ Nhìn nửa trước chốt nửa sau",
        whatItIs: "Các cặp liên từ/giới từ cố định — đề cho sẵn 1 vế và đục lỗ vế còn lại.",
        whereUsed: [
          "Xuất hiện rất đều trong Part 5 & Part 6 khi liệt kê 2 đối tượng, 2 lựa chọn hoặc 2 khoảng thời gian."
        ],
        pairings: [
          "both A and B (cả A lẫn B — động từ chia số nhiều)",
          "either A or B (hoặc A hoặc B)",
          "neither A nor B (không A cũng không B)",
          "not only A but also B (không những A mà còn B)",
          "between A and B (giữa 2 đối tượng)  ≠  among (từ 3 đối tượng trở lên)",
          "from A to B (từ A đến B)",
          "whether A or B (liệu A hay B)"
        ],
        trap: "Bẫy hay gặp: thấy 'either' nhưng lại chọn 'and', hoặc thấy 'between' lại chọn 'to'. Nhớ đúng cặp: between...AND, from...TO, either...OR, neither...NOR!",
        example: {
          question: "The new software is compatible with ______ Windows and macOS devices.",
          options: ["A. either", "B. neither", "C. both", "D. whether"],
          answer: "C. both",
          explain: "Phía sau có chữ 'and' → ghép cặp cố định 'both A and B'. (either đi với or, neither đi với nor)."
        }
      },
      {
        id: "ha-time-place-prep",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Giới từ thời gian & hạn chót (in / on / at / by / until / within)",
        tag: "🔥 Gặp ở mọi đề",
        whatItIs: "Phân biệt nhanh giới từ chỉ mốc thời gian, hạn chót và khoảng thời gian.",
        whereUsed: [
          "Thông báo lịch họp, hạn nộp hồ sơ (deadline), thời hạn bảo hành/đổi trả."
        ],
        pairings: [
          "at + giờ cụ thể (at 9:00 A.M., at noon, at night)",
          "on + thứ / ngày tháng (on Monday, on May 15)",
          "in + tháng / năm / mùa / buổi (in June, in 2026, in the morning)",
          "by + hạn chót = hoàn thành TRƯỚC/CHẬM NHẤT lúc đó (submit by Friday)",
          "until + mốc = hành động KÉO DÀI LIÊN TỤC tới lúc đó (open until 9 P.M.)",
          "within + khoảng thời gian = TRONG VÒNG (within 3 business days)",
          "throughout + khoảng thời gian/địa điểm = SUỐT CẢ (throughout the year)"
        ],
        trap: "Rất dễ nhầm 'by' và 'until': 'submit the report BY Friday' (hành động nộp làm 1 lần xong trước thứ 6), còn 'stay open UNTIL 9 P.M.' (mở cửa liên tục tới 9h tối).",
        example: {
          question: "All expense reports must be submitted to accounting ______ Friday at 5:00 P.M.",
          options: ["A. until", "B. by", "C. during", "D. within"],
          answer: "B. by",
          explain: "'submitted' là hành động hoàn thành trước hạn chót (Friday at 5:00 P.M.) → dùng BY. ('within' phải đi với khoảng thời gian như 'within 5 days')."
        }
      },
      {
        id: "ha-part1-photo-rule",
        partGroup: "part-1-2",
        partLabel: "Part 1",
        title: "Part 1 — Công thức 'Ảnh có người' vs 'Ảnh không người'",
        tag: "⚡ Loại trừ siêu tốc",
        whatItIs: "Quy tắc loại ngay 2–3 đáp án sai trong 30 câu mô tả tranh Part 1.",
        whereUsed: [
          "Toàn bộ Part 1 (6 câu/đề, 30 câu trong app của bạn)."
        ],
        pairings: [
          "Ảnh KHÔNG CÓ NGƯỜI → LOẠI NGAY câu có 'is/are BEING + V3' (vì 'being' ngụ ý có người đang thao tác!)",
          "Ảnh KHÔNG CÓ NGƯỜI → ƯU TIÊN 'is/are + V3', 'has/have been + V3', 'There is/are...'",
          "Ảnh CÓ NGƯỜI → soi kỹ ĐỘNG TỪ (holding, bending over, pushing, wearing, looking at, seated)",
          "Phân biệt trạng thái vs hành động: 'wearing a coat' (đang mặc trên người) ≠ 'putting on a coat' (đang xỏ tay mặc vào)"
        ],
        trap: "Bẫy 'being + V3' ở ảnh trống: vd ảnh phòng ăn trống nhưng đọc 'Chairs are being arranged' → SAI! Phải là 'Chairs have been arranged' hoặc 'Chairs are arranged'.",
        example: {
          question: "Ảnh phòng khách trống (không có người) có bức tranh treo trên tường. Câu nào đúng?",
          options: [
            "A. A picture is being hung on the wall.",
            "B. A framed picture is hanging on a wall.",
            "C. Guests are seated on a sofa.",
            "D. A worker is painting the wall."
          ],
          answer: "B. A framed picture is hanging on a wall.",
          explain: "Ảnh không có người → loại ngay A (có 'being hung' = đang có người treo), C và D (có người). Chọn B (mô tả trạng thái bức tranh đang treo)."
        }
      },
      {
        id: "ha-part2-wh-first2",
        partGroup: "part-1-2",
        partLabel: "Part 2",
        title: "Part 2 — Bắt 2 từ đầu câu & Cấm Yes/No",
        tag: "🔥 Ăn trọn 15/25 câu dễ",
        whatItIs: "Hơn nửa số câu Part 2 là câu hỏi Wh- và câu hỏi lựa chọn 'or' — chỉ cần nghe rõ 2 từ đầu là chốt đáp án.",
        whereUsed: [
          "125 câu Part 2 trong app của bạn (đặc biệt các câu đầu Q7–Q20)."
        ],
        pairings: [
          "Who → Tên người / Chức danh / Phòng ban (Rachel, the manager, HR)",
          "When / What time → Mốc thời gian (Next Monday, at 3 P.M., by Friday)",
          "Where → Địa điểm / Vị trí (In Room B, across the street, on the website)",
          "Why → Lý do (Because..., To + V..., hoặc nêu nguyên nhân trực tiếp)",
          "How often → Tần suất (Twice a week, every month) · How long → Khoảng thời gian (Two hours)",
          "Choice (A or B) → Chọn 1 trong 2, hoặc 'Either / Neither' — CẤM chọn Yes/No!"
        ],
        trap: "QUY TẮC VÀNG: Câu hỏi bắt đầu bằng Who/When/Where/What/Why/How hoặc có 'or' → GẠCH BỎ NGAY bất kỳ đáp án nào mở đầu bằng Yes / No / Sure!",
        example: {
          question: "Would you like to review the draft contract now or after lunch?",
          options: [
            "A. Yes, I reviewed it yesterday.",
            "B. After lunch works better for me.",
            "C. At the reception desk."
          ],
          answer: "B. After lunch works better for me.",
          explain: "Câu hỏi lựa chọn 'now OR after lunch' → loại ngay A (bắt đầu bằng Yes), loại C (địa điểm). Chọn B."
        }
      },
      {
        id: "ha-part7-scan-wh",
        partGroup: "part-7",
        partLabel: "Part 7",
        title: "Part 7 — Đọc câu hỏi trước & Quét từ khóa cứng",
        tag: "🔥 71% câu Part 7",
        whatItIs: "41/58 câu Part 7 trong bộ đề của bạn là câu hỏi chi tiết Wh- — không cần dịch toàn bài.",
        whereUsed: [
          "Email, Memo, Tin nhắn (Text-message chain), Quảng cáo, Hóa đơn/Coupon, Tin tuyển dụng."
        ],
        pairings: [
          "Câu Mục đích (What is the purpose / mainly about?) → Đọc Subject (Tiêu đề) + 2 câu đầu tiên",
          "Câu Chi tiết (What / When / Where / Who / How) → Gạch từ khóa cứng (Tên riêng, Ngày, Giờ, Tiền, Địa điểm) → quét đúng dòng chứa nó",
          "Thứ tự câu hỏi thường chạy XUÔI từ trên xuống dưới đoạn văn",
          "Câu NOT (NOT mentioned / NOT true) → để làm cuối cùng, tìm 3 ý CÓ trong bài để gạch bỏ"
        ],
        trap: "Đừng đọc bài từ đầu đến cuối rồi mới xem câu hỏi (rất tốn giờ và quên sạch chi tiết). Luôn đọc câu hỏi trước để biết mắt mình cần tìm cái gì.",
        example: {
          question: "Email Subject: 'ID Badge Renewal'. Câu hỏi: What is the purpose of the e-mail?",
          options: [
            "A. To announce a new cafeteria menu",
            "B. To inform staff about updating security cards",
            "C. To schedule a job interview",
            "D. To cancel a building tour"
          ],
          answer: "B. To inform staff about updating security cards",
          explain: "Đọc ngay dòng Subject 'ID Badge Renewal' → 'ID badge' = 'security cards', 'renewal' = 'updating'. Chọn B trong 5 giây."
        }
      },
      {
        id: "ha-tdc-exam-pacing",
        partGroup: "part-7",
        partLabel: "TDC 120 phút",
        title: "Chiến thuật TDC VOL 7 (10-30-30-30-40-12-48) & Mục tiêu 120/200",
        tag: "🎯 Chuẩn đầu ra TDC",
        whatItIs: "Cấu trúc đề ôn chuẩn đầu ra TDC VOL 7 / VOL 9 giữ format 200 câu (45p Nghe + 75p Đọc), nổi bật với 40 câu Part 5, 10 câu Part 1 và 30 câu Part 2.",
        whereUsed: [
          "Áp dụng ngay khi làm đề thi thử 120 phút hoặc phân bổ lịch ôn hàng ngày",
          "Mục tiêu an toàn 120/200 câu: Part 1 (8/10) · Part 2 (20/30) · Part 3 (14/30) · Part 4 (13/30) · Part 5 (30/40) · Part 6 (8/12) · Part 7 (27/48)"
        ],
        pairings: [
          "Ngân sách 75p Reading (TDC): Part 5 (40 câu) = 15 phút (tối đa 22s/câu) · Part 6 (12 câu) = 7 phút · Part 7 (48 câu) = 53 phút",
          "Quy tắc 20 giây: Câu Part 5 nào quá 20 giây chưa ra → khoanh đáp án nghi ngờ nhất rồi đi tiếp, cứu trọn 48 câu Part 7",
          "Listening 45p: Tận dụng lúc máy đọc hướng dẫn Part 1–2–3–4 để lướt trước 3 câu hỏi đầu của Part 3 & 4",
          "Tô phiếu trả lời: Part 1–2 tô liền sau mỗi câu; Part 3–4 dùng 3 ngón tay chỉ 3 đáp án rồi tô 1 lượt sau khi hết đoạn"
        ],
        trap: "Sai lầm chết người: Dành 30 phút sa lầy vào 40 câu Part 5 → thiếu giờ ở Part 7 phải khoanh lụi 15–20 câu cuối vốn rất dễ tìm từ khóa!",
        example: {
          question: "Trong bài thi chuẩn TDC (75 phút Reading, 40 câu Part 5), bạn nên dành tối đa bao nhiêu phút cho Part 5?",
          options: ["A. 15 phút", "B. 35 phút", "C. 50 phút", "D. 5 phút"],
          answer: "A. 15 phút",
          explain: "40 câu Part 5 × ~22 giây ≈ 15 phút là mốc vàng để còn đủ 7 phút cho Part 6 và 53 phút cho 48 câu Part 7."
        }
      },
      {
        id: "ha-articles-uncountable",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Mạo từ A/An/The, Danh từ Không đếm được & Danh từ ghép (N+N)",
        tag: "🔥 Hay bẫy Part 5 TDC",
        whatItIs: "Các câu Part 5 bẫy thêm '-s' vào danh từ không đếm được, bẫy chọn a/an/the, hoặc bẫy điền Danh từ đứng trước Danh từ (N+N).",
        whereUsed: [
          "a + phụ âm (a university /juː/, a European) · an + nguyên âm âm đọc (an hour /aʊ/, an honest, an MBA)",
          "Danh từ KHÔNG đếm được: KHÔNG dùng a/an, KHÔNG thêm -s, luôn chia động từ số ít",
          "Danh từ ghép (N + N): danh từ đứng trước đóng vai trò bổ nghĩa cho danh từ sau (luôn ở dạng số ít: safety regulations, customer feedback)"
        ],
        pairings: [
          "Bộ N không đếm được hay thi nhất: equipment, information, advice, furniture, luggage, merchandise, access, funding, feedback, staff, research",
          "Danh từ có đuôi -s nhưng chia SỐ ÍT: news, economics, mathematics, politics, series",
          "Cụm N + N kinh điển TOEIC: safety regulations, customer satisfaction, product launch, training program, maintenance schedule, budget report",
          "The + danh từ đã xác định / duy nhất / có 'of...' phía sau (the quality of the service)"
        ],
        trap: "Đừng chọn 'equipments / informations / advices' — những từ này KHÔNG BAO GIỜ có '-s'! Và trước 'hour / honest' phải dùng 'an', trước 'university / uniform' dùng 'a'.",
        example: {
          question: "The warehouse ordered new safety ______ for all assembly line workers.",
          options: ["A. equip", "B. equipment", "C. equipments", "D. equipped"],
          answer: "B. equipment",
          explain: "'equipment' (thiết bị) là danh từ không đếm được → không thêm '-s', loại C; cần danh từ sau 'new safety' → chọn B."
        }
      }
    ]
  },

  // ==================== TẦNG TRUNG ====================
  {
    id: "tier-trung",
    level: "Trung",
    badge: "Tầng Trung · Cốt Lõi",
    tabLabel: "Tầng Trung (Cần thiết · Hay gặp)",
    themeClass: "tier-trung",
    title: "Tầng Trung — Kiến Thức Cốt Lõi & Từ Đi Đôi (Bứt phá 550–750+)",
    subtitle: "Những mảng kiến thức xuất hiện lặp đi lặp lại trong mọi đề thi TOEIC: Thì & Bị động, Collocations, Lượng từ, Bẫy đồng âm Part 2, 3 Vùng Nghe & Paraphrase.",
    practiceHref: "#original?section=part-6",
    practiceLabel: "Luyện ngay Part 6 →",
    tricks: [
      {
        id: "trung-tense-passive",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Quy trình 2 bước Thì động từ & Thể Bị động",
        tag: "🔥 Gặp ở mọi đề",
        whatItIs: "4 đáp án chia các thì và dạng chủ động/bị động khác nhau của cùng 1 động từ.",
        whereUsed: [
          "Part 5 (22 câu động từ trong đề bạn) và Part 6 (câu chia thì theo mạch thời gian của đoạn văn)."
        ],
        pairings: [
          "yesterday / last week / ago / in 2022 → Quá khứ đơn (V2/ed)",
          "since + mốc / for + khoảng / recently / already / over the past 5 years → Hiện tại hoàn thành (has/have + V3)",
          "next week / soon / tomorrow → Tương lai đơn (will + V0)",
          "by + mốc tương lai (by next Friday) → Tương lai hoàn thành (will have + V3)",
          "Sau chỗ trống KHÔNG có tân ngữ (hoặc có 'by + người/vật') → BỊ ĐỘNG (be + V3)"
        ],
        trap: "Chủ ngữ là VẬT (the manual, the package, the contract) gần như luôn đi với BỊ ĐỘNG (was sent, will be delivered), không tự làm hành động được.",
        example: {
          question: "The updated safety manual ______ to all branch managers last Friday.",
          options: ["A. sends", "B. sent", "C. was sent", "D. has sent"],
          answer: "C. was sent",
          explain: "'last Friday' → Quá khứ đơn. Chủ ngữ là vật 'safety manual' + sau chỗ trống là giới từ 'to' (không có tân ngữ) → Bị động quá khứ đơn: was sent."
        }
      },
      {
        id: "trung-verb-prep",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Động từ + Giới từ cố định (Gặp là chốt ngay)",
        tag: "🔗 Từ này đi với từ kia",
        whatItIs: "Các động từ công sở luôn đi kèm 1 giới từ cố định — đề thường đục lỗ ngay giới từ hoặc động từ.",
        whereUsed: [
          "Email công việc, quy định công ty, đơn xin việc, chăm sóc khách hàng (Part 5 & 6)."
        ],
        pairings: [
          "comply with (+ quy định/luật) = tuân thủ theo",
          "apply for (+ vị trí/công việc)  ≠  apply to (+ công ty/trường)",
          "participate in = take part in = tham gia vào",
          "respond to / reply to = phản hồi lại",
          "rely on / depend on = phụ thuộc, tin cậy vào",
          "consist of = bao gồm các thành phần",
          "contribute to (+ N/V-ing) = đóng góp vào",
          "inform / notify + [NGƯỜI] + of/about = thông báo cho ai về việc gì",
          "provide + [NGƯỜI] + with + [VẬT] = cung cấp cho ai cái gì",
          "specialize in = chuyên về · inquire about = hỏi thông tin về"
        ],
        trap: "'inform/notify + người + OF' (không có 'to' trước người!), còn 'explain + việc + TO + người'. Và 'apply FOR a job' khác 'apply TO a company'.",
        example: {
          question: "All contractors are required to comply ______ the factory's updated safety guidelines.",
          options: ["A. to", "B. with", "C. for", "D. at"],
          answer: "B. with",
          explain: "Cụm cố định bắt buộc trong TOEIC: comply WITH + quy định/hướng dẫn."
        }
      },
      {
        id: "trung-adj-prep-to-ving",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Tính từ + Giới từ & Bẫy 'to + V-ing'",
        tag: "⚠️ Bẫy chết người",
        whatItIs: "Cụm 'be + Tính từ + Giới từ' siêu phổ biến sau động từ 'be / become / remain'.",
        whereUsed: [
          "Yêu cầu tuyển dụng, điều kiện khuyến mãi, trách nhiệm nhân sự, thông báo thay đổi."
        ],
        pairings: [
          "responsible for = chịu trách nhiệm về",
          "eligible for (+ N) / eligible to (+ V0) = đủ điều kiện nhận/làm gì",
          "qualified for (+ vị trí) = đủ trình độ cho",
          "familiar with = quen thuộc với · aware of = biết rõ về",
          "capable of (+ V-ing/N) = có khả năng làm gì",
          "available for (+ mục đích) / available to (+ người) = có sẵn",
          "subject to (+ N) = chịu sự điều chỉnh của (vd: subject to change)",
          "BẪY 'TO' LÀ GIỚI TỪ (+ V-ing/N): prior to · dedicated to · committed to · look forward to · be used to · object to · in addition to"
        ],
        trap: "Rất nhiều bạn thấy chữ 'to' là chọn V nguyên mẫu ngay! Nhưng với 'prior to, dedicated to, committed to, look forward to' → 'to' là GIỚI TỪ nên sau nó BẮT BUỘC là V-ing hoặc Danh từ!",
        example: {
          question: "Our engineering team is committed to ______ energy consumption by 20 percent.",
          options: ["A. reduce", "B. reduces", "C. reducing", "D. reduced"],
          answer: "C. reducing",
          explain: "'be committed to' có 'to' là giới từ → theo sau bắt buộc là V-ing ('reducing')."
        }
      },
      {
        id: "trung-business-collocations",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Collocations công sở xương sống (Động–Danh & Cụm giới từ)",
        tag: "🔗 Xương sống 542 câu",
        whatItIs: "Những cặp từ đi đôi tự nhiên theo văn phong doanh nghiệp Mỹ trong đề ETS.",
        whereUsed: [
          "Part 5 (câu từ vựng), Part 6 (email/memo/quảng cáo), Part 7 (đọc hiểu nhanh)."
        ],
        pairings: [
          "meet a deadline = kịp hạn chót (KHÔNG dùng see/catch)",
          "make a reservation / appointment = đặt chỗ / đặt lịch hẹn",
          "place an order = đặt hàng",
          "submit a report / application = nộp báo cáo / đơn xin việc",
          "conduct a survey / inspection / research = tiến hành khảo sát / kiểm tra",
          "renew a contract / subscription / membership = gia hạn hợp đồng / gói",
          "enclose / attach a receipt / document = đính kèm hóa đơn / tài liệu",
          "issue a refund / badge / warning = cấp tiền hoàn / thẻ / cảnh báo",
          "in accordance with = tuân theo · in charge of = phụ trách",
          "on behalf of = thay mặt cho · take advantage of = tận dụng"
        ],
        trap: "Tránh dịch word-by-word từ tiếng Việt (vd: 'làm khảo sát' → do a survey). TOEIC chuẩn dùng 'conduct a survey', 'meet a deadline', 'place an order'.",
        example: {
          question: "Please ______ your original receipt when returning any damaged merchandise.",
          options: ["A. enclose", "B. attend", "C. conduct", "D. specialize"],
          answer: "A. enclose",
          explain: "'enclose a receipt' (đính kèm hóa đơn trong bưu kiện/phong bì) là collocation cực hay gặp trong TOEIC."
        }
      },
      {
        id: "trung-confusable-words",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Cặp từ dễ nhầm mặt chữ & nghĩa (Confusable Words)",
        tag: "⚠️ Tránh mất điểm oan",
        whatItIs: "Các cặp từ nhìn na ná nhau hoặc dịch tiếng Việt giống nhau nhưng cách dùng khác hẳn.",
        whereUsed: [
          "Part 5 & Part 6 câu từ vựng mức trung bình — nhớ đúng 1 từ khóa phân biệt là thoát bẫy."
        ],
        pairings: [
          "accept (V: chấp nhận)  ≠  except (Prep: ngoại trừ)",
          "affect (V: ảnh hưởng)  ≠  effect (N: tác động — hay đi 'take effect' = có hiệu lực)",
          "economic (thuộc kinh tế)  ≠  economical (tiết kiệm)",
          "considerable (đáng kể, lớn)  ≠  considerate (chu đáo, ân cần)",
          "remind (+ người + to V/of: nhắc ai)  ≠  remember (tự nhớ)",
          "rise (tự tăng — KHÔNG có tân ngữ)  ≠  raise (+ N: nâng lên / gây quỹ)",
          "hard (chăm chỉ / khó)  ≠  hardly (hầu như KHÔNG — phủ định!)",
          "late (muộn)  ≠  lately (gần đây — dùng với Hiện tại hoàn thành)"
        ],
        trap: "'hardly' KHÔNG phải trạng từ của 'hard' (chăm chỉ), và 'lately' KHÔNG phải trạng từ của 'late' (muộn)!",
        example: {
          question: "The new parking policy will take ______ on the first day of next month.",
          options: ["A. affect", "B. effect", "C. effective", "D. effectively"],
          answer: "B. effect",
          explain: "Cụm cố định 'take effect' = bắt đầu có hiệu lực. Sau 'take' cần danh từ → chọn B (effect)."
        }
      },
      {
        id: "trung-comparisons",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "So sánh hơn, So sánh nhất & Từ nhấn mạnh so sánh",
        tag: "⚡ Công thức rõ ràng",
        whatItIs: "Nhận diện nhanh cấu trúc so sánh bằng dấu hiệu 'than', 'the', 'as...as'.",
        whereUsed: [
          "Quảng cáo sản phẩm, so sánh báo giá nhà cung cấp, báo cáo doanh số."
        ],
        pairings: [
          "So sánh hơn: Adj-er / more + Adj/Adv + THAN",
          "Nhấn mạnh so sánh hơn: much / far / even / significantly / a lot + more / -er (CẤM dùng 'very + more'!)",
          "So sánh nhất: THE + Adj-est / the most + Adj (+ in/of/ever)",
          "So sánh bằng: as + Adj/Adv (nguyên mẫu) + as (hoặc twice as ... as)",
          "So sánh kép: The + so sánh hơn + S + V, the + so sánh hơn + S + V"
        ],
        trap: "BẪY KINH ĐIỂN: Đề hay gài 'very' đứng trước so sánh hơn (vd: 'very faster' → SAI). Muốn nhấn mạnh so sánh hơn phải dùng 'much / far / even / significantly'!",
        example: {
          question: "The redesigned delivery route is ______ more efficient than the previous one.",
          options: ["A. very", "B. significantly", "C. too", "D. so"],
          answer: "B. significantly",
          explain: "Phía sau có so sánh hơn 'more efficient than' → không dùng very/too/so, chọn từ nhấn mạnh so sánh hơn: significantly (hoặc much/far/even)."
        }
      },
      {
        id: "trung-quantifiers",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Lượng từ & Hòa hợp Chủ ngữ–Động từ (Quantifiers)",
        tag: "🔥 Hay gài bẫy số ít/nhiều",
        whatItIs: "Chọn đúng lượng từ đi với danh từ đếm được / không đếm được và chia đúng động từ số ít / số nhiều.",
        whereUsed: [
          "Part 5 câu ngữ pháp trung cấp — chỉ cần nhìn danh từ sau chỗ trống có 's/es' hay không."
        ],
        pairings: [
          "every / each + N số ít (+ V số ít)",
          "one of the + N số nhiều + V số ít (chủ ngữ chính là 'one'!)",
          "a number of + N số nhiều + V số nhiều (= nhiều)  ≠  the number of + N số nhiều + V số ít (= số lượng của)",
          "many / few / several + N đếm được số nhiều  ≠  much / little / a great deal of + N không đếm được",
          "most + N (chung chung)  ≠  most of + the/his/these + N (cụ thể)",
          "another + N số ít  ≠  other + N số nhiều"
        ],
        trap: "'most of' BẮT BUỘC phải có từ hạn định (the / our / these) ở giữa! Viết 'most of employees' là SAI — phải là 'most employees' hoặc 'most of the employees'.",
        example: {
          question: "One of the main advantages of the new software ______ its simple interface.",
          options: ["A. are", "B. were", "C. is", "D. have been"],
          answer: "C. is",
          explain: "Cấu trúc 'One of the + N số nhiều + V số ít'. Chủ ngữ chính là 'One' (không phải 'advantages') → chia động từ số ít: is."
        }
      },
      {
        id: "trung-part2-indirect",
        partGroup: "part-1-2",
        partLabel: "Part 2",
        title: "Part 2 — Câu trả lời gián tiếp & Bẫy lặp từ / đồng âm",
        tag: "🔥 Ăn điểm Q20–Q31",
        whatItIs: "10 câu cuối Part 2 (Q20–Q31) thường không trả lời thẳng mà trả lời gián tiếp + gài bẫy từ giống âm.",
        whereUsed: [
          "Nửa sau mỗi bài Practice Part 2 (và các câu trần thuật Statement)."
        ],
        pairings: [
          "Đáp án 'Không biết / Hỏi người khác / Chưa quyết định' (Let me check / Ask Ben / They haven't decided yet) → Tỉ lệ đúng CỰC CAO!",
          "Câu đề nghị 'Why don't we...?' → KHÔNG hỏi lý do, LOẠI NGAY đáp án 'Because...'",
          "Bẫy lặp từ / đa nghĩa: close (đóng) ≠ close (gần), book (đặt phòng) ≠ book (sách), charge (phụ trách/sạc) ≠ charge (phí), left (để lại) ≠ left (bên trái)",
          "Câu hỏi đuôi & Phủ định (Isn't...? / ..., haven't you?) → Bỏ qua từ 'not', tập trung đúng nghĩa chính"
        ],
        trap: "Nghe thấy 1 đáp án lặp y nguyên từ trong câu hỏi (vd: hỏi 'copy' → đáp án 'copied', hỏi 'train' → 'training') thì 80% là BẪY! Hãy ưu tiên câu giải thích hợp lý.",
        example: {
          question: "Why don't we reschedule the client call for tomorrow afternoon?",
          options: [
            "A. Because the phone is ringing.",
            "B. Let me check if I'm free after two.",
            "C. The client called yesterday."
          ],
          answer: "B. Let me check if I'm free after two.",
          explain: "'Why don't we...' là LỜI ĐỀ NGHỊ (sao chúng ta không...), không phải hỏi lý do → loại ngay A (Because) và C (lặp từ 'client/called'). Chọn B."
        }
      },
      {
        id: "trung-part34-zones",
        partGroup: "part-3-4",
        partLabel: "Part 3–4",
        title: "Part 3 & 4 — Quy tắc 3 Vùng Vàng & Từ chuyển ý",
        tag: "🎯 177 câu trong đề",
        whatItIs: "Thứ tự 3 câu hỏi luôn chạy đúng từ Đầu → Giữa → Cuối đoạn hội thoại/bài nói.",
        whereUsed: [
          "Toàn bộ 117 câu Part 3 và 60 câu Part 4."
        ],
        pairings: [
          "Vùng 1 (2–3 câu đầu) → Câu #1: Địa điểm (Where), Người nói (Who), Mục đích/Chủ đề (Why/Topic)",
          "Vùng 2 (Giữa đoạn) → Chú ý từ chuyển ý 'but / however / actually / unfortunately' → Câu #2: Vấn đề (Problem) / Chi tiết",
          "Vùng 3 (2 câu cuối) → Cụm báo hiệu 'I'll... / Let me... / Why don't you... / Make sure to...' → Câu #3: Hành động tiếp theo (Do next)"
        ],
        trap: "BẪY ĐỔI Ý: Người nói hay nêu 1 phương án trước rồi chốt 'Actually / However / Unfortunately...' để đổi sang phương án khác. Đáp án đúng luôn nằm SAU từ chuyển ý!",
        example: {
          question: "Câu #3: 'What does the man offer to do?' — Cuối đoạn: 'Let me register you for Saturday's session right now.'",
          options: [
            "A. Refund a ticket",
            "B. Sign the woman up for an event",
            "C. Cancel the Saturday show",
            "D. Call the presenter"
          ],
          answer: "B. Sign the woman up for an event",
          explain: "Cụm báo hiệu 'Let me...' nằm ở cuối đoạn + Paraphrase: 'register you' = 'sign the woman up'."
        }
      },
      {
        id: "trung-paraphrase",
        partGroup: "part-7",
        partLabel: "Part 3–4–7",
        title: "Bảng 20 cặp Paraphrase kinh điển TOEIC (Đọc & Nghe)",
        tag: "🔗 Chìa khóa hiểu đáp án",
        whatItIs: "ETS rất ít khi chép nguyên văn từ trong bài vào đáp án đúng — họ thay bằng từ đồng nghĩa công sở.",
        whereUsed: [
          "Dùng xuyên suốt Part 3, Part 4 và Part 7."
        ],
        pairings: [
          "free / at no charge  ↔  complimentary",
          "buy  ↔  purchase / acquire",
          "cancel  ↔  call off",
          "delay / move to a later date  ↔  postpone / reschedule",
          "discount / 20% off  ↔  reduced price / lower rate",
          "employee / worker  ↔  staff member / personnel",
          "fix / mend  ↔  repair / maintenance",
          "ask about  ↔  inquire about",
          "change / update  ↔  modify / revise",
          "every year / every month  ↔  annually / monthly",
          "finish / end  ↔  complete / wrap up",
          "send / hand in  ↔  submit · sign up  ↔  register"
        ],
        trap: "Đáp án chép y nguyên từ trong bài đôi khi lại đổi chủ ngữ hoặc phủ định để lừa. Đáp án đúng thường dùng cụm Paraphrase gọn gàng hơn.",
        example: {
          question: "Trong bài ghi: 'Guests receive a complimentary breakfast.' Đáp án nào đúng?",
          options: [
            "A. Breakfast costs extra.",
            "B. Meals are provided free of charge.",
            "C. Guests must cook their own food.",
            "D. The restaurant is closed in the morning."
          ],
          answer: "B. Meals are provided free of charge.",
          explain: "'complimentary' là từ paraphrase kinh điển của 'free / free of charge' (miễn phí)."
        }
      },
      {
        id: "trung-part1-action-vocab",
        partGroup: "part-1-2",
        partLabel: "Part 1 (10 câu TDC)",
        title: "Part 1 — Bộ Động từ hành động & Vị trí mô tả tranh TDC",
        tag: "📷 Ăn chắc 8/10 Part 1",
        whatItIs: "Trong đề TDC có tới 10 câu Part 1 (nhiều hơn TOEIC mới 4 câu). Nắm chắc 15 cụm động từ hành động + vị trí là ăn gần trọn điểm.",
        whereUsed: [
          "Tranh có người: tập trung hành động tay/mắt/tư thế (holding, reaching for, leaning against, examining, arranging)",
          "Tranh đồ vật/phong cảnh: tập trung vị trí & trạng thái (stacked, lined up, parked along, surrounded by, overlooking)"
        ],
        pairings: [
          "leaning against (dựa vào) · reaching for (với lấy) · holding (đang cầm) · carrying (đang mang/vác)",
          "arranging / organizing (đang sắp xếp) · examining / inspecting (đang kiểm tra kỹ) · pointing at (chỉ vào)",
          "standing beside / facing (đứng cạnh / quay mặt về) · strolling along (đi dạo dọc theo)",
          "stacked / piled up (xếp chồng) · surrounded by (được bao quanh bởi) · lined up in rows (xếp thành hàng)"
        ],
        trap: "Phân biệt 'wearing' (đang mặc sẵn trên người — trạng thái) với 'putting on' (đang xỏ tay mặc vào — hành động đang diễn ra)!",
        example: {
          question: "Tranh: Một người đàn ông đang với tay lấy cuốn sách trên kệ cao. Câu nào mô tả đúng nhất?",
          options: [
            "A. He is reaching for a book on a shelf.",
            "B. He is leaning against a bookshelf.",
            "C. Books are being thrown on the floor.",
            "D. He is writing in a notebook."
          ],
          answer: "A. He is reaching for a book on a shelf.",
          explain: "'reaching for' = đang với tay lấy; 'leaning against' là đang dựa vào."
        }
      },
      {
        id: "trung-part2-statement-choice",
        partGroup: "part-1-2",
        partLabel: "Part 2 (30 câu TDC)",
        title: "Part 2 — Câu Trần thuật, Lựa chọn (A or B), Đuôi & Đề nghị",
        tag: "🎧 Ăn chắc 20/30 Part 2",
        whatItIs: "Ngoài câu WH, Part 2 (30 câu TDC) ra rất nhiều câu kể (Statement), câu chọn A or B, câu hỏi đuôi (Tag) và lời đề nghị (Would you like / Why don't we).",
        whereUsed: [
          "Câu lựa chọn (A or B): 'Would you prefer coffee or tea?' → KHÔNG trả lời Yes/No! Chọn A, B, 'Either is fine', hoặc 'Neither'",
          "Câu trần thuật (Statement): 'The printer is out of paper.' → Đáp án là hành động xử lý ('I'll get some more'), đồng cảm, hoặc hỏi lại",
          "Câu hỏi đuôi & phủ định ('You sent the file, didn't you?' / 'Didn't you call him?'): Nghe như câu Yes/No bình thường, chỉ cần chốt sự thật Có hay Không!"
        ],
        pairings: [
          "A or B? → 'Either one works' / 'Neither, thanks' / chọn 1 trong 2 / đưa lựa chọn thứ 3",
          "Why don't we / Shall we / How about...? (Đề nghị) → 'That sounds great' / 'Sure, let's do that' / 'I'm afraid I'm busy'",
          "Statement về sự cố ('The room is too cold') → Giải pháp ('I'll turn up the heat')",
          "Tag / Negative question → Bỏ qua 'not/didn't', chỉ trả lời Yes (nếu đúng làm) hoặc No (nếu không làm)"
        ],
        trap: "Bẫy câu hỏi 'A or B' có đáp án bắt đầu bằng 'Yes' hoặc 'No' → 99% là SAI! Chỉ trừ trường hợp câu hỏi có nghĩa 'Do you want [A or B]?' nhưng TOEIC cực hiếm.",
        example: {
          question: "Nghe: 'Should we ship the order by express courier or regular mail?'",
          options: [
            "A. Yes, it arrived yesterday.",
            "B. Express courier would be safer.",
            "C. At the post office."
          ],
          answer: "B. Express courier would be safer.",
          explain: "Câu hỏi lựa chọn 'A or B' → loại ngay A (Yes) và C (địa điểm); chọn B vì chọn 1 trong 2 phương án."
        }
      },
      {
        id: "trung-conjunctive-adverbs-linking",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Trạng từ nối (However/Therefore) & Động từ nối + O + Adj",
        tag: "⚡ Bẫy dấu câu & Adj",
        whatItIs: "Hai bẫy kinh điển của 40 câu Part 5: nhầm Trạng từ nối với Liên từ, và nhầm điền Adv (-ly) sau động từ nối / cấu trúc 'make/find/keep + O + Adj'.",
        whereUsed: [
          "Trạng từ nối đứng sau dấu chấm (.) hoặc chấm phẩy (;) và CÓ DẤU PHẨY (,) ngay sau: 'S + V; however, S + V'",
          "Động từ nối (Linking Verbs): be, become, remain, seem, appear, feel, look, sound, stay, prove + TÍNH TỪ (Adj)",
          "Cấu trúc 5 động từ vàng: make / find / keep / leave / consider + Tân ngữ (O) + TÍNH TỪ (Adj)"
        ],
        pairings: [
          "Trạng từ nối tương phản: However, / Nevertheless, / Nonetheless, / Otherwise, (= nếu không thì)",
          "Trạng từ nối kết quả & bổ sung: Therefore, / Consequently, / Thus, / Furthermore, / Moreover, / Meanwhile,",
          "remain competitive · become profitable · seem confident · prove effective (đều + Adj, KHÔNG + Adv!)",
          "make the process easier · find the manual useful · keep the workspace clean · consider the offer reasonable"
        ],
        trap: "Thấy 'remain _____' hoặc 'find the software _____' đừng phản xạ chọn đuôi '-ly'! Đây là chỗ bắt buộc điền TÍNH TỪ.",
        example: {
          question: "Many new employees found the updated onboarding guide extremely ______.",
          options: ["A. help", "B. helpful", "C. helpfully", "D. helpfulness"],
          answer: "B. helpful",
          explain: "Cấu trúc 'find + O (the updated onboarding guide) + Adj' → chọn Tính từ B (helpful). 'extremely' chỉ là trạng từ bổ nghĩa thêm cho tính từ đó."
        }
      }
    ]
  },

  // ==================== TẦNG CAO ====================
  {
    id: "tier-cao",
    level: "Cao",
    badge: "Tầng Cao · Bản Chất",
    tabLabel: "Tầng Cao (Khó · Chốt 750–900+)",
    themeClass: "tier-cao",
    title: "Tầng Cao — Hiểu Rõ Bản Chất & Xử Lý Câu Khó (Phân hóa 750–900+)",
    subtitle: "Những cấu trúc ngữ pháp nâng cao và kỹ thuật suy luận sâu — khó hơn nhưng hiểu đúng bản chất sẽ ăn trọn những câu người khác hay bỏ qua.",
    practiceHref: "#original?section=part-7",
    practiceLabel: "Thử sức Part 7 →",
    tricks: [
      {
        id: "cao-participle-reduction",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Rút gọn Mệnh đề Quan hệ & Phân từ (V-ing vs V3/ed)",
        tag: "🧠 Hiểu bản chất câu",
        whatItIs: "Câu đã có 1 động từ chia thì chính, chỗ trống là mệnh đề quan hệ rút gọn hoặc cụm phân từ đầu câu.",
        whereUsed: [
          "Xuất hiện rất nhiều ở câu khó Part 5 (Q115–Q130) và Part 6."
        ],
        pairings: [
          "Bước 1: Đếm động từ chính — câu ĐÃ CÓ V chia thì → LOẠI các đáp án chia thì (sends, sent, is sending...)",
          "Bước 2: Chọn V-ing (Chủ động — thường CÓ tân ngữ ngay phía sau) vs V3/ed (Bị động — thường KHÔNG có tân ngữ / có giới từ phía sau)",
          "Cụm phân từ đầu câu (_____, S + V): So sánh với CHỦ NGỮ S đứng sau dấu phẩy để xem S tự làm (V-ing) hay bị làm (V3)",
          "Tính từ phân từ: V-ing = gây ra cảm giác (an exciting event) · V-ed = cảm nhận (excited attendees)"
        ],
        trap: "BẪY: 'Located in downtown, the hotel...' (khách sạn ĐƯỢC đặt ở trung tâm → V3 'Located', không dùng 'Locating'!). Luôn đối chiếu với chủ ngữ ngay sau dấu phẩy.",
        example: {
          question: "All applications ______ after the October 15 deadline will not be considered.",
          options: ["A. receive", "B. receiving", "C. received", "D. are received"],
          answer: "C. received",
          explain: "Câu đã có động từ chính 'will not be considered' → loại A, D (chia thì). Hồ sơ 'được nhận' (bị động, sau chỗ trống là giới từ 'after' không có tân ngữ) → rút gọn bị động: received."
        }
      },
      {
        id: "cao-relative-clauses",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Mệnh đề Quan hệ nâng cao (who / whom / whose / which / where / what)",
        tag: "🧠 Bản chất cấu trúc",
        whatItIs: "Chọn đúng đại từ/trạng từ quan hệ dựa vào danh từ đứng trước và thành phần còn thiếu phía sau.",
        whereUsed: [
          "Câu dài 2 mệnh đề trong Part 5 & Part 6."
        ],
        pairings: [
          "who (+ V) = chủ ngữ chỉ người · whom (+ S + V) = tân ngữ chỉ người (hoặc sau giới từ: to whom)",
          "whose + DANH TỪ = chỉ sở hữu (vd: the company whose CEO resigned)",
          "which = chỉ vật · SAU DẤU PHẨY (,) hoặc SAU GIỚI TỪ (in/on/at/for) → CẤM dùng 'that', dùng 'which/whom'",
          "where (= in/at/on which) + MỆNH ĐỀ ĐẦY ĐỦ (đủ S + V + O)  ≠  which + mệnh đề THIẾU S hoặc O",
          "what (= the thing that) → KHÔNG có danh từ đứng ngay phía trước!"
        ],
        trap: "Bẫy kinh điển 'where vs which': Thấy danh từ nơi chốn (the building ___) đừng vội chọn 'where'! Nếu phía sau là '___ was built in 1990' (thiếu Chủ ngữ) → phải chọn WHICH!",
        example: {
          question: "The warehouse ______ we visited last Tuesday will be expanded next spring.",
          options: ["A. where", "B. which", "C. whose", "D. what"],
          answer: "B. which",
          explain: "Mệnh đề sau 'we visited' bị THIẾU tân ngữ (visited cái gì?) → phải dùng đại từ quan hệ WHICH, không dùng 'where' (dù 'warehouse' là nơi chốn!)."
        }
      },
      {
        id: "cao-conditionals-inversion",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Câu Điều kiện & Đảo ngữ không 'If' (Should / Were / Had)",
        tag: "🧠 Đề 800+ rất chuộng",
        whatItIs: "Đảo trợ động từ lên đầu câu thay cho 'If' trong văn phong thư từ trang trọng TOEIC.",
        whereUsed: [
          "Câu kết email chăm sóc khách hàng, điều khoản hợp đồng, thông báo chính sách."
        ],
        pairings: [
          "Loại 1 (đảo ngữ): Should + S + V0, S + will/can/please + V0  (= If S should V0...)",
          "Loại 2 (đảo ngữ): Were + S + (to V0 / Adj), S + would/could + V0  (= If S were...)",
          "Loại 3 (đảo ngữ): Had + S + V3, S + would/could have + V3  (= If S had V3...)",
          "Từ thay thế 'If': Provided (that) / Providing (that) / As long as (= miễn là) · In case (= phòng khi)"
        ],
        trap: "Nhìn đầu câu thấy '______ you have any questions, please contact us.' — thấy không có dấu hỏi chấm (?) mà lại có vế mệnh lệnh phía sau → đó là Đảo ngữ Điều kiện loại 1: SHOULD!",
        example: {
          question: "______ you require further assistance with your order, please call our support line.",
          options: ["A. Should", "B. Had", "C. Were", "D. Did"],
          answer: "A. Should",
          explain: "Đảo ngữ điều kiện loại 1 (vế sau là câu mệnh lệnh 'please call' + động từ 'require' nguyên mẫu) → chọn A (Should = If you should)."
        }
      },
      {
        id: "cao-subjunctive",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Thức Giả định (Subjunctive — 'that + S + V nguyên mẫu')",
        tag: "⚠️ Bẫy chia động từ",
        whatItIs: "Sau động từ/tính từ mang tính đề xuất, yêu cầu, bắt buộc, động từ trong mệnh đề 'that' luôn để NGUYÊN MẪU (không thêm s/es/ed, dù chủ ngữ là he/she/it!).",
        whereUsed: [
          "Quy định công ty, biên bản họp, thông báo từ ban giám đốc."
        ],
        pairings: [
          "Động từ kích hoạt: suggest / recommend / request / require / demand / insist / propose / advise + THAT + S + (should) + V0",
          "Tính từ kích hoạt: It is essential / important / necessary / imperative / mandatory + THAT + S + (should) + V0",
          "Thể bị động giả định: THAT + S + BE + V3 (vd: required that the form BE signed)",
          "Thể phủ định giả định: THAT + S + NOT + V0 (KHÔNG dùng doesn't/don't!)"
        ],
        trap: "Thấy chủ ngữ số ít 'she / the report' nhiều bạn theo phản xạ chọn 'submits / is submitted' → SAI! Gặp 'insist/recommend/essential + that' là phải chọn V nguyên mẫu ('submit / be submitted').",
        example: {
          question: "The auditor recommended that the department ______ its expense records immediately.",
          options: ["A. reviews", "B. reviewed", "C. review", "D. reviewing"],
          answer: "C. review",
          explain: "Thức giả định 'recommended that + S + V nguyên mẫu (không chia theo chủ ngữ số ít the department)' → chọn C (review)."
        }
      },
      {
        id: "cao-causative-verb-patterns",
        partGroup: "part-5-6",
        partLabel: "Part 5–6",
        title: "Cấu trúc Gây khiến (have / get / make / let) & to-V vs V-ing",
        tag: "🧠 Hay nhầm V0 / to-V / V3",
        whatItIs: "Chọn đúng dạng động từ phía sau động từ gây khiến và nhóm động từ theo sau bởi to-V hoặc V-ing.",
        whereUsed: [
          "Mô tả việc thuê/nhờ ai sửa chữa, cấp phép, đề xuất công việc."
        ],
        pairings: [
          "have / make / let + [NGƯỜI] + V0  ≠  get + [NGƯỜI] + TO V0",
          "have / get + [VẬT] + V3/ed (nhờ ai làm gì lên đồ vật: have the printer repaired)",
          "help + O + (to) V0 · allow / enable / encourage / advise / remind + O + TO V0",
          "Luôn + V-ing: avoid, consider, delay, postpone, finish, suggest, recommend, discontinue, mind"
        ],
        trap: "Phân biệt 'have + người + V0' (have a technician fix the printer) vs 'have + vật + V3' (have the printer fixed). Chỉ cần nhìn tân ngữ ở giữa là NGƯỜI hay VẬT!",
        example: {
          question: "The office manager will have the air conditioning system ______ before summer begins.",
          options: ["A. inspect", "B. inspecting", "C. inspected", "D. to inspect"],
          answer: "C. inspected",
          explain: "Cấu trúc gây khiến bị động 'have + [VẬT: the air conditioning system] + V3' (cho hệ thống điều hòa được kiểm tra) → chọn C (inspected)."
        }
      },
      {
        id: "cao-sentence-insertion",
        partGroup: "part-7",
        partLabel: "Part 6–7",
        title: "Kỹ thuật 3 Móc Xích cho câu Chèn câu [1]–[4] & Part 6",
        tag: "🧠 Ăn trọn câu dài",
        whatItIs: "Giải quyết 2 dạng khó nhất Reading: chọn câu hoàn chỉnh điền vào chỗ trống (Part 6) và chọn vị trí [1]–[4] (Part 7).",
        whereUsed: [
          "Part 6 (mỗi đoạn có 1 câu điền cả câu) và Part 7 (4 câu chèn [1]–[4] trong đề bạn)."
        ],
        pairings: [
          "Móc xích 1 — Đại từ chỉ định (This / These / That / Such / It / They / He / She): Đối tượng nó nhắc tới PHẢI vừa xuất hiện ở câu ngay trước!",
          "Móc xích 2 — Từ nối logic: However / Unfortunately (đảo chiều) · Therefore / As a result (kết quả) · In addition / Also (bổ sung cùng chiều) · For example (ví dụ)",
          "Móc xích 3 — Mạch thời gian & Chủ đề: Câu cần chèn phải làm cầu nối mượt giữa câu trước và câu sau (đọc kẹp 3 câu: Trước – Chèn – Sau)"
        ],
        trap: "Đừng chỉ đọc câu phía trước! Rất nhiều câu Part 6/7 đáp án đúng lại được mở khóa nhờ chữ 'This/However' nằm ở CÂU PHÍA SAU chỗ trống.",
        example: {
          question: "Câu cần chèn: 'However, this discount does not apply to custom orders.' Nên đặt sau câu nào?",
          options: [
            "A. Câu giới thiệu địa chỉ cửa hàng.",
            "B. Câu thông báo giảm giá 20% toàn bộ sản phẩm trong tuần này.",
            "C. Câu cảm ơn khách hàng đã mua sắm.",
            "D. Câu nêu giờ mở cửa cuối tuần."
          ],
          answer: "B. Câu thông báo giảm giá 20% toàn bộ sản phẩm trong tuần này.",
          explain: "Soi móc xích: 'this discount' (khoản giảm giá NÀY) + 'However' (tuy nhiên ngoại lệ) → bắt buộc phải đứng ngay sau câu vừa nhắc tới chương trình giảm giá (B)."
        }
      },
      {
        id: "cao-graphic-intent",
        partGroup: "part-3-4",
        partLabel: "Part 3–4",
        title: "Part 3 & 4 — Gióng cột ẩn Biểu đồ & Giải mã Câu Ý ngầm",
        tag: "🧠 25 câu phân hóa",
        whatItIs: "Hai dạng câu hỏi nâng cao của TOEIC format mới (đề của bạn có 13 biểu đồ và 25 câu dạng này).",
        whereUsed: [
          "Các câu cuối mỗi bài Part 3 (Q62–Q70) và Part 4 (Q95–Q100), cùng câu trích dẫn trong ngoặc kép."
        ],
        pairings: [
          "Câu Biểu đồ: Nhìn 4 đáp án xem chúng nằm ở CỘT NÀO → tai sẽ nghe thông tin ở CỘT CÒN LẠI rồi gióng ngang sang!",
          "Ví dụ Biểu đồ: 4 đáp án là 4 mã chuyến bay → tai sẽ KHÔNG nghe mã chuyến bay mà nghe 'the flight to Boston / delayed' → gióng sang mã chuyến bay",
          "Câu Ý ngầm (What does X mean when saying \"...\"?): Nghe cực kỹ CÂU NGAY TRƯỚC câu trích dẫn để hiểu hàm ý (từ chối khéo, đồng ý, ngạc nhiên, nhắc nhở)"
        ],
        trap: "BẪY NGHE LẶP TỪ ở Biểu đồ: Nếu 4 đáp án là 4 địa điểm trên bản đồ, người nói thường nhắc 1 địa điểm làm mốc rồi nói 'across from / next to / instead of' → phải gióng đúng vị trí cuối cùng!",
        example: {
          question: "Bảng giá: Standard $20 (no lunch) | Deluxe $35 (includes lunch). Nghe: 'I'll take the option that comes with lunch.' Hỏi: Khách trả bao nhiêu?",
          options: ["A. $20", "B. $35", "C. $50", "D. $15"],
          answer: "B. $35",
          explain: "4 đáp án là cột Giá tiền → tai nghe cột Quyền lợi ('comes with lunch') → gióng ngang dòng Deluxe ('includes lunch') → chốt $35."
        }
      },
      {
        id: "cao-inference-multi-passage",
        partGroup: "part-7",
        partLabel: "Part 7",
        title: "Part 7 — Suy luận (Implied/Suggested) & Nối chéo 2–3 đoạn văn",
        tag: "🧠 Chốt điểm 800+",
        whatItIs: "Câu hỏi không có đáp án viết thẳng trong 1 câu mà đòi hỏi suy ra logic hoặc ghép dữ kiện từ 2 văn bản.",
        whereUsed: [
          "Câu hỏi có từ 'implied / suggested / inferred / most likely' và các bài đọc kép/ba (Email + Hóa đơn / Lịch trình / Web)."
        ],
        pairings: [
          "Câu Suy luận: Tìm câu chứa từ khóa trong bài → rút ra kết luận 1 bước gần nhất (KHÔNG suy diễn xa quá thực tế!)",
          "Ví dụ suy luận: Bài ghi 'She transferred from the Osaka branch' → Suy luận đúng: 'She previously worked in Osaka'",
          "Bài đọc 2–3 đoạn (Double/Triple): Luôn có 1–2 câu PHẢI nối chéo (vd: Đoạn 1 ghi khách đặt gói Deluxe ngày 12/5 → Đoạn 2 bảng giá ghi gói Deluxe giá $35, giảm $5 trước 15/5 → Tổng trả $30)",
          "Chú ý phần ĐẦU (From/To/Date/Subject) và CHÚ THÍCH NHỎ (ghi chú dấu * ở cuối bảng/coupon) — nơi giấu đáp án nối chéo!"
        ],
        trap: "Bẫy suy luận quá đà: Chỉ chọn điều CHẮC CHẮN ĐÚNG suy ra trực tiếp từ câu chữ trong bài. Bỏ qua mọi đáp án có từ tuyệt đối kiểu 'always / never / only' nếu bài không khẳng định tuyệt đối.",
        example: {
          question: "Đoạn 1 (Email): 'I'm submitting my registration on May 10.' Đoạn 2 (Web): 'Fee: $100 ($80 if registered before May 15).' Hỏi: Người gửi trả bao nhiêu?",
          options: ["A. $100", "B. $80", "C. $20", "D. $180"],
          answer: "B. $80",
          explain: "Nối chéo 2 đoạn: ngày gửi là May 10 (trước hạn May 15 ở đoạn 2) → được hưởng mức phí ưu đãi $80."
        }
      },
      {
        id: "cao-part34-change-mind-speaker",
        partGroup: "part-3-4",
        partLabel: "Part 3–4",
        title: "Part 3 & 4 — Bẫy Đổi ý phút chót, Số liệu & Nhầm người nói",
        tag: "🎧 Bẫy nghe nâng cao",
        whatItIs: "Trong hội thoại Part 3 và bài nói Part 4, thông tin đầu tiên hay bị sửa lại ngay câu sau, hoặc câu hỏi hỏi hành động của Nữ nhưng bẫy lại lấy lời của Nam.",
        whereUsed: [
          "Khi nghe thấy 'actually / wait / instead / originally... now / I forgot' → thông tin ĐÚNG nằm ở vế SAU!",
          "Khi câu hỏi ghi rõ 'What does the WOMAN offer/suggest?' hoặc 'What will the MAN do next?' → chỉ bắt đúng giọng người được hỏi!"
        ],
        pairings: [
          "Tín hiệu đổi ý: 'Let's meet Tuesday... actually, I'm out then, how about Thursday?' → Đáp án là Thursday",
          "Bẫy số giống âm: 13 (thirTEEN) vs 30 (THIRty) · 14 vs 40 · 15 vs 50 (nghe trọng âm: -teen nhấn sau, -ty nhấn đầu)",
          "Bẫy Man vs Woman: Gạch chân giới tính trong câu hỏi khi đọc trước 3 câu hỏi để tai khóa đúng giọng",
          "Bẫy giá gốc vs giá sau giảm / thời gian cũ vs lịch mới bị hoãn (delayed/postponed/rescheduled)"
        ],
        trap: "Đừng vội chọn đáp án ngay khi vừa nghe thấy 1 ngày giờ hay con số đầu tiên! Hãy nghe thêm 1 câu sau xem người nói có nói 'actually / instead' để đổi lại không.",
        example: {
          question: "Nam: 'I'll send the invoice today.' Nữ: 'Actually, wait until Monday after I verify the totals.' Hỏi: Khi nào hóa đơn được gửi?",
          options: ["A. Today", "B. Monday", "C. Yesterday", "D. Next month"],
          answer: "B. Monday",
          explain: "Người nữ dùng từ đổi ý 'Actually, wait until Monday' → phủ định 'today', chốt đáp án B (Monday)."
        }
      }
    ]
  }
];
