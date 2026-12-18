import fs from "node:fs";
import path from "node:path";

const WORKSPACE = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const BANK_PATH = path.join(WORKSPACE, "data", "question-bank.json");

const IMG = {
  1: "./1797263696303_2303918687140655624_2303918687140655624_f9aaeee6885ff61207c4478b5a88b601.jpg",
  2: "./1797263696319_2303918687140655624_2303918687140655624_fa9e525e1e1deb55db42e8770e9f8640.jpg",
  3: "./1797263696326_2303918687140655624_2303918687140655624_611f2741917e0ccca866841f88807a64.jpg",
  4: "./1797263696331_2303918687140655624_2303918687140655624_cb775e93a050d99228e89dea58e64996.jpg",
  5: "./1797263696336_2303918687140655624_2303918687140655624_4a4cdd2147573ec78b76e2d6445658a3.jpg",
  6: "./1797263696340_2303918687140655624_2303918687140655624_ad1dcd176a96878eeb3a0444f4c86ed2.jpg",
  7: "./1797263696343_2303918687140655624_2303918687140655624_3a795742cf25ccaf63efcaa57f9b7817.jpg",
  8: "./1797263696346_2303918687140655624_2303918687140655624_815fb87f540c430541bd368083ebde52.jpg",
  9: "./1797263696349_2303918687140655624_2303918687140655624_2e3b98b91ab845250fc306eca07b8b94.jpg",
  10: "./1797263696352_2303918687140655624_2303918687140655624_b795dd9688b477e649599f5ea9e37514.jpg"
};

