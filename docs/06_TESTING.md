# Kiểm tra tự động (Playwright)

Mọi kiểm tra dưới đây đã chạy cho từng bản prototype cũ (bằng script Python trong `legacy/tests/`). Repo mới viết lại bằng Playwright TypeScript, chạy bằng `pnpm verify`. Mỗi lỗi Linh từng bắt được đều có một kiểm tra tương ứng: không được bỏ kiểm tra nào.

## 1. Ma trận chạy

- 81 trang (`/case/<id>`), phase 1 và phase 2 (case P chỉ phase 2).
- iPhone và Android; dọc và ngang (chỉ case có chiều ngang).
- 日本語 và English cho các kiểm tra chữ, căn dòng.
- `reducedMotion: 'reduce'`, đồng hồ giả (`page.clock`) để kết quả ổn định; trước khi đo thì kết thúc mọi animation (`document.getAnimations().forEach(a => a.finish())`).

## 2. Danh sách kiểm tra

| Spec mới | Script cũ | Kiểm tra gì | Đạt khi |
|---|---|---|---|
| `console.spec.ts` | `shotall.py` | Lỗi JS, lỗi console, icon Lucide chưa render | 0 lỗi ở mọi trang |
| `screenshots.spec.ts` | `shotall.py` | Chụp mọi trang, mọi tổ hợp, lưu vào `test-results/shots` | Có ảnh để xem bằng mắt; so ảnh với lần trước khi cần |
| `tap-targets.spec.ts` | `hit205.py`, `std205.py` | Mọi phần tử bấm được: bấm thử 4 cạnh, 4 góc của ô 44 × 44 pt quanh tâm (elementFromPoint); vùng bấm vô hình không lấn nút khác | Không có điểm chạm rơi vào phần tử khác (ngoại lệ có chủ đích: dòng bình luận cao khoảng 30 pt) |
| `mobile-rules.spec.ts` | `std205.py`, `src205.py` | 5 luật mobile: nút 44, popup 2 nút chia đều, toast ở trên, nút trên video kính mờ, overlay sáng trong phiên live tối; nút cùng hàng cùng chiều cao | 0 vi phạm |
| `type-scale.spec.ts` | (mới) | Cỡ chữ theo thang 17/16/15/14/13/12 cho từng vai trò chữ | 0 chữ ngoài thang (trừ danh sách ngoại lệ) |
| `margins.spec.ts` | `pad.py`, `pad2.py` | Lề trái/phải của sheet, hộp thoại, màn: 16 pt; trong thẻ 16 pt; hộp thoại 24 pt | Mọi nội dung lớp ngoài nằm trên đường 16 pt |
| `overflow.spec.ts` | `scroll2.py` | Vùng cuộn tràn ngang; thanh cuộn kiểu máy tính trong điện thoại | 0 tràn ngang ở 4 tổ hợp máy × chiều |
| `layout-audit.spec.ts` | `audit.py` | Chữ lệch trong nút, chữ bị cắt, nút cùng hàng lệch, phần tử ra ngoài màn | 0 mục mới so với danh sách đã duyệt |
| `row-alignment.spec.ts` | `itemcheck.py` | Mọi dòng danh sách rộng bằng khung chứa; công tắc/nút cuối dòng sát lề phải; chạy ở 日本語 và English, bật rồi tắt mọi công tắc | 0 lệch quá 1 pt |
| `lang-scan.spec.ts` | `langscan.py` | Chế độ 日本語: quét chữ hiện và nhãn ẩn (aria-label, title, placeholder) ở mọi trang, phase 1 và 2 | 0 ký tự tiếng Việt |
| `clicks.spec.ts` | `clicks.py` | Bấm lần lượt mọi nút ở mọi trang | Không lỗi, không treo; số thao tác không giảm bất thường |
| `concentric.spec.ts` | (mới, luật của Linh) | Phần tử bo góc sát góc khung chứa: bán kính trong = bán kính ngoài trừ khoảng cách | 0 vi phạm |
| `no-em-dash.spec.ts` | (grep) | Ký tự U+2014 trong mã nguồn, tài liệu, chữ hiển thị | 0 |

## 3. Kiểm tra bằng mắt (bắt buộc, không thay được bằng test)

- Màn vừa sửa: chụp ở 日本語 và English, cả trạng thái trước và sau thao tác (bật/tắt, mở/đóng), iPhone và Android, dọc và ngang nếu có.
- Phóng to vùng vừa sửa (cắt ảnh, phóng 2 đến 3 lần) để xem góc bo, viền, lề.
- Báo Linh bằng số đo cụ thể, không chỉ "đã kiểm tra".

## 4. Bài học từ bản cũ

- Kiểm tra lề/căn chỉnh phải so với mép **khung chứa**, không so với mép của chính phần tử (lỗi công tắc ở v2.19 lọt qua vì vậy).
- Thanh cuộn ẩn trong ảnh chụp headless: phải đo `scrollWidth > clientWidth`, không dựa vào ảnh (v2.16).
- Sự kiện hẹn giờ (3 giây, 8 giây): chờ đủ thời gian rồi mới đo (v2.28).
- Đồng hồ giả làm `transition` đứng yên: kết thúc animation trước khi đo (v2.13).
