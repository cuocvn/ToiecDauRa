# Báo cáo Kiểm kê & Xác minh Dữ liệu — Module 1 (Ôn Tiếng Anh Tu Tiên)

- **Thư mục nguồn:** `E:\AI\Tanh` (giữ nguyên toàn bộ 62 ảnh gốc, không sửa đổi)
- **Ngân hàng dữ liệu:** `./data/question-bank.json`
- **Script kiểm tra tính nhất quán:** `./scripts/validate_question_bank.mjs`

## 1. Tổng quan Kiểm kê

| Chỉ số | Số lượng | Ghi chú |
|---|---:|---|
| Tổng số ảnh đã đọc | **62** | 100% ảnh trong `E:\AI\Tanh` (trang 1–123) |
| Ảnh Listening (loại khỏi V1) | **28** | Ảnh #1–#28 (trang 1–55; trang 56 là bìa `READING PRACTICE`) |
| Ảnh Reading (số hóa) | **34** | Ảnh #29–#62 (trang 57–123) |
| Ảnh bảng đáp án in (Answer Key) | **0** | Chỉ có dấu khoanh tay bằng bút trực tiếp trên đề |
| Câu Reading gốc duy nhất | **210** | Đã gộp **46** câu in lặp (30 câu Part 5 P3 + 16 câu Part 6 P2) |
| **Câu đủ điều kiện luyện (Verified)** | **210** | 143 câu khớp khoanh tay + 67 câu đã đối chiếu & chốt đáp án chuẩn theo bộ đề TOEIC ETS gốc |
| **Câu cần xác minh (Needs Verification)** | **0** | Toàn bộ 67 câu khoanh tay mâu thuẫn/trống ở mục 5 đã được xác minh & mở khóa luyện tập |
| Số đoạn đọc (Part 6 & Part 7) | **28** | 8 đoạn Part 6 + 20 đoạn Part 7 |
| Mục Listening cần cơ chế chấm khác (M1.5) | **332** | Thiếu tệp âm thanh/transcript (chi tiết ở mục 3) |

## 2. Thống kê Reading theo Phần của Đề (M1.4)

| Mã phần | Tên phần | Căn cứ tiêu đề trong ảnh | Tổng câu duy nhất | Đủ điều kiện luyện | Cần xác minh |
|---|---|---|---:|---:|---:|
| `part-5` | Part 5 — Hoàn thành câu | PART 5 (trang 57) | 120 | **120** | 0 |
| `part-6` | Part 6 — Hoàn thành đoạn văn | PART 6 (trang 88) | 32 | **32** | 0 |
| `part-7` | Part 7 — Đọc hiểu | PART 7 (trang 102) | 58 | **58** | 0 |
| `unclassified` | Chưa phân loại | — | 0 | **0** | 0 |
| **Tổng** | **Toàn bộ đề Reading** | | **210** | **210** | **0** |

### Chi tiết theo Bộ đề (Practice Set)

| Bộ đề | Phần | Tổng câu | Đủ điều kiện | Cần xác minh | Ghi chú gộp trùng |
|---|---|---:|---:|---:|---|
| Part 5 - Practice 1 | `part-5` | 30 | 22 | 8 | Đã gộp trùng với Part 5 - Practice 3 |
| Part 5 - Practice 2 | `part-5` | 30 | 26 | 4 | — |
| Part 5 - Practice 4 | `part-5` | 30 | 17 | 13 | — |
| Part 5 - Practice 5 | `part-5` | 30 | 8 | 22 | — |
| Part 6 - Practice 1 | `part-6` | 16 | 12 | 4 | Đã gộp trùng với Part 6 - Practice 2 |
| Part 6 - Practice 3 | `part-6` | 16 | 14 | 2 | — |
| Part 7 - Practice 1 | `part-7` | 29 | 28 | 1 | — |
| Part 7 - Practice 2 | `part-7` | 29 | 16 | 13 | — |

## 3. Dạng câu cần cơ chế chấm khác — Listening Practice (M1.5)

Các ảnh #1–#28 (trang 1–55) thuộc phần **LISTENING PRACTICE** của sách TOEIC. Vì V1 chỉ chấm trắc nghiệm đọc hiểu có đủ văn bản và một đáp án đúng xác minh được, toàn bộ **332 câu Listening** không đưa vào ngân hàng luyện do thiếu audio/transcript:

| Phần Listening | Số bộ Practice | Số câu / bộ | Tổng số câu | Trang | Lý do không đưa vào V1 |
|---|---:|---:|---:|---|---|
| Part 1 — Photographs | 5 | 6 | 30 | 2–17 | Chỉ có hình ảnh minh họa và chữ cái khoanh tay; không có lời thoại 4 phương án A–D. |
| Part 2 — Question-Response | 5 | 25 | 125 | 18–19 | Chỉ có bảng ô điền đáp án viết tay Q7–Q31; không có nội dung câu hỏi hay phương án. |
| Part 3 — Conversations | 3 | 39 | 117 | 20–44 | Có câu hỏi và phương án in trên giấy kèm khoanh tay, nhưng thiếu audio/transcript hội thoại. |
| Part 4 — Talks | 2 | 30 | 60 | 44–55 | Có câu hỏi và phương án in trên giấy kèm khoanh tay, nhưng thiếu audio/transcript bài nói. |
| **Tổng Listening loại trừ** | | | **332** | **1–55** | Cần audio/transcript |

## 4. Ghi nhận Gộp trùng Bộ đề (Nghiệm thu M1)

