# MGA Live multi-host: tài liệu bàn giao (21/11/2026)

> **Cập nhật 14/12/2026 (bản cuối, bắt buộc theo):** giao diện MGA theo shadcn preset **b2pjIZwOW** (style Luma, Neutral, Green, Inter, icon **Lucide**); UI kit chung của tài khoản dùng cùng preset này (skill `hl-artifact-kit`, HL KIT HEAD v7; không dùng Blue `b1aIcEacC`). Prototype mới nhất: **v2.04** (link chung đang ở bản nào: xem file 01). Quy tắc giao diện, chuẩn mobile và trạng thái hiện tại nằm ở `01_UI_DIEN_THOAI_THEO_KIT.md`; số đo từng component ở `02_SHADCN_LUMA_SOURCE.md`. Chỗ nào file này khác hai file đó thì theo hai file đó. Các phần dưới đây ghi lịch sử đến v1.88; quy tắc icon [HL], kit Rhea, màu Be Vietnam Pro ở dưới đã hết hiệu lực. `02_SHADCN_VEGA_SOURCE.md` là Vega gửi nhầm, không dùng.

Tài liệu này để tài khoản Claude mới tiếp nhận toàn bộ công việc từ hội thoại cũ. Hãy đọc hết trước khi làm bất kỳ việc gì.

## 1. Bối cảnh dự án

- **App:** MGA App (Fanplus / RingoJam), app fan chính thức của Mrs. GREEN APPLE. Khách hàng Nhật. Công ty: NTQ Solution. Người làm: Linh (UX/UI, design engineer).
- **Tính năng:** live nhiều người phát (multi-host) trên Amazon IVS Real-Time. Nghệ sĩ phát cùng nhau; fan xem **một video ghép do máy chủ dựng**; nghệ sĩ có thể mời fan lên sân khấu.
- **Tài liệu gốc** (thư mục `sources/`): SRS Android v2.17.0 (`SRS__4_.md`), test case iOS 2.0.0 và Android 1.2.0.
- **Thành viên:** 大森元貴 (Motoki), 若井滉斗 (Hiloto, cách viết chính thức của nhóm), 藤澤涼架 (Ryoka). Ảnh chính thức (đã được cấp phép) ở `sources/member-photos/` (600 × 800; cần bản lớn hơn từ 1200 × 1600 để nét trên màn retina).
- **Nhân vật chính của kịch bản: 若井滉斗 (Hiloto).** Phía nghệ sĩ, người cầm máy là Hiloto; phía fan, Hiloto ở ô lớn, đứng đầu hàng tên và là người gửi lời mời.

## 2. Quy tắc làm việc (bắt buộc)

1. **HTML prototype là nguồn sự thật.** Sửa HTML trước, Linh duyệt (“duyệt”), rồi mới đồng bộ Figma. Không đồng bộ Figma khi chưa được duyệt.
2. **Không bao giờ ghi đè file.** Mỗi lần sửa lưu file mới có hậu tố phiên bản, ví dụ `mga-live-prototype_v1.67_ten-thay-doi.html`, và ghi 1 dòng changelog trong câu trả lời, dạng “v1.67: …”. Ghi thêm một dòng vào nhật ký trong prototype (trang F2, mảng `R` trong mã, có cột tiếng Việt và tiếng Nhật).
3. **Không dùng dấu gạch ngang dài (em dash)** ở bất kỳ đâu; thay bằng dấu phẩy, ngoặc, hai chấm hoặc tách câu.
4. **Icon: Lucide** theo preset b2pjIZwOW (từ v1.96, Linh chốt). Không tự vẽ, không dùng emoji làm icon. Quy tắc cũ “chỉ dùng [HL] Icons” đã hết hiệu lực cho MGA.
5. **App không có dark mode.** Trong phiên live, nền và điều khiển dùng tông tối; popup, sheet, toast, hộp thoại hệ điều hành, bàn phím vẫn sáng (chi tiết ở file 01).
6. **Không sửa [HL] Design System** trong việc của MGA; thiếu gì thì ghi vào danh sách tồn.
7. **Trả lời bằng tiếng Việt**, giải thích rõ, có bảng trước và sau khi phù hợp. Bản nháp tiếng Anh viết cho Linh luôn kèm bản dịch tiếng Việt ngay dưới.
8. **Ba ngôn ngữ trong prototype:**
   - Chế độ 日本語: toàn bộ trang tiếng Nhật (thanh bên, ghi chú, tóm tắt, tài liệu).
   - Chế độ English: màn app tiếng Anh, còn lại tiếng Việt.
   - Mỗi case cần đủ: tiêu đề VI và JA, tóm tắt `j.ja` / `j.en` / `j.vi`, hướng dẫn thử VI và JA, ghi chú VI và JA (`JA_TXT[id.nX]`).
9. **Kiểm tra trước mỗi lần publish (phải đạt hết):**
   - `layout_check.py` (bố cục 5 cỡ màn × dọc/ngang × iPhone/Android): `CSS OK`, `ICON OK`.
   - `status_band_check.py`: `STATUS BAND SEAM: OK`. Lỗi dải tối dưới thanh trạng thái Linh đã nhắc nhiều lần, **không được để lặp lại**.
   - Quét ngôn ngữ (`lang_scan.py`): chế độ 日本語 không còn chữ tiếng Việt.
   - Chụp màn bằng Playwright và xem bằng mắt trước khi báo xong.
   - Từ v1.98: thêm các kiểm tra ở mục 5 của file 01 (đối chiếu mã gốc Luma, 5 chuẩn mobile, bấm thử vùng 44 pt).
10. **Ảnh:** không phóng to ảnh nguồn; cắt trên điểm ảnh gốc, nén chất lượng cao hoặc không mất dữ liệu.
11. **Bẫy kỹ thuật đã gặp:**
    - Chèn ghi chú bằng tìm `n:[` sẽ khớp nhầm vào `en:[`. Luôn neo `\n   n:[`.
    - Sau khi chèn chữ vào file, phải tìm lại vị trí `JA_TXT` (vị trí cũ bị lệch).
    - Class `.st` trùng với trang bản đồ luồng.
    - Xoá CSS bằng regex có thể cắt cụt khối `@media`.
12. **Khi Linh gửi ảnh chụp:** xem kỹ, tìm nguyên nhân gốc, sửa mọi màn và vai trò liên quan (không chỉ màn trong ảnh), rồi đề xuất thêm theo cách các app lớn làm (nói rõ khi không chắc chắn).

## 3. Trạng thái hiện tại

