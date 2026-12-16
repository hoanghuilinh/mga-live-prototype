# Kế hoạch chuyển từ HTML sang Next.js

Nguyên tắc: làm từng đợt nhỏ, mỗi đợt có link preview trên Vercel để Linh duyệt. Bản HTML v2.29 vẫn là bản đối chiếu: màn nào port xong phải trông và chạy giống bản cũ (trừ khi Linh duyệt thay đổi).

## Tiến độ

| Đợt | Trạng thái |
|---|---|
| 0 | Xong 15/12/2026 |
| 1 | Xong 15/12/2026 (trừ nút chụp màn hình và bàn phím mô phỏng: xem BACKLOG) |
| 2 | Xong 16/12/2026: màn danh sách (A1, D1, D22, D23, E8, P12) và màn chuẩn bị (A2 đến A5, E3, E5, P21). Bấm 入場する và lên sóng thành công mở màn tạm (màn live, màn xem: Đợt 3, 5, 6) |
| 3 | Xong 16/12/2026: 3a màn live dọc (A7 đến A11, A13 đến A16, P13, P14: lưới, thanh trên, bình luận, ô nhập) xong 16/12/2026; 3b kết thúc phát (A12, P15 và màn tổng kết), video chờ và đếm ngược (A6), phóng to ô và quản lý khách, menu bình luận (ghim, ẩn có hoàn tác, mời), bàn phím mô phỏng và gửi bình luận; 3c chiều ngang (sân khấu trái, cột bình luận phải, bàn phím ngang, phóng to ô có dải dọc; màn tổng kết tự về dọc như v2.29) |
| 4 | Xong 16/12/2026 (đổi thứ tự, Linh duyệt): màn xem của nghệ sĩ B1, B2, B3, P18 (vào xem, 配信に参加 sang màn chuẩn bị, ảnh chờ khi chưa ai phát, sân khấu đầy có khung lý do và nút báo khi có chỗ), lỗi app cũ E4 (ERR-004, ストアを開く) và lỗi mạng trong buổi live E1 (toast 再接続しています đếm 10 giây, lưới xám, ERR-008, 再接続), E2 (ERR-007 về danh sách), E6 (nhãn 回線不安定, thông báo hạ chất lượng); dọc và ngang. Phần chia sẻ ảnh, video (Đợt 4 cũ) chuyển sang Đợt 5 |
| 5 | Xong 16/12/2026. 5b: mời fan C2 đến C5, P16, P17 (sheet 参加者, tab, tìm, lời mời chờ, từ chối, không trả lời, sân khấu đầy). 5a: chia sẻ ảnh, video A17 đến A20, E7 (thư viện, xem trước, công tắc tiếng video, ô 共有中, viên ■ 00:19 và menu 変更 / 共有を停止, mic khoá). D21, P11 (fan xem khi nghệ sĩ chia sẻ) làm cùng màn fan ở Đợt 6 |
| 6 | Xong 16/12/2026. 6a: màn xem của fan D2, D7, D8, D11, D12, D16, D17, D21, P11, P20, P23, P24, P26 (hình ghép tĩnh dọc và ngang, đang vào phòng, video dừng để tải, nút 新着コメント, nội dung chia sẻ, màn chờ, link đã kết thúc, thả tim, avatar bình luận). 6b: lên sân khấu D4, D5, D6, D13, D14 (lời mời đếm 30 giây, quyền camera iOS và Android, 退出 có hỏi, bị tắt mic, bị mời rời). 6c: chia sẻ buổi live P22 (thẻ link, sao chép, menu chia sẻ của máy) và cửa sổ nhỏ P25 |
| 7 | Xong 16/12/2026. 7a: đề xuất phase 2 P1 đến P10, P19 (slow mode, đuổi, chặn, fan báo cáo, fan xin lên sân khấu và tab リクエスト, đóng nhận yêu cầu, sân khấu đầy, từ không phù hợp). 7b: tài liệu F1 đến F4 (F2 đọc `src/data/changelog.ts`, F4 dùng `/embed/[id]`) |
| 8 | Xong 16/12/2026: so 77 case (208 ảnh) và 4 trang tài liệu với v2.29, sửa 7 chỗ lệch ở chiều ngang và Android, gắn tag v3.00 |