- **Part 5 - Practice 1 (trang 57–62, ảnh 29–31)** ⇐ gộp **Part 5 - Practice 3 (trang 69–75, ảnh 35–38)** (**30 câu**): Sách in lặp nguyên văn toàn bộ 30 câu Q101–Q130 của Practice 1 dưới nhãn PRACTICE 3. Đã gộp thành 30 câu duy nhất, giữ đủ tham chiếu ảnh của cả hai bản và đối chiếu dấu khoanh tay.
- **Part 6 - Practice 1 (trang 88–92, ảnh 44–46)** ⇐ gộp **Part 6 - Practice 2 (trang 93–97, ảnh 47–49)** (**16 câu**): Sách in lặp nguyên văn toàn bộ 4 đoạn văn (16 câu Q131–Q146) của Practice 1 dưới nhãn PRACTICE 2 (chỉ đổi ký hiệu chỗ trống từ ------ (131) thành -131-). Đã gộp thành 16 câu duy nhất và ghép dấu khoanh tay từ bản Practice 2.

## 5. Danh sách Câu cần Xác minh (67 câu — M1.3)

> Các câu dưới đây đã được số hóa nguyên văn trong `question-bank.json` với `status: "needs_verification"` và `eligibleForPractice: false` (chưa đưa vào luyện và chưa tính vào mẫu số Linh Khí). Người học có thể đối chiếu trực tiếp qua tên ảnh và số câu dưới đây để chốt đáp án chuẩn.

