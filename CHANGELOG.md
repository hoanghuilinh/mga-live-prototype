# Nhật ký thay đổi / 変更履歴

Mỗi phiên bản: Phạm vi, Vấn đề, Thay đổi (tiếng Việt) và 範囲, 課題, 変更 (tiếng Nhật). Mới nhất ở trên.
Lịch sử bản HTML (v1.00 đến v2.29): `docs/CHANGELOG-legacy.md`.

## v3.00 (chưa phát hành)

Tiến độ: Đợt 0 (khung repo) và Đợt 1 (khung trình bày, khung máy, link giữ trạng thái) xong 15/12/2026. Đợt 2 (màn danh sách live A1, D1, D22, D23, E8, P12 và màn chuẩn bị A2 đến A5, E3, E5, P21: số đo khớp v2.29) xong 16/12/2026. Hai chỗ sửa so với v2.29: bảng chuẩn bị không còn cao thêm 5 pt khi đặt video chờ (luật không nhảy chiều cao); thanh home trên bảng sáng màu tối để nhìn thấy (v2.29 màu trắng trên nền trắng). Đợt 3a (màn live dọc: lưới 1 đến 12 người, bình luận chạy, dòng hệ thống, ghim) xong 16/12/2026; nút quay lại màn chuẩn bị trên Android đổi thành mũi tên như v2.29, icon nút kính mờ đúng 20 pt. Đợt 3b (kết thúc phát A12, P15 và màn tổng kết; video chờ A6 có đếm ngược; bấm ô để phóng to, quản lý khách; menu bình luận ghim, ẩn có nút 元に戻す, mời lên sân khấu; bàn phím mô phỏng iPhone/Android, gửi bình luận, ghim khi gửi, chặn từ không phù hợp ở phase 2) xong 16/12/2026; thẻ số liệu ở màn tổng kết theo lề 16 pt (v2.29 lệch 21,8 pt), phím 送信 mờ khi ô nhập trống. Đợt 3c (màn live nằm ngang ở mọi case live, iPhone và Android) xong 16/12/2026; sửa lỗi lọt từ 3a: thanh home trên màn live tối bị đen nên không thấy, nay trắng như v2.29 (tối lại khi bàn phím hoặc sheet sáng mở), có test riêng. Đợt 4 (đổi thứ tự theo đề xuất Linh duyệt: màn xem của nghệ sĩ B1 đến B3, P18 và lỗi mạng trong buổi live E1, E2, E6, lỗi app cũ E4, dọc và ngang) xong 16/12/2026; nút 配信を始める ở B2 theo lề 16 pt (v2.29 lệch 21,8 pt); chữ trong khung thông báo (lỗi bình luận P19, mạng yếu, sân khấu đầy) 16 pt như v2.29 (trước 14 pt). Đợt 5a (chia sẻ ảnh, video A17 đến A20, E7: thư viện, xem trước có công tắc tiếng video, ô 共有中, viên ■ 00:19 mở menu 変更 / 共有を停止, mic khoá khi phát tiếng video, chia sẻ thì máy về dọc) xong 16/12/2026. Đợt 5b (mời fan lên sân khấu C2 đến C5, P16, P17: sheet 参加者 có tab 出演中 / 視聴者, ô tìm, lời mời chờ 30 giây có nút 取り消す, fan từ chối hoặc không trả lời, sân khấu đầy 12 người; chip ステージ n/12 ở phase 2 mở sheet) xong 16/12/2026.

- **Phạm vi:** toàn bộ prototype
- **Vấn đề:** bản HTML một file khó chia sẻ an toàn (ai có link cũng xem và sao chép được, không có mật khẩu), khó làm nhiều người, tốn công kiểm tra tay.
- **Thay đổi:** chuyển sang Next.js, deploy Vercel (mật khẩu Basic Auth sẵn trong `src/proxy.ts`, tạm để mở theo quyết định của Linh 15/12/2026); giữ nguyên giao diện và hành vi của v2.29; thêm kiểm tra tự động.

- **範囲:** プロトタイプ全体
- **課題:** 単一HTMLのため、リンクを知っていれば誰でも閲覧・複製でき、パスワード保護もできない。複数人での作業や確認にも手間がかかる。
- **変更:** Next.js に移行し、Vercel で公開（パスワード保護は `src/proxy.ts` に用意済み、2026/12/15 の判断で当面は無効）。v2.29 の画面と動作はそのまま維持し、自動テストを追加。