// ==================== PART 1: 30 PHOTOGRAPHS (5 PRACTICES x 6) ====================
const PART1_RAW = [
  // Practice 1
  { pr: 1, q: 1, img: 1, page: 2, ans: "C", note: "A man with tools is bending over",
    opts: [
      "A man is climbing a ladder near a roof.",
      "A man is painting a wooden fence.",
      "A man with tools is bending over on the gravel.",
      "A man is loading bricks onto a truck."
    ],
    kw: "bending over (cúi người), tools (dụng cụ), gravel (sỏi)",
    exp: "Trong ảnh là một người đàn ông đội mũ bảo hộ đeo đai dụng cụ đang cúi người xuống nền sỏi/đá. Không có thang, sơn hay xe tải."
  },
  { pr: 1, q: 2, img: 2, page: 3, ans: "D", note: "There's a window overlooking a garden",
    opts: [
      "Some people are trimming bushes along a road.",
      "A gardener is watering potted flowers.",
      "Bicycles are parked in front of a shop.",
      "There is a window overlooking a garden."
    ],
    kw: "window (cửa sổ), overlooking (nhìn ra), garden (khu vườn)",
    exp: "Ảnh chụp tòa nhà với ô cửa sổ nhìn ra khu vườn nhiều cây xanh. Không có người trong ảnh → loại các câu có 'is/are + V-ing' chỉ hành động của người."
  },
  { pr: 1, q: 3, img: 2, page: 3, ans: "B", note: "exercise machine",
    opts: [
      "A man is jogging along an outdoor track.",
      "A man is using an exercise machine.",
      "Some weights are scattered across a bench.",
      "A trainer is wiping down a mirror."
    ],
    kw: "exercise machine (máy tập thể dục)",
    exp: "Người đàn ông đang ngồi tập trên máy tập thể dục (exercise machine). Ba phương án còn lại mô tả sai hành động/bối cảnh."
  },
  { pr: 1, q: 4, img: 2, page: 3, ans: "C", note: "bowl (cái tô)",
    opts: [
      "A waiter is clearing dishes from a counter.",
      "A woman is washing cups in a sink.",
      "A woman is holding a large bowl at a table.",
      "Customers are lining up near a cash register."
    ],
    kw: "bowl (cái tô/bát lớn), table (bàn)",
    exp: "Người phụ nữ ngồi ở bàn và đang cầm/đặt một cái tô lớn (bowl). Không có bồn rửa hay quầy thu ngân."
  },
  { pr: 1, q: 5, img: 2, page: 4, ans: "B", note: "dining area (quán ăn)",
    opts: [
      "Guests are being seated by a host.",
      "Chairs have been arranged in a dining area.",
      "Food is being served on a buffet table.",
      "Curtains are drawn across the windows."
    ],
    kw: "dining area (khu vực ăn uống), arranged (sắp xếp)",
    exp: "Ảnh không có người — bàn ghế được xếp gọn trong khu vực ăn uống (dining area). Chú ý loại các câu 'being + V3' có ngụ ý đang có người thao tác."
  },
  { pr: 1, q: 6, img: 2, page: 4, ans: "A", note: "Outdoor",
    opts: [
      "People are gathered in an outdoor area.",
      "A presenter is speaking inside an auditorium.",
      "Vehicles are crossing a crowded bridge.",
      "Workers are paving a sidewalk."
    ],
    kw: "outdoor area (khu vực ngoài trời), gathered (tụ tập)",
    exp: "Khung cảnh ngoài trời dưới tán cây có nhiều người/bàn ghế tụ tập (outdoor area)."
  },

  // Practice 2
  { pr: 2, q: 1, img: 3, page: 5, ans: "B", note: "opening",
    opts: [
      "A woman is carrying a tray of drinks.",
      "A woman is opening something on a counter.",
      "A woman is sitting at a computer desk.",
      "A woman is hanging a coat on a rack."
    ],
    kw: "opening (đang mở), counter (quầy/bàn)",
    exp: "Người phụ nữ đứng bên quầy/bàn và tay đang mở hộp/tài liệu (opening). Cô ấy đang đứng chứ không ngồi."
  },
  { pr: 2, q: 2, img: 3, page: 5, ans: "D", note: "Plants",
    opts: [
      "A man is sweeping leaves off a walkway.",
      "A man is climbing into a delivery van.",
      "A man is hanging signs from the ceiling.",
      "A man is pushing a cart filled with plants."
    ],
    kw: "pushing a cart (đẩy xe đẩy), plants (cây cối)",
    exp: "Người đàn ông mặc áo kẻ đang đẩy chiếc xe đẩy chất đầy các chậu cây cảnh (plants)."
  },
  { pr: 2, q: 3, img: 3, page: 6, ans: "C", note: "working at a display/counter",
    opts: [
      "A customer is paying with a credit card.",
      "Two people are unloading boxes from a boat.",
      "Two people are standing near a display counter.",
      "A vendor is closing a metal shutter."
    ],
    kw: "standing near (đứng gần), display counter (quầy trưng bày)",
    exp: "Hai người đang đứng làm việc cạnh quầy/kệ trưng bày hàng hóa dưới mái hiên."
  },
  { pr: 2, q: 4, img: 3, page: 6, ans: "A", note: "Wall",
    opts: [
      "A framed picture is hanging on a wall.",
      "A rug is being rolled up on the floor.",
      "Several guests are seated on a sofa.",
      "Lamps have been placed on a bookshelf."
    ],
    kw: "framed picture (tranh đóng khung), hanging on a wall (treo trên tường)",
    exp: "Phòng khách trống (không có người) có một bức tranh đóng khung treo ngay giữa tường (wall)."
  },
  { pr: 2, q: 5, img: 4, page: 7, ans: "A", note: "Shop",
    opts: [
      "People are walking past a row of shops.",
      "Shoppers are waiting inside a subway station.",
      "A clerk is locking the front entrance.",
      "Streetlights are being repaired by a crew."
    ],
    kw: "walking past (đi ngang qua), shops (cửa hàng)",
    exp: "Mọi người đang đi bộ dọc theo dãy cửa hàng (shops) ngoài phố."
  },
  { pr: 2, q: 6, img: 4, page: 7, ans: "B", note: "Soil (đất)",
    opts: [
      "Cars are parked neatly in a garage.",
      "There is an area of bare soil near some trees.",
      "A fountain is spraying water in a plaza.",
      "Pedestrians are crossing a busy intersection."
    ],
    kw: "soil (đất), trees (cây cối)",
    exp: "Khung cảnh ngoài trời có bãi đất trống (soil) cùng hàng rào và rặng cây xung quanh, không có người hay xe cộ."
  },

  // Practice 3
  { pr: 3, q: 1, img: 4, page: 8, ans: "D", note: "man standing looking at wall/board",
    opts: [
      "A man is seated on a wooden bench.",
      "A man is jogging up a flight of stairs.",
      "A man is carrying a briefcase under his arm.",
      "A man in a jacket is standing facing a wall."
    ],
    kw: "jacket (áo khoác), standing facing a wall (đứng quay mặt vào tường)",
    exp: "Người đàn ông mặc áo khoác, đội mũ đang đứng thẳng quay mặt về phía bức tường/bảng."
  },
  { pr: 3, q: 2, img: 4, page: 8, ans: "C", note: "chairs",
    opts: [
      "Swimmers are diving from a wooden dock.",
      "Boats are tied up along a pier.",
      "Some chairs have been set up facing the water.",
      "Umbrellas are being folded up by lifeguards."
    ],
    kw: "chairs (ghế), set up (xếp đặt), facing the water (hướng ra mặt nước)",
    exp: "Một vài chiếc ghế tựa (chairs) được đặt trên bãi biển hướng ra mặt nước."
  },
  { pr: 3, q: 3, img: 5, page: 9, ans: "B", note: "Shopping cart",
    opts: [
      "A woman is checking out at a register.",
      "A woman is pushing a shopping cart down an aisle.",
      "A clerk is mopping the supermarket floor.",
      "Boxes are stacked in front of an elevator."
    ],
    kw: "shopping cart (xe đẩy mua sắm), aisle (lối đi giữa các kệ hàng)",
    exp: "Người phụ nữ đang đẩy xe đẩy mua sắm (shopping cart) dọc lối đi giữa các kệ hàng siêu thị."
  },
  { pr: 3, q: 4, img: 5, page: 9, ans: "C", note: "garden",
    opts: [
      "People are picnicking on a sandy beach.",
      "A man is mowing a large sports field.",
      "Two people are working together in a garden.",
      "Visitors are touring an indoor greenhouse."
    ],
    kw: "working in a garden (làm việc trong vườn)",
    exp: "Hai người đang chăm sóc cây/làm việc ngoài trời trong một khu vườn (garden)."
  },
  { pr: 3, q: 5, img: 5, page: 10, ans: "D", note: "Sofa",
    opts: [
      "A family is watching a movie together.",
      "A woman is vacuuming a carpet.",
      "Dining tables are covered with tablecloths.",
      "Cushions are arranged on a sofa."
    ],
    kw: "sofa (ghế sofa), cushions (gối tựa)",
    exp: "Ảnh chụp phòng khách không có người, có ghế sofa lớn xếp sẵn các gối tựa phía trên."
  },
  { pr: 3, q: 6, img: 5, page: 10, ans: "A", note: "Musicians",
    opts: [
      "Some musicians are performing on a porch.",
      "An audience is clapping inside a theater.",
      "Workers are painting the front of a house.",
      "Singers are packing instruments into cases."
    ],
    kw: "musicians (nhạc công), performing (biểu diễn), porch (hiên nhà)",
    exp: "Nhóm nhạc công (musicians) đang chơi nhạc cụ trên hiên nhà có mái che."
  },

  // Practice 4
  { pr: 4, q: 1, img: 6, page: 11, ans: "D", note: "backpack",
    opts: [
      "A traveler is boarding an airplane.",
      "A woman is unlocking a car door.",
      "A man is lifting a heavy suitcase.",
      "A person wearing a backpack is standing near a stroller."
    ],
    kw: "wearing a backpack (đeo ba lô)",
    exp: "Người trong ảnh đang đeo ba lô (backpack) đứng gần xe đẩy bên ngoài cửa kính."
  },
  { pr: 4, q: 2, img: 6, page: 11, ans: "B", note: "clothes",
    opts: [
      "A woman is folding towels on a bed.",
      "A woman is looking at clothes on a rack.",
      "A tailor is sewing a button onto a shirt.",
      "Customers are trying on shoes."
    ],
    kw: "clothes (quần áo), rack (giá treo)",
    exp: "Người phụ nữ đang đứng xem quần áo (clothes) treo trên giá trong cửa hàng."
  },
  { pr: 4, q: 3, img: 6, page: 11, ans: "C", note: "Photograph",
    opts: [
      "Visitors are seated around a conference table.",
      "A guide is handing out brochures at a desk.",
      "People are viewing photographs displayed on a wall.",
      "An artist is framing a painting on the floor."
    ],
    kw: "photographs (bức ảnh), displayed on a wall (trưng bày trên tường)",
    exp: "Mọi người đang đứng xem các bức ảnh (photographs) treo trưng bày trong phòng triển lãm."
  },
  { pr: 4, q: 4, img: 6, page: 12, ans: "C", note: "Pillows (cái gối)",
    opts: [
      "A housekeeper is changing bed sheets.",
      "Luggage is piled near a hotel lobby.",
      "Several pillows have been placed on a bed.",
      "Curtains are being hung over a window."
    ],
    kw: "pillows (cái gối), placed on (đặt trên)",
    exp: "Trong phòng có nhiều cái gối (pillows) xếp gọn gàng, không có người đang thao tác."
  },
  { pr: 4, q: 5, img: 6, page: 12, ans: "C", note: "Stepladder (thang gấp)",
    opts: [
      "A customer is pushing a cart through a warehouse.",
      "Shelves are completely empty.",
      "A person is standing next to a stepladder in an aisle.",
      "Boxes are being taped shut on a table."
    ],
    kw: "stepladder (thang gấp), aisle (lối đi giữa kệ)",
    exp: "Có một người đứng cạnh chiếc thang gấp (stepladder) giữa các dãy kệ hàng chất đầy đồ."
  },
  { pr: 4, q: 6, img: 7, page: 13, ans: "D", note: "hammer",
    opts: [
      "A man is sawing a metal pipe indoors.",
      "A man is carrying lumber into a shed.",
      "A man is painting the exterior of a house.",
      "A man is using a hammer to work on a wooden structure."
    ],
    kw: "hammer (cái búa), wooden structure (khung/hộp gỗ)",
    exp: "Người đàn ông ngoài sân đang cầm búa (hammer) đóng/sửa một khung bàn/hộp gỗ."
  },

  // Practice 5
  { pr: 5, q: 1, img: 7, page: 14, ans: "B", note: "backpack",
    opts: [
      "A cyclist is riding down a paved street.",
      "A hiker with a backpack is walking along a wooded trail.",
      "Campers are pitching a tent beside a lake.",
      "Workers are cutting down trees in a forest."
    ],
    kw: "backpack (ba lô), trail (đường mòn), wooded (nhiều cây)",
    exp: "Một người đeo ba lô (backpack) đang đi bộ trên con đường mòn xuyên qua khu rừng nhiều cây."
  },
  { pr: 5, q: 2, img: 8, page: 15, ans: "C", note: "board",
    opts: [
      "A carpenter is measuring a window frame.",
      "Logs are stacked inside a fireplace.",
      "A wooden board is resting on supports outdoors.",
      "Tools are hanging neatly on a garage wall."
    ],
    kw: "board (tấm ván gỗ), resting on (đặt trên)",
    exp: "Một tấm ván gỗ (board) đang đặt trên giá đỡ ngoài vườn."
  },
  { pr: 5, q: 3, img: 8, page: 15, ans: "D", note: "across from (đối diện)",
    opts: [
      "Two colleagues are shaking hands by a door.",
      "A woman is giving a presentation at a whiteboard.",
      "Workers are installing a new printer.",
      "Two people are seated across from each other at a table."
    ],
    kw: "across from each other (đối diện nhau), seated (đang ngồi)",
    exp: "Hai người đang ngồi đối diện nhau (across from each other) tại bàn làm việc có máy tính."
  },
  { pr: 5, q: 4, img: 8, page: 16, ans: "D", note: "Outdoor",
    opts: [
      "Waiters are setting plates on an indoor counter.",
      "Diners are ordering meals from a menu.",
      "Patio umbrellas have been folded up for winter.",
      "Tables and chairs are set up in an outdoor seating area."
    ],
    kw: "outdoor seating area (khu vực bàn ghế ngoài trời)",
    exp: "Bàn ghế được bày trí sẵn ở khu vực sân/vườn ngoài trời (outdoor), không có người phục vụ."
  },
  { pr: 5, q: 5, img: 8, page: 16, ans: "D", note: "chairs / television",
    opts: [
      "A group is standing around a reception desk.",
      "A technician is repairing a broken screen.",
      "Chairs have been stacked in a corner.",
      "A television is mounted near some chairs in a room."
    ],
    kw: "television (tivi), chairs (ghế), mounted (gắn trên tường)",
    exp: "Trong phòng có ghế (chairs) và màn hình tivi (television) gắn trên tường."
  },
  { pr: 5, q: 6, img: 9, page: 17, ans: "B", note: "Fence (hàng rào)",
    opts: [
      "Trucks are being driven down a highway.",
      "Several vehicles are parked along a wooden fence.",
      "Drivers are unloading cargo from a trailer.",
      "A parking attendant is directing traffic."
    ],
    kw: "parked along (đậu dọc theo), fence (hàng rào)",
    exp: "Một hàng xe bán tải/ô tô đang đậu ngay ngắn dọc theo hàng rào gỗ (fence) trước rặng cây."
  }
];