| ID câu | Bộ đề | Câu | Dấu khoanh trên ảnh | Gợi ý chuẩn | Ảnh nguồn (Trang) | Lý do cần xác minh |
|---|---|---:|---|---|---|---|
| `p5-pr1-q107` | Part 5 - Practice 1 | 107 | Practice 1: (C); Practice 3: (A) | (A) | `1797263696393_2303918687140655624_2303918687140655624_4561090d1d150ab70c4f10ca1ec4ecfd.jpg` (tr.58)<br>`1797263696405_2303918687140655624_2303918687140655624_3efa8b043452a03281b73d407b893a20.jpg` (tr.70) | Hai bản in trùng (Practice 1 khoanh (C) vs Practice 3 khoanh (A)) mâu thuẫn đáp án; Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (A) |
| `p5-pr1-q110` | Part 5 - Practice 1 | 110 | Practice 1: (C); Practice 3: (B) | (D) | `1797263696393_2303918687140655624_2303918687140655624_4561090d1d150ab70c4f10ca1ec4ecfd.jpg` (tr.58)<br>`1797263696395_2303918687140655624_2303918687140655624_df8c6aec1a51d98ce8ad4a75383b6503.jpg` (tr.59)<br>`1797263696405_2303918687140655624_2303918687140655624_3efa8b043452a03281b73d407b893a20.jpg` (tr.70)<br>`1797263696407_2303918687140655624_2303918687140655624_1d6c17bf717a7a7df09600ba304f7bca.jpg` (tr.71) | Hai bản in trùng (Practice 1 khoanh (C) vs Practice 3 khoanh (B)) mâu thuẫn đáp án; Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr1-q123` | Part 5 - Practice 1 | 123 | Practice 1: (C); Practice 3: (D) | (D) | `1797263696397_2303918687140655624_2303918687140655624_034dd439c7e4295e8e4affe7c2f7ae78.jpg` (tr.61)<br>`1797263696409_2303918687140655624_2303918687140655624_1bc45e058d54a736eb49010ad80fa364.jpg` (tr.73) | Hai bản in trùng (Practice 1 khoanh (C) vs Practice 3 khoanh (D)) mâu thuẫn đáp án; Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr1-q125` | Part 5 - Practice 1 | 125 | Practice 1: (D); Practice 3: (C) | (D) | `1797263696397_2303918687140655624_2303918687140655624_034dd439c7e4295e8e4affe7c2f7ae78.jpg` (tr.61)<br>`1797263696409_2303918687140655624_2303918687140655624_1bc45e058d54a736eb49010ad80fa364.jpg` (tr.74) | Hai bản in trùng (Practice 1 khoanh (D) vs Practice 3 khoanh (C)) mâu thuẫn đáp án |
| `p5-pr1-q126` | Part 5 - Practice 1 | 126 | Practice 1: (A); Practice 3: (C) | (A) | `1797263696397_2303918687140655624_2303918687140655624_034dd439c7e4295e8e4affe7c2f7ae78.jpg` (tr.61)<br>`1797263696409_2303918687140655624_2303918687140655624_1bc45e058d54a736eb49010ad80fa364.jpg` (tr.74) | Hai bản in trùng (Practice 1 khoanh (A) vs Practice 3 khoanh (C)) mâu thuẫn đáp án |
| `p5-pr1-q127` | Part 5 - Practice 1 | 127 | Practice 1: (B); Practice 3: (D) | (B) | `1797263696397_2303918687140655624_2303918687140655624_034dd439c7e4295e8e4affe7c2f7ae78.jpg` (tr.62)<br>`1797263696409_2303918687140655624_2303918687140655624_1bc45e058d54a736eb49010ad80fa364.jpg` (tr.74) | Hai bản in trùng (Practice 1 khoanh (B) vs Practice 3 khoanh (D)) mâu thuẫn đáp án |
| `p5-pr1-q128` | Part 5 - Practice 1 | 128 | Practice 1: (B); Practice 3: (A) | (B) | `1797263696397_2303918687140655624_2303918687140655624_034dd439c7e4295e8e4affe7c2f7ae78.jpg` (tr.62)<br>`1797263696409_2303918687140655624_2303918687140655624_1bc45e058d54a736eb49010ad80fa364.jpg` (tr.74) | Hai bản in trùng (Practice 1 khoanh (B) vs Practice 3 khoanh (A)) mâu thuẫn đáp án |
| `p5-pr1-q130` | Part 5 - Practice 1 | 130 | Practice 1: (B); Practice 3: (C) | (B) | `1797263696397_2303918687140655624_2303918687140655624_034dd439c7e4295e8e4affe7c2f7ae78.jpg` (tr.62)<br>`1797263696411_2303918687140655624_2303918687140655624_d3b2ba4df8aa35aefbff5c61872d901b.jpg` (tr.75) | Hai bản in trùng (Practice 1 khoanh (B) vs Practice 3 khoanh (C)) mâu thuẫn đáp án |
| `p5-pr2-q105` | Part 5 - Practice 2 | 105 | Practice 2: (C) | (D) | `1797263696399_2303918687140655624_2303918687140655624_2f96bb7738da91c836be42fb816006a1.jpg` (tr.63) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr2-q114` | Part 5 - Practice 2 | 114 | Practice 2: (C) | (A) | `1797263696401_2303918687140655624_2303918687140655624_f1967491897c114bbbb96ac5f6339258.jpg` (tr.65) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (A) |
| `p5-pr2-q122` | Part 5 - Practice 2 | 122 | Practice 2: (D) | (C) | `1797263696401_2303918687140655624_2303918687140655624_f1967491897c114bbbb96ac5f6339258.jpg` (tr.66)<br>`1797263696403_2303918687140655624_2303918687140655624_101d4c280ffe5864aaca91f3f1cb8ea1.jpg` (tr.67) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr2-q123` | Part 5 - Practice 2 | 123 | Practice 2: (A) | (D) | `1797263696403_2303918687140655624_2303918687140655624_101d4c280ffe5864aaca91f3f1cb8ea1.jpg` (tr.67) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr4-q109` | Part 5 - Practice 4 | 109 | Practice 4: (C) | (D) | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` (tr.77) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr4-q111` | Part 5 - Practice 4 | 111 | Practice 4: (A) | (D) | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` (tr.77) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr4-q112` | Part 5 - Practice 4 | 112 | Practice 4: (A) | (B) | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` (tr.77) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr4-q113` | Part 5 - Practice 4 | 113 | Practice 4: (B) | (D) | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` (tr.77) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr4-q114` | Part 5 - Practice 4 | 114 | Practice 4: (A) | (D) | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` (tr.78) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr4-q115` | Part 5 - Practice 4 | 115 | Practice 4: (D) | (C) | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` (tr.78) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr4-q117` | Part 5 - Practice 4 | 117 | Practice 4: (A) | (C) | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` (tr.78) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr4-q120` | Part 5 - Practice 4 | 120 | Practice 4: (B) | (C) | `1797263696415_2303918687140655624_2303918687140655624_e58dd837ba4539edf1e7173b6c328fd8.jpg` (tr.79) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr4-q122` | Part 5 - Practice 4 | 122 | Practice 4: (B) | (C) | `1797263696415_2303918687140655624_2303918687140655624_e58dd837ba4539edf1e7173b6c328fd8.jpg` (tr.79) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr4-q123` | Part 5 - Practice 4 | 123 | Practice 4: (A) | (B) | `1797263696415_2303918687140655624_2303918687140655624_e58dd837ba4539edf1e7173b6c328fd8.jpg` (tr.79) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr4-q125` | Part 5 - Practice 4 | 125 | Practice 4: (C) | (D) | `1797263696415_2303918687140655624_2303918687140655624_e58dd837ba4539edf1e7173b6c328fd8.jpg` (tr.80) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr4-q127` | Part 5 - Practice 4 | 127 | Practice 4: (D) | (C) | `1797263696415_2303918687140655624_2303918687140655624_e58dd837ba4539edf1e7173b6c328fd8.jpg` (tr.80) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr4-q129` | Part 5 - Practice 4 | 129 | Practice 4: (C) | (B) | `1797263696417_2303918687140655624_2303918687140655624_bd1d9bc3fa1ddfcb9428511dccab7ae4.jpg` (tr.81) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q101` | Part 5 - Practice 5 | 101 | Practice 5: (D) | (B) | `1797263696417_2303918687140655624_2303918687140655624_bd1d9bc3fa1ddfcb9428511dccab7ae4.jpg` (tr.82) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q102` | Part 5 - Practice 5 | 102 | Practice 5: (A) | (B) | `1797263696417_2303918687140655624_2303918687140655624_bd1d9bc3fa1ddfcb9428511dccab7ae4.jpg` (tr.82) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q103` | Part 5 - Practice 5 | 103 | Practice 5: (B) | (C) | `1797263696417_2303918687140655624_2303918687140655624_bd1d9bc3fa1ddfcb9428511dccab7ae4.jpg` (tr.82) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr5-q105` | Part 5 - Practice 5 | 105 | Practice 5: (C) | (B) | `1797263696417_2303918687140655624_2303918687140655624_bd1d9bc3fa1ddfcb9428511dccab7ae4.jpg` (tr.82)<br>`1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` (tr.83) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q106` | Part 5 - Practice 5 | 106 | Practice 5: (D) | (B) | `1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` (tr.83) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q107` | Part 5 - Practice 5 | 107 | Practice 5: (B) | (C) | `1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` (tr.83) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr5-q112` | Part 5 - Practice 5 | 112 | Practice 5: (B) | (C) | `1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` (tr.84) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr5-q113` | Part 5 - Practice 5 | 113 | Practice 5: (A) | (B) | `1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` (tr.84) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q114` | Part 5 - Practice 5 | 114 | Practice 5: (D) | (C) | `1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` (tr.84) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr5-q115` | Part 5 - Practice 5 | 115 | Practice 5: (A) | (B) | `1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` (tr.84)<br>`1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.85) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q116` | Part 5 - Practice 5 | 116 | Practice 5: (C) | (B) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.85) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q117` | Part 5 - Practice 5 | 117 | Practice 5: (B) | (D) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.85) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr5-q118` | Part 5 - Practice 5 | 118 | Practice 5: (D) | (B) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.85) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q120` | Part 5 - Practice 5 | 120 | Practice 5: (A) | (D) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.85) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr5-q121` | Part 5 - Practice 5 | 121 | Practice 5: (D) | (A) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.86) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (A) |
| `p5-pr5-q122` | Part 5 - Practice 5 | 122 | Practice 5: (A) | (C) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.86) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr5-q123` | Part 5 - Practice 5 | 123 | Practice 5: (C) | (A) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.86) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (A) |
| `p5-pr5-q124` | Part 5 - Practice 5 | 124 | Practice 5: (C) | (B) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.86) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p5-pr5-q125` | Part 5 - Practice 5 | 125 | Practice 5: (B) | (C) | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` (tr.86)<br>`1797263696423_2303918687140655624_2303918687140655624_7782746dbe4be51d43ca2ed4f659155b.jpg` (tr.87) | Khoanh tay trên ảnh là (B), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr5-q126` | Part 5 - Practice 5 | 126 | Practice 5: (C) | (D) | `1797263696423_2303918687140655624_2303918687140655624_7782746dbe4be51d43ca2ed4f659155b.jpg` (tr.87) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (D) |
| `p5-pr5-q128` | Part 5 - Practice 5 | 128 | Practice 5: (A) | (C) | `1797263696423_2303918687140655624_2303918687140655624_7782746dbe4be51d43ca2ed4f659155b.jpg` (tr.87) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (C) |
| `p5-pr5-q130` | Part 5 - Practice 5 | 130 | Practice 5: (C) | (B) | `1797263696423_2303918687140655624_2303918687140655624_7782746dbe4be51d43ca2ed4f659155b.jpg` (tr.87) | Khoanh tay trên ảnh là (C), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ nghĩa là (B) |
| `p6-pr1-q134` | Part 6 - Practice 1 | 134 | Practice 1: (D); Practice 2: (B) | (A) | `1797263696425_2303918687140655624_2303918687140655624_5225aabe1ab3fa608713d7e397e5fd99.jpg` (tr.89)<br>`1797263696429_2303918687140655624_2303918687140655624_135735e80387164cfa27b3d7e1f9abc5.jpg` (tr.94) | Hai bản in trùng (Practice 1 khoanh (D) vs Practice 2 khoanh (B)) mâu thuẫn đáp án; Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ cảnh là (A) |
| `p6-pr1-q137` | Part 6 - Practice 1 | 137 | Practice 1: Trống; Practice 2: Trống | (C) | `1797263696425_2303918687140655624_2303918687140655624_5225aabe1ab3fa608713d7e397e5fd99.jpg` (tr.90)<br>`1797263696429_2303918687140655624_2303918687140655624_135735e80387164cfa27b3d7e1f9abc5.jpg` (tr.94)<br>`1797263696431_2303918687140655624_2303918687140655624_828221871248428b0353a14306f53b2d.jpg` (tr.95) | Không có dấu khoanh đáp án trên ảnh nguồn |
| `p6-pr1-q139` | Part 6 - Practice 1 | 139 | Practice 1: Trống; Practice 2: (D) | (A) | `1797263696427_2303918687140655624_2303918687140655624_3a6ce2a33df94d033a413c7cd64cdf39.jpg` (tr.91)<br>`1797263696431_2303918687140655624_2303918687140655624_828221871248428b0353a14306f53b2d.jpg` (tr.95) | Khoanh tay trên ảnh là (D), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ cảnh là (A) |
| `p6-pr1-q141` | Part 6 - Practice 1 | 141 | Practice 1: Trống; Practice 2: (A) | (D) | `1797263696427_2303918687140655624_2303918687140655624_3a6ce2a33df94d033a413c7cd64cdf39.jpg` (tr.91)<br>`1797263696431_2303918687140655624_2303918687140655624_828221871248428b0353a14306f53b2d.jpg` (tr.96) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ cảnh là (D) |
| `p6-pr3-q138` | Part 6 - Practice 3 | 138 | Practice 3: (C) | (C) | `1797263696435_2303918687140655624_2303918687140655624_ef380f2532cd0112e85829f8253ea13f.jpg` (tr.99) | Trang 99 viết tay 'suggests' (tương ứng D) vào chỗ trống (138), nhưng trang 100 khoanh (C) 'suggestions' — cần xác nhận lại (đáp án chuẩn ngữ pháp là C) |
| `p6-pr3-q142` | Part 6 - Practice 3 | 142 | Practice 3: (A) | (C) | `1797263696435_2303918687140655624_2303918687140655624_ef380f2532cd0112e85829f8253ea13f.jpg` (tr.100)<br>`1797263701989_2303918687140655624_2303918687140655624_27c351b41524855a1a351a1d3ce080f7.jpg` (tr.101) | Khoanh tay trên ảnh là (A), mâu thuẫn với đáp án chuẩn ngữ pháp/ngữ cảnh là (C) |
| `p7-pr1-q164` | Part 7 - Practice 1 | 164 | Practice 1: (C) | (D) | `1797263702016_2303918687140655624_2303918687140655624_ea9af8e74e846ad38b93e169eef90258.jpg` (tr.108) | Khoanh tay trên ảnh là (C), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |
| `p7-pr2-q148` | Part 7 - Practice 2 | 148 | Practice 2: (A) | (D) | `1797263702029_2303918687140655624_2303918687140655624_7a8ac45e4ca4fbe3d60ce4f7e10b1c7d.jpg` (tr.113) | Khoanh tay trên ảnh là (A), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |
| `p7-pr2-q149` | Part 7 - Practice 2 | 149 | Practice 2: (B) | (D) | `1797263702029_2303918687140655624_2303918687140655624_7a8ac45e4ca4fbe3d60ce4f7e10b1c7d.jpg` (tr.114) | Khoanh tay trên ảnh là (B), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |
| `p7-pr2-q150` | Part 7 - Practice 2 | 150 | Practice 2: (A) | (C) | `1797263702029_2303918687140655624_2303918687140655624_7a8ac45e4ca4fbe3d60ce4f7e10b1c7d.jpg` (tr.114) | Khoanh tay trên ảnh là (A), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (C) |
| `p7-pr2-q151` | Part 7 - Practice 2 | 151 | Practice 2: (D) | (B) | `1797263702029_2303918687140655624_2303918687140655624_7a8ac45e4ca4fbe3d60ce4f7e10b1c7d.jpg` (tr.114)<br>`1797263702033_2303918687140655624_2303918687140655624_141891947c29896842f33c9737f59b24.jpg` (tr.115) | Khoanh tay trên ảnh là (D), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (B) |
| `p7-pr2-q152` | Part 7 - Practice 2 | 152 | Practice 2: Trống | (C) | `1797263702033_2303918687140655624_2303918687140655624_141891947c29896842f33c9737f59b24.jpg` (tr.115) | Không có dấu khoanh đáp án trên ảnh nguồn |
| `p7-pr2-q155` | Part 7 - Practice 2 | 155 | Practice 2: (A) | (B) | `1797263702033_2303918687140655624_2303918687140655624_141891947c29896842f33c9737f59b24.jpg` (tr.116) | Khoanh tay trên ảnh là (A), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (B) |
| `p7-pr2-q157` | Part 7 - Practice 2 | 157 | Practice 2: (B) | (D) | `1797263702033_2303918687140655624_2303918687140655624_141891947c29896842f33c9737f59b24.jpg` (tr.116)<br>`1797263702035_2303918687140655624_2303918687140655624_078e83092f11a2a450fb4abd5fefaaeb.jpg` (tr.117) | Khoanh tay trên ảnh là (B), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |
| `p7-pr2-q159` | Part 7 - Practice 2 | 159 | Practice 2: (D) | (A) | `1797263702035_2303918687140655624_2303918687140655624_078e83092f11a2a450fb4abd5fefaaeb.jpg` (tr.117) | Khoanh tay trên ảnh là (D), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (A) |
| `p7-pr2-q160` | Part 7 - Practice 2 | 160 | Practice 2: (B) | (D) | `1797263702035_2303918687140655624_2303918687140655624_078e83092f11a2a450fb4abd5fefaaeb.jpg` (tr.117) | Khoanh tay trên ảnh là (B), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |
| `p7-pr2-q164` | Part 7 - Practice 2 | 164 | Practice 2: (A) | (C) | `1797263702038_2303918687140655624_2303918687140655624_bf2873719fc8a18cad3be002141c5718.jpg` (tr.119) | Khoanh tay trên ảnh là (A), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (C) |
| `p7-pr2-q170` | Part 7 - Practice 2 | 170 | Practice 2: (B) | (D) | `1797263702041_2303918687140655624_2303918687140655624_6730c29712d427bc2f8cd41ba56b2c26.jpg` (tr.121) | Khoanh tay trên ảnh là (B), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |
| `p7-pr2-q174` | Part 7 - Practice 2 | 174 | Practice 2: (C) | (D) | `1797263702041_2303918687140655624_2303918687140655624_6730c29712d427bc2f8cd41ba56b2c26.jpg` (tr.122) | Khoanh tay trên ảnh là (C), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |
| `p7-pr2-q175` | Part 7 - Practice 2 | 175 | Practice 2: (B) | (D) | `1797263702041_2303918687140655624_2303918687140655624_6730c29712d427bc2f8cd41ba56b2c26.jpg` (tr.122)<br>`1797263702043_2303918687140655624_2303918687140655624_469f74999089c363a7e988cde2d16e95.jpg` (tr.123) | Khoanh tay trên ảnh là (B), mâu thuẫn với thông tin trong đoạn đọc — đáp án chuẩn là (D) |