- **Từ 14/12/2026:** trạng thái mới nhất (v1.96 đến v2.04, preset Luma b2pjIZwOW, bản đang ở link chung) ở file `01_UI_DIEN_THOAI_THEO_KIT.md`. Mục này giữ lịch sử đến v1.95.
- **Prototype đến 09/12/2026:** `mga-live-multihost_v1.88_sua-f1-f4.html`. Artifact mới: https://claude.ai/artifact/WNXPMSPSoWyP6RHD2XXx1g (sửa nhỏ thì cập nhật artifact này). Artifact cũ ở tài khoản công ty (Givr8GQxXsQpDt3fxignWd) không còn dùng.
- **Sau bàn giao (23/11/2026):** v1.67 mặc định ẩn mô tả, bỏ Vừa màn/1:1 và Trình chiếu; v1.68 logo MGA (thanh bên, thẻ OGP D18, icon tab); v1.69 menu bình luận phẳng (bỏ tiêu đề nhóm Comment/Author, ステージに招待する lên đầu, ẩn có 元に戻す 5 giây); v1.70 làm lại chia sẻ ảnh, video theo mô hình ô của nghệ sĩ; v1.71 sửa lỗi replaceState trong khung xem trước; v1.72 đến v1.74 nút Chụp màn hình (phím S, chỉ màn hình, tự sao chép, Tải về qua quyền downloads của artifact; phản hồi ✓ ngay trên nút); v1.75 phạm vi phase 1 theo feedback khách (xem mục Phase 1 bên dưới); v1.76 màn chuẩn bị bỏ thumbnail và dòng người đang phát; v1.77 bỏ chia sẻ link; v1.78, v1.79 chọn phase ở đầu thanh bên; v1.80 bỏ nhãn tím, cam ở Phase 2; v1.81 bỏ thẻ Upcoming ở Phase 1 (giữ ON AIR); v1.82 D7 thành hộp thoại (bấm thẻ chưa có người phát thì hiện popup, không vào màn chi tiết; bản màn đầy đủ ở P23); v1.83 NG word ở Phase 1 lọc im lặng (bỏ D15); v1.84 Phase 1 ẩn tên mọi host (nghệ sĩ và fan lên sân khấu) ở mọi chỗ; v1.85 thêm lại thẻ Pre-tour Talk (ツアー直前トーク) vào danh sách live Phase 1, không có nhãn 配信予定 (Phase 2 vẫn có nhãn); v1.86 A6 bỏ khung camera nhỏ “Only you / 自分だけに表示”, chỉ tập trung vào ô video chờ (cả hai phase).
- **v1.87 (09/12/2026, Linh đã duyệt, đã ghi lên link chung; bản thử riêng https://claude.ai/artifact/KfrVVvwpiH7tS3G5x5PVRF):** `mga-live-multihost_v1.87_kit-v3.html`. Phần trình bày chuyển sang HL kit v3 (Basecoat 1.4.3 Rhea, Tailwind 4.3.5, Lucide 1.88.0, Inter; nay đã thay bằng kit v6 Luma): Sidebar (dưới md thành ngăn trượt), Dropdown Menu chọn phase, Toggle Group, Toggle, Popover chụp màn hình, Card, Alert, Badge, Table; màu token, có giao diện tối; bo góc đồng tâm 28/12/16. Màn hình app trong điện thoại lúc đó giữ nguyên (icon [HL]; từ v1.96 đã dựng lại bằng kit và Lucide). Class trong điện thoại trùng Basecoat đã đổi tiền tố `m-`: `m-kbd`, `m-toast`, `m-tabs`, `m-badge`, `m-sheet`, `m-dark`; reset nút chỉ áp trong `#phone`. Script kiểm tra trong skill cần thư viện kit (chặn route trả file cục bộ) và `keyboard_check.py` phải đổi `.kbd` thành `.m-kbd`.
- **v1.88:** F4 bỏ cặp C6 · D2, cặp đầu là C2 · D4 (còn 6 cặp); F1 cập nhật các dòng cũ theo Phase 1 hiện tại (tên trên ô, ai được lên sân khấu, màn chuẩn bị, xuống nền, kết thúc, lưu buổi live, chọn phase ở đầu thanh bên) và ghi rõ phần Phase 2; nút dải case (A2–A5) mở case đầu dải.
- **v1.89:** ghi chú rung ở A8, D2: Phase 1 không rung khi bình luận có từ cấm (lọc im lặng), Phase 2 rung cùng P19.
- **v1.90 đến v1.94:** v1.90 bỏ số case trong menu phase; v1.91 điện thoại căn giữa dọc dưới thanh công cụ; v1.92 cụm điện thoại + mô tả căn giữa ngang; v1.93 thử khung thật trên A9; v1.94 mọi màn iPhone (dọc, ngang) dùng khung Apple iPhone 16 Black (Apple Product Bezels), component `.device-iphone` (biến CSS theo pt: thân 453 × 912, màn hình tại 30,30, 393 × 852, cắt góc 54pt, Dynamic Island 134,33/11,33, 124,33 × 36,67), ảnh WebP @2x 30KB mỗi hướng, nội dung 288 × 624,4 css px (393 × 852 pt), thanh trạng thái tránh Dynamic Island; Android giữ khung CSS. Sửa nút mic D5/D6/D13 bị cắt 3px.
- **v1.95:** mọi màn Android (dọc, ngang) dùng khung Pixel 8 thật từ device art của Android Studio (repo JetBrains/android, `artwork/resources/device-art-resources/pixel_8`, Apache 2.0), component `.device-android`; hai khung dùng chung cấu trúc `.device-real` (khung trên, nội dung dưới, lớp lót đen). Pixel 8: ảnh 1187 × 2513, màn hình tại 49,55, 1080 × 2400 px (411,4 × 914,3 dp), góc khoảng 88 (cắt nội dung 84), lỗ camera 508,33 trong màn hình, đường kính 65. Màn ngang xoay khung 90 độ. Nội dung Android 288 × 640 css px; ảnh chụp màn hình Android 1080 × 2400.
- **Chờ xác nhận BE:** stage participant có trả vai trò (khách/nghệ sĩ) không. Nếu không, Phase 1 phải bỏ cả nhãn GUEST lẫn thao tác chạm ô khách (C3: tắt mic, mời rời) vì cùng phụ thuộc thông tin này.
- **Link artifact đang để công khai** (bất kỳ ai có link) và đã gửi cho đồng nghiệp; mọi bản cập nhật publish lên đúng link này.
- **Số case:** 71 case (v1.75 đến v1.77: C1, C6 chuyển sang P16, P17; thêm P12 đến P22; D18 thành P22, D19 bỏ) và 4 trang tài liệu (F1 quyết định, F2 nhật ký, F3 bản đồ luồng, F4 hai máy cạnh nhau). Từ v1.99 có thêm D22, D23, E8, P24, P25, P26 (77 case).
- **Công cụ trong prototype:** đổi ngôn ngữ, dọc/ngang, iPhone/Android, hiện/ẩn mô tả (mặc định ẩn), chạy lại, tìm case. Đã bỏ vừa màn/1:1 (luôn vừa màn) và trình chiếu (v1.67). Script `layout_check.py` trong skill còn bấm nút Trình chiếu: cần bỏ vòng `pres=True` khi chạy.

### Danh sách case
- **Nghệ sĩ phát**: A1 Danh sách live; A2 Chuẩn bị: mặc định; A3 Chuẩn bị: tắt camera (音声配信); A4 Chuẩn bị: chọn video chờ; A5 Chuẩn bị: thiếu quyền camera, mic; A6 Lên sóng bằng video chờ; A7 Đang phát: 1 người; A8 Đang phát: 4 người; A9 Đang phát: 7 người, có khách; A10 Đang phát: 10 người; A11 Người phát xuống nền; A12 Kết thúc phát và tổng kết; A13 Nghệ sĩ khác rời buổi live; A14 Nghệ sĩ khác bắt đầu phát; A15 Không nhận được hình của người phát; A16 Đang phát: đủ 12 người (tối đa); A17 Chia sẻ ảnh, video: chọn từ thư viện; A18 Chia sẻ ảnh, video: xem trước; A19 Đang chia sẻ video (người chia sẻ); A20 Nghệ sĩ khác đang chia sẻ
- **Nghệ sĩ chỉ xem**: B1 Xem trực tiếp các người phát; B2 Chưa có người phát; B3 Xem khi sân khấu đã đủ 12 người
- **Mời fan lên sân khấu**: C2 Mời từ bình luận; C3 Quản lý khách trên sân khấu; C4 Fan từ chối hoặc không trả lời; C5 Khách tự rời sân khấu (C1, C6 đã chuyển sang P16, P17)
- **Fan**: D1 Danh sách live (fan); D2 Xem hình ghép và bình luận; D4 Nhận lời mời; D5 Đang trên sân khấu; D6 Bị nghệ sĩ tắt mic; D7 Chưa có người phát; D8 Buổi live kết thúc; D11 Đang vào phòng (tải); D12 Video bị dừng để tải; D13 Bị mời rời sân khấu (phía fan); D14 Được mời nhưng chưa cấp quyền camera; D16 Bình luận mới khi đang đọc bình luận cũ; D17 Đang gõ bình luận (bàn phím mở); D21 Fan xem khi nghệ sĩ chia sẻ
- **Lỗi và kết nối**: E1 Mất kết nối tạm thời; E2 Mất kết nối hẳn; E3 Lỗi khi lên sóng; E4 App bản cũ; E5 Không đọc được video chờ; E6 Mạng yếu; E7 File không chia sẻ được
- **Đề xuất thêm (phase sau)**: P1 Slow mode: nghệ sĩ bật; P2 Slow mode: phía fan; P3 Đuổi fan khỏi live: phía nghệ sĩ; P4 Đuổi fan khỏi live: phía fan; P5 Chặn fan; P6 Fan báo cáo bình luận; P7 Nghệ sĩ nhận và duyệt yêu cầu lên sân khấu; P8 Xin lên sân khấu; P9 Nghệ sĩ tắt nhận yêu cầu khi fan đang chờ; P10 Xem khi sân khấu đã đủ 12 người; P11 Nội dung chia sẻ hiện to; P12 Avatar và số người trên thẻ live; P13 Tên host khác (ô video, thông báo, hàng tên phía fan); P14 Đếm thời lượng phát; P15 Màn tổng kết; P16 Bảng 参加者: danh sách người xem; P17 Tìm người xem; P18 Báo khi có chỗ; P19 Lý do NG word; P20 Trang buổi live đã kết thúc; P21 Màn chuẩn bị: đổi thumbnail và dòng người đang phát; P22 Chia sẻ buổi live
- **Quyết định**: F1 Các quyết định đã chốt; F2 Nhật ký thay đổi; F3 Bản đồ luồng; F4 Hai máy cạnh nhau

### Phase 1: chỉ làm phần không cần BE (khách chốt 09/12/2026, v1.75)
Khách gửi danh sách 8 mục cần BE (file "Loại bỏ.xlsx", sheet Function list). Các mục này rời luồng chính, chuyển sang tab Đề xuất thêm (phase sau); luồng chính dùng phương án không cần BE:

| Mục khách | Cần BE | Luồng chính (phase 1) | Phase sau |
|---|---|---|---|
| 001 | publishers, publisher_count trong v2/artist_live_list | Thẻ ON AIR không avatar, không "N人が出演中" (A1, D1); phía fan bỏ hàng tên 出演中, lưới đưa lên | P12 |
| 002 | attributes.nickname trong ivs-stage/get-token | Không hiện tên bất kỳ host nào (nghệ sĩ và fan lên sân khấu, v1.84): ô của mình "あなた"; khách chỉ có nhãn GUEST; ô tắt camera (kể cả màn chuẩn bị) chỉ icon camera tắt; bảng thao tác khách chỉ GUEST; thông báo ghi "アーティスト"/"ゲスト" thay tên; lời mời phía fan "ステージに招待されました" không tên, không ảnh người mời | P13 |
| 003 | time_start_stage | Chip cạnh END ghi "LIVE", không đếm giờ (cả màn nghệ sĩ xem) | P14 |
| 004 | API live_summary | END xác nhận xong về danh sách live, thông báo 配信を終了しました (A12) | P15 |
| 005 | live_audience (danh sách người xem, tổng) | Không có bảng 参加者 và nút 参加者; chip ステージ x/12 chỉ hiển thị; mời từ bình luận (C2), quản lý khách bằng chạm ô (C3) | P16, P17 |
| 006 | stage_slot_notify, push | B3: nút 配信に参加 khoá kèm lý do, tự mở khi có chỗ | P18 |
| 007 | lý do NG_WORD | BE lọc sau khi gửi: bình luận dính từ cấm không hiện lên khung chat, không báo gì cho người gửi (ô nhập xoá như gửi bình thường); bỏ D15 (v1.83) | P19 (nằm sau D14 ở Phase 2) |
| 008 | v2/live status ended | D19: hộp thoại "このライブは視聴できません", OK về danh sách | P20 |
| Thêm 09/12 (Linh) | Lưu thumbnail; danh sách người phát kèm tên | Màn chuẩn bị (A2 đến A5, E3, E5) bỏ dòng thumbnail và dòng "N人が配信中: …"; giữ video chờ (lấy từ máy) | P21 |
| Thêm 09/12 (Linh) | Link /live, deeplink, OGP (mục 020) | Bỏ nút chia sẻ và bảng chia sẻ ở mọi vai trò, dọc và ngang; D18 và D19 rời luồng chính; nút 写真・動画 giữ nguyên | P22 (cùng P20) |

**Chọn phase (v1.78, v1.79):** bấm vào đầu thanh bên (dòng 1 đậm "Phase 1/2", dòng 2 nhạt "MGA Live multi-host", icon chevron-expand-y) để mở menu chọn Phase 1 / Phase 2 (lưu localStorage `mgaPhase`). Phase 1: các nhóm luồng chính, ẩn nhóm Đề xuất thêm (49 case). Phase 2: cùng các nhóm, mọi màn chạy ở chế độ nâng cấp (`S.p2=true`); `P2SWAP` thay A1→P12, A2→P21, A7→P14, A12→P15, A14→P13, B3→P18, D7→P23; `P2BEFORE`/`P2AFTER` xếp P1 đến P11, P16, P17, P19 (sau D14), P20, P22 vào đúng nhóm (từ v1.80 không còn nhãn Nâng cấp/Mới); ghi chú bắt đầu bằng "Phase 1" tự ẩn ở Phase 2; mở link case P thì tự sang Phase 2 (64 case). Khi thêm case đề xuất mới phải thêm vào một trong ba bảng này.

Cách làm trong code: `S.p2` bật cho mọi case có id bắt đầu bằng `p` (đặt trong loadCase); các chỗ cần BE đều rẽ nhánh theo `S.p2`. Mỗi case P12 đến P20 có ghi chú đầu tiên ghi rõ API cần có.

### Các quyết định chính (đã chốt với Linh hoặc khách)
- **Mời fan:** chỉ nghệ sĩ mời. Phase 1: chỉ từ bình luận (C2). Mời từ danh sách người xem (P16, P17) làm ở phase sau. Fan xin lên sân khấu: làm sau (tab Đề xuất, P7 đến P10).
- **Giới hạn sân khấu:** chỉ một giới hạn chung 12 người (nghệ sĩ và fan). Bỏ giới hạn 4 khách và 2 chỗ giữ cho nghệ sĩ. Còn 1 hoặc 2 chỗ: nhãn “あと1人”. Đủ 12 (tính cả người đang được mời): thông báo hết chỗ, khoá nút mời (cả trong menu bình luận).
- **Bảng 参加者 (phase sau, P16):** 2 tab (出演中, 視聴者). Tab 視聴者 có ô tìm theo tên, xếp theo thời gian vào phòng (mới nhất ở trên, đúng thứ tự BE trả về), mục “招待中” cho người đang được mời.
- **Bình luận:**
  - Có: lọc NG word (BE có sẵn), ẩn bình luận (nghệ sĩ ẩn bình luận của fan).
  - **Ghim chỉ bình luận của chính nghệ sĩ:** nút ghim cạnh nút gửi khi đang gõ, hoặc chạm bình luận của mình. Chỉ 1 ghim, chạm khung ghim để bỏ.
  - **Fan chạm bình luận không mở gì.**
  - Bỏ thả tim. Bỏ slow mode, đuổi, chặn (sang tab Đề xuất).
  - Nút gửi chỉ hiện khi đã có chữ; khi gõ chỉ còn ô nhập và nút gửi; tối đa 100 ký tự (đề xuất).
  - Mép trên danh sách bình luận mờ dần.
- **Menu bình luận (v1.69):** bình luận ở đầu bảng, rồi danh sách phẳng không tiêu đề nhóm: ステージに招待する trước, コメントを非表示 sau; giải thích "người gửi vẫn thấy" nằm trong thông báo sau khi ẩn, có 元に戻す 5 giây. Thao tác đỏ ở tab Đề xuất tách bằng đường kẻ.
- **Bố cục:**
  - Màn fan giống màn nghệ sĩ: nền tối, lưới đều khung dọc (đề xuất BE đổi cấu hình hình ghép IVS sang lưới dọc).
  - Fan trên sân khấu cùng bố cục nghệ sĩ (退出 ở vị trí END).
  - Màn ngang thống nhất: sân khấu trái, khung bình luận cố định phải.
  - Ô video là hình vuông 1:1.
- **Chia sẻ:**
  - Phase 1 không có chia sẻ link (v1.77); bản đầy đủ ở P22. Khi làm lại: nút chia sẻ ở hàng dưới mọi vai trò.
  - Bảng chia sẻ có 2 nút: リンクをコピー, ほかのアプリ (menu của hệ điều hành); đóng bằng ×.
- **Chia sẻ ảnh, video từ thư viện (A17 đến A20, D21, E7; v1.70, Linh duyệt theo cách app đang làm và nâng cấp):** chỉ nghệ sĩ; mỗi lần 1 thứ; có xem trước. Giai đoạn 1: nội dung thay camera trong ô của người chia sẻ, lưới giữ nguyên, hiện trọn không cắt (nền mờ); ô của mình hiện đúng thứ fan thấy với nhãn 共有中 và thời gian; thanh điều khiển trên bình luận (変更 đổi không cần dừng, 停止 không hỏi lại); video phát lặp tới khi dừng, không giới hạn thời lượng; video có tiếng thì mic tắt và khoá (báo trước ở màn xem trước), tắt tiếng video thì giữ mic (chờ dev xác nhận); fan thấy nhãn 共有中 cạnh tên ở hàng 出演中; E7 chỉ còn lỗi định dạng, dung lượng; các case chia sẻ chỉ bản dọc (màn ngang làm sau). Giai đoạn 2 (P11, tab Đề xuất): nội dung hiện to qua featured slot của IVS. Tạm giữ mỗi lúc 1 người chia sẻ (A20, chờ khách).
- **Video chờ (ふた絵, EN “Standby video”):** tỉ lệ 1:1; khung ở màn chuẩn bị vuông, rộng bằng thumbnail.
- **Thumbnail:** vận hành đặt trên CMS; đổi ở màn chuẩn bị để phase sau (P21).
- **Đã bỏ hẳn:** số đếm tim và thả tim, số fan đang chờ, nhận thông báo khi live bắt đầu, hộp thoại xác nhận bật camera (UI-30), chip マルチ配信, câu đồng ý quy định phát sóng (nút đổi thành 参加する).
- **Khác:**
  - ON AIR có chấm xanh toả sóng.
  - Nhãn “● ステージ参加中” thay banner.
  - Bàn phím hệ điều hành mô phỏng.
  - Chế độ phóng to có dải cuộn.
  - Danh sách live không còn badge.

## 4. Việc dang dở và chờ phản hồi

### 4.1 Đồng bộ Figma (chưa làm từ v1.8 đến v1.66)
- File Figma: “MGA Live multi-host”, fileKey `rJftj3mnYYh99tKvBdRb0N` (https://www.figma.com/design/rJftj3mnYYh99tKvBdRb0N), dựng bằng [HL] Design System (fileKey `RCHSdihNFoRAU45jXRv6Jd`). Khi đồng bộ lại: giao diện phải theo preset b2pjIZwOW (Luma Green, Lucide), không theo [HL].
- Trạng thái Figma đang ở mức prototype v1.7.2.
- **Từ v3.22 (22/12/2026)**: khách bình luận ở file mới `QRoTZ53FvvTX0rFBnKJex5`, dựng từ bản Next.js; xem `docs/07_FIGMA_SYNC.md`. File cũ giữ nguyên để tham khảo.
- Linh nói sẽ đồng bộ một lần khi HTML ổn. **Chỉ làm khi Linh nói “đồng bộ Figma”.** Làm theo skill `mga-live-sync`.
- Mọi thay đổi cần đồng bộ nằm trong nhật ký F2 (v1.8 trở đi).
- Tài liệu quy trình (Claude Doc ở tài khoản cũ) dừng ở v1.7.2; nên tạo lại ở tài khoản mới nếu cần.

### 4.2 Cần khách hoặc team xác nhận
1. Domain thật và tên app hiển thị cho link chia sẻ (đang tạm dùng ringojam.app / RingoJam). Tham số `?s=share`.
2. Câu xin quyền camera, mic trong Info.plist có ổn cho App Store không.
3. Tên EN “Standby video” cho ふた絵.
4. Nút 休憩 (phát lại video chờ giữa buổi): chưa quyết.
5. Tab Đề xuất: P1, P2 slow mode; P3, P4 đuổi khỏi live; P5 chặn fan; P6 fan báo cáo bình luận (lưu ý yêu cầu báo cáo của App Store và Google Play; team nói đã có “report comment”, cần biết fan báo cáo ở đâu); P7 đến P10 fan xin lên sân khấu.
6. Bỏ 2 chỗ giữ cho nghệ sĩ: rủi ro thành viên vào muộn không lên sóng được khi fan đã lấp đầy 12.
7. Chia sẻ ảnh, video (cập nhật v1.70):
   - Tắt tiếng video thì có giữ mic được không (dev).
   - Ngưỡng cho lỗi E7: định dạng, dung lượng, độ phân giải (dev).
   - Nhiều nghệ sĩ chia sẻ cùng lúc hay chỉ 1 người (khách).
   - Người chia sẻ xuống nền hoặc mất mạng: dừng hay chạy tiếp (đề xuất dừng).
   - Giai đoạn 2 (P11): đẩy nội dung như người tham gia riêng với thuộc tính screen-share, featured slot; số luồng mỗi máy, chi phí (BE).
   - Staff dừng chia sẻ từ xa, bản quyền.
8. Hình ghép phía fan: đổi sang lưới đều khung dọc (BE và IVS).
9. API người xem: thứ tự theo thời gian vào phòng, tìm theo tên phía máy chủ, phân trang.
10. Giới hạn 100 ký tự bình luận.
11. Nhiều nghệ sĩ cùng ghim: đề xuất cả phòng 1 ghim, ghi tên người ghim.
12. Bỏ “ẩn bình luận”? Linh từng nhắc “xoá tính năng ẩn comment của fan” trong ý về ghim; đã hiểu là chỉ bỏ ghim, **giữ ẩn**. Cần xác nhận lại.
13. Ảnh gốc lớn hơn của thành viên và ảnh thumbnail chính thức.

### 4.3 Đề xuất của Claude chưa có phản hồi (gợi ý làm khi Linh muốn)
- **Bình luận:** tối đa 2 dòng có “…”; bình luận mới trượt lên; tên nghệ sĩ màu thương hiệu; gom bình luận trùng (cần BE); chữ gợi ý ô nhập theo vai trò; vuốt xuống để đóng bàn phím.
- **Phòng đông người:** đưa người đang nói lên đầu dải; tự phóng to người đang nói (tuỳ chọn); ghim người (spotlight); khách vào với mic tắt; luồng chất lượng thấp cho ô nhỏ; fan chạm “+8” xem đủ tên.
- **Màn ngang:** nút ẩn khung bình luận; tự ẩn hàng trên; bình luận ghim trong khung ngang.
- **Chia sẻ link:** chữ soạn sẵn khác cho nghệ sĩ; `?s=share_artist`; ẩn khung chữ soạn sẵn; mã QR.
- **Ghim:** nhãn “ピン留め中”; ghim tự hết hạn.
- **Người xem:** tìm trong tab yêu cầu (khi làm P7); nhãn hội viên; chạm tên xem bình luận gần nhất.
- **D7 (fan, chưa ai phát):** từ v1.82 là hộp thoại "まだ配信が始まっていません". Còn mở: thẻ vẫn ghi ON AIR trong khi hộp thoại báo chưa phát; muốn khớp cần BE trả trạng thái phát.
- **Chia sẻ ảnh:** chọn nhiều ảnh (để sau).

## 5. Skill và file kèm theo

| Đường dẫn trong gói | Dùng để |
|---|---|
| `prototype/mga-live-prototype_v1.66_near-full.html` | Bản lúc bàn giao (lịch sử). Bản mới nhất: v2.04, xem file 01 |
| `sources/` | SRS, test case iOS và Android, ảnh thành viên |
| `skills/mga-live-sync.skill` | Quy trình HTML sang Figma, script kiểm tra (layout, icon, status band, ngôn ngữ), checklist, bẫy Figma |
| `skills/hl-icons.skill` | Bộ [HL] Icons (không còn dùng cho UI MGA từ v1.96; MGA dùng Lucide) |
| `skills/hl-design-system.skill` | Kiến thức [HL] Design System cho Figma |
| `transcripts/` | Bản ghi đầy đủ các phần hội thoại trước (đọc khi cần chi tiết) |
| `log_v1.12-v1.66.md` | Nhật ký thay đổi chi tiết từng phiên bản |

## 6. Nhật ký thay đổi (mới nhất trước)

Nhật ký từ v1.67 trở đi nằm trong prototype (trang F2). Bảng dưới giữ lịch sử đến v1.66.

| Phiên bản | Ngày | Phạm vi | Sau khi đổi |
|---|---|---|---|
| v1.66 | 21/11/2026 | Bảng 参加者 (C1, C6, A10, A16…) và menu bình luận (C2) | Còn 1 hoặc 2 chỗ: nhãn “あと1人” cạnh ステージ x/12 và dòng phụ ở mục mời trong menu bình luận; đủ 12: mục ステージに招待する trong menu bình luận mờ, không bấm được, kèm lý do |
| v1.65 | 21/11/2026 | A10, A16, C1, C4, C5, C6, P7, P10, bảng quyết định | Chỉ còn một giới hạn 12 người dùng chung; bỏ dòng ゲスト枠 và mọi thông báo liên quan; đủ 12 (tính cả người đang được mời) thì tab 視聴者 có thông báo hết chỗ và nút 招待 bị khoá; A10 đổi thành “Đang phát: 10 người” |
| v1.64 | 21/11/2026 | Mọi màn liên quan yêu cầu lên sân khấu (A7, A9, A10, A16, C1, C4, D2, D17…); D3, D10, D20 chuyển thành P8 đến P10; P7 mới | Luồng chính chỉ còn nghệ sĩ mời, 2 cách: từ bình luận (C2) và từ danh sách người xem có ô tìm (C1, C6). Bảng 参加者 còn 2 tab 出演中, 視聴者; người đang được mời ở mục 招待中. Toàn bộ phần xin lên sân khấu chuyển vào tab Đề xuất thêm: P7 nghệ sĩ duyệt yêu cầu, P8 fan xin lên, P9 tắt nhận yêu cầu khi fan chờ, P10 hết chỗ |
| v1.63 | 21/11/2026 | C1, C6 (tab 視聴者) | Danh sách theo thời gian vào phòng, người mới vào ở trên (新しく入室した順): thứ tự BE trả về sẵn, không cần sắp xếp; tìm người cụ thể bằng ô tìm |
| v1.62 | 21/11/2026 | C1, C6 (tab 視聴者) | Bỏ phân nhóm theo bình luận; danh sách xếp theo tên (A đến Z, あいうえお), nhãn “名前順”; tìm kiếm giữ nguyên |
| v1.61 | 21/11/2026 | C1, C6 (mới): tab 視聴者 trong bảng 参加者 | Ô tìm theo tên cố định trên cùng, lọc ngay khi gõ, tô phần khớp, nút ×; nhóm “最近コメントした人” lên trên; trạng thái không tìm thấy; tab hiện số người xem |
| v1.60 | 21/11/2026 | A17–A20, D21, E7 (mới); hàng dưới màn nghệ sĩ | Tính năng chia sẻ ảnh, video từ thư viện (khách yêu cầu): nút 写真・動画 ở hàng dưới; chọn 1 ảnh hoặc 1 video; xem trước có công tắc tiếng và lời nhắc bản quyền; đang chia sẻ thì nội dung to, người phát thành dải nhỏ, người chia sẻ có tạm dừng, tiếng, 共有を停止; mỗi lúc 1 người chia sẻ; fan thấy hình ghép đổi bố cục; lỗi file quá dài, quá lớn |
| v1.59 | 21/11/2026 | Menu bình luận (C2, A7–A16) và ô nhập của nghệ sĩ | Chỉ ghim bình luận của chính nghệ sĩ: nút ghim cạnh nút gửi khi đang gõ (ピン留めして送信), hoặc chạm bình luận của mình → ピン留めする; chỉ 1 ghim, ghim mới thay ghim cũ; chạm khung ghim để bỏ; menu bình luận của fan còn ẩn và mời lên sân khấu |
| v1.58 | 19/11/2026 | A2–A5, E3, E5 | Nút quay lại thu nhỏ còn 32 px; bỏ icon vòng lặp, chỉ còn chữ |
| v1.57 | 19/11/2026 | Màn chuẩn bị (A2–A5, E3, E5) và ảnh thành viên | Ảnh xem trước toàn màn dùng nguyên ảnh gốc 600 × 800 (không cắt), nén không mất dữ liệu; ảnh ô video cũng nén không mất dữ liệu |
| v1.56 | 19/11/2026 | Thanh công cụ (mọi case) | Nút “Ẩn mô tả / 説明を隠す” trên thanh công cụ: ẩn phần mô tả ở mọi case, điện thoại nằm giữa; bấm lại để hiện; nhớ lựa chọn khi mở lại trang |
| v1.55 | 19/11/2026 | Mọi ô bình luận khi bàn phím mở | Khi bàn phím mở chỉ còn ô nhập (rộng hết hàng) và nút gửi khi đã có chữ; đóng bàn phím thì các nút trở lại |
| v1.54 | 19/11/2026 | Nghệ sĩ phát (A), nghệ sĩ chỉ xem (B), fan xem (D2…), fan trên sân khấu (D5); dọc và ngang | Mọi vai trò có nút chia sẻ ở cùng một chỗ: hàng dưới cạnh ô bình luận (nghệ sĩ: cạnh 参加者); màn ngang: cụm nút góc phải trên. Mở cùng một bảng chia sẻ |
| v1.53 | 19/11/2026 | Mọi danh sách bình luận (nghệ sĩ, fan, dọc, ngang) | Mép trên danh sách mờ dần (khoảng 44 px), bình luận cũ tan dần thay vì bị cắt; bình luận ghim không bị mờ; bình luận của fan không còn nền khi rê chuột |
| v1.52 | 19/11/2026 | E6 (mạng yếu) | Rút gọn: “回線が不安定なため画質を下げています” / “Weak signal: lower quality”, nằm trên 1 dòng |
| v1.51 | 19/11/2026 | B2, D7, D19 | Bỏ tính năng nhận thông báo khi live bắt đầu (không làm): bỏ nút ở D7, D19; B2 chỉ còn “あなたが最初に配信を始められます”; D19 đổi câu phụ thành “次回の配信をお楽しみに” |
| v1.50 | 19/11/2026 | Mọi màn fan xem (D2, D3, D10–D18, D20…) | Bố cục giống màn nghệ sĩ: nền tối, hàng trên, hàng tên người phát, lưới đều khung dọc (12 người vẫn rõ mặt), bình luận và ô nhập ở đáy; màn đang vào phòng cũng theo bố cục này. Đề xuất BE đổi cấu hình hình ghép IVS sang lưới khung dọc |
| v1.49 | 19/11/2026 | B2 (chưa có người phát) | Bỏ số fan đang chờ (không làm chức năng này) |
| v1.48 | 19/11/2026 | A2–A5, E3, E5 (màn chuẩn bị) | Nút quay lại cùng kiểu với cột nút bên phải: tròn 38 px, nền đen mờ, làm mờ ảnh phía sau, viền trắng mảnh |
| v1.47 | 19/11/2026 | A1, D1 (danh sách live) | Bỏ chip Multi-host; nhãn ON AIR nền tối mờ, chấm xanh có hiệu ứng toả sóng (tắt khi máy bật giảm chuyển động) |
| v1.46 | 19/11/2026 | D2 và mọi màn fan; D9 chuyển thành P6 | Fan chạm bình luận không mở gì (fan không được ẩn bình luận của người khác). D9 chuyển vào tab Đề xuất thêm thành P6, chỉ còn 通報する, chờ khách quyết định |
| v1.45 | 18/11/2026 | D4, D14b (lời mời) | Bỏ câu nhắc đồng ý quy định (dư thừa), giữ câu “参加すると、あなたの映像と音声が全視聴者に配信されます。”; nút đổi thành 参加する / Join cho khớp |
| v1.44 | 18/11/2026 | Mọi bảng thao tác (menu bình luận, bảng chọn…) | Bỏ đường kẻ dưới dòng thao tác cuối cùng của mọi bảng |
| v1.43 | 18/11/2026 | C2, D9, P1, P3, P5 (menu bình luận) | Bình luận nằm ngay đầu bảng thao tác (chữ cái đầu tên, tên, nhãn ARTIST/GUEST, nội dung); thao tác chia nhóm “コメント” và “投稿者” (và “ライブ設定” cho slow mode), giống cách YouTube làm |
| v1.42 | 18/11/2026 | D4, D14b (bảng lời mời của fan) | Khung xem trước có huy hiệu mic gạch khi tắt mic; tắt camera hiện icon camera tắt và tên; icon cạnh công tắc đổi theo trạng thái; thêm dòng nhắc phía trên nút đồng ý (ví dụ “マイクOFFで参加します（映像だけが配信されます）”) |
| v1.41 | 18/11/2026 | P3, P5 (menu bình luận) | Icon cùng màu đỏ với chữ |
| v1.40 | 18/11/2026 | C2, D2 và tab mới “Đề xuất thêm” | Theo trao đổi với team: giữ ghim, ẩn bình luận, lọc NG word; slow mode, đuổi fan khỏi live, chặn fan chưa có ở BE nên ẩn khỏi luồng chính và đưa vào tab mới “Đề xuất thêm (chờ khách)” với 5 case P1 đến P5 |
| v1.39 | 18/11/2026 | D5, D6, D13 (fan trên sân khấu, dọc) | Cùng bố cục với màn nghệ sĩ: 退出 ở vị trí END, nhãn ステージ参加中 ở vị trí giờ phát, camera và mic góc phải, hàng số người và lượt xem, bình luận và ô nhập ở đáy |
| v1.38 | 18/11/2026 | Màn ngang: A (nghệ sĩ phát), B (chỉ xem), D2 (fan xem), D5 (fan trên sân khấu) | Một bố cục chung cho mọi vai trò: video hoặc lưới bên trái; khung bình luận cố định bên phải (danh sách, nút hành động chính, ô nhập); hàng trên: điều hướng và trạng thái bên trái, nút điều khiển bên phải |
| v1.37 | 18/11/2026 | A2–A5, E3, E5 | Ô vuông rộng bằng thumbnail 16:9 phía trên (66 px), bỏ chữ 1:1, icon lớn hơn một chút |
| v1.36 | 18/11/2026 | A2, A4, A6 (video chờ) | Video chờ theo ô vuông 1:1: khung ở màn chuẩn bị vuông (chữ 1:1), gợi ý khi chọn video ghi 1:1 và nói rõ video khác tỉ lệ sẽ bị cắt lấy phần giữa; trên sóng video chờ phủ kín ô, không còn dải đen |
| v1.35 | 18/11/2026 | D18 (chia sẻ) | Tiêu đề ライブをシェア và nút × góc phải; 2 nút: リンクをコピー (nút chính, đổi thành コピーしました ngay trên nút) và ほかのアプリ (mở menu chia sẻ của hệ điều hành, có hình minh hoạ iOS và Android); bỏ メッセージで送る và キャンセル |
| v1.34 | 18/11/2026 | Mọi ô bình luận (dọc, ngang) | Nút gửi chỉ hiện khi đã gõ ít nhất 1 ký tự (hiện ra nhẹ); khi trống, ô nhập rộng hết; phím 送信 trên bàn phím mờ khi trống; slow mode hiện số giây đếm ngược ngay trên nút gửi; giới hạn 100 ký tự, hiện bộ đếm từ 80 ký tự; màn ngang có nút gửi |
| v1.33 | 18/11/2026 | Chế độ phóng to (A8–A10, A16, B1, B3) | Viền vẽ vào bên trong ô nên luôn hiện đủ; ô đang xem và đang nói có thêm viền xanh bên trong |
| v1.32 | 18/11/2026 | A8, A9, A10, A16, B1, B3 (chế độ phóng to) | Dải cuộn ngang (kéo, vuốt, lăn chuột), mờ dần ở mép để báo còn người; dải có đủ mọi người, ô đang xem viền trắng và tự cuộn vào giữa tầm nhìn; màn ngang là dải dọc cuộn được |
| v1.31 | 18/11/2026 | A2–A5, E3, E5 | Căn giữa theo chiều dọc: khung 9:16, tiêu đề, mô tả và nút 設定する / 変更する |
| v1.30 | 18/11/2026 | A2, A4, A6 (dòng ふた絵 ở màn chuẩn bị) | Khung dọc 9:16 (khi chưa đặt có chữ 9:16), khớp với video chờ trên sóng; thumbnail vẫn 16:9 |
| v1.29 | 18/11/2026 | A2–A5, E3, E5 và mọi ảnh thành viên | Ảnh giữ nguyên điểm ảnh gốc, không phóng to, nén chất lượng cao; ảnh xem trước tràn kín dưới thanh trạng thái; thêm bài kiểm tra tự động dải trạng thái cho mọi case |
| v1.28 | 17/11/2026 | Tất cả | Đổi nhân vật chính thành 若井滉斗 (Hiloto): phía nghệ sĩ, người dùng chính là Hiloto (ô “あなた”, màn chuẩn bị, bình luận ghim); phía fan, Hiloto ở ô lớn, đứng đầu hàng 出演中 và là người gửi lời mời; 大森元貴, 藤澤涼架 là hai người phát còn lại |
| v1.27 | 17/11/2026 | Tất cả | Kịch bản xoay quanh 藤澤涼架 (Ryoka): phía nghệ sĩ, người dùng chính là Ryoka (ô “あなた”, màn chuẩn bị, bình luận ghim); phía fan, Ryoka ở ô lớn của hình ghép, đứng đầu hàng 出演中 và là người gửi lời mời |
| v1.26 | 17/11/2026 | Tất cả | Ảnh chính thức (đã được cấp phép) cho 大森元貴, 若井滉斗, 藤澤涼架: ảnh ô video (3:4, nửa người) và avatar tròn |
| v1.25 | 17/11/2026 | Tất cả | 3 thành viên Mrs. GREEN APPLE là 3 người phát chính: 大森元貴, 若井滉斗, 藤澤涼架 (EN: Motoki, Hiloto, Ryoka); Motoki ở ô nổi bật của hình ghép; người khác là nghệ sĩ khác, staff, fan. Ảnh vẫn là ảnh tạm, chờ ảnh chính thức |
| v1.24 | 17/11/2026 | A16, B3, D20 (mới) | Case mới: đang phát đủ 12 người (lưới 4 × 3, ステージ 12/12, ゲスト枠 4/4); nghệ sĩ đang xem không vào phát được (nút khoá kèm lý do); fan không xin lên được (nút khoá kèm lý do) |
| v1.23 | 17/11/2026 | D2, D3, D12, D15–D18, màn ngang | Bỏ hẳn tính năng thả tim (tính năng nhỏ nhưng tốn công: gửi, gom, hiển thị cho nghệ sĩ). Ô bình luận rộng hơn |
| v1.22 | 17/11/2026 | D2, D5, các màn fan | Bỏ số đếm; chỉ còn hiệu ứng tim bay lên, vì thả tim chỉ để vui |
| v1.21 | 17/11/2026 | A3, A7–A15 (đang phát) | Bật, tắt camera ngay, không hỏi; có thông báo ngắn カメラをONにしました / カメラをOFFにしました |
| v1.20 | 17/11/2026 | Thanh bên, ghi chú, trang tài liệu | Bỏ nhãn ở thanh bên; 日本語: toàn bộ trang tiếng Nhật; English: màn hình app tiếng Anh, phần trình bày tiếng Việt; sửa ghi chú lỗi thời và đưa ghi chú về đúng chỗ |
| v1.19 | 17/11/2026 | D5, D6, D13, D5L | Nhãn nhỏ “● ステージ参加中” (chấm nhấp nháy, có icon mic khi tắt mic); câu giải thích thành thông báo 4 giây khi vừa lên sân khấu; lưới video rộng hơn |
| v1.18 | 17/11/2026 | B2, D7, D11 (khi chưa có người phát) | Màn chờ dựng bằng giao diện, phủ kín khung: thumbnail chương trình làm mờ, nhãn OFF AIR, tiêu đề lớn; B2 thêm lời mời, số fan đang chờ, tên giờ chương trình, nút 配信を始める |
| v1.17 | 17/11/2026 | C1, C3, C4, A9, A10, C1L | Chỉ hiện ゲスト枠 x/4 bằng 4 chấm (khi đủ, dùng thông báo vàng sẵn có); tổng ghế giữ ở góc phải; bỏ 会員歴…年, dòng yêu cầu chỉ còn thời gian gửi |
| v1.16 | 17/11/2026 | C1, C4, A9, A10, C1L | Thanh 12 ô, mỗi ô một ghế, màu đặc; chú thích ngắn có ô màu và số: アーティスト, ゲスト x/4, アーティスト用, 空き |
| v1.15 | 17/11/2026 | Bàn phím (A7–A15, B1, C5, D2–D18, màn ngang) | Bỏ dòng gợi ý (bàn phím thấp hơn); phím chuyển chế độ theo ngôn ngữ: あいう (JA), 123 (EN) |
| v1.14 | 17/11/2026 | A12 (tổng kết) | Thêm icon [HL] clock và msg; bỏ dòng いいね |
| v1.13 | 17/11/2026 | A7–A15, B1, C, D2–D18, màn ngang | Bàn phím của hệ điều hành hiện khi chạm ô bình luận ở mọi màn (iOS, Android, dọc, ngang): ô nhập và bình luận đẩy lên, phím gõ được, 送信 gửi, chạm ra ngoài hoặc Esc để ẩn |
| v1.12 | 17/11/2026 | A2, A4, A6, B1–B2, C, D | EN “Standby video”, nhãn STANDBY (JA: ふた絵); bỏ chip COVER thừa ở màn chuẩn bị; chỉ nghệ sĩ tạo chương trình hoặc staff mới thấy nút đổi thumbnail |
| v1.11 | 17/11/2026 | A6 | Bỏ nhãn cố định; khi bấm camera hoặc mic lúc đang phát ふた絵, hiện thông báo ngắn nói rõ thay đổi sẽ áp dụng khi chuyển sang camera; EN rút gọn thành “Only you” |
| v1.10 | 17/11/2026 | A2, A4, C1, C2, C3, D4, D9, D18… | Chỉ lớp phủ vừa mở mới chuyển động: action sheet và bottom sheet trượt lên, lớp tối hiện dần, dialog hiện dần; nội dung màn phía sau đứng yên |
| v1.9 | 17/11/2026 | A2–A5, E3, E5 | Bỏ thanh mức âm; nhãn theo trạng thái: chỉ tắt camera = 音声のみ配信, tắt cả hai = カメラ・マイクOFF kèm dòng giải thích, chỉ tắt mic = nhãn マイクOFF：映像のみ配信 trên hình |
| v1.8 | 17/11/2026 | A2–A5, E3, E5 | Hình camera tràn dưới thanh trạng thái (có lớp tối dần để đọc chữ); chỉ hiện nhãn mạng khi yếu; bỏ nền cột điều khiển, giữ nút tròn mờ và chữ có bóng; cho sửa thumbnail (chọn ảnh, về ảnh mặc định, gợi ý 16:9); kéo hoặc chạm thanh nắm để thu gọn bảng còn nút 配信する |
| v1.7.1 | 16/11/2026 | Tất cả | Khôi phục đầy đủ; thêm bước kiểm tra tính toàn vẹn CSS trước mỗi lần publish |
| v1.7 | 16/11/2026 | D18, D19 | Link /live/{mã chương trình}, thẻ xem trước OGP (ảnh, LIVE, tiêu đề, mô tả), chữ soạn sẵn khi chia sẻ; case mới D19 mở link khi buổi live đã kết thúc |
| v1.6 | 16/11/2026 | A2, A4, A6 | Khách chốt ふた絵 cho cả iOS và Android |
| v1.6 | 16/11/2026 | A16 | Bỏ: khách không cần tính năng này |
| v1.6 | 16/11/2026 | D14 | Câu đề xuất cho Info.plist: camera và mic, dùng chung cho nghệ sĩ và fan |
| v1.6 | 16/11/2026 | D4 | Không lưu để xem lại: giữ nguyên câu đồng ý |
| v1.6 | 16/11/2026 | A14 | Đã xác nhận: thêm vào cuối theo thứ tự vào phòng |
| v1.5.1 | 13/11/2026 | Trình chiếu, màn ngang | Trang một cột và căn giữa khi trình chiếu, thu phóng theo cả chiều rộng và chiều cao, nút đổi thành Thoát trình chiếu; màn ngang chừa vùng an toàn cạnh Dynamic Island và lỗ camera |
| v1.5 | 13/11/2026 | Tất cả | Token trong một chỗ: 12 màu app theo tên [HL], thang chữ 8 bậc, 6 bậc bo góc |
| v1.5 | 13/11/2026 | Ô video | Ô nhỏ (dưới 110 px) dùng nhãn nhỏ, ô lớn dùng nhãn lớn hơn; bo góc và khoảng cách thống nhất |
| v1.5 | 13/11/2026 | f4 | Trang Hai máy cạnh nhau: 7 cặp màn nghệ sĩ và fan cùng thời điểm |
| v1.4 | 13/11/2026 | A16, D17, D18, f3 | Case mới: hướng dẫn lần đầu (coach mark 3 bước); bàn phím mở khi gõ bình luận (iOS và Android); chia sẻ buổi live; trang Bản đồ luồng |
| v1.4 | 13/11/2026 | Tất cả | Ô video trượt về chỗ mới khi có người vào hoặc rời, viền đang nói có nhịp; sheet trượt lên và kéo thanh nắm xuống để đóng; dialog, toast có chuyển động vào; thả tim liên tục hiện ×N; tôn trọng giảm chuyển động |
| v1.4 | 13/11/2026 | Công cụ | Chế độ Trình chiếu (← → chuyển case, Esc thoát), ô tìm case ở thanh bên |
| v1.3 | 13/11/2026 | C5, D11–D16 | Case mới: khách tự rời; đang vào phòng (skeleton); video đang tải; fan bị mời rời; xin quyền camera của hệ điều hành; bình luận bị chặn hiện ngay dưới ô; nút bình luận mới khi đang đọc |
| v1.3 | 13/11/2026 | D2, A8 | Ghi chú quay lại hệ thống (Esc mô phỏng) và haptic cho dev |
| v1.3 | 13/11/2026 | Tất cả | Chữ nhỏ nhất 8,5 px (≈11 pt) |
| v1.2 | 13/11/2026 | Tất cả | Khung iPhone (Dynamic Island, viền titan, nút cạnh, thanh Home) và Android (lỗ camera, thanh cử chỉ); nút chọn iPhone / Android; thanh trạng thái theo hệ điều hành |
| v1.1 | 13/11/2026 | A12 | Thêm dòng phụ “ほかのアーティストの配信は続きます。”, nút 配信を終了 màu đỏ (khớp Figma) |
| v1.1 | 13/11/2026 | A14, A15 | Case mới: nghệ sĩ khác bắt đầu phát (FR-09), không nhận được hình (FR-13) |
| v1.1 | 13/11/2026 | A3 | “Turn your camera on? You’ll switch from audio only to video.” |
| v1.1 | 13/11/2026 | B2, D7 | “No live stream right now. Please wait for the next one.” (vẽ lại ảnh chờ EN) |
| v1.1 | 13/11/2026 | A6 | ふた絵映像を配信中 (thống nhất với ふた絵設定; chờ khách xác nhận) |
| v1.1 | 13/11/2026 | Tất cả | Thêm tóm tắt 目的・前提・期待結果・仕様, đổi theo nút 日本語 / English |
| v1.1 | 13/11/2026 | Tất cả | Khung 304 × 659 (đúng tỉ lệ 393 × 852), nút Vừa màn / 1:1, vùng bấm tối thiểu 46 pt |
| v1.1 | 13/11/2026 | Dialog, toast | aria-modal, focus vào nút chính, Esc đóng dialog đóng được, toast đọc bằng trình đọc màn hình |
| v1.1 | 13/11/2026 | A6, A13, C1, C4, D3, E1 | Thêm mục “Diễn biến” trong ghi chú; nút Chạy lại có chữ |
| v1.1 | 13/11/2026 | B2, D8, E2 | Thêm “Thử:” |
| v1.1 | 13/11/2026 | C, D, A9, A10 | Mã tạm NEW-INV, NEW-CMT, NEW-MOD để bổ sung vào SRS |
| v1.0 | 13/11/2026 | Tất cả | Mốc ban đầu, khớp Figma 37 frame |
