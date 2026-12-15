---
name: mga-feedback
description: Quy trình xử lý một feedback của Linh về prototype MGA (thường kèm ảnh chụp): tìm nguyên nhân gốc, sửa mọi màn liên quan, thêm kiểm tra chống lặp lại, ghi nhật ký VI/JA, deploy preview. Dùng mỗi khi Linh báo lỗi hoặc yêu cầu chỉnh giao diện, hành vi.
---

# Xử lý feedback của Linh

## 1. Hiểu đúng

- Xem kỹ ảnh: case nào (thanh bên), ngôn ngữ, máy, chiều, phase, trạng thái (đang gõ, bàn phím mở, sheet mở...).
- Mở đúng case đó trên máy, tái hiện lỗi trước khi sửa. Không tái hiện được thì thử đủ tổ hợp (日本語/English, iPhone/Android, dọc/ngang, phase 1/2) trước khi hỏi lại.
- Nếu Linh hỏi "các nền tảng lớn làm thế nào" hoặc "đề xuất": đó là yêu cầu đề xuất, dùng skill `mga-compare-options`, chưa sửa bản chính.

## 2. Tìm nguyên nhân gốc

- Đo bằng script (kích thước, vị trí, style tính toán, quy tắc CSS khớp), không đoán.
- Tìm mọi nơi khác cùng nguyên nhân (cùng component, cùng class, cùng cách làm) ở mọi màn và vai trò: nghệ sĩ, nghệ sĩ chỉ xem, fan, fan trên sân khấu; dọc và ngang.
- Tự hỏi: vì sao kiểm tra hiện có không bắt được? Thiếu kiểm tra nào?

## 3. Sửa

- Sửa ở tầng chung (token, component) thay vì vá riêng một màn.
- Theo skill `mga-ui-rules`.
- Không đổi thứ Linh không yêu cầu; thấy chỗ khác nên sửa thì nêu ở cuối câu trả lời để Linh quyết.

## 4. Chống lặp lại

- Thêm hoặc sửa spec Playwright để lỗi này bị bắt tự động (docs/06).
- Nếu là luật mới Linh vừa chốt: thêm vào `docs/01_UI_RULES.md` (mục 3c) và `CLAUDE.md` mục 4.

## 5. Kiểm tra và giao

- Skill `verify` (tự động + bằng mắt).
- Tăng phiên bản (v3.xx), ghi `CHANGELOG.md` và `src/data/changelog.ts` (VI, JA: phạm vi, vấn đề, thay đổi).
- Commit, push nhánh, mở PR để có link preview (khi Linh đã cho phép quy trình này).
- Trả lời Linh bằng tiếng Việt:
  1. Một dòng changelog `v3.xx: …`.
  2. Nguyên nhân (ngắn, dễ hiểu, không thuật ngữ thừa); nếu lỗi do mình làm ở bản trước thì nói thẳng.
  3. Đã sửa gì, ở những màn nào.
  4. Đã kiểm tra thế nào (số đo cụ thể).
  5. Chỗ liên quan phát hiện thêm (nếu có) và đề xuất, để Linh quyết.