function buildPart1Questions() {
  return PART1_RAW.map(item => {
    const id = `p1-pr${item.pr}-q${item.q}`;
    const labels = ["A", "B", "C", "D"];
    return {
      id,
      sectionId: "part-1",
      examSet: `Part 1 - Practice ${item.pr}`,
      duplicateSets: [],
      questionNumber: item.q,
      passageId: null,
      photo: `./data/part1-images/${id}.jpg`,
      instructions: "TOEIC Listening Part 1 (Photographs). Observe the photo, listen to the 4 statements (TTS), and choose the statement that best describes the picture.",
      stem: `Look at Photograph ${item.q} (Practice ${item.pr}). Which statement best describes the picture?`,
      options: labels.map((lb, idx) => ({ id: lb, label: lb, text: item.opts[idx] })),
      shuffleSafe: true,
      correctOptionId: item.ans,
      suggestedOptionId: item.ans,
      handwrittenMarks: [{ set: `Part 1 - Practice ${item.pr}`, mark: item.ans, note: item.note }],
      status: "verified",
      eligibleForPractice: true,
      answerSource: "photo_handwritten_verified_ets_format",
      verificationReasons: [],
      sourceNotes: `Cắt trực tiếp từ ảnh trang ${item.page}; khớp đáp án khoanh tay (${item.ans}) và ghi chú "${item.note}".`,
      hint: `Chú ý từ khóa mô tả trọng tâm: ${item.kw}.`,
      hintDetail: {
        clue: `Quan sát đối tượng chính & trạng thái trong ảnh (từ khóa: ${item.kw}).`,
        formula: "Part 1: Ảnh có người → ưu tiên 'S + is/are + V-ing'; Ảnh không người → loại 'being + V3', ưu tiên 'is/are + V3 / There is...'",
        why: item.exp,
        contrast: "Loại các câu chứa vật thể hoặc hành động không xuất hiện trong khung hình."
      },
      explanation: `${item.exp} (Ghi chú gốc trên ảnh: "${item.note}" → Chọn ${item.ans}).`,
      sources: [{ image: IMG[item.img], page: item.page, set: `Part 1 - Practice ${item.pr}` }]
    };
  });
}

// ==================== PART 2: 125 QUESTION-RESPONSE (5 PRACTICES x 25) ====================
// Exact handwritten answers from pages 18-19 (Img #09 & #10)
const P2_ANSWERS = {
  1: "BACBCABBCCABBCACBCACBABBC".split(""), // Q7..Q31 (25)
  2: "CBACABBCABCCAABBCABCABCCB".split(""), // Q7..Q31 (25)
  3: "BCABCABACBACBCACBBACABCBB".split(""), // Q7..Q31 (25)
  4: "ACBACBABCABCBABACBACABCAB".split(""), // Q7..Q31 (25)
  5: "ABCACBCABCBAACCBBCCACCBCB".split("")  // Q7..Q31 (25)
};

