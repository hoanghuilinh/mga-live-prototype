---
name: mga-ui-rules
description: Luật giao diện điện thoại của MGA Live (shadcn Luma Green b2pjIZwOW, kích thước thật 1 pt = 1 px, vùng bấm 44 pt, thang chữ, lề 16 pt, góc đồng tâm, kính mờ, toast, light/dark). Dùng trước khi dựng hoặc sửa bất kỳ màn, component, overlay nào trong điện thoại.
---

# Luật giao diện MGA Live

Nguồn đầy đủ: `docs/01_UI_RULES.md` (mục 3, 3b, 3c) và `docs/02_SHADCN_LUMA.md`. Khi hai nơi khác nhau, theo docs/01.

## Nền tảng

- shadcn preset b2pjIZwOW: Luma, Neutral, Green, Inter, Lucide, radius 10px. Component lấy từ shadcn CLI; số đo theo `style-luma.css` gốc (docs/02 mục 5).
- Chỗ cố ý khác shadcn gốc (Linh yêu cầu): cỡ 44 thay cho 36 cho mọi nút, ô nhập, tab, toggle trong điện thoại; nút trên video kính mờ; sheet sát mép bo 2 góc trên; drawer giữ nút X.

## Checklist khi dựng hoặc sửa

1. **Kích thước:** viết số bằng pt = px. Không dùng hệ 288 cũ.
2. **Vùng bấm:** nhìn thấy ≥ 44 × 44 pt. Phần tử nhỏ hơn (chip, badge) thì vùng bấm vô hình 44 pt, không lấn nút bên cạnh. Nút cùng hàng cùng chiều cao.
3. **Chữ:** 17 semibold (tiêu đề sheet, hộp thoại) / 16 (chữ chính, ô nhập, nhãn công tắc) / 15 (bình luận) / 14 (chữ phụ, cảnh báo) / 13 (thời gian, số đếm) / 12 (badge). Tiếng Nhật: `word-break: auto-phrase`; đoạn dài dùng `text-wrap: wrap`, không `pretty`.
4. **Lề:** 16 pt từ mép màn cho mọi thứ lớp ngoài (tiêu đề, nút X: icon thẳng đường 16, ảnh, tab, ô nhập, nút, bình luận, lưới video, thanh trên). Trong thẻ/khung có viền thêm 16. Hộp thoại giữa màn 24. Dòng danh sách thường chạy hết bề ngang, nội dung ở 16. Không lề âm trong vùng cuộn.
5. **Góc:** đồng tâm (trong = ngoài trừ khoảng cách). Thẻ live 16, nhãn trên ảnh cách 8 bo 8. Chọn góc ngoài nhỏ, nhẹ trước rồi suy ra góc trong.
6. **Màu và nền:** app light; phiên live tối cục bộ; overlay (sheet, popup, toast, bàn phím) luôn sáng. Không mã màu tự đặt ngoài token, trừ đỏ ON AIR `oklch(0.505 0.213 27.518)` và các giá trị đã ghi trong docs/01.
7. **Nút trên video/màn tối:** `GlassButton` (đen 40%, blur 16, viền trắng 22%, icon trắng 20, 44 × 44). Bật/tắt: icon dạng tắt nếu có; không có thì bật = nền trắng icon đen tô đặc.
8. **Popup:** 2 nút chia đều; câu hỏi và hậu quả rõ; nút nguy hiểm dùng `destructive` của Luma (đỏ nhạt), không dùng nút đỏ đặc.
9. **Toast:** chỉ khi người dùng không tự thấy kết quả (docs/01 mục 3c.10). Ở trên cùng, không che nút quan trọng quá lâu. Sự kiện người khác gây ra: dòng hệ thống trong bình luận.
10. **Dòng danh sách:** rộng bằng khung chứa (`w-full`, kể cả `<button>`, `<label>`); phần chữ `flex: 1 1 0; min-width: 0`; công tắc/nút cuối luôn sát lề phải.
11. **Không lặp thông tin:** không thêm dòng chữ nhắc lại điều công tắc, icon, nhãn đã thể hiện; không để giao diện nhảy chiều cao khi bật/tắt.
12. **Icon:** lucide-react, cỡ 16 (trong nút chữ), 20 (nút icon), 12 đến 14 (trong chip). Không emoji.
13. **Ảnh:** thẻ live 16:9; không phóng to ảnh quá điểm ảnh gốc.
14. **Chuyển động:** mở 200 đến 300 ms `cubic-bezier(.2,0,0,1)`, đóng nhanh hơn; tôn trọng giảm chuyển động.

## Khi không chắc

Xem cách iOS (HIG), Material 3 và các app live lớn (TikTok LIVE, Instagram Live, YouTube, Zoom, Google Meet) làm; nói rõ khi không có nguồn chính thức. Hỏi Linh bằng trang so sánh phương án (skill `mga-compare-options`) thay vì tự quyết thay đổi lớn.
