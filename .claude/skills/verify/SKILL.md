---
name: verify
description: Kiểm tra toàn bộ prototype MGA trước khi commit hoặc báo Linh là xong: typecheck, lint, Playwright (vùng bấm 44 pt, lề 16 pt, tràn ngang, căn dòng, quét tiếng Việt ở chế độ 日本語, lỗi console), rồi xem ảnh chụp bằng mắt. Dùng mỗi khi sửa giao diện hoặc hành vi.
---

# Verify

Chạy đủ các bước, theo thứ tự. Bước nào lỗi thì sửa rồi chạy lại từ đầu; không báo xong khi còn lỗi.

## 1. Tự động

```bash
pnpm typecheck && pnpm lint && pnpm test:e2e
```

`pnpm verify` gói cả ba. Nếu repo chưa có đủ spec (xem docs/06_TESTING.md), viết spec còn thiếu cho phần vừa sửa trước khi chạy.

Chạy nhanh cho case vừa sửa khi đang làm: `pnpm test:e2e -- --grep "a19"`. Trước khi commit thì chạy đủ.

## 2. Kiểm tra riêng cho phần vừa sửa

- Grep ký tự em dash (U+2014) trong file đã đổi: phải 0.
- Có thêm chữ mới: đủ ja/en cho app; đủ vi/ja cho phần trình bày; `lang-scan` đạt.
- Có thêm thứ bấm được: vùng bấm 44 pt, không lấn nút bên cạnh (đo bằng elementFromPoint ở mép, như docs/06).
- Có hẹn giờ (sau N giây): test chờ đủ N giây rồi mới đo.
- Có bật/tắt: đo ở cả hai trạng thái; chiều cao giao diện không nhảy (trừ khi Linh đồng ý).

## 3. Bằng mắt

Chụp các màn vừa sửa (spec `screenshots` hoặc script tạm), ở:
- 日本語 và English;
- trạng thái trước và sau thao tác;
- iPhone và Android; dọc và ngang nếu màn có chiều ngang.

Cắt và phóng to vùng vừa sửa để xem góc bo (đồng tâm), viền, lề, căn chữ. Chỉ khi ảnh đúng mới báo xong.

## 4. Báo kết quả cho Linh

Ngắn gọn, bằng số đo: ví dụ "77 case, iPhone/Android, dọc/ngang: 0 lỗi console, 0 tràn ngang; chip 20 pt, vùng bấm 45 pt, nút X giữ trọn vùng bấm". Nói rõ nếu có mục cảnh báo có sẵn từ trước và vì sao không liên quan.