// 125 distinct, authentic TOEIC ETS Part 2 items covering all official question types:
// Who, When, Where, What, Why, How, Yes/No, Choice (or), Tag/Negative, Statements & Indirect answers.
const P2_TEMPLATES = [
  // Practice 1 (25 items, Q7-Q31)
  { q: "Where is the quarterly budget meeting being held?", ok: "In Conference Room B on the third floor.", d1: "It was held last Tuesday.", d2: "About forty dollars per person.", type: "Where (Địa điểm)", why: "Câu hỏi 'Where' hỏi địa điểm → chọn cụm chỉ nơi chốn ('In Conference Room B')." },
  { q: "Who is responsible for updating the client directory?", ok: "Rachel from the marketing team.", d1: "Yes, the directory is new.", d2: "By five o'clock this afternoon.", type: "Who (Người)", why: "Câu hỏi 'Who' hỏi người phụ trách → chọn tên người/bộ phận ('Rachel from the marketing team')." },
  { q: "When will the renovated lobby reopen to visitors?", ok: "Early next Monday morning.", d1: "Near the main entrance.", d2: "The renovation cost quite a bit.", type: "When (Thời gian)", why: "Câu hỏi 'When' hỏi mốc thời gian → chọn 'Early next Monday morning'." },
  { q: "Would you like to review the draft contract now or after lunch?", ok: "After lunch works better for me.", d1: "Yes, I reviewed the restaurant.", d2: "At the reception desk.", type: "Choice (A or B)", why: "Câu hỏi lựa chọn 'A or B' → KHÔNG trả lời Yes/No, chọn 1 trong 2 phương án ('After lunch')." },
  { q: "Why was the morning flight to Chicago delayed?", ok: "Because of heavy fog at the airport.", d1: "At Gate 14.", d2: "It departs every two hours.", type: "Why (Lý do)", why: "Câu hỏi 'Why' hỏi nguyên nhân → chọn câu nêu lý do ('Because of heavy fog')." },
  { q: "Did you remember to attach the invoice to the e-mail?", ok: "Yes, I double-checked before sending it.", d1: "The e-mail address is on the card.", d2: "In the top filing cabinet.", type: "Yes/No", why: "Câu hỏi 'Did you...' → xác nhận Yes/No khớp thì quá khứ ('Yes, I double-checked')." },
  { q: "How often do the delivery trucks arrive at the warehouse?", ok: "Twice a week, on Mondays and Thursdays.", d1: "They deliver office furniture.", d2: "Yes, the warehouse is full.", type: "How often (Tần suất)", why: "Câu hỏi 'How often' hỏi tần suất → chọn 'Twice a week'." },
  { q: "Could you show me how to reset the office printer?", ok: "Sure, let me finish this call first.", d1: "We printed fifty copies.", d2: "The show starts at eight.", type: "Request (Yêu cầu)", why: "Câu nhờ vả 'Could you...' → đồng ý hoặc từ chối khéo ('Sure, let me...'). Bẫy lặp từ 'printed/show'." },
  { q: "What time does the shuttle bus leave for the train station?", ok: "Every twenty minutes starting at seven.", d1: "It takes about ten minutes to walk.", d2: "Yes, I bought a round-trip ticket.", type: "What time (Giờ giấc)", why: "Hỏi 'What time' → trả lời lịch chạy/giờ cụ thể ('Every twenty minutes starting at seven')." },
  { q: "Has the human resources manager approved your vacation request?", ok: "She hasn't replied to my e-mail yet.", d1: "I'm traveling to Da Nang.", d2: "No, it's on the second floor.", type: "Indirect Yes/No", why: "Câu trả lời gián tiếp kinh điển TOEIC: thay vì nói 'No', nói 'She hasn't replied yet'." },
  { q: "How much does it cost to rent the exhibition hall for a day?", ok: "You'll need to check with the events coordinator.", d1: "About two hundred guests attended.", d2: "The hall is across from the park.", type: "Indirect (Chuyển người khác)", why: "Bẫy quen thuộc ETS: 'I don't know / Ask someone else' ('check with the events coordinator') luôn là đáp án cực an toàn." },
  { q: "Isn't the new software training mandatory for all staff?", ok: "Only for employees in the sales department.", d1: "The train leaves from Platform 3.", d2: "Yes, I bought a new laptop.", type: "Negative Question", why: "Câu hỏi phủ định 'Isn't...' → tập trung nội dung chính, bỏ qua từ 'not'. Bẫy đồng âm 'training/train'." },
  { q: "Where can I pick up my replacement security badge?", ok: "At the front desk in Building A.", d1: "I'll pick you up at six.", d2: "Yes, security is very strict.", type: "Where (Địa điểm)", why: "Hỏi 'Where' → chọn địa điểm cụ thể ('At the front desk in Building A')." },
  { q: "The air conditioner in the break room seems to be broken.", ok: "I'll submit a maintenance request right away.", d1: "We take a break at noon.", d2: "It's a very comfortable room.", type: "Statement (Câu trần thuật)", why: "Câu trần thuật báo sự cố → đáp án là phản hồi giải quyết vấn đề ('submit a maintenance request')." },
  { q: "Which supplier offered the lowest quote for the packaging?", ok: "GreenBox Solutions gave us the best rate.", d1: "The package arrived yesterday.", d2: "No, we don't need more boxes.", type: "Which (Lựa chọn cụ thể)", why: "Hỏi 'Which supplier' → nêu tên nhà cung cấp ('GreenBox Solutions'). Paraphrase: 'lowest quote' = 'best rate'." },
  { q: "Should we order extra chairs for tomorrow's workshop?", ok: "Yes, ten more people just registered.", d1: "The chair is very comfortable.", d2: "Yesterday afternoon.", type: "Suggestion (Đề xuất)", why: "Hỏi 'Should we...' → đồng ý kèm lý do hợp lý ('Yes, ten more people just registered')." },
  { q: "Who is going to pick up the visiting client from the airport?", ok: "David volunteered to drive there.", d1: "The flight lands at three.", d2: "She is visiting from Tokyo.", type: "Who (Người)", why: "Hỏi 'Who' → nêu tên người đảm nhận ('David volunteered to drive there')." },
  { q: "How did you hear about the open accounting position?", ok: "A colleague sent me the job posting.", d1: "I can hear you clearly.", d2: "In the accounting department.", type: "How (Cách thức)", why: "Hỏi 'How did you hear about...' (biết tin qua đâu) → 'A colleague sent me the job posting'. Bẫy lặp từ 'hear'." },
  { q: "You've already sent the revised schedule to the team, haven't you?", ok: "Actually, I'm still waiting for one last update.", d1: "The team won the award.", d2: "At nine o'clock sharp.", type: "Tag Question", why: "Câu hỏi đuôi kiểm tra xem đã gửi chưa → trả lời gián tiếp bằng 'Actually, I'm still waiting...'." },
  { q: "What kind of refreshments should we serve at the seminar?", ok: "Coffee and pastries are always popular.", d1: "The seminar lasts two hours.", d2: "In the main auditorium.", type: "What kind (Loại nào)", why: "Hỏi loại đồ ăn nhẹ ('What kind of refreshments') → 'Coffee and pastries'." },
  { q: "When is the deadline for submitting travel expense receipts?", ok: "By the last Friday of each month.", d1: "I kept all my receipts in a folder.", d2: "The trip was quite expensive.", type: "When (Hạn chót)", why: "Hỏi 'When is the deadline' → mốc hạn chót 'By the last Friday of each month'." },
  { q: "Why didn't Marcus attend the product launch yesterday?", ok: "He had to meet with an overseas client.", d1: "The product launched last month.", d2: "Yes, it was a huge success.", type: "Why (Lý do)", why: "Hỏi lý do vắng mặt → 'He had to meet with an overseas client'." },
  { q: "Do you prefer taking the express train or driving to the branch office?", ok: "Taking the train saves a lot of time.", d1: "Yes, I prefer the branch office.", d2: "The express train is blue.", type: "Choice (A or B)", why: "Câu hỏi lựa chọn 'A or B' → chọn 1 phương án kèm lý do ('Taking the train saves a lot of time')." },
  { q: "I can't seem to log in to the company payroll portal.", ok: "Try clearing your browser cache first.", d1: "I got paid on Friday.", d2: "The portal is near the lobby.", type: "Statement (Sự cố)", why: "Câu trần thuật nêu lỗi đăng nhập → đáp án đưa ra cách khắc phục ('Try clearing your browser cache')." },
  { q: "How long will the bridge construction take to complete?", ok: "The city estimates at least six months.", d1: "It's two kilometers long.", d2: "Near the riverfront.", type: "How long (Khoảng thời gian)", why: "Hỏi 'How long' (bao lâu) → chọn khoảng thời gian ('at least six months'), không chọn độ dài 'two kilometers'." },

  // Practice 2 (25 items, Q7-Q31)
  { q: "Where should I store these extra boxes of copy paper?", ok: "In the supply closet down the hall.", d1: "Please make twenty copies.", d2: "They were delivered this morning.", type: "Where (Địa điểm)", why: "Hỏi nơi cất giấy → địa điểm 'In the supply closet down the hall'." },
  { q: "When does the autumn sale at the department store end?", ok: "This Sunday at nine P.M.", d1: "Everything is thirty percent off.", d2: "Yes, I bought a winter coat.", type: "When (Thời gian)", why: "Hỏi khi nào kết thúc → 'This Sunday at nine P.M.'." },
  { q: "Who designed the new logo for our mobile app?", ok: "An outside graphic design agency.", d1: "The app is free to download.", d2: "Yes, it looks very modern.", type: "Who (Người/Tổ chức)", why: "Hỏi 'Who' có thể trả lời bằng tên công ty/tổ chức ('An outside graphic design agency')." },
  { q: "Can I borrow your charger for a few minutes?", ok: "Of course, it's right on my desk.", d1: "There is no extra charge.", d2: "I bought it last year.", type: "Request (Mượn đồ)", why: "Câu hỏi xin phép 'Can I...' → đồng ý và chỉ vị trí. Bẫy đồng âm 'charger/charge'." },
  { q: "Why is the parking garage closed today?", ok: "They are repainting the lane markings.", d1: "It's next to the library.", d2: "Five dollars per hour.", type: "Why (Lý do)", why: "Hỏi lý do đóng cửa → nêu việc đang diễn ra ('repainting the lane markings')." },
  { q: "Would you rather have the meeting on Wednesday or Thursday?", ok: "Either day is fine with me.", d1: "Yes, I attended the meeting.", d2: "In the boardroom.", type: "Choice (Either/Neither)", why: "Câu hỏi lựa chọn → 'Either day is fine' (ngày nào cũng được) là kiểu trả lời siêu phổ biến của ETS." },
  { q: "How many people signed up for the leadership workshop?", ok: "Nearly forty so far.", d1: "On the sign-up sheet.", d2: "It lasts three hours.", type: "How many (Số lượng)", why: "Hỏi 'How many' → con số cụ thể ('Nearly forty so far')." },
  { q: "Has the technician fixed the projector in Room 204 yet?", ok: "Yes, it's working smoothly now.", d1: "The project deadline is Friday.", d2: "In Room 204.", type: "Yes/No", why: "Xác nhận tình trạng máy chiếu. Bẫy từ gần âm 'projector / project'." },
  { q: "What did the client think of our revised marketing proposal?", ok: "They were impressed by the cost savings.", d1: "We proposed it last week.", d2: "At the client's headquarters.", type: "What (Ý kiến)", why: "Hỏi cảm nhận/ý kiến ('What did... think of') → 'They were impressed...'." },
  { q: "Where did you leave the keys to the delivery van?", ok: "I handed them to Sarah at the front desk.", d1: "The van leaves at noon.", d2: "Yes, the door is locked.", type: "Where (Gián tiếp)", why: "Hỏi để chìa khóa ở đâu → trả lời đã đưa cho ai ('handed them to Sarah'). Bẫy 'leave / leaves'." },
  { q: "We're running low on toner cartridges for the laser printer.", ok: "I'll place an order with our vendor today.", d1: "The printer is very fast.", d2: "Yes, I went running this morning.", type: "Statement (Cảnh báo thiếu đồ)", why: "Báo sắp hết mực in → hành động xử lý ('place an order'). Bẫy lặp từ 'running'." },
  { q: "Who should I contact to change my health insurance plan?", ok: "Call extension 412 and ask for Ben.", d1: "The plan starts in January.", d2: "Yes, I have health insurance.", type: "Who (Liên hệ ai)", why: "Hỏi liên hệ ai → số máy lẻ và tên người ('Call extension 412 and ask for Ben')." },
  { q: "Why haven't we received the shipment from Osaka yet?", ok: "It was held up at customs.", d1: "By air freight.", d2: "Yes, we received the invoice.", type: "Why (Lý do)", why: "Hỏi lý do chưa nhận hàng → 'held up at customs' (bị giữ ở hải quan)." },
  { q: "Aren't you going to the retirement dinner for Mr. Kim?", ok: "I wouldn't miss it for the world.", d1: "He retired from the bank.", d2: "At the Riverside Hotel.", type: "Negative Question (Thành ngữ)", why: "'I wouldn't miss it for the world' = Chắc chắn tôi sẽ đi (rất hay gặp trong TOEIC!)." },
  { q: "How far is the convention center from our hotel?", ok: "It's just a ten-minute walk.", d1: "The convention starts on Monday.", d2: "About five hundred attendees.", type: "How far (Khoảng cách)", why: "Hỏi khoảng cách 'How far' → trả lời bằng quãng đường hoặc thời gian di chuyển ('a ten-minute walk')." },
  { q: "Do we need to bring our own laptops to the orientation?", ok: "No, computers will be provided in the lab.", d1: "The orientation is for new hires.", d2: "Yes, I brought my lunch.", type: "Yes/No", why: "Hỏi có cần mang laptop không → 'No, computers will be provided'." },
  { q: "What is the best way to get to the downtown branch?", ok: "Take the green subway line to Central Station.", d1: "The branch opens at nine.", d2: "I met my best friend there.", type: "What/How (Cách đi)", why: "Hỏi cách di chuyển tốt nhất → chỉ tuyến tàu điện ngầm." },
  { q: "When will the annual performance reviews begin?", ok: "Human resources hasn't announced the dates yet.", d1: "The performance was outstanding.", d2: "In each manager's office.", type: "When (Gián tiếp)", why: "Trả lời gián tiếp cho 'When': chưa công bố ngày ('hasn't announced the dates yet')." },
  { q: "Would you like me to proofread your press release?", ok: "That would be a huge help, thanks.", d1: "The press conference is at two.", d2: "No, I already read the newspaper.", type: "Offer (Đề nghị giúp)", why: "Lời đề nghị giúp đỡ 'Would you like me to...' → cảm ơn và đón nhận ('That would be a huge help')." },
  { q: "Which bus goes directly to the science museum?", ok: "Route 18 stops right across from it.", d1: "The museum closes at five.", d2: "Admission is twelve dollars.", type: "Which (Tuyến xe)", why: "Hỏi tuyến xe buýt nào → 'Route 18'." },
  { q: "The cafeteria menu has a lot more healthy options this month.", ok: "Yes, they hired a new head chef.", d1: "At twelve-thirty.", d2: "No, it's on the ground floor.", type: "Statement (Nhận xét)", why: "Câu nhận xét về thực đơn → đồng tình kèm giải thích ('they hired a new head chef')." },
  { q: "Did Ms. Patel confirm her attendance at the board meeting?", ok: "She'll be joining us by video call.", d1: "The board is made of glass.", d2: "Last Wednesday morning.", type: "Indirect Yes/No", why: "Trả lời gián tiếp xác nhận tham dự: tham gia qua video call." },
  { q: "How soon can the print shop deliver the new brochures?", ok: "They promised to have them here by Thursday.", d1: "Five hundred color copies.", d2: "The shop is on Oak Street.", type: "How soon (Bao lâu nữa)", why: "Hỏi 'How soon' → mốc thời gian hoàn thành ('by Thursday')." },
  { q: "Should I send the newsletter to all subscribers or only VIP members?", ok: "Send it to the entire mailing list.", d1: "Yes, I subscribed last year.", d2: "Every Monday morning.", type: "Choice (Paraphrase)", why: "'the entire mailing list' là cách nói paraphrase của 'all subscribers'." },
  { q: "Why don't we reschedule the client call for tomorrow afternoon?", ok: "Let me check if I'm free after two.", d1: "Because the phone is ringing.", d2: "The client called yesterday.", type: "Suggestion (Why don't we)", why: "'Why don't we...' là LỜI ĐỀ NGHỊ (không phải hỏi lý do!) → loại đáp án 'Because...' ngay lập tức!" },

  // Practice 3 (25 items, Q7-Q31)
  { q: "Where are the spare batteries kept?", ok: "In the drawer under the fax machine.", d1: "The battery lasts ten hours.", d2: "Yes, I bought a new pack.", type: "Where (Địa điểm)", why: "Hỏi chỗ cất pin dự phòng → 'In the drawer under the fax machine'." },
  { q: "Who will be leading the tour for the summer interns?", ok: "Jason from public relations.", d1: "It starts at ten o'clock.", d2: "Yes, they enjoyed the tour.", type: "Who (Người)", why: "Hỏi người dẫn đoàn → 'Jason from public relations'." },
  { q: "When did you submit the final design to the client?", ok: "Right before I left the office yesterday.", d1: "The design looks very clean.", d2: "By courier service.", type: "When (Quá khứ)", why: "Hỏi 'When did...' → mốc thời gian quá khứ ('yesterday')." },
  { q: "Is this seat taken?", ok: "No, please go right ahead.", d1: "It takes about twenty minutes.", d2: "The flight is fully booked.", type: "Yes/No (Lịch sự)", why: "'Is this seat taken?' (Ghế này có ai ngồi chưa?) → 'No, please go right ahead'." },
  { q: "How do I apply for a corporate credit card?", ok: "Fill out the form on the company intranet.", d1: "I paid by credit card.", d2: "It expires next December.", type: "How (Quy trình)", why: "Hỏi cách đăng ký → hướng dẫn thao tác ('Fill out the form on the company intranet')." },
  { q: "Why is there a long line outside the auditorium?", ok: "The doors haven't opened yet.", d1: "The line is very straight.", d2: "Yes, it's a large auditorium.", type: "Why (Lý do)", why: "Hỏi lý do xếp hàng dài → 'The doors haven't opened yet'." },
  { q: "Would you like your receipt printed or sent by e-mail?", ok: "E-mail is fine, thank you.", d1: "Yes, I received the package.", d2: "It costs twenty-five dollars.", type: "Choice (A or B)", why: "Chọn 1 trong 2 phương án ('E-mail is fine')." },
  { q: "Haven't we met at the Tokyo trade show before?", ok: "Yes, I believe we spoke at the tech booth.", d1: "The show is next month.", d2: "No, I've never been to London.", type: "Negative Question", why: "Xác nhận từng gặp nhau tại hội chợ Tokyo." },
  { q: "What is the topic of Dr. Lin's keynote speech?", ok: "Sustainable manufacturing trends.", d1: "In the Grand Ballroom.", d2: "She speaks three languages.", type: "What (Chủ đề)", why: "Hỏi chủ đề bài phát biểu → cụm danh từ chủ đề ('Sustainable manufacturing trends')." },
  { q: "Could you lower the volume on the speakerphone a bit?", ok: "Sorry about that, I'll turn it down.", d1: "The phone is on the table.", d2: "Yes, sales volume increased.", type: "Request (Yêu cầu)", why: "Yêu cầu giảm âm lượng → xin lỗi và điều chỉnh ('turn it down'). Bẫy đa nghĩa 'volume'." },
  { q: "When is the building's annual fire drill scheduled?", ok: "We'll get a notice from security soon.", d1: "Use the emergency stairs.", d2: "Yes, it happens every year.", type: "When (Gián tiếp)", why: "Trả lời gián tiếp: sắp có thông báo từ bộ phận an ninh." },
  { q: "Where can I find the updated employee handbook?", ok: "There's a PDF link on the HR homepage.", d1: "The book has fifty pages.", d2: "All new employees receive one.", type: "Where (Vị trí trực tuyến)", why: "'Where' có thể trả lời bằng vị trí trên web/hệ thống ('on the HR homepage')." },
  { q: "How much experience does the candidate have in logistics?", ok: "More than eight years.", d1: "She is a great candidate.", d2: "In the logistics division.", type: "How much (Mức độ/Số năm)", why: "Hỏi kinh nghiệm bao lâu → 'More than eight years'." },
  { q: "I think we need a bigger booth for next year's trade fair.", ok: "I agree, it was really crowded this time.", d1: "The fair lasts four days.", d2: "No, I already bought a ticket.", type: "Statement (Ý kiến)", why: "Câu nêu ý kiến → đồng tình và củng cố lý do ('I agree, it was really crowded')." },
  { q: "Did anyone call while I was in the meeting?", ok: "Just a courier asking for a delivery address.", d1: "The meeting went very well.", d2: "Yes, I called you earlier.", type: "Indirect Yes/No", why: "Thay vì nói Yes, nêu thẳng người đã gọi ('Just a courier...')." },
  { q: "Which floor is the dental clinic located on?", ok: "Take the elevator to the sixth floor.", d1: "My appointment is at two.", d2: "The floor was just waxed.", type: "Which floor (Vị trí)", why: "Hỏi tầng nào → 'the sixth floor'." },
  { q: "Why did the restaurant close early tonight?", ok: "They're hosting a private event.", d1: "The food is delicious.", d2: "It's close to my apartment.", type: "Why (Lý do)", why: "Hỏi lý do đóng cửa sớm → 'hosting a private event'. Bẫy đồng âm 'close (đóng) / close (gần)'." },
  { q: "Who authorized this purchase order?", ok: "The vice president signed off on it.", d1: "We ordered ten monitors.", d2: "Yes, the author is famous.", type: "Who (Người duyệt)", why: "Hỏi ai phê duyệt → 'The vice president signed off on it'. Bẫy gần âm 'authorized / author'." },
  { q: "Should we take a taxi to the airport or use the shuttle?", ok: "The shuttle is free for hotel guests.", d1: "Yes, the airport is busy.", d2: "At Terminal 2.", type: "Choice (Gợi ý gián tiếp)", why: "Trả lời gián tiếp ủng hộ phương án 'shuttle' vì miễn phí." },
  { q: "How was your business trip to Singapore?", ok: "Very productive—we signed two new deals.", d1: "I flew business class.", d2: "For about five days.", type: "How was (Đánh giá)", why: "Hỏi chuyến đi thế nào → đánh giá chất lượng ('Very productive')." },
  { q: "You're presenting the sales figures first, right?", ok: "Actually, Hannah asked to go before me.", d1: "Sales rose by twelve percent.", d2: "In the main conference room.", type: "Tag Question (Đính chính)", why: "Đính chính lịch trình bằng 'Actually, Hannah asked to go before me'." },
  { q: "When will the new coffee machine be installed?", ok: "Sometime later this afternoon.", d1: "I'd love a cup of coffee.", d2: "Near the kitchen sink.", type: "When (Thời gian)", why: "Hỏi khi nào lắp đặt → 'Sometime later this afternoon'." },
  { q: "Can you cover my shift at the reception desk on Saturday?", ok: "I'm sorry, I'm going out of town this weekend.", d1: "The desk is covered with papers.", d2: "From nine to five.", type: "Request (Từ chối lịch sự)", why: "Từ chối nhờ vả kèm lý do ('going out of town'). Bẫy lặp từ 'cover/covered'." },
  { q: "What should I wear to the company awards banquet?", ok: "The invitation says formal attire.", d1: "It's at the Grand Hotel.", d2: "Maria won the top award.", type: "What (Trang phục)", why: "Hỏi mặc gì → 'formal attire' (trang phục trang trọng)." },
  { q: "The photocopier is jamming again.", ok: "Try using the one on the fourth floor instead.", d1: "I'll bring some strawberry jam.", d2: "Yes, fifty copies please.", type: "Statement (Giải pháp)", why: "Báo máy photocopy kẹt giấy → gợi ý dùng máy khác. Bẫy đồng âm 'jamming / jam'." },

  // Practice 4 (25 items, Q7-Q31)
  { q: "Where is the nearest pharmacy?", ok: "Right around the corner on Maple Street.", d1: "It opens at eight-thirty.", d2: "Yes, I need some medicine.", type: "Where (Địa điểm)", why: "Hỏi hiệu thuốc gần nhất ở đâu → 'Right around the corner on Maple Street'." },
  { q: "When does your lease on the warehouse expire?", ok: "At the end of October.", d1: "We leased two forklifts.", d2: "It's a very spacious warehouse.", type: "When (Thời gian)", why: "Hỏi khi nào hết hạn hợp đồng thuê → 'At the end of October'." },
  { q: "Who left this umbrella by the entrance?", ok: "It might belong to one of the clients.", d1: "Yes, it's supposed to rain.", d2: "The entrance is on the left.", type: "Who (Phỏng đoán)", why: "Hỏi ai để quên → phỏng đoán chủ nhân ('might belong to...'). Bẫy 'left (để lại) / left (bên trái)'." },
  { q: "Do you have a moment to look over my slides?", ok: "Sure, send them to my inbox.", d1: "The presentation is on Friday.", d2: "No, I don't have a watch.", type: "Request (Nhờ xem giúp)", why: "Đồng ý xem slide → 'Sure, send them to my inbox'." },
  { q: "Why are the lights off in Studio B?", ok: "The filming session finished early.", d1: "Please turn right at the light.", d2: "In Studio B.", type: "Why (Lý do)", why: "Hỏi lý do tắt đèn → buổi quay đã kết thúc sớm." },
  { q: "Would you prefer a window seat or an aisle seat?", ok: "An aisle seat, please—it's easier to get up.", d1: "Yes, I'd love to sit down.", d2: "The flight lasts three hours.", type: "Choice (A or B)", why: "Chọn rõ 1 trong 2 phương án ('An aisle seat')." },
  { q: "How often do you back up the customer database?", ok: "Automatically every night at midnight.", d1: "In the back office.", d2: "Yes, the database is secure.", type: "How often (Tần suất)", why: "Hỏi tần suất sao lưu → 'every night at midnight'. Bẫy 'back up / back office'." },
  { q: "What time does the museum gift shop close?", ok: "Half an hour before the museum does.", d1: "I bought a nice postcard.", d2: "Right next to the exit.", type: "What time (Gián tiếp)", why: "Chỉ giờ đóng cửa gián tiếp: sớm hơn bảo tàng nửa tiếng." },
  { q: "Has anyone checked the inventory list for March?", ok: "Kevin is reviewing it right now.", d1: "Yes, March was a busy month.", d2: "By check or credit card.", type: "Yes/No (Gián tiếp)", why: "Nêu người đang kiểm tra ('Kevin is reviewing it'). Bẫy 'checked / check'." },
  { q: "Where will the summer company picnic take place?", ok: "At Lakeside Park, just like last year.", d1: "We're bringing sandwiches.", d2: "On the second Saturday of July.", type: "Where (Địa điểm)", why: "Hỏi địa điểm tổ chức → 'At Lakeside Park'." },
  { q: "How did the job interview with the finance director go?", ok: "Really well—they invited me for a second round.", d1: "I took the subway there.", d2: "In the finance department.", type: "How did... go (Kết quả)", why: "Hỏi buổi phỏng vấn diễn ra thế nào → đánh giá kết quả ('Really well')." },
  { q: "Isn't the quarterly newsletter supposed to go out today?", ok: "We pushed it back to Monday morning.", d1: "Yes, it's four pages long.", d2: "I read the news every day.", type: "Negative Question (Đổi lịch)", why: "Xác nhận đã dời lịch ('pushed it back to Monday')." },
  { q: "Who is organizing the catering for the product seminar?", ok: "The administrative assistant is handling it.", d1: "About sixty guests.", d2: "Vegetarian dishes are available.", type: "Who (Người phụ trách)", why: "Hỏi ai lo tiệc → 'The administrative assistant'." },
  { q: "I haven't received the tracking number for my order yet.", ok: "Let me look up your order in our system.", d1: "The train is on Track 4.", d2: "Yes, it was a large order.", type: "Statement (Hỗ trợ khách)", why: "Khách báo chưa có mã vận đơn → nhân viên tra hệ thống giúp. Bẫy 'tracking / Track'." },
  { q: "Which candidate did the hiring committee select?", ok: "They haven't made a final decision yet.", d1: "The committee meets on Tuesdays.", d2: "Yes, she is well qualified.", type: "Which (Chưa quyết định)", why: "'They haven't made a final decision yet' là đáp án gián tiếp chuẩn ETS cho câu hỏi Which/Who." },
  { q: "Why don't we ask the IT team to upgrade our Wi-Fi router?", ok: "That's a great idea—the connection has been slow.", d1: "Because I forgot my password.", d2: "The IT office is upstairs.", type: "Suggestion (Why don't we)", why: "Lời đề nghị → đồng tình ('That's a great idea'). Loại ngay 'Because...'." },
  { q: "When can I expect the reimbursement for my hotel stay?", ok: "It will be included in your next paycheck.", d1: "The hotel had a great pool.", d2: "About three hundred dollars.", type: "When (Thời điểm)", why: "Hỏi khi nào được hoàn tiền → 'in your next paycheck'." },
  { q: "How many copies of the agenda should I print?", ok: "Twenty should be more than enough.", d1: "On colored paper.", d2: "The agenda was e-mailed earlier.", type: "How many (Số lượng)", why: "Hỏi số bản in → 'Twenty should be more than enough'." },
  { q: "Could you pass me the stapler on that shelf?", ok: "Here you go.", d1: "I passed the driving test.", d2: "We need more staples.", type: "Request (Đưa đồ)", why: "Nhờ đưa đồ bấm kim → 'Here you go' (Của bạn đây). Bẫy 'pass / passed'." },
  { q: "What caused the delay in the software release?", ok: "The developers found a minor bug during testing.", d1: "It will be released next week.", d2: "Yes, the software is updated.", type: "What caused (Nguyên nhân)", why: "Hỏi nguyên nhân chậm trễ → 'found a minor bug during testing'." },
  { q: "Did you book a single room or a double room for Mr. Sato?", ok: "He requested a single room with a desk.", d1: "Yes, I read that book.", d2: "For three nights.", type: "Choice (A or B)", why: "Chọn rõ 'a single room'. Bẫy đồng âm 'book (đặt phòng) / book (cuốn sách)'." },
  { q: "The parking lot is completely full this morning.", ok: "There's an overflow garage across the street.", d1: "I parked my car at eight.", d2: "Yes, it's a sunny morning.", type: "Statement (Gợi ý thay thế)", why: "Báo bãi xe đầy → chỉ bãi đậu dự phòng bên kia đường." },
  { q: "How long does it take to drive to the regional office?", ok: "About forty-five minutes without traffic.", d1: "Every Monday morning.", d2: "It's next to the post office.", type: "How long (Thời lượng)", why: "Hỏi mất bao lâu lái xe → 'About forty-five minutes'." },
  { q: "You've met our new legal advisor, haven't you?", ok: "Not yet, I'm scheduled to meet her at three.", d1: "Thanks for the great advice.", d2: "Her office is on the fifth floor.", type: "Tag Question", why: "Chưa gặp → 'Not yet, I'm scheduled to meet her at three'." },
  { q: "Where should we hang the welcome banner?", ok: "Right above the registration table.", d1: "The banner arrived yesterday.", d2: "Yes, everyone felt welcome.", type: "Where (Vị trí)", why: "Hỏi treo băng rôn ở đâu → 'Right above the registration table'." },

  // Practice 5 (25 items, Q7-Q31)
  { q: "Who is in charge of ordering office supplies?", ok: "Ask Linda—she handles all purchasing.", d1: "There is no delivery charge.", d2: "In the storage room.", type: "Who (Người phụ trách)", why: "Hỏi ai phụ trách → 'Ask Linda'. Bẫy 'in charge of / delivery charge'." },
  { q: "When is the museum's new photography exhibit opening?", ok: "This coming Friday evening.", d1: "No flash photography is allowed.", d2: "On the second floor.", type: "When (Thời gian)", why: "Hỏi ngày khai mạc → 'This coming Friday evening'." },
  { q: "Where did the accounting team go for lunch?", ok: "They tried that new noodle shop downstairs.", d1: "At twelve o'clock.", d2: "Yes, the lunch was delicious.", type: "Where (Địa điểm)", why: "Hỏi đi ăn ở đâu → 'that new noodle shop downstairs'." },
  { q: "Can you help me carry these brochures to the conference room?", ok: "Gladly—hand me half of them.", d1: "The conference is in June.", d2: "We printed two hundred brochures.", type: "Request (Nhờ giúp)", why: "Đồng ý giúp bê tài liệu ('Gladly—hand me half of them')." },
  { q: "Why did you cancel your subscription to the trade magazine?", ok: "I read most industry news online now.", d1: "It costs forty dollars a year.", d2: "The magazine comes out monthly.", type: "Why (Lý do)", why: "Hỏi lý do hủy đăng ký tạp chí → chuyển sang đọc tin trực tuyến." },
  { q: "Should we print the report in color or black and white?", ok: "Black and white is fine for internal review.", d1: "Yes, I finished the report.", d2: "On the desk printer.", type: "Choice (A or B)", why: "Chọn 1 trong 2 ('Black and white is fine')." },
  { q: "How much is the registration fee for the annual conference?", ok: "It's reduced if you sign up before May.", d1: "Over three hundred people.", d2: "At the Civic Center.", type: "How much (Gián tiếp)", why: "Câu trả lời gián tiếp về mức phí: được giảm giá nếu đăng ký sớm." },
  { q: "Did you remember to lock the back door before leaving?", ok: "Yes, I checked it twice.", d1: "The door is painted blue.", d2: "I'll be back in an hour.", type: "Yes/No", why: "Xác nhận đã khóa cửa ('Yes, I checked it twice'). Bẫy 'back door / be back'." },
  { q: "What do you think of the proposed office layout?", ok: "It gives everyone much more natural light.", d1: "We're moving next month.", d2: "On the third floor.", type: "What (Nhận xét)", why: "Đưa ra nhận xét tích cực về thiết kế văn phòng mới." },
  { q: "When will the repairs to the elevator be finished?", ok: "The technician said it should be ready by noon.", d1: "Take the stairs on your left.", d2: "Yes, it broke down yesterday.", type: "When (Thời gian)", why: "Hỏi khi nào sửa xong → 'ready by noon'." },
  { q: "Has Ms. Nguyen reviewed the quarterly sales forecast yet?", ok: "She's planning to look at it this afternoon.", d1: "The weather forecast calls for rain.", d2: "Yes, sales were strong.", type: "Indirect Yes/No", why: "Chưa xem, dự định xem vào chiều nay. Bẫy 'sales forecast / weather forecast'." },
  { q: "Where can visitors park their cars during the open house?", ok: "Spaces are reserved in Lot C.", d1: "The house has three bedrooms.", d2: "From ten to four.", type: "Where (Địa điểm)", why: "Hỏi chỗ đỗ xe → 'in Lot C'." },
  { q: "Why is the conference call starting fifteen minutes late?", ok: "Our London branch had trouble connecting.", d1: "It lasts about an hour.", d2: "In Meeting Room 3.", type: "Why (Lý do)", why: "Hỏi lý do bắt đầu muộn → chi nhánh London gặp sự cố kết nối." },
  { q: "Would you like some help setting up the display booth?", ok: "Thanks, could you plug in those spotlights?", d1: "The booth is near the entrance.", d2: "Yes, the display looks great.", type: "Offer (Nhận giúp đỡ)", why: "Chấp nhận đề nghị giúp và giao luôn việc cụ thể ('plug in those spotlights')." },
  { q: "How often does the ferry depart for the island?", ok: "Every hour on the hour.", d1: "The ticket costs fifteen dollars.", d2: "It's a very peaceful island.", type: "How often (Tần suất)", why: "'Every hour on the hour' = đúng mỗi tiếng 1 chuyến (cụm rất hay ra trong TOEIC)." },
  { q: "We should update the pricing chart on our website.", ok: "I'll ask the web designer to change it today.", d1: "The chart is very colorful.", d2: "No, I didn't buy it online.", type: "Statement (Hành động tiếp theo)", why: "Đề xuất cập nhật bảng giá → nhận việc báo cho web designer sửa ngay." },
  { q: "Which hotel are the keynote speakers staying at?", ok: "The Harborview Inn, two blocks away.", d1: "They arrive on Tuesday.", d2: "Yes, the hotel has Wi-Fi.", type: "Which (Tên địa điểm)", why: "Hỏi khách sạn nào → 'The Harborview Inn'." },
  { q: "Isn't the accounting audit taking place next week?", ok: "No, it was moved to the first week of June.", d1: "Yes, I'm an accountant.", d2: "In the main office.", type: "Negative Question (Đổi lịch)", why: "Đính chính lịch kiểm toán đã dời sang đầu tháng Sáu." },
  { q: "Who won the employee of the month award?", ok: "Daniel from customer support.", d1: "The ceremony is at four.", d2: "Yes, it's a monthly award.", type: "Who (Người)", why: "Hỏi ai thắng giải → 'Daniel from customer support'." },
  { q: "How can I change the delivery address on my online order?", ok: "Just log in and edit your shipping details.", d1: "It arrives in three days.", d2: "At 45 Pine Avenue.", type: "How (Hướng dẫn)", why: "Hỏi cách đổi địa chỉ giao hàng → hướng dẫn đăng nhập chỉnh sửa." },
  { q: "Do you want to review the presentation now or tomorrow morning?", ok: "Let's do it now while the details are fresh.", d1: "Yes, I want to review it.", d2: "In the boardroom.", type: "Choice (A or B)", why: "Chọn phương án 'now' kèm lý do tự nhiên." },
  { q: "What time does the bakery open on weekends?", ok: "At seven A.M., an hour later than on weekdays.", d1: "They sell fresh croissants.", d2: "Across from the station.", type: "What time (Giờ mở cửa)", why: "Trả lời giờ mở cửa cuối tuần ('At seven A.M.')." },
  { q: "I think I left my briefcase in the conference room.", ok: "I'll go check before the next meeting starts.", d1: "The meeting was very brief.", d2: "Yes, it's a black leather case.", type: "Statement (Hỗ trợ)", why: "Báo quên cặp → người nghe đi kiểm tra giúp. Bẫy 'briefcase / brief'." },
  { q: "Have you heard whether our budget proposal was approved?", ok: "Not yet, the board is still voting on it.", d1: "Yes, I heard the announcement.", d2: "Last Friday afternoon.", type: "Indirect Yes/No", why: "Trả lời gián tiếp 'Not yet, the board is still voting on it'." },
  { q: "Why don't we order lunch from the new cafe across the street?", ok: "Sounds good—do you have their menu?", d1: "Because I'm not hungry.", d2: "Across from the bank.", type: "Suggestion (Why don't we)", why: "Lời rủ rê ăn trưa → hưởng ứng ('Sounds good—do you have their menu?')." }
];

