# Nhật ký thay đổi / 変更履歴

Mỗi phiên bản: Phạm vi, Vấn đề, Thay đổi (tiếng Việt) và 範囲, 課題, 変更 (tiếng Nhật). Mới nhất ở trên.
Lịch sử bản HTML (v1.00 đến v2.29): `docs/CHANGELOG-legacy.md`.

## v3.00 (chưa phát hành)

- **Phạm vi:** toàn bộ prototype
- **Vấn đề:** bản HTML một file khó chia sẻ an toàn (ai có link cũng xem và sao chép được, không có mật khẩu), khó làm nhiều người, tốn công kiểm tra tay.
- **Thay đổi:** chuyển sang Next.js, deploy Vercel có mật khẩu; giữ nguyên giao diện và hành vi của v2.29; thêm kiểm tra tự động.

- **範囲:** プロトタイプ全体
- **課題:** 単一HTMLのため、リンクを知っていれば誰でも閲覧・複製でき、パスワード保護もできない。複数人での作業や確認にも手間がかかる。
- **変更:** Next.js に移行し、パスワード付きで Vercel に公開。v2.29 の画面と動作はそのまま維持し、自動テストを追加。
