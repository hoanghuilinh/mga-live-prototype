# 07. File Figma cho khách bình luận

- File: "MGA Live multi-host: feedback", https://www.figma.com/design/QRoTZ53FvvTX0rFBnKJex5
- Khách bình luận trong Figma. **Chỉ đồng bộ lại khi Linh nói "đồng bộ Figma".**

## Quy trình làm việc (Linh chốt 22/12/2026)

1. Linh góp ý trong chat. 2. Sửa prototype. 3. Chụp lại ảnh Toàn cảnh luồng (`scripts/journey-capture.mjs`) và đo lại phần tử (`scripts/journey-taps.mjs`), deploy Vercel. 4. Linh duyệt. 5. Linh nói "đồng bộ Figma" thì mới làm phần Đồng bộ lại. 6. Chạy công cụ so sánh, báo kết quả.
- File cũ `rJftj3mnYYh99tKvBdRb0N` (v1.7.2) giữ nguyên, không sửa. Không ghi vào [HL] Design System.

## Cấu trúc

- 2 trang cho khách: `日本語版（コメント用）` (0:1), `英語版アプリ（コメント用）` (3:2). Trang `同期用（作業スペース）` (3:3) chỉ dùng lúc đồng bộ, bình thường để trống.
- Mỗi trang: 1 khung nền `全体フロー（背景）` và 82 khung màn (77 màn, 5 màn nhắc lại viền đứt), xếp như Toàn cảnh luồng khi mở hết nhánh.
- Khung màn là con trực tiếp của trang, tên ngắn (`A1`, `A1 同じ画面`), trong có `画面名` (tiêu đề, có link mở prototype) và `画面` (393 × 852). Tên ngắn vì Figma luôn vẽ tên khung phía trên khung.
- Dây bắt đầu từ phần tử trong màn (v3.27): nền nằm dưới các màn nên phần dây trên màn là lớp `線` (đã khoá), nằm trên cùng trong `画面`.
- Id khung: `docs/data/figma-map.json`.
- Chưa có trong file: máy ngang, Android, tài liệu F1 đến F4.

## Đồng bộ lại

1. Đọc bình luận trước (`get_comments`, cả đã xử lý và chưa), ghi lại số lượng và `nodeId`. Lưu phiên bản Figma (`save_file_version`).
2. Build và chạy bản mới: `pnpm build`, `pnpm exec next start -p 3300`.
3. `BASE=http://localhost:3300 OUT=<thư mục tạm> node scripts/figma-export.mjs` (thêm id để chỉ xuất vài màn). Màn lệch quá 1% là có lỗi thật, phải xem (bình thường dưới 0,5%).
4. `OUT=<thư mục tạm> node scripts/figma-board.mjs`, xem `board.html` bằng Playwright.
5. Nhập từng file bằng `html_to_figma` vào trang 3:3 (`cssSelector` là `.screen` cho màn, `.piece` cho nền). Nhập lần lượt từng file: gửi song song thì thứ tự kết quả có thể lẫn giữa hai ngôn ngữ.
6. Đặt tên từng màn vừa nhập theo thứ tự trong `manifest.json`: `ja/a1`, `en/a1`... Kiểm tra ngôn ngữ bằng chữ trong màn (bản en không có kana, trừ câu mẫu ở P19).
7. Dán `scripts/figma-place.txt` vào `use_figma`, thay 4 giá trị đầu, chạy một lần mỗi trang. Chỉ cần nhập màn có nội dung đổi (xem `git diff` ảnh `public/journey` từ lần đồng bộ trước); màn không nhập thì giữ ruột cũ. Bước 3 vẫn xuất đủ 77 màn để bước 8 so được hết. `added` phải rỗng (trừ màn mới); `extra` là khung không còn trong luồng: **không tự xoá, hỏi Linh** vì có thể có bình luận.
8. So với prototype: chạy `scripts/figma-dump.txt` cho từng trang, lưu thành `figma-ja.json`, `figma-en.json`; chụp cả trang bằng `get_screenshot` (`maxDimension` đủ lớn để 1 điểm = 1 pt, vd 23830), lưu thành `figma-ja.png`, `figma-en.png`, đều trong thư mục tạm. Rồi `OUT=<thư mục tạm> node scripts/figma-audit.mjs`: báo màn khác chữ, sai link, thiếu màn, lệch hình trên 1,5%.
9. Đọc lại bình luận và so với bước 1, dọn trang 3:3, cập nhật `figma-map.json`.

## Lưu ý

- Không xoá, không tạo lại khung màn: bình luận gắn vào khung. Đã thử chạy lại trên file thật ngày 22/12/2026: 164 khung giữ nguyên id. Chưa thử với bình luận thật (lúc đó file chưa có bình luận nào), nên lần đồng bộ đầu tiên phải làm bước 1 và 9 cẩn thận.
- Tiêu đề đổi số dòng thì chiều cao phần tiêu đề đổi, ghim trên màn đó có thể lệch vài chục px.
- Quyền xem và bình luận do Linh đặt trong nút Share của Figma; công cụ không đặt được.

## Bài học (rà ngày 22/12/2026)

- **Không tin ngưỡng rộng.** Ngưỡng 7% cũ đã che lỗi A6: video chờ lấp đầy khung (`object-cover`) nhưng sang Figma bị thu nhỏ. Màn lệch nhiều hơn hẳn các màn khác phải mở ra xem, không đoán là "do video đang chạy".
- **Mọi thứ chạy theo giờ phải đứng yên khi chụp**: số người xem, giờ phát, giây đếm ngược, khung hình video. `scripts/phone-open.mjs` dùng đồng hồ giả, là cách mở case duy nhất cho cả ảnh Toàn cảnh luồng lẫn Figma. Không viết cách mở thứ hai.
- Video được thay bằng ảnh tĩnh (canvas) ngay sau khi nhảy tới giây cố định. Chỉ chờ sự kiện `seeked` là chưa đủ: máy bận thì ảnh chụp vẫn còn khung hình cũ (A18).
- Mỗi case một context Playwright riêng: đồng hồ giả dùng chung cho cả context, chạy song song trong một context sẽ đẩy giờ của nhau.
- Hai đoạn chữ liền nhau ("1" và "/12") phải chung một thẻ khi xuất, nếu không thành "1 /12".
- Figma bỏ `tabular-nums`: script bù bằng giãn chữ để đồng hồ rộng như thật.
- Chữ Nhật mang font Inter, Figma tự lấy font Nhật thay thế và ra hình giống web. Đã thử ép Noto Sans JP: bình luận khớp hơn nhưng tiêu đề lệch xuống 1 pt và dấu "…" đổi dáng, nên không ép.
- **Không thể trùng từng điểm ảnh**: Figma vẽ chữ và làm tròn vị trí theo cách riêng, dòng bình luận có thể cao hơn khoảng 1 pt. Lệch trung bình 0,6% là bình thường.
- Figma bỏ các dòng bình luận đã cuộn khuất; đó không phải thiếu chữ.

## Các lần đồng bộ

| Ngày | Bản | Kết quả |
|---|---|---|
| 22/12/2026 | v3.22 | Lần đầu, 164 khung |
| 22/12/2026 | v3.23 | Giữ nguyên id 164 khung, công cụ so sánh báo 0 chỗ khác, lệch hình trung bình 0,52% (ja), 0,56% (en). Lúc đó chưa có bình luận |
| 23/12/2026 | v3.28 | Nhập lại P26 và nền, thêm lớp dây. Giữ nguyên id 164 khung, 0 chỗ khác, lệch hình trung bình 0,52% (ja), 0,57% (en). Chưa có bình luận |