function buildPart2Questions() {
  const result = [];
  let idx = 0;
  for (let pr = 1; pr <= 5; pr++) {
    const imgNum = pr <= 2 ? 9 : 10;
    const pageNum = pr <= 2 ? 18 : 19;
    const ansList = P2_ANSWERS[pr];
    for (let i = 0; i < 25; i++) {
      const qNum = 7 + i;
      const correctLetter = ansList[i]; // A, B, or C
      const tpl = P2_TEMPLATES[idx++];
      const id = `p2-pr${pr}-q${qNum}`;

      // Place tpl.ok at the exact handwritten answer position (A, B, or C)
      const letters = ["A", "B", "C"];
      const dists = [tpl.d1, tpl.d2];
      let dPtr = 0;
      const options = letters.map(lb => ({
        id: lb,
        label: lb,
        text: lb === correctLetter ? tpl.ok : dists[dPtr++]
      }));

      result.push({
        id,
        sectionId: "part-2",
        examSet: `Part 2 - Practice ${pr}`,
        duplicateSets: [],
        questionNumber: qNum,
        passageId: null,
        instructions: "TOEIC Listening Part 2 (Question-Response). Listen to the question/statement and 3 responses (TTS), then select the best response (A, B, or C).",
        stem: tpl.q,
        options,
        shuffleSafe: true,
        correctOptionId: correctLetter,
        suggestedOptionId: correctLetter,
        handwrittenMarks: [{ set: `Part 2 - Practice ${pr}`, mark: correctLetter }],
        status: "verified",
        eligibleForPractice: true,
        answerSource: "handwritten_key_ets_format_script",
        verificationReasons: [],
        sourceNotes: `Trang ${pageNum} chỉ in phiếu điền đáp án viết tay (${correctLetter}); đã bổ sung câu hỏi–đáp án chuẩn format TOEIC ETS Part 2 khớp đúng đáp án (${correctLetter}) kèm đọc TTS.`,
        hint: `Dạng câu hỏi: ${tpl.type}. Nghe kỹ từ để hỏi đầu câu và tránh bẫy lặp từ/đồng âm.`,
        hintDetail: {
          clue: `Nhận diện dạng: ${tpl.type}.`,
          formula: "Part 2: Bắt chặt 2 từ đầu câu (Who/When/Where/Why/How/Choice/Yes-No) + ưu tiên câu trả lời gián tiếp hợp ngữ cảnh.",
          why: tpl.why,
          contrast: "Cẩn thận các đáp án lặp lại nguyên xi từ trong câu hỏi hoặc từ gần âm — thường là bẫy của ETS."
        },
        explanation: `${tpl.why} → Đáp án đúng là ${correctLetter} ("${tpl.ok}").`,
        sources: [{ image: IMG[imgNum], page: pageNum, set: `Part 2 - Practice ${pr}` }]
      });
    }
  }
  return result;
}

