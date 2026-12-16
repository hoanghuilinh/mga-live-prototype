# Kế hoạch chuyển từ HTML sang Next.js

Nguyên tắc: làm từng đợt nhỏ, mỗi đợt có link preview trên Vercel để Linh duyệt. Bản HTML v2.29 vẫn là bản đối chiếu: màn nào port xong phải trông và chạy giống bản cũ (trừ khi Linh duyệt thay đổi).

## Tiến độ

| Đợt | Trạng thái |
|---|---|
| 0 | Xong 15/12/2026 |
| 1 | Xong 15/12/2026 (trừ nút chụp màn hình và bàn phím mô phỏng: xem BACKLOG) |
| 2 | Xong 16/12/2026: màn danh sách (A1, D1, D22, D23, E8, P12) và màn chuẩn bị (A2 đến A5, E3, E5, P21). Bấm 入場する và lên sóng thành công mở màn tạm (màn live, màn xem: Đợt 3, 5, 6) |
| 3 | Xong 16/12/2026: 3a màn live dọc (A7 đến A11, A13 đến A16, P13, P14: lưới, thanh trên, bình luận, ô nhập) xong 16/12/2026; 3b kết thúc phát (A12, P15 và màn tổng kết), video chờ và đếm ngược (A6), phóng to ô và quản lý khách, menu bình luận (ghim, ẩn có hoàn tác, mời), bàn phím mô phỏng và gửi bình luận; 3c chiều ngang (sân khấu trái, cột bình luận phải, bàn phím ngang, phóng to ô có dải dọc; màn tổng kết tự về dọc như v2.29) |
| 4 đến 8 | Chưa làm |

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

## Đợt 4: Chia sẻ ảnh, video

- A17 đến A20, D21, E7, viên thời gian "■ 00:20" và menu 変更 / 共有を停止 (v2.25).

## Đợt 5: Nghệ sĩ chỉ xem và mời fan

- B1 đến B3, C2 đến C5, P16, P17, P18.

## Đợt 6: Fan

- D2, D4 đến D8, D11 đến D14, D16, D17, P20, P23, P24 đến P26.

## Đợt 7: Lỗi, đề xuất phase 2, tài liệu

- E1 đến E7; P1 đến P11, P19, P22; F1 đến F4 (F2 đọc `changelog.ts`).

## Đợt 8: Chốt v3.00

- So toàn bộ 81 trang với bản cũ (ảnh chụp từng case, 日本語 và English, iPhone và Android, dọc và ngang).
- Gắn tag `v3.00`, gửi link production cho team và khách.
- Từ đây mọi feedback mới làm trên repo (v3.01, v3.02...).

## Khi Linh gửi feedback trong lúc chuyển

- Feedback về màn đã port: sửa trên repo.
- Feedback về màn chưa port: ghi vào `docs/BACKLOG.md`, làm khi port tới màn đó (không sửa file HTML cũ nữa).
