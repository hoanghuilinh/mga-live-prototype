# 07. File Figma cho khách bình luận

- File: "MGA Live multi-host: feedback", https://www.figma.com/design/QRoTZ53FvvTX0rFBnKJex5
- Khách bình luận trong Figma. Linh quay lại đây yêu cầu sửa prototype. **Chỉ đồng bộ lại khi Linh nói "đồng bộ Figma".**
- File cũ `rJftj3mnYYh99tKvBdRb0N` (v1.7.2) giữ nguyên, không sửa. Không ghi vào [HL] Design System.

## Cấu trúc

- 2 trang cho khách: `日本語版（コメント用）` (0:1), `英語版アプリ（コメント用）` (3:2). Trang `同期用（作業スペース）` (3:3) chỉ dùng lúc đồng bộ, bình thường để trống.
- Mỗi trang: 1 khung nền `全体フロー（背景）` và 82 khung màn (77 màn, 5 màn nhắc lại viền đứt), xếp như Toàn cảnh luồng khi mở hết nhánh.
- Khung màn là con trực tiếp của trang, tên ngắn (`A1`, `A1 同じ画面`), trong có `画面名` (tiêu đề, có link mở prototype) và `画面` (393 × 852). Tên ngắn vì Figma luôn vẽ tên khung phía trên khung.
- Id khung: `docs/data/figma-map.json`.
- Chưa có trong file: máy ngang, Android, tài liệu F1 đến F4.

## Đồng bộ lại

1. Đọc bình luận trước (`get_comments`, cả đã xử lý và chưa), ghi lại số lượng và `nodeId`. Lưu phiên bản Figma (`save_file_version`).
2. Build và chạy bản mới: `pnpm build`, `pnpm exec next start -p 3300`.
3. `BASE=http://localhost:3300 OUT=<thư mục tạm> node scripts/figma-export.mjs` (thêm id để chỉ xuất vài màn). Màn lệch quá 7% phải xem lại.
4. `OUT=<thư mục tạm> node scripts/figma-board.mjs`, xem `board.html` bằng Playwright.
5. Nhập từng file bằng `html_to_figma` vào trang 3:3 (`cssSelector` là `.screen` cho màn, `.piece` cho nền). Nhập lần lượt từng file: gửi song song thì thứ tự kết quả có thể lẫn giữa hai ngôn ngữ.
6. Đặt tên từng màn vừa nhập theo thứ tự trong `manifest.json`: `ja/a1`, `en/a1`... Kiểm tra ngôn ngữ bằng chữ trong màn (bản en không có kana, trừ câu mẫu ở P19).
7. Dán `scripts/figma-place.txt` vào `use_figma`, thay 4 giá trị đầu, chạy một lần mỗi trang. Cần đủ 77 màn của ngôn ngữ đó. `added` phải rỗng (trừ màn mới); `extra` là khung không còn trong luồng: **không tự xoá, hỏi Linh** vì có thể có bình luận.
8. So ảnh cả trang với ảnh thật, đọc lại bình luận và so với bước 1, dọn trang 3:3, cập nhật `figma-map.json`.

## Lưu ý

- Không xoá, không tạo lại khung màn: bình luận gắn vào khung. Đã thử chạy lại trên file thật ngày 22/12/2026: 164 khung giữ nguyên id. Chưa thử với bình luận thật (lúc đó file chưa có bình luận nào), nên lần đồng bộ đầu tiên phải làm bước 1 và 8 cẩn thận.
- Tiêu đề đổi số dòng thì chiều cao phần tiêu đề đổi, ghim trên màn đó có thể lệch vài chục px.
- Quyền xem và bình luận do Linh đặt trong nút Share của Figma; công cụ không đặt được.