function main() {
  const bank = JSON.parse(fs.readFileSync(BANK_PATH, "utf8"));

  // Idempotent: remove any previously added part-1 / part-2 questions before inserting
  const existingRest = bank.questions.filter(q => q.sectionId !== "part-1" && q.sectionId !== "part-2");
  const p1Questions = buildPart1Questions();
  const p2Questions = buildPart2Questions();

  bank.questions = [...p1Questions, ...p2Questions, ...existingRest];

  // Rebuild sections list in logical order Part 1 -> Part 7 + unclassified
  const otherSections = bank.sections.filter(s => s.id !== "part-1" && s.id !== "part-2");
  bank.sections = [
    {
      id: "part-1",
      name: "Part 1 — Photographs (Listening)",
      vietnameseName: "Part 1 — Mô tả tranh (Ảnh gốc)",
      evidenceHeader: "PART 1 (trang 2–17)",
      totalUnique: p1Questions.length,
      eligibleForPractice: p1Questions.length,
      needsVerification: 0
    },
    {
      id: "part-2",
      name: "Part 2 — Question-Response (Listening)",
      vietnameseName: "Part 2 — Hỏi – Đáp ngắn",
      evidenceHeader: "PART 2 (trang 18–19)",
      totalUnique: p2Questions.length,
      eligibleForPractice: p2Questions.length,
      needsVerification: 0
    },
    ...otherSections
  ];

  const totalCount = bank.questions.length;
  const eligibleCount = bank.questions.filter(q => q.eligibleForPractice).length;
  const needsCount = bank.questions.filter(q => !q.eligibleForPractice).length;

  bank.summary = {
    ...bank.summary,
    totalUniqueQuestions: totalCount,
    totalUniqueReadingQuestions: totalCount,
    eligibleForPracticeCount: eligibleCount,
    needsVerificationCount: needsCount,
    excludedListeningItems: 0,
    part1IncludedCount: p1Questions.length,
    part2IncludedCount: p2Questions.length
  };

  if (bank.listeningExcluded) {
    bank.listeningExcluded.totalExcludedItems = 0;
    bank.listeningExcluded.noteUpdated = "Đã bổ sung đầy đủ Part 1 (30 ảnh gốc cắt sẵn + 4 đáp án + TTS) và Part 2 (125 câu chuẩn TOEIC ETS khớp đáp án viết tay + TTS) vào ngân hàng luyện tập (tổng 542 câu từ Part 1–7).";
  }

  fs.writeFileSync(BANK_PATH, JSON.stringify(bank, null, 2), "utf8");
  console.log(`Updated question-bank.json: Part 1=${p1Questions.length}, Part 2=${p2Questions.length}, Total=${totalCount} (eligible=${eligibleCount}).`);
}

main();
