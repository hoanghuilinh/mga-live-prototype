---
name: mga-port-case
description: Chuyển một hoặc nhiều case từ prototype HTML cũ (legacy/mga-live-multihost_v2.29.html) sang repo Next.js, giữ đúng giao diện và hành vi, rồi so ảnh với bản cũ. Dùng trong giai đoạn chuyển đổi (docs/04_MIGRATION_PLAN.md).
---

# Port case từ bản HTML cũ

## 1. Đọc bản cũ

- Dữ liệu case: `docs/data/cases.json` (tóm tắt, ghi chú, `tl` diễn biến, spec). Tiêu đề, cách thử, ghi chú tiếng Nhật nằm trong khoá `ja_title`, `ja_try` và `JA_TXT['<id>.nX']` của file cũ.
- Hành vi: tìm `{id:'<id>'` trong `legacy/mga-live-multihost_v2.29.html`, đọc `set()` và các `later()`.
- Giao diện: tìm hàm vẽ màn tương ứng (`scrList`, `scrPrep`, `scrLive`, `scrFanWatch`...), overlay trong `overlay()` (`case '<tên>'`), và **mọi** lớp `<style id="phone-...">` về sau (các bản sửa v2.05 đến v2.29 đè lên nhau; bản cuối mới đúng).
- Lý do của từng chi tiết: tìm phiên bản trong `docs/CHANGELOG-legacy.md` trước khi bỏ hoặc đổi.
- Chữ trong app: `docs/data/i18n-app-strings.json`.

## 2. Chạy bản cũ để so

Mở file cũ bằng Playwright (`file://.../legacy/mga-live-multihost_v2.29.html#<id>`), chụp điện thoại ở 日本語 và English, iPhone và Android, dọc và ngang. Đó là ảnh chuẩn. Có thể dùng lại logic của `legacy/tests/*.py` (đọc để hiểu cách đo; không cần chạy Python).

Lưu ý quy đổi: số trong CSS/JS cũ viết ở hệ 288 (288 px = 393 pt). Số trong `style` inline và hàm vẽ được nhân 393/288 lúc chạy (`SC()`); các khối `<style>` từ v2.05 đã ở pt thật. Bản mới viết thẳng pt.

## 3. Dựng bản mới

- Theo `docs/03_ARCHITECTURE.md` và skill `mga-ui-rules`.
- Không chép nguyên HTML cũ; dựng bằng component shadcn và component dùng chung của điện thoại.

## 4. So và kiểm tra

- Chụp bản mới cùng tổ hợp, đặt cạnh ảnh chuẩn; khác biệt nào cũng phải có lý do (đã duyệt hoặc là lỗi cũ được sửa).
- Skill `verify`.
- Ghi tiến độ vào `docs/04_MIGRATION_PLAN.md` (đánh dấu case đã port).