## Đợt 0: Khung repo (1 phiên)

- Tạo app Next.js 16 + TypeScript + Tailwind v4 + pnpm; khởi tạo shadcn preset b2pjIZwOW; cài `lucide-react`, `zustand`, Playwright.
- Chép `docs/`, `.claude/`, `CLAUDE.md`, `public-assets/` vào `public/assets/`, `legacy/`.
- `proxy.ts` mật khẩu, `.env.example`, `CHANGELOG.md` (bản v3.00), script `pnpm verify`.
- Kết nối Vercel, deploy trang trống có mật khẩu.
- Xong khi: link preview mở được sau khi nhập mật khẩu; `pnpm verify` chạy (dù chưa có màn).

## Đợt 1: Khung trình bày và điện thoại

- Thanh bên (nhóm case, chọn phase, tìm case), thanh công cụ (日本語/English, 縦/横, iPhone/Android, 説明を表示, 実寸, やり直す, スクリーンショット), khung điện thoại iPhone 16 và Pixel 8, thanh trạng thái, bàn phím mô phỏng, vừa màn/kích thước thật.
- Link có trạng thái: `/case/a8?lang=ja&dev=android&or=land&phase=2`.
- Xong khi: chụp khung máy giống bản cũ ở 4 tổ hợp máy × chiều; DevTools đo màn 393 pt.

## Đợt 2: Danh sách live và màn chuẩn bị

- A1, D1, D22, D23, E8 (danh sách, đang tải, trống, mất mạng); A2 đến A5, E3, E5 (chuẩn bị); P12, P21 (phase 2).
- Xong khi: test đạt; ảnh so với bản cũ khớp.

## Đợt 3: Màn live nghệ sĩ

- A6 đến A16, A11 xuống nền, A12 kết thúc, A15; lưới 1 đến 12 người, chế độ phóng to, bình luận, ô nhập, ghim, menu bình luận, dòng hệ thống; P14, P13, P15.
- Đây là đợt lớn nhất: chia nhỏ theo phần (lưới, bình luận, ô nhập, overlay).

## Đợt 4: Màn xem của nghệ sĩ, lỗi mạng trong buổi live (đã làm, đổi thứ tự 16/12/2026)

- B1 đến B3, P18; E1, E2, E4, E6.

## Đợt 5 (trước là Đợt 4): Chia sẻ ảnh, video

- A17 đến A20, D21, E7, viên thời gian "■ 00:20" và menu 変更 / 共有を停止 (v2.25).

## Đợt 5b: Mời fan

- C2 đến C5, P16, P17 (B1 đến B3, P18 đã làm ở Đợt 4).

## Đợt 6: Fan

- D2, D4 đến D8, D11 đến D14, D16, D17, D21, P11, P20, P22 đến P26. Xong 16/12/2026.

## Đợt 7: Lỗi, đề xuất phase 2, tài liệu

- P1 đến P10, P19; F1 đến F4 (F2 đọc `changelog.ts`). E7 đã làm ở Đợt 5a; P11, P22 ở Đợt 6. Xong 16/12/2026.

## Đợt 8: Chốt v3.00

- So toàn bộ 81 trang với bản cũ (ảnh chụp từng case, 日本語 và English, iPhone và Android, dọc và ngang).
- Gắn tag `v3.00`, gửi link production cho team và khách.
- Từ đây mọi feedback mới làm trên repo (v3.01, v3.02...).
- Xong 16/12/2026.

## Khi Linh gửi feedback trong lúc chuyển

- Feedback về màn đã port: sửa trên repo.
- Feedback về màn chưa port: ghi vào `docs/BACKLOG.md`, làm khi port tới màn đó (không sửa file HTML cũ nữa).
