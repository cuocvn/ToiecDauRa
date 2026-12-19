/**
 * 100 Unique Cute & Motivational Quotes for Zhongli (50) & Wakamo (50)
 * Uses a shuffle-bag picker so quotes never repeat back-to-back.
 */

export const ZHONGLI_QUOTES = [
  "Mỗi ngày tiến thêm một bước nhỏ cũng là kỳ tích rồi. One step at a time!",
  "Trời lạnh rồi, nhớ giữ ấm tay khi ôn bài nhé. Stay cozy!",
  "Không cần vội vàng, nước chảy đá mòn — kiến thức cũng vậy.",
  "Một tách trà ấm và vài câu tiếng Anh, buổi học thật bình yên.",
  "Bạn đã làm rất tốt hơn hôm qua rồi đấy. Proud of you!",
  "Sai một câu không có nghĩa là kém, chỉ là ta vừa tìm ra chỗ cần vá. Mistakes help us grow!",
  "Đừng tự tạo áp lực quá nhé, học đều mỗi ngày mới là bền nhất.",
  "Hít một hơi thật sâu nào, đầu óc thoải mái thì nhớ từ vựng rất nhanh.",
  "Ta luôn ở đây cạnh góc màn hình, bạn cứ yên tâm làm bài nhé.",
  "Cẩn thận bẫy thì và giới từ ở Part 5 — đọc kỹ bốn đáp án trước nhé!",
  "Mỗi từ vựng bạn nhớ hôm nay là một viên gạch xây tương lai. Keep going!",
  "Mỏi mắt chưa? Nhìn ra ngoài cửa sổ ngắm tuyết 10 giây rồi học tiếp nhé.",
  "Kiên trì trong thầm lặng luôn mang lại thành quả rực rỡ nhất.",
  "Bạn đang giữ nhịp học rất đẹp. Don't give up!",
  "Gặp câu khó cứ bình tĩnh loại trừ từng đáp án một. You got this!",
  "Học tiếng Anh giống như pha trà ngon, cần chút thời gian để ngấm hương.",
  "Chỉ cần mở web lên học vài phút hôm nay thôi, bạn đã thắng sự lười biếng rồi!",
  "Nếu quên một công thức cũ, cứ mở Cẩm nang xem lại — không sao cả.",
  "Ta tin vào sự bền bỉ của bạn. Believe in yourself!",
  "Giữa mùa đông lạnh giá, ánh đèn bàn học của bạn thật ấm áp.",
  "Đừng so sánh tốc độ với ai khác, hành trình của bạn là duy nhất.",
  "Một câu đúng nhỏ bé hôm nay, một bước tiến lớn vào ngày thi. Great job!",
  "Thỉnh thoảng nghỉ tay uống ngụm nước ấm cho tỉnh táo nhé.",
  "Đọc Part 7 cứ quét từ khóa ở câu hỏi trước, sẽ tiết kiệm rất nhiều thời gian.",
  "Dù hôm nay làm ít hay nhiều, bạn vẫn đang tiến về phía trước.",
  "Khó khăn chỉ là tạm thời, kiến thức ở lại với bạn mãi mãi.",
  "Nghe tiếng mưa hay tuyết rơi ngoài kia kìa, thật hợp để tập trung ôn luyện.",
  "Ta vừa pha thêm một ấm trà hoa cúc, cùng làm thêm 5 câu nữa nhé?",
  "Đừng ngại những câu yếu dưới 80%, ôn lại vài lần chúng sẽ thành điểm mạnh!",
  "Bạn thông minh hơn những gì bạn nghĩ nhiều đấy. Trust the process!",
  "Mỗi lần ấn Nộp đáp án là thêm một lần rèn bản lĩnh phòng thi.",
  "Cố lên nhé, người bạn chăm chỉ của ta. You are doing great!",
  "Học chậm mà chắc còn hơn học nhanh mà vội quên.",
  "Nhớ chú ý danh từ số ít, số nhiều và động từ chia thì nhé!",
  "Chỉ cần không bỏ cuộc, sớm muộn gì bạn cũng chạm tới đỉnh cao.",
  "Hôm nay trời đẹp thật, rất hợp để lập một chuỗi ngày học mới!",
  "Nếu thấy hơi mệt, hãy nghỉ 5 phút rồi quay lại. Rest is part of progress!",
  "Mỗi lần đột phá cảnh giới là một lần bạn vượt qua chính mình.",
  "Giọng đọc tiếng Anh nghe nhiều sẽ quen tai thôi — cứ kiên nhẫn nhé.",
  "Ta luôn sẵn sàng nhắc mẹo cho bạn bất cứ lúc nào cần.",
  "Đừng để một câu sai làm chùn bước, câu tiếp theo mới là cơ hội tỏa sáng!",
  "Sự tập trung của bạn lúc này thật đáng ngưỡng mộ. Stay focused!",
  "Một ngày trọn vẹn là ngày ta học thêm được ít nhất một điều mới.",
  "Cacao nóng hay trà ấm? Dù là gì, miễn bạn thấy dễ chịu khi học là được.",
  "Từng bông tuyết nhỏ gom lại thành mùa đông, từng câu đúng gom lại thành điểm cao.",
  "Bạn đã đi được một chặng đường rất xa kể từ câu đầu tiên rồi đấy!",
  "Hãy mỉm cười một cái nào — tinh thần vui vẻ giúp não ghi nhớ gấp đôi.",
  "Khi gặp từ mới khó nhớ, hãy đọc thầm cả cụm câu để nhớ ngữ cảnh nhé.",
  "Cảm ơn bạn đã không bỏ dở mục tiêu của mình hôm nay. Well done!",
  "Bình tĩnh, tự tin và tận hưởng hành trình học tiếng Anh này nhé. Let's go!"
];

