# UI điện thoại MGA theo preset shadcn (cập nhật 14/12/2026, v2.04)

Đọc file này TRƯỚC `00_HANDOFF_README.md`. Chỗ nào hai file khác nhau thì theo file này.

**Bản cuối (Linh chốt 14/12/2026):** mọi tài liệu, prototype và UI kit chung của tài khoản dùng **một preset duy nhất: shadcn `b2pjIZwOW`** (Luma, Neutral, Green, Inter, Lucide). Không dùng Blue (`b1aIcEacC`), Rhea, Vega, [HL] Icons.

## 1. Trạng thái

- Link chung (đồng nghiệp xem): https://claude.ai/artifact/WNXPMSPSoWyP6RHD2XXx1g đang là **v2.29** (15/12/2026).
- v1.96: SAI preset (Rhea). Không dùng.
- v1.97 (`mga-live-multihost_v1.97_luma-preset.html`): đúng preset nhưng component lấy từ Basecoat (bản chuyển thể), chưa đối chiếu mã gốc.
- **v1.98** (`mga-live-multihost_v1.98_doi-chieu-ma-goc.html`): đối chiếu từng component với mã gốc shadcn-ui/ui và sửa theo; 0 lệch trên 71 case, iPhone và Android.
- **v1.99** (`mga-live-multihost_v1.99_ux-mobile.html`): rà UX/UI theo Apple HIG, Material 3, WCAG 2.2 và sửa; thêm case D22 (danh sách đang tải), D23 (trống), E8 (mất mạng), đề xuất P24 (thả tim), P25 (cửa sổ nhỏ PiP), P26 (avatar bình luận). 
- **v2.00** (`mga-live-multihost_v2.00_mobile-light-sheet.html`): đạt 5 chuẩn mobile của Linh; popup, sheet, toast, hộp thoại hệ điều hành, bàn phím dùng light trong phiên live; sheet sát mép. 
- **v2.01** (`mga-live-multihost_v2.01_nut-44pt.html`): mọi nút, Toggle, ô nhập, ô tìm, tab nhìn thấy từ 44 pt; nút icon 44×44.
- v2.02 (`mga-live-multihost_v2.02_vega-preset.html`): Vega, do Linh gửi nhầm link preset b2oWHw1HU. **Bỏ, không dùng.**
- **v2.03** (`mga-live-multihost_v2.03_luma-preset.html`): Linh chốt lại **b2pjIZwOW (Luma)**. Bản này = v2.01 + lớp phủ làm mờ 8px (đúng `backdrop-blur-sm` Tailwind v4, trước đặt nhầm 4px) + dòng Item bấm được tối thiểu 44 pt + head kit v6. Đối chiếu mã gốc 0 lệch trên 77 case, iPhone và Android. Đã lên link chung 14/12/2026.
- **v2.04** (`mga-live-multihost_v2.04_ghi-chu-lucide.html`): sửa chân trang ghi chú còn ghi icon [HL] thành "shadcn preset b2pjIZwOW (Luma, Neutral, Green), icon Lucide". Nút 反転 và cửa sổ PiP (P25) rà lại: đúng chuẩn, không cần sửa (báo lỗi trước đó do script đo nhầm). Đã lên link chung 14/12/2026.
- **v2.05** (`mga-live-multihost_v2.05_kich-thuoc-that.html`): điện thoại vẽ ở **kích thước thật, 1 pt = 1 px CSS** (iPhone 393 × 852; Android cùng bề ngang 393), không còn tự phóng to theo cửa sổ, nên mọi màn hình (4K, 1920) như nhau và DevTools đo nút đúng 44 px. Chỉ thu nhỏ khi cửa sổ hẹp hơn máy, và trong khung F4. Head kit v7. Đã lên link chung 14/12/2026.
- **v2.06** (`mga-live-multihost_v2.06_vua-man-hinh.html`): mặc định thu nhỏ máy cho vừa màn hình (không phóng to quá 100%); DevTools vẫn đo nút 44 px vì máy dựng ở kích thước thật và `zoom` không đổi giá trị đo. Nút "Kích thước thật / 実寸" trên thanh công cụ (hiện % đang xem) để xem 100%, nhớ lựa chọn (localStorage `mgaZoom`). Đã lên link chung 14/12/2026.
- **v2.07** (`mga-live-multihost_v2.07_icon-flip.html`): icon đổi camera (反転) dùng Lucide `refresh-ccw` thay `switch-camera`. Đã lên link chung 14/12/2026.
- **v2.08** (`mga-live-multihost_v2.08_nut-tron-dong-bo.html`): mọi nút tròn trên video và màn live tối (quay lại, đổi camera, camera, mic, chia sẻ...) dùng một kiểu: nền đen mờ 40% + blur 16 pt, viền trắng 22%, icon trắng 20 pt, tròn 44 × 44 pt. Bật/tắt nhận biết bằng icon (có gạch khi tắt), không đổi nền. Popup, sheet sáng giữ kit. Đã lên link chung 14/12/2026.
- **v2.09** (`mga-live-multihost_v2.09_bo-song-mic.html`): bỏ biểu tượng sóng âm (mức mic) dưới nút Mic ở màn chuẩn bị. Đã lên link chung 14/12/2026.
- **v2.10** (`mga-live-multihost_v2.10_x-xoa-video-cho.html`): Linh chọn phương án C (so sánh 3 phương án: https://claude.ai/artifact/FoWijQVYAGqRDQbNwi1mr8). Xoá video chờ bằng nút X tròn ở góc ảnh thu nhỏ (nhìn thấy 24 pt, vùng bấm 44 pt), vẫn hỏi xác nhận; 変更する giữ bên phải; bỏ link 解除する. Đã lên link chung 14/12/2026.
- **v2.11** (`mga-live-multihost_v2.11_phan-cap-chu.html`): phân cấp chữ cho mọi màn (xem 3c mục 2); bình luận 15 pt, dòng khoảng 30 pt, hiện tối đa 12 bình luận; bình luận ghim thành thẻ một dòng có icon ghim. Đã lên link chung 14/12/2026.
- **v2.12** (`mga-live-multihost_v2.12_sua-vo-layout.html`): rà vỡ layout toàn bộ 77 case (iPhone, Android, dọc, ngang) bằng script `e212/audit.py` (chữ lệch trong nút, chữ bị cắt, nút cùng hàng lệch, tràn màn). Sửa: OK hộp thoại xin quyền lệch xuống; dòng đầu menu bình luận tràn 16 pt; tiếng Nhật xuống dòng theo cụm từ (`word-break:auto-phrase`, `text-wrap:pretty`, `#phone` có `lang`); hàng tên người phát mờ ở mép phải; nút chính hộp thoại không hiện viền focus khi vừa mở. Đã lên link chung 14/12/2026.
- **v2.13** (`mga-live-multihost_v2.13_nhan-guest-goc-duoi.html`): nhãn GUEST theo phương án A (chọn 14/12 từ trang so sánh https://claude.ai/artifact/K3fHEruwoTieknHUQKJiSV): bỏ khối xanh đặc góc trên, gộp GUEST vào nhãn tối mờ góc dưới bên trái cùng icon mic tắt và あなた (“あなた · GUEST”; phase 2 “tên · GUEST”). Ô hẹp (dưới 110 pt, lưới 4 cột) có tên: tên dòng trên, GUEST dòng dưới, không cắt tên. Khung bình luận dừng cách khung “配信枠がいっぱいです” 8 pt (B3, P18). Đã lên link chung 14/12/2026.
- **v2.14** (`mga-live-multihost_v2.14_x-live-kinh-mo.html`): nút END và nhãn LIVE theo phương án A (so sánh: https://claude.ai/artifact/DeGUDouTwwfnRr7P8GJG4d). Kết thúc phát bằng nút X tròn kính mờ cùng kiểu nút đổi camera, camera, mic (44 pt, vẫn hỏi xác nhận 配信を終了). Nhãn LIVE trên màn live tối nền kính mờ, chỉ chấm nhỏ màu đỏ, cao bằng nhãn bên cạnh. Nhãn ON AIR trên thẻ danh sách (A1, nền sáng) giữ nguyên. Đã lên link chung 14/12/2026.
- **v2.15** (`mga-live-multihost_v2.15_le-dong-bo.html`): thống nhất lề (xem 3c mục 9). Trước đó sheet có tiêu đề 38 pt, nút 32 pt, danh sách 16 pt; màn live 13,6 pt, lưới video 8 pt. Khung lưu ý A18 dùng 14 pt, xuống dòng bình thường. Đo bằng `e215/pad.py` (sheet, hộp thoại) và `e215/pad2.py` (màn hình). Đã lên link chung 14/12/2026.
- **v2.16** (`mga-live-multihost_v2.16_bo-thanh-cuon.html`): sửa lỗi v2.15 làm hiện thanh cuộn ngang trong sheet (dòng danh sách dùng lề âm tràn khỏi vùng cuộn): vùng cuộn của sheet giữ lề 16 pt bằng padding, dòng chạy hết bề ngang nằm trong padding. Chiều ngang: sheet cách mép trên 16 pt (trước bị đẩy xuống 96 pt), sheet 参加者 cao hết màn. Trong điện thoại ẩn thanh cuộn kiểu máy tính (như iOS, Android). Kiểm tra mới bắt buộc: `e216/scroll2.py` (mọi vùng cuộn, 4 chế độ, không được tràn ngang). Đã lên link chung 14/12/2026.
- **v2.17** (`mga-live-multihost_v2.17_bo-icon-mic-mo-ta.html`): A18, dòng 動画の音声も流す: bỏ icon mic ở dòng mô tả (trùng với icon loa đầu dòng), chỉ còn chữ, đỏ khi mic sẽ tắt. Đã lên link chung 14/12/2026.
- **v2.18** (`mga-live-multihost_v2.18_bo-dong-trang-thai.html`): D4, D14 sheet lời mời: bỏ dòng trạng thái khi tắt camera/mic (カメラOFFで参加します...), vì trùng với công tắc, icon và ảnh xem trước, làm sheet nhảy chiều cao. Nguyên tắc: không thêm dòng chữ nhắc lại trạng thái mà công tắc đã thể hiện. Đã lên link chung 14/12/2026.
- **v2.19** (`mga-live-multihost_v2.19_dong-full-ngang.html`): dòng danh sách làm bằng `<button>`/`<label>` co theo chữ, nên công tắc cuối dòng trôi vào trong khi chữ ngắn (A18 tiếng Anh khi tắt; スローモード P1, P3, P5). Sửa: mọi dòng chạy hết bề ngang (width 100%, hoặc 100% + 32 khi dòng tràn lề), phần chữ `flex:1 1 0`, công tắc/nút luôn ở lề phải. Kiểm tra mới bắt buộc: `e218/itemcheck.py` (mọi Item: phần cuối sát lề phải và dòng rộng bằng khung chứa; 77 case, JA và EN, bật và tắt mọi công tắc, iPhone/Android, dọc/ngang). Đã lên link chung 14/12/2026.
- **v2.20** (`mga-live-multihost_v2.20_sidebar-tieng-nhat.html`): chế độ 日本語 còn tiếng Việt ở 6 case thêm từ v1.99 (D22, D23, E8, P24, P25, P26: tên, cách thử, ghi chú chưa có trong `JA_TXT`), ghi chú A3, nhãn đọc màn hình. Đã thêm bản tiếng Nhật. Quy định: thêm case mới phải thêm đủ khoá `JA_TXT` (`id.title`, `id.try`, `id.n0..`, `id.tl0..`). Kiểm tra mới bắt buộc: `e218/langscan.py F ja` (quét chữ hiện và nhãn ẩn ở mọi case và tài liệu, phase 1 và 2; phải 0 dòng). Đã lên link chung 15/12/2026.
- **v2.21** (`mga-live-multihost_v2.21_header-x-lam-moi.html`): thanh tiêu đề LIVE ở màn danh sách (A1, D1, D22, D23, E8) thêm nút X bên trái (thoát về app MGA; prototype hiện toast) và nút làm mới bên phải (tải lại, khung xương, nút mờ khi đang tải). Nút icon ghost 44 pt, icon 20 pt thẳng đường lề 16 pt. Đã lên link chung 15/12/2026.
- **v2.22** (`mga-live-multihost_v2.22_the-live-gon.html`): thẻ live ở màn danh sách bo 16 pt (trước 26), đổ bóng mảnh (viền 1 pt 6% và bóng 1 đến 2 pt 4%). Nhãn ON AIR: nền đỏ đậm `oklch(0.505 0.213 27.518)`, chữ trắng đậm, bóng 0 1 3 đen 30%, tương phản khoảng 5,9:1; cách góc ảnh 8 pt, bo 8 pt (đồng tâm với góc thẻ 16). Đã lên link chung 15/12/2026.
- **v2.23** (`mga-live-multihost_v2.23_anh-the-2.html`): thay ảnh thẻ thứ 2 (ツアー直前トーク, lớp `.ph-thumbup`) bằng ảnh Linh gửi, WebP 960 × 540. Đã lên link chung 15/12/2026.
- **v2.24** (`mga-live-multihost_v2.24_anh-16-9.html`): mọi ảnh thẻ live và khung xương lúc tải theo tỉ lệ 16:9 rộng hết thẻ (361 × 203 pt), trước thẻ 1 cao 199 pt, thẻ 2 cao 164 pt. Đã lên link chung 15/12/2026.
- **v2.25** (`mga-live-multihost_v2.25_vien-chia-se.html`): Linh chọn phương án A (so sánh: https://claude.ai/artifact/N7n8BJL5wufRf31ks3Zau7). Bỏ thẻ 動画を共有中 (96 pt, đè bình luận 28 pt). Khi đang chia sẻ, nút chọn ảnh/video cạnh ô bình luận thành viên kính mờ “■ 00:20 ⌃”, bấm mở sheet 変更 / 共有を停止. Nhãn trên ô video chỉ ghi 共有中 (bỏ thời gian, giống ô của nghệ sĩ khác); thời gian chỉ ở viên. Đã lên link chung 15/12/2026.
- **v2.26** (`mga-live-multihost_v2.26_o-nhap-binh-luan.html`): ô nhập bình luận khi gõ chỉ còn 1 viền (bỏ outline focus chồng lên viền; màn tối viền trắng 40%). Màn xem của fan: bình luận mới (khoảng 2,3 giây) trước đây vẽ lại cả màn làm ô nhập và bàn phím chạy lại hiệu ứng; giờ chỉ cập nhật danh sách bình luận và nút 新着コメント. Đã lên link chung 15/12/2026.
- **v2.27** (`mga-live-multihost_v2.27_ghim-bat.html`): nút ghim cạnh ô bình luận có trạng thái bật: nền trắng, icon ghim đen tô đặc, gợi ý ô nhập “ピン留めするコメントを入力”. Lý do: kiểu nút tròn chung của v2.08 giữ nguyên nền khi bật, mic/camera nhận biết qua icon có gạch nhưng icon ghim không có dạng tắt. Quy tắc: nút bật/tắt nào không có icon dạng tắt thì phải có trạng thái bật bằng nền. Đã lên link chung 15/12/2026.
- **v2.28** (`mga-live-multihost_v2.28_toast-hop-ly.html`): rà toàn bộ toast (xem 3c mục 10). Bỏ 19 toast có kết quả đã hiện trên màn hình. Sự kiện của người khác (nghệ sĩ bắt đầu/kết thúc phát, khách vào/rời sân khấu) chuyển thành dòng hệ thống mờ trong bình luận (`sysMsg`, `.m-sys`). Đã lên link chung 15/12/2026.
- **v2.29** (`mga-live-multihost_v2.29_chip-nguoi.html`): phase 2, chip 1/12 (mở danh sách người tham gia) trước là nút 44 pt nhìn thấy; giờ là chip 20 pt giống chip số người xem (`button.badge.m-chipbtn`), vùng bấm 44 pt vô hình của kit dịch xuống 5 pt để không lấn nút X phía trên (khoảng trống 7,9 pt). Đã lên link chung 15/12/2026.
- **v3.06** (Next.js, 17/12/2026): Linh chọn phương án A (so sánh: https://mga-live-prototype.netlify.app/compare/standby-golive). Bấm 配信する luôn đếm 3, 2, 1 có nút huỷ. Đang phát video chờ là màn live bình thường (bình luận, ô nhập), viên ふた絵 cạnh ô bình luận cùng kiểu viên chia sẻ v2.25, menu カメラに切り替える / ふた絵を変更. Bỏ màn video chờ riêng có nút 配信を開始する. Nguyên tắc: một kiểu màn live duy nhất cho camera, video chờ và chia sẻ.
- **v3.07, v3.08** (17/12/2026): nút カメラロール mở thư viện mô phỏng (trước tự gán). ふた絵 chọn được ảnh hoặc video (Linh chốt: đều lặp lại trong buổi live), thư viện giống A17; thumbnail chỉ ảnh.
- **v3.12** (22/12/2026): Linh chọn phương án A (so sánh: https://mga-live-prototype-beryl.vercel.app/compare/media-controls). ふた絵 và chia sẻ ảnh/video dùng chung component: viên (ảnh tròn nhỏ 24, thời gian, ⌃; màn ngang là nút tròn 44), nhãn trên ô (viên xanh có icon), menu (変更 trước, mục dừng màu đỏ sau). Nguyên tắc: mọi nội dung phát thay camera của mình dùng một kiểu điều khiển; thêm loại mới thì dùng lại `ContentPill`, `MenuHead`, `tagCls`, không chép.
- **v3.15** (22/12/2026): Toàn cảnh luồng, Linh chọn phương án A (so sánh: https://mga-live-prototype-beryl.vercel.app/compare/journey-lines): nhánh xếp dọc ngay dưới màn gốc như cây thư mục, nút mở thành khung tại chỗ. Nguyên tắc dây nối: hai đầu luôn chạm một vật, không cắt, không đè nhau, một màu trung tính; lỗi nhận biết bằng nút, khung và mã màn đỏ, không tô đỏ dây.
- **v3.16** (22/12/2026): Toàn cảnh luồng, màn dẫn vào hoặc đi ra nằm ở luồng khác thì vẽ lại ảnh màn đó ngay tại chỗ (khung nét đứt, ghi thuộc luồng nào, nút Đến), không dùng ô chữ. Nguyên tắc: xem một luồng không phải rời khỏi luồng đó.
- **v3.18** (22/12/2026): màn chi tiết của Toàn cảnh luồng dùng nền đặc (cột bên trắng, vùng ảnh xám), không phủ mờ lên nội dung phía sau; mọi chữ tương phản từ 4,5:1.
- Khung thiết bị: iPhone 16 Black thật (`.device-iphone`), Pixel 8 thật (`.device-android`), chung `.device-real`. Giữ nguyên.

## 2. Chuẩn phải theo

- **Nguồn sự thật = mã gốc shadcn**, không phải Basecoat: kho GitHub `shadcn-ui/ui` (bản dùng: commit c666d3c, 08/12/2026), file `apps/v4/registry/styles/style-luma.css`, `apps/v4/registry/themes.ts` và `apps/v4/registry/bases/base/ui/*.tsx`. Lệnh Get Code (`npx shadcn@latest init --preset b2pjIZwOW`) cần ui.shadcn.com, máy làm việc của Claude bị chặn trang này, nên lấy từ GitHub.
- Chi tiết từng component Luma (số đo gốc, quy đổi, chỗ Basecoat khác): xem `02_SHADCN_LUMA_SOURCE.md`. File `02_SHADCN_VEGA_SOURCE.md` là Vega, không dùng.
- Thực thi bằng skill `hl-artifact-kit` HL KIT HEAD v7 (preset b2pjIZwOW; Basecoat 1.4.3 luma, Tailwind browser 4.3.5, Lucide 1.88.0), cộng khối `phone-kit-src` (các chỗ Basecoat khác mã gốc). Prototype MGA dùng head v6 cộng khối `theme-green` cho ra đúng màu như head v7, đổi sang head v7 ở lần sửa tới.
- Design System "Artifact UI": https://claude.ai/artifact/ULNHUeb58gyH9X63czVaD3 ; trang tham chiếu UI kit: "UI Kit shadcn Luma Green v07" https://claude.ai/artifact/BjMzzGWcuCuFMp8ML46Wpb (thay các trang "Luma v06" Blue và "Rhea v05").

## 3. Quyết định của Linh (14/12/2026)

| Chủ đề | Quyết định |
|---|---|
| Preset MGA | shadcn `b2pjIZwOW` = **Luma**, Neutral, **Green**, chart Green, Inter, Lucide, radius default. Màu green khớp `themes.ts` gốc: primary `oklch(0.527 0.154 150.069)` / tối `oklch(0.448 0.119 151.328)`, primary-foreground `oklch(0.982 0.018 155.826)`, ring trung tính `oklch(0.708 0 0)` / tối `oklch(0.556 0 0)` |
| Bo góc | Công thức shadcn: sm .6, md .8, lg 1, xl 1.4, 2xl 1.8, 3xl 2.2, 4xl 2.6 × radius |
| Nguyên tắc | 100% component, biến thể, cỡ, token như mã gốc. Trong điện thoại (từ v2.05): kích thước thật, `--k: 1`, 1 px CSS = 1 pt; số bố cục cũ viết ở hệ 288 được nhân 393/288 (CSS lúc dựng, inline style qua hàm `SC()` lúc vẽ). Kiểm tra đo bằng px trực tiếp, không quy đổi. Mỗi hàng chỉ một cỡ nút. Vùng chạm 44 pt là vùng vô hình |
| Component | Bật/tắt = Toggle (bo 3xl, viền input); danh sách = Item; sheet = Drawer; thông báo = Toast; tìm kiếm = Input Group; xác nhận = AlertDialog (rộng tối đa 320 pt, tiêu đề 18 pt, 2 nút chia đều); nút xoá dùng `destructive` của Luma (không dùng `destructive-solid`) |
| Icon trong nút/badge | Icon đầu/cuối có `data-icon="inline-start|inline-end"` như mã gốc (gắn tự động), padding phía icon: nút 10, sm/xs 8, lg 12, badge 6 |
| Lớp phủ | Đen 30% + làm mờ 8px (`backdrop-blur-sm`) cho dialog và drawer |
| Ngoại lệ có chủ đích | Drawer giữ nút X đóng (gốc không có); góc đáy drawer đồng tâm với góc màn máy (gốc bo cố định 26). Linh duyệt 14/12. Nút destructive trong điện thoại: chữ đỏ đậm `oklch(0.505 0.213 27.518)` (gốc 3,97:1, nay đạt 4,5:1), nền và hình dạng giữ Luma. Linh duyệt 16/12 (v3.03) |
| Sáng/tối | App chỉ có light mode; phiên live tông tối (`.dark` cục bộ); điện thoại không theo `data-theme` của trang |
| ON AIR / LIVE | Thẻ danh sách: ON AIR đỏ đậm chữ trắng có bóng nhẹ (từ v2.22). Màn live tối (từ v2.14): nhãn LIVE kính mờ, chỉ chấm đỏ; nút kết thúc là X kính mờ |
| UI kit chung | Cùng preset với MGA: `b2pjIZwOW` (Luma, Neutral, Green), HL KIT HEAD v7. Không có biến thể tự chế `destructive-solid` |

## 3b. Chuẩn mobile đã áp dụng (v1.99)

- Chữ và nút trên ảnh hoặc video luôn có lớp chuyển màu tối phía sau; badge trên ảnh đặt trong ngữ cảnh `.dark`.
- Vùng chạm tối thiểu 44 pt bằng vùng vô hình (nút, badge bấm được, tab); dòng bình luận 31 pt (giữ mật độ chat); ô nhập 36 pt theo shadcn.
- Mọi ô video và ô nhập có tên cho trình đọc màn hình; lớp phủ bấm để đóng là trang trí (aria-hidden).
- Danh sách có đủ trạng thái: đang tải (skeleton, kéo để tải lại), trống, mất mạng.
- Thao tác quan trọng có toast xác nhận (mời, từ chối yêu cầu, đuổi, chặn, ẩn...).
- Không đổi các quyết định phase 1: không tên ở ô video, không đếm giờ phát (cần BE).
- Kiểm tra mobile bằng script `mobaudit.py`: phải chia độ phóng của trang (`.phwrap` zoom) khi đổi px sang pt.

## 3c. Chuẩn mobile bắt buộc (Linh chốt 14/12/2026, v2.00)

1. Mọi chỗ bấm nhìn thấy từ 44×44 pt (Linh chốt v2.01): nút, Toggle, ô nhập, ô tìm, tab cao 44 pt; nút icon 44×44. Ngoại lệ có chủ đích (v2.11): dòng bình luận live cao khoảng 30 pt (dòng chảy dày như các app lớn), cả dòng bấm được. Không dùng Badge cho thứ bấm được (dùng Button). Chỉ thanh kéo của sheet được nhỏ hơn về hình (vùng kéo vẫn 44 pt). Kiểm tra bằng bấm thử ở 4 cạnh, 4 góc ô 44×44 quanh tâm mỗi nút (script hit44.py), không chỉ đo kích thước.
2. Phân cấp chữ (Linh duyệt v2.11, theo iOS và các app live lớn): tiêu đề sheet, hộp thoại 17 pt đậm; chữ chính 16 pt (tên mục, nhãn công tắc, tiêu đề toast, câu hỏi hộp thoại không tiêu đề, ô nhập); bình luận live 15 pt, tên đậm cùng dòng; chữ phụ 14 pt (mô tả, cảnh báo, nội dung thông báo, gợi ý); thời gian, số đếm 13 pt; badge 12 pt. Không chữ nào dưới 12 pt, kể cả GUEST trong ô video hẹp (v3.03). Avatar: cùng một người luôn cùng một hình (ảnh nếu có, chữ cái đầu màu chữ chính nếu không), v3.03.
3. Popup có 2 nút thì chia đều một hàng.
4. Toast hiện ở trên cùng (dưới thanh trạng thái).
5. Nút đè lên ảnh hoặc video, và mọi nút tròn trên màn live tối, cùng một kiểu (từ v2.08): nền đen mờ 40%, blur 16 pt, viền trắng 22%, icon trắng 20 pt, tròn 44 × 44 pt; nút bật/tắt chỉ đổi icon, không đổi nền.
6. App chỉ có light mode. Trong phiên live: nền và điều khiển của phiên là dark; popup, sheet, toast, hộp thoại hệ điều hành, bàn phím vẫn light.
7. Sheet đáy sát hai cạnh và đáy màn hình, bo góc trên (radius-4xl), chừa vùng thanh home 34 pt; nội dung cách cạnh 16 pt.
8. Các điểm 1 (cỡ 44 thay cho 36), 5 và 7 là chỗ khác shadcn gốc theo yêu cầu của Linh; mọi chỗ khác vẫn đúng mã gốc Luma.
9. Lề (Linh duyệt v2.15, theo sheet iOS và Material): một đường lề 16 pt từ mép màn hình cho mọi màn và sheet: tiêu đề, nút X (icon thẳng đường 16, vùng bấm 44 lấn ra ngoài), ảnh, video, lưới video live, tab, ô nhập, nút, bình luận, thanh trên màn live. Dòng danh sách thường chạy hết bề ngang, nội dung ở 16 pt. Thẻ, khung có viền (Item muted/outline, Card, Alert) đặt ở 16 pt, nội dung bên trong thêm 16 pt. Hộp thoại giữa màn (AlertDialog 320 pt) giữ đệm 24 pt. Chữ căn giữa (trạng thái trống) và nút không full-width được phép rộng hơn.
10. Toast (Linh duyệt v2.28, theo Material snackbar): chỉ dùng khi người dùng không tự thấy kết quả. Dùng cho: việc người khác làm với mình (bị tắt mic, bị mời rời, nhận yêu cầu, khách từ chối, hết giờ chờ, đóng nhận yêu cầu); lý do một thao tác không có tác dụng (mic bị khoá khi phát âm thanh video, đầy chỗ, người khác đang chia sẻ, chưa cho phép camera); thao tác không để lại dấu vết trên màn (báo cáo, chặn, đuổi, hạn chế, ẩn người dùng, sao chép, ẩn bình luận có nút hoàn tác, gửi lời mời); mic tự tắt/bật khi chia sẻ; kết nối lại; các chỗ prototype thay cho app thật (mở cửa hàng, cài đặt, về trang chủ). Không dùng cho: bật/tắt mà nút đã đổi trạng thái, thay đổi đã hiện trên màn (ghim, ảnh, video chờ, chia sẻ bắt đầu/dừng, rời sân khấu, chuyển màn). Sự kiện của người khác trong buổi live: dòng hệ thống trong bình luận, không dùng toast.

## 4. Giữ nguyên

Nội dung, câu chữ JA/EN, ảnh, dữ liệu mẫu, luồng, logic Phase 1/2, hành vi và animation, danh sách case, thanh điều khiển trang, khung thiết bị.

## 5. Kiểm tra bắt buộc trước khi giao

- **Đối chiếu mã gốc:** script đo mọi nút, toggle, badge, input, input group, tabs, card, item, switch, avatar, alert, dialog, drawer, toast, empty so với `style-luma.css` (quy đổi pt); 0 lệch ở cả iPhone và Android.
- Nút tròn hẳn; trong điện thoại mọi cỡ nút, ô nhập, input group, tab cao 44 pt (quy tắc Linh, thay cho 24/32/36/40 gốc), padding và cỡ chữ giữ theo từng cỡ gốc; badge 20; nút cùng hàng cùng chiều cao. Script: `srccheck_luma44.py`, `std5.py`, `hit44.py`, `clicks.py`.
- Chế độ 日本語 không còn chữ tiếng Việt ở bất kỳ đâu (`langscan.py`).
- Mọi dòng Item: công tắc, nút cuối dòng nằm trên lề phải, dòng rộng bằng khung chứa, đúng ở cả JA và EN, cả bật và tắt (`itemcheck.py`). Kiểm tra bằng mắt luôn chụp cả 2 ngôn ngữ và cả 2 trạng thái.
- Không có vùng nào tràn ngang hoặc hiện thanh cuộn (`scroll2.py`, iPhone và Android, dọc và ngang); không dùng lề âm cho phần tử nằm trong vùng cuộn.
- Không hex/rgb cũ trong điện thoại, không em dash, không còn `i[data-lucide]`, không lỗi console.
- Điện thoại không đổi khi trang sáng/tối; dải trạng thái, tiếng Nhật, bàn phím, bố cục, tràn chữ, bấm mọi control, góc đồng tâm.
