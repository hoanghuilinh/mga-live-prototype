---
name: mga-release
description: Phát hành một phiên bản prototype MGA Live (v3.xx): nhật ký VI/JA, commit, PR có link preview Vercel, merge lên production, gắn tag, cập nhật tài liệu. Dùng khi Linh nói duyệt, chốt bản, gửi khách hoặc deploy.
---

# Phát hành phiên bản

1. **Số phiên bản:** lấy dòng mới nhất trong `CHANGELOG.md`, tăng 0.01 (v3.07 → v3.08). Đổi lớn (đổi cấu trúc, làm lại màn) do Linh quyết định có lên số lớn hay không.
2. **Nhật ký:** thêm mục đầu `CHANGELOG.md` (Phạm vi, Vấn đề, Thay đổi, 範囲, 課題, 変更) và dòng tương ứng trong `src/data/changelog.ts` (trang F2). Tiếng Nhật tự nhiên, không dịch máy từng chữ.
3. **Kiểm tra:** skill `verify` đạt hết.
4. **Commit:** message dạng `v3.08: <tóm tắt tiếng Việt>`; không có em dash.
5. **PR:** nhánh `v3.08-<mo-ta>`, mô tả PR = mục nhật ký + ảnh trước/sau. Vercel tạo link preview (có mật khẩu): gửi Linh.
6. **Linh duyệt:** merge vào `main` (squash). Production tự deploy. Gắn tag `v3.08` trên commit merge, push tag.
7. **Tài liệu:** cập nhật dòng trạng thái ở `docs/01_UI_RULES.md` mục 1 (bản đang ở link chung) và luật mới nếu có.
8. **Trả lời Linh:** dòng changelog, link preview hoặc production, tóm tắt kiểm tra.

Không push `main` trực tiếp, không force push, không xoá tag hoặc nhánh của người khác.