export const WAKAMO_QUOTES = [
  "Yayy!! Hôm nay tụi mình cùng phá đảo thêm vài câu nữa nha!! Let's go!",
  "Bạn học chăm quá trời luôn!! Tớ vỗ tay rần rần nè!! Great job!!",
  "Ước gì tớ tặng được cho bạn một hộp quà siêu to vì sự cố gắng hôm nay!",
  "Cố lên cố lên!! Bạn làm được mà!! You got this!!",
  "Hì hì, tớ vừa nhảy lên viền khung này ngắm bạn làm bài nè!",
  "Đừng buồn nếu lỡ chọn nhầm nha, câu sau mình phục thù ngay lập tức!",
  "Woa!! Nhìn bạn tập trung kìa, ngầu bá cháy luôn á!!",
  "Tớ pha cacao nóng nhiều kẹo dẻo rồi nè, học xong 5 câu là thưởng nha!",
  "Mỗi câu đúng là tim tớ bắn pháo hoa bùm bùm luôn đó!! Sparkle!!",
  "Chuỗi ngày học của bạn đẹp mê ly luôn! Giữ vững phong độ nha! Keep going!",
  "Ấy da, đừng ngồi gù lưng nha, thẳng lưng lên học cho siêu vào nào!",
  "Bắt được một bông tuyết rơi trúng mũi rồi nè! Hì hì, cute hong?",
  "Bạn mở web lên là tớ vui cả ngày luôn á! Welcome back!!",
  "Khó mấy cũng không làm khó được tụi mình đâu! We're an unstoppable team!",
  "Làm thêm 3 câu nữa thôi rồi mình nghỉ giải lao một xíu nha!",
  "Tớ cổ vũ hết công suất luôn nè!! Go go go!!",
  "Hôm nay bạn tỏa sáng lấp lánh như ngôi sao trên đỉnh cây thông vậy đó!",
  "Ối, nhấc tớ thả sang khung khác chơi đi, nhưng vẫn phải làm bài đó nha!",
  "Đọc kỹ đề kẻo dính bẫy nha, tớ đang soi cùng bạn nè! Eyes sharp!",
  "Tuyệt cú mèo!! Cứ đà này điểm TOEIC bay vút lên trời luôn!!",
  "Mưa hay tuyết rơi kệ nó, phòng học của tụi mình lúc nào cũng ấm áp!",
  "Bạn siêu đỉnh luôn á! One step closer to your dream!",
  "Gặp từ vựng mới thì ghi chú lại liền nha, mai mốt gặp lại cười khà khà!",
  "Ê hề, nhớ uống nước đó nha, học hăng quá coi chừng khô cổ họng!",
  "Tớ thích nhất là lúc bạn trả lời đúng liên tiếp — combo cháy khét lẹt!",
  "Không sao hết trơn á! Sai là để nhớ siêu lâu! Mistakes help us grow!",
  "Nào nào, hít vào… thở ra… rồi quét sạch câu hỏi tiếp theo thôi!",
  "Bạn là người học chăm nhất vũ trụ này trong mắt tớ luôn đó!!",
  "Chờ xíu, để tớ chỉnh lại cái mũ Noel rồi cổ vũ bạn tiếp nha!",
  "Học 10 phút mỗi ngày vẫn xịn hơn không học phút nào! Keep it up!",
  "Nhìn thanh mục tiêu hôm nay đang đầy dần kìa, thích mắt quá đi!",
  "Bạn giỏi hơn bạn tưởng tượng gấp trăm lần luôn á! Believe it!",
  "Tớ ngồi ngoan trên viền khung này canh giờ cho bạn nha!",
  "Nộp đáp án nào!! Tớ chuẩn bị nhảy ăn mừng sẵn rồi nè!!",
  "Hì hì, bấm vào tớ là nhận được +100% năng lượng dễ thương nha!",
  "Trời ơi, câu này bạn xử lý mượt như lụa luôn! Amazing!!",
  "Nếu buồn ngủ thì vươn vai một cái thật to giống tớ nè! Stretch!",
  "Tớ đếm rồi nha, bạn vừa tiến bộ thêm một khúc dài luôn đó!",
  "Đừng lo lắng quá, có Zhongli chỉ mẹo còn có tớ cổ vũ hết mình mà!",
  "Mùa đông này sẽ là mùa đông học tiếng Anh vui nhất của bạn luôn!",
  "Sắp hoàn thành phiên học rồi, tăng tốc về đích thôi nào!! Finish strong!",
  "Một nụ cười tươi cho tinh thần phơi phới nhé! Smile!",
  "Tớ thích tiếng mưa lách tách bên ngoài lắm, học bài siêu chill luôn!",
  "Cứ bình tĩnh chọn đáp án bạn tin nhất! Trust your instinct!",
  "Woa, chăm chỉ thế này ông già Noel chắc chắn tặng điểm 900+ luôn!",
  "Học cùng bạn vui quá nên tớ chẳng muốn đi ngủ chút nào!",
  "Mỗi lần bạn quay lại ôn bài là tớ nhảy cẫng lên mừng đó! Yay!",
  "Cố gắng nhỏ bé hôm nay sẽ làm bạn của tháng sau mỉm cười thật tươi!",
  "Siêu nhân tiếng Anh ơi, làm tiếp một câu nữa lấy hên nào!!",
  "Yêu sự cố gắng của bạn quá trời luôn! Stay awesome & keep shining!"
];

// Verify total = 100 unique quotes
export const ALL_QUOTES_COUNT = ZHONGLI_QUOTES.length + WAKAMO_QUOTES.length;

export function createQuotePicker() {
  const bags = { zhongli: [], wakamo: [] };

  function refill(id) {
    const src = id === "zhongli" ? ZHONGLI_QUOTES : WAKAMO_QUOTES;
    const copy = [...src];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    bags[id] = copy;
  }

  return function nextQuote(id) {
    const key = id === "zhongli" ? "zhongli" : "wakamo";
    if (bags[key].length === 0) refill(key);
    return bags[key].pop();
  };
}