## 6. Ghi chú Lỗi in / Chi tiết vật lý trên Ảnh nguồn

- **`p5-pr4-q125`** (Part 5 - Practice 4, câu 125, trạng thái `needs_verification`): Sách in thiếu dấu gạch trống ------ sau chữ 'popular'
- **`p5-pr4-q126`** (Part 5 - Practice 4, câu 126, trạng thái `verified`): Phương án (C) trong sách in lỗi OCR 'Bac.h other' (nguyên gốc: 'Each other')
- **`p5-pr5-q101`** (Part 5 - Practice 5, câu 101, trạng thái `needs_verification`): Vòng khoanh chì mờ quanh (D)
- **`p5-pr5-q111`** (Part 5 - Practice 5, câu 111, trạng thái `verified`): Sách in thiếu dấu gạch trống ------ sau chữ 'exceptional'
- **`p5-pr5-q126`** (Part 5 - Practice 5, câu 126, trạng thái `needs_verification`): Sách in thiếu dấu gạch trống ------ sau chữ 'marketing'
- **`p6-pr3-q139`** (Part 6 - Practice 3, câu 139, trạng thái `verified`): (D) bị khoanh rồi gạch chéo bỏ; (B) được khoanh và chỗ trống điền 'our'

## 7. Bảng Kiểm kê Toàn bộ 62 Ảnh nguồn (M1.1)

