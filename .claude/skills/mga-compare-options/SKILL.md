---
name: mga-compare-options
description: Khi Linh hỏi "các nền tảng lớn đang làm thế nào", "đề xuất cải tiến", hoặc muốn chọn giữa nhiều cách cho một màn MGA: tra cứu cách các app lớn làm, rồi dựng trang so sánh 2 đến 3 phương án chạy thật (cùng bản hiện tại) để Linh chọn, sau đó đưa phương án được chọn vào bản chính.
---

# So sánh phương án

## 1. Tra cứu

- Tìm cách iOS HIG, Material 3 và các app gần nhất làm: TikTok LIVE, Instagram Live, YouTube Live, Twitch, Zoom, Google Meet, LINE LIVE, SHOWROOM (thị trường Nhật).
- Chỉ dẫn nguồn chính thức (trang trợ giúp, tài liệu thiết kế). Không có nguồn thì nói rõ là quan sát giao diện.

## 2. Dựng trang so sánh

- Route `/compare/<chu-de>` (ví dụ `/compare/share-controls`), có mật khẩu như mọi trang.
- Mỗi phương án là một điện thoại thật (iframe `/embed/<case>?opt=A&lang=ja`), đặt cạnh **bản hiện tại** để so.
- Mỗi thẻ phương án: tên ngắn, nhãn (Đề xuất / Rõ nghĩa / Gọn nhất...), ưu, nhược.
- Có chọn case (2 đến 3 case tiêu biểu) và đổi 日本語/English.
- Phương án chỉ bật bằng tham số `opt`, không ảnh hưởng bản chính.
- Đo các con số Linh quan tâm (chiều cao tiết kiệm được, vùng bấm, tương phản) và ghi trên trang.

## 3. Trả lời Linh

- Phần "các app lớn làm thế nào" (ngắn, có nguồn).
- Bảng: Phương án | Cách làm | Ưu | Nhược. Đánh dấu phương án đề xuất và lý do.
- Lỗi khác phát hiện được trong lúc làm (nếu có), hứa sửa cùng lúc khi đưa vào bản chính.
- Kết: "Anh chọn phương án nào thì em đưa vào bản chính thành v3.xx."

## 4. Sau khi Linh chọn

- Đưa phương án vào code chính (bỏ nhánh `opt`), cập nhật case notes VI/JA nếu hành vi đổi.
- Skill `verify`, nhật ký, deploy (như skill `mga-feedback`).
- Ghi quyết định vào `docs/01_UI_RULES.md` (danh sách phiên bản) kèm link trang so sánh.
