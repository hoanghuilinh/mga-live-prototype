---
name: mga-new-case
description: Thêm một case (màn hình, tình huống) mới vào prototype MGA Live: định nghĩa case, đặt đúng nhóm và phase, đủ chữ VI/JA/EN, kịch bản thời gian, test. Dùng khi Linh yêu cầu thêm case, tình huống hoặc đề xuất phase 2 mới.
---

# Thêm case mới

## 1. Chọn mã và vị trí

- Nhóm: A (nghệ sĩ phát), B (nghệ sĩ chỉ xem), C (mời fan), D (fan), E (lỗi, kết nối), P (đề xuất phase 2), F (tài liệu).
- Mã tiếp theo trong nhóm (xem `src/cases/index.ts` và `docs/cases.md`). Không dùng lại mã đã bỏ.
- Phase: case P chỉ phase 2. Case phase 2 thay một case phase 1 thì thêm vào bảng thay thế (P2SWAP); case chen giữa thì P2BEFORE/P2AFTER (xem `docs/00_HANDOFF_HISTORY.md` mục Chọn phase).

## 2. Nội dung bắt buộc

- `title`: vi, ja.
- `summary`: ja, en, vi (mục đích, tiền đề, kết quả mong đợi) + `spec` (mã SRS, ví dụ FR-12, UI-06; mã tạm NEW-xxx nếu SRS chưa có).
- `try`: vi, ja (người xem nên bấm gì, chờ bao lâu).
- `notes`: vi, ja. Case cần BE ghi rõ API ở ghi chú đầu tiên. Ghi chú chỉ đúng cho phase 1 thì bắt đầu bằng "Phase 1".
- Chữ trong app: thêm vào `src/i18n/app.ja.ts` và `app.en.ts` (giọng app Nhật: ngắn, lịch sự, không đổ lỗi người dùng).

## 3. Hành vi

- `setup(state)` dựng trạng thái; sự kiện theo thời gian đặt trong `timeline` (không dùng setTimeout trong component).
- Tái sử dụng màn, component có sẵn; theo skill `mga-ui-rules`.

## 4. Kiểm tra

- Skill `verify`. Case có hẹn giờ: test chờ đủ thời gian.
- Ghi nhật ký (v3.xx) và trả lời Linh như skill `mga-feedback`.