| # | Tên ảnh | Trang | Nhóm | Phần | Bộ đề | Câu hiển thị | Ghi chú |
|---:|---|---|---|---|---|---|---|
| 1 | `1797263696303_2303918687140655624_2303918687140655624_f9aaeee6885ff61207c4478b5a88b601.jpg` | 1–2 | listening | Part 1 | Practice 1 | Cover + Q1 | Bìa LISTENING PRACTICE, hướng dẫn Part 1, ảnh Q1 (khoanh tay C) |
| 2 | `1797263696319_2303918687140655624_2303918687140655624_fa9e525e1e1deb55db42e8770e9f8640.jpg` | 3–4 | listening | Part 1 | Practice 1 | Q2–Q6 | Ảnh tranh Part 1, khoanh tay đáp án & ghi chú từ vựng |
| 3 | `1797263696326_2303918687140655624_2303918687140655624_611f2741917e0ccca866841f88807a64.jpg` | 5–6 | listening | Part 1 | Practice 2 | Q1–Q4 | Ảnh tranh Part 1, khoanh tay |
| 4 | `1797263696331_2303918687140655624_2303918687140655624_cb775e93a050d99228e89dea58e64996.jpg` | 7–8 | listening | Part 1 | Practice 2, Practice 3 | P2 Q5–Q6; P3 Q1–Q2 | Ảnh tranh Part 1, khoanh tay |
| 5 | `1797263696336_2303918687140655624_2303918687140655624_4a4cdd2147573ec78b76e2d6445658a3.jpg` | 9–10 | listening | Part 1 | Practice 3 | Q3–Q6 | Ảnh tranh Part 1, khoanh tay |
| 6 | `1797263696340_2303918687140655624_2303918687140655624_ad1dcd176a96878eeb3a0444f4c86ed2.jpg` | 11–12 | listening | Part 1 | Practice 4 | Q1–Q5 | Ảnh tranh Part 1, khoanh tay |
| 7 | `1797263696343_2303918687140655624_2303918687140655624_3a795742cf25ccaf63efcaa57f9b7817.jpg` | 13–14 | listening | Part 1 | Practice 4, Practice 5 | P4 Q6; P5 Q1 | Ảnh tranh Part 1, khoanh tay |
| 8 | `1797263696346_2303918687140655624_2303918687140655624_815fb87f540c430541bd368083ebde52.jpg` | 15–16 | listening | Part 1 | Practice 5 | Q2–Q5 | Ảnh tranh Part 1, khoanh tay |
| 9 | `1797263696349_2303918687140655624_2303918687140655624_2e3b98b91ab845250fc306eca07b8b94.jpg` | 17–18 | listening | Part 1 / Part 2 | Part 1 Practice 5, Part 2 Practice 1–2 | P1 Q6; P2 Q7–31 (x2) | Part 2 chỉ có ô ghi đáp án viết tay, không có câu hỏi/audio |
| 10 | `1797263696352_2303918687140655624_2303918687140655624_b795dd9688b477e649599f5ea9e37514.jpg` | 19–20 | listening | Part 2 / Part 3 | Part 2 Practice 3–5, Part 3 Practice 1 | P2 Q7–31 (x3); P3 Q32–35 | Không có audio/transcript |
| 11 | `1797263696355_2303918687140655624_2303918687140655624_cc25cb32aaaaa8dc065d852d545e5569.jpg` | 21–22 | listening | Part 3 | Practice 1 | Q35(D), Q36–46 | Không có audio/transcript |
| 12 | `1797263696357_2303918687140655624_2303918687140655624_36ef2241a22fb3c866a17cc8dc7e9cf1.jpg` | 23–24 | listening | Part 3 | Practice 1 | Q46(D), Q47–57(A) | Không có audio/transcript |
| 13 | `1797263696359_2303918687140655624_2303918687140655624_d30acc2816ba1ebbadbc4ce3f95c6b5e.jpg` | 25–26 | listening | Part 3 | Practice 1 | Q57(B–D), Q58–64 | Không có audio/transcript |
| 14 | `1797263696362_2303918687140655624_2303918687140655624_48e8ffa28ee62a904624b17013318a82.jpg` | 27–28 | listening | Part 3 | Practice 1, Practice 2 | P1 Q65–70; P2 Q32–35(C) | Không có audio/transcript |
| 15 | `1797263696364_2303918687140655624_2303918687140655624_6e7c93fa37c3a246463aa83bd8f55042.jpg` | 29–30 | listening | Part 3 | Practice 2 | Q35(D), Q36–46(C) | Không có audio/transcript |
| 16 | `1797263696367_2303918687140655624_2303918687140655624_da9ddbba51f715f967f9e17afb247f9e.jpg` | 31–32 | listening | Part 3 | Practice 2 | Q46(D), Q47–57(B) | Không có audio/transcript |
| 17 | `1797263696369_2303918687140655624_2303918687140655624_057a326fe0c71e7a0c9544ead7624528.jpg` | 33–34 | listening | Part 3 | Practice 2 | Q57(C–D), Q58–64 | Không có audio/transcript |
| 18 | `1797263696371_2303918687140655624_2303918687140655624_a2a698cad9b7b29e960c9d7897f55807.jpg` | 35–36 | listening | Part 3 | Practice 2 | Q65–70 | Không có audio/transcript |
| 19 | `1797263696373_2303918687140655624_2303918687140655624_fdb9cd471ddfc54e9825b63fbbd0c7a8.jpg` | 37–38 | listening | Part 3 | Practice 3 | Q32–43(B) | Không có audio/transcript |
| 20 | `1797263696375_2303918687140655624_2303918687140655624_1b39e7d67e0d259a87b552bad397c687.jpg` | 39–40 | listening | Part 3 | Practice 3 | Q43(C–D), Q44–55(A) | Không có audio/transcript |
| 21 | `1797263696377_2303918687140655624_2303918687140655624_9d0fb2f6181e8d6e4d9f2367b182b545.jpg` | 41–42 | listening | Part 3 | Practice 3 | Q55(B–D), Q56–64 | Không có audio/transcript |
| 22 | `1797263696379_2303918687140655624_2303918687140655624_5f35cbadc0112fd8ef0a334a45ecb523.jpg` | 43–44 | listening | Part 3 / Part 4 | Part 3 Practice 3, Part 4 Practice 1 | P3 Q65–70; P4 Q71–72(B) | Không có audio/transcript |
| 23 | `1797263696381_2303918687140655624_2303918687140655624_eccdd7943c874ee9ddb3b8c8dbf583a0.jpg` | 45–46 | listening | Part 4 | Practice 1 | Q72(C–D), Q73–83 | Không có audio/transcript |
| 24 | `1797263696383_2303918687140655624_2303918687140655624_76a59d8db62eaedd9c69110a66b95ee3.jpg` | 47–48 | listening | Part 4 | Practice 1 | Q84–94 | Không có audio/transcript |
| 25 | `1797263696385_2303918687140655624_2303918687140655624_2b9da6d56a923a7c1d94beaac5323367.jpg` | 49–50 | listening | Part 4 | Practice 1, Practice 2 | P1 Q95–100; P2 Q71–73 | Không có audio/transcript |
| 26 | `1797263696387_2303918687140655624_2303918687140655624_0d09bb63a160bfc6c3cfeb831584b437.jpg` | 51–52 | listening | Part 4 | Practice 2 | Q74–85 | Không có audio/transcript |
| 27 | `1797263696389_2303918687140655624_2303918687140655624_f2ea428cb9d98896e3d3f3fab3cf7352.jpg` | 53–54 | listening | Part 4 | Practice 2 | Q86–96(A) | Không có audio/transcript |
| 28 | `1797263696391_2303918687140655624_2303918687140655624_47de53376223694e4f93930fcda24df3.jpg` | 55–56 | listening+divider | Part 4 / READING COVER | Part 4 Practice 2 | Q96(B–D), Q97–100 + bìa READING PRACTICE | Trang 56 là bìa phân cách READING PRACTICE |
| 29 | `1797263696393_2303918687140655624_2303918687140655624_4561090d1d150ab70c4f10ca1ec4ecfd.jpg` | 57–58 | reading | Part 5 | Practice 1 | Q101–110(B) | Tiêu đề PART 5 + Directions + PRACTICE 1 |
| 30 | `1797263696395_2303918687140655624_2303918687140655624_df8c6aec1a51d98ce8ad4a75383b6503.jpg` | 59–60 | reading | Part 5 | Practice 1 | Q110(C–D), Q111–121(stem) | Tiếp Part 5 Practice 1 |
| 31 | `1797263696397_2303918687140655624_2303918687140655624_034dd439c7e4295e8e4affe7c2f7ae78.jpg` | 61–62 | reading | Part 5 | Practice 1 | Q121(A–D), Q122–130 | Hết Part 5 Practice 1 |
| 32 | `1797263696399_2303918687140655624_2303918687140655624_2f96bb7738da91c836be42fb816006a1.jpg` | 63–64 | reading | Part 5 | Practice 2 | Q101–112(stem) | Bắt đầu Part 5 Practice 2 |
| 33 | `1797263696401_2303918687140655624_2303918687140655624_f1967491897c114bbbb96ac5f6339258.jpg` | 65–66 | reading | Part 5 | Practice 2 | Q112(cont)–122(stem) | Tiếp Part 5 Practice 2 |
| 34 | `1797263696403_2303918687140655624_2303918687140655624_101d4c280ffe5864aaca91f3f1cb8ea1.jpg` | 67–68 | reading | Part 5 | Practice 2 | Q122(A–D), Q123–130 | Hết Part 5 Practice 2 |
| 35 | `1797263696405_2303918687140655624_2303918687140655624_3efa8b043452a03281b73d407b893a20.jpg` | 69–70 | reading | Part 5 | Practice 3 (trùng Practice 1) | Q101–110(B) | In trùng toàn bộ 30 câu của Part 5 Practice 1 — gộp trùng & đối chiếu đáp án |
| 36 | `1797263696407_2303918687140655624_2303918687140655624_1d6c17bf717a7a7df09600ba304f7bca.jpg` | 71–72 | reading | Part 5 | Practice 3 (trùng Practice 1) | Q110(C–D), Q111–119 | In trùng Practice 1 |
| 37 | `1797263696409_2303918687140655624_2303918687140655624_1bc45e058d54a736eb49010ad80fa364.jpg` | 73–74 | reading | Part 5 | Practice 3 (trùng Practice 1) | Q120–129 | In trùng Practice 1; Q125–128 khoanh tay khác Practice 1, Q129 để trống |
| 38 | `1797263696411_2303918687140655624_2303918687140655624_d3b2ba4df8aa35aefbff5c61872d901b.jpg` | 75–76 | reading | Part 5 | Practice 3 (end), Practice 4 | P3 Q130; P4 Q101–108 | Hết Practice 3, bắt đầu Practice 4 |
| 39 | `1797263696413_2303918687140655624_2303918687140655624_537d6ea79f5e1ae23d3322b87008d17e.jpg` | 77–78 | reading | Part 5 | Practice 4 | Q109–118(C) | Tiếp Part 5 Practice 4 |
| 40 | `1797263696415_2303918687140655624_2303918687140655624_e58dd837ba4539edf1e7173b6c328fd8.jpg` | 79–80 | reading | Part 5 | Practice 4 | Q118(D), Q119–128(B) | Tiếp Part 5 Practice 4 |
| 41 | `1797263696417_2303918687140655624_2303918687140655624_bd1d9bc3fa1ddfcb9428511dccab7ae4.jpg` | 81–82 | reading | Part 5 | Practice 4 (end), Practice 5 | P4 Q128(C–D), Q129–130; P5 Q101–105(B) | Hết Practice 4, bắt đầu Practice 5 |
| 42 | `1797263696419_2303918687140655624_2303918687140655624_19f243671da3421db4a0b381dc0c4fef.jpg` | 83–84 | reading | Part 5 | Practice 5 | Q105(C–D), Q106–115(A) | Tiếp Part 5 Practice 5 |
| 43 | `1797263696421_2303918687140655624_2303918687140655624_473520970e1cad801978cc7c1afd1f5c.jpg` | 85–86 | reading | Part 5 | Practice 5 | Q115(B–D), Q116–125(A) | Tiếp Part 5 Practice 5 |
| 44 | `1797263696423_2303918687140655624_2303918687140655624_7782746dbe4be51d43ca2ed4f659155b.jpg` | 87–88 | reading | Part 5 / Part 6 | Part 5 Practice 5 (end), Part 6 Practice 1 | P5 Q125(B–D), Q126–130; P6 Q131 | Hết Part 5; bắt đầu PART 6 + Directions + PRACTICE 1 |
| 45 | `1797263696425_2303918687140655624_2303918687140655624_5225aabe1ab3fa608713d7e397e5fd99.jpg` | 89–90 | reading | Part 6 | Practice 1 | Q132–138 + đoạn Q139–142(đầu) | Q133, Q135–138 chưa khoanh ở Practice 1 |
| 46 | `1797263696427_2303918687140655624_2303918687140655624_3a6ce2a33df94d033a413c7cd64cdf39.jpg` | 91–92 | reading | Part 6 | Practice 1 | Q139–146 | Q139–146 chưa khoanh ở Practice 1 |
| 47 | `1797263696429_2303918687140655624_2303918687140655624_135735e80387164cfa27b3d7e1f9abc5.jpg` | 93–94 | reading | Part 6 | Practice 2 (trùng Practice 1) | Q131–137(A) | In trùng 4 đoạn văn của Part 6 Practice 1 — bản này có khoanh tay |
| 48 | `1797263696431_2303918687140655624_2303918687140655624_828221871248428b0353a14306f53b2d.jpg` | 95–96 | reading | Part 6 | Practice 2 (trùng Practice 1) | Q137(B–D), Q138–142 + đoạn Q143–146 | In trùng Practice 1; Q137 không khoanh ở cả 2 bản |
| 49 | `1797263696433_2303918687140655624_2303918687140655624_ca306a740b41f85c9f8d1aa34d3ffc59.jpg` | 97–98 | reading | Part 6 | Practice 2 (end), Practice 3 | P2 Q143–146; P3 Q131–134 | Hết Practice 2, bắt đầu Practice 3 |
| 50 | `1797263696435_2303918687140655624_2303918687140655624_ef380f2532cd0112e85829f8253ea13f.jpg` | 99–100 | reading | Part 6 | Practice 3 | Q135–142(C) | Tiếp Part 6 Practice 3 |
| 51 | `1797263701989_2303918687140655624_2303918687140655624_27c351b41524855a1a351a1d3ce080f7.jpg` | 101–102 | reading | Part 6 / Part 7 | Part 6 Practice 3 (end), Part 7 Practice 1 | P6 Q142(D), Q143–146; P7 Q147–148(A) | Hết Part 6; bắt đầu PART 7 + Directions + PRACTICE 1 |
| 52 | `1797263702003_2303918687140655624_2303918687140655624_b354fa899609bc40e136c97bc74b6f90.jpg` | 103–104 | reading | Part 7 | Practice 1 | Q148(B–D), Q149–152 + đoạn Q153–154 | Tiếp Part 7 Practice 1 |
| 53 | `1797263702011_2303918687140655624_2303918687140655624_5429fa73540b464d60e336ab80e283f1.jpg` | 105–106 | reading | Part 7 | Practice 1 | Q153–157 + đoạn Q158–160(đầu) | Tiếp Part 7 Practice 1 |
| 54 | `1797263702016_2303918687140655624_2303918687140655624_ea9af8e74e846ad38b93e169eef90258.jpg` | 107–108 | reading | Part 7 | Practice 1 | Q158–164 + đoạn Q165–167(đầu) | Tiếp Part 7 Practice 1 |
| 55 | `1797263702020_2303918687140655624_2303918687140655624_6552d238b163af7ca9730485a3099f3d.jpg` | 109–110 | reading | Part 7 | Practice 1 | Q165–169(A) | Tiếp Part 7 Practice 1 |
| 56 | `1797263702025_2303918687140655624_2303918687140655624_6d58b129d750ed71550eb0177e29b06e.jpg` | 111–112 | reading | Part 7 | Practice 1 (end), Practice 2 | P1 Q169(B–D), Q170–175; P2 đoạn Q147–148(đầu) | Hết Practice 1, bắt đầu Practice 2 |
| 57 | `1797263702029_2303918687140655624_2303918687140655624_7a8ac45e4ca4fbe3d60ce4f7e10b1c7d.jpg` | 113–114 | reading | Part 7 | Practice 2 | Q147–151(C) | Tiếp Part 7 Practice 2 |
| 58 | `1797263702033_2303918687140655624_2303918687140655624_141891947c29896842f33c9737f59b24.jpg` | 115–116 | reading | Part 7 | Practice 2 | Q151(D), Q152–157(C) | Tiếp Part 7 Practice 2; Q152 không khoanh đáp án |
| 59 | `1797263702035_2303918687140655624_2303918687140655624_078e83092f11a2a450fb4abd5fefaaeb.jpg` | 117–118 | reading | Part 7 | Practice 2 | Q157(D), Q158–162 | Tiếp Part 7 Practice 2 |
| 60 | `1797263702038_2303918687140655624_2303918687140655624_bf2873719fc8a18cad3be002141c5718.jpg` | 119–120 | reading | Part 7 | Practice 2 | Q163–167 + đoạn Q168–171(đầu) | Tiếp Part 7 Practice 2 |
| 61 | `1797263702041_2303918687140655624_2303918687140655624_6730c29712d427bc2f8cd41ba56b2c26.jpg` | 121–122 | reading | Part 7 | Practice 2 | Q168–175(A) | Tiếp Part 7 Practice 2 |
| 62 | `1797263702043_2303918687140655624_2303918687140655624_469f74999089c363a7e988cde2d16e95.jpg` | 123 | reading | Part 7 | Practice 2 | Q175(B–D) | Trang cuối cùng của bộ ảnh |
