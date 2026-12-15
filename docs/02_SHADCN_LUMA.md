# shadcn Luma: mã gốc, số đo, cách dùng (preset MGA b2pjIZwOW)

Cập nhật 14/12/2026. Linh chốt preset **b2pjIZwOW** cho MGA. Preset này dùng cho cả MGA và UI kit chung của tài khoản (HL KIT HEAD v7). Đây là tài liệu học gốc cho mọi dự án. Thay cho `02_SHADCN_VEGA_SOURCE.md` (Vega, do gửi nhầm link, không dùng).

## 1. Preset là gì, giải mã thế nào

Mã preset là chuỗi mã hoá các lựa chọn trên trang ui.shadcn.com/create. Giải bằng gói npm `shadcn` (`shadcn/preset`, hàm `decodePreset`):

| Mã | style | base | theme | chart | font | icon | radius | menu | accent |
|---|---|---|---|---|---|---|---|---|---|
| **b2pjIZwOW** (MGA và UI kit chung) | luma | neutral | green | green | inter | lucide | default | default | subtle |
| b1aIcEacC (không dùng) | luma | neutral | blue | blue | inter | lucide | default | default | subtle |
| b2oWHw1HU (gửi nhầm) | vega | neutral | green | green | inter | lucide | default | default | subtle |

Get Code trên trang: `npx shadcn@latest init --preset b2pjIZwOW --template next` (dự án mới) hoặc `npx shadcn@latest apply --preset b2pjIZwOW` (dự án có sẵn). Lệnh này tải từ ui.shadcn.com; máy của Claude bị chặn trang đó, nên lấy đúng các file ấy từ GitHub.

## 2. Nguồn sự thật

Kho `shadcn-ui/ui`, commit c666d3c (08/12/2026, mới nhất lúc đọc):

| File | Chứa gì |
|---|---|
| `apps/v4/registry/styles/style-luma.css` | Mọi class `.cn-*` của Luma (`@apply` Tailwind): hình dáng, cỡ, padding, màu từng component. Đây là thứ duy nhất khác giữa các style |
| `apps/v4/registry/themes.ts` | Màu theo theme (green, blue...) và base (neutral). Không phụ thuộc style |
| `apps/v4/app/globals.css` | Thang bo góc: sm .6, md .8, lg 1, xl 1.4, 2xl 1.8, 3xl 2.2, 4xl 2.6 × `--radius` |
| `apps/v4/registry/bases/base/ui/*.tsx` | Cấu trúc HTML, thuộc tính `data-*`, biến thể, cỡ của từng component |

Quy tắc: Basecoat chỉ là bản chuyển thể HTML/CSS; khi Basecoat khác `style-luma.css` thì theo `style-luma.css`.

## 3. Màu (Get Code > Theme, khớp themes.ts)

- `--radius: 0.625rem` (10px).
- Green sáng: primary `oklch(0.527 0.154 150.069)`, primary-foreground `oklch(0.982 0.018 155.826)`. Tối: primary `oklch(0.448 0.119 151.328)`.
- Chart 1 đến 5 (green): `0.871`, `0.723`, `0.627`, `0.527`, `0.448` (độ sáng oklch, cùng tông 150).
- Neutral: ring `oklch(0.708 0 0)` / tối `oklch(0.556 0 0)`; secondary, muted, accent, border, input là xám trung tính.

## 4. Thang bo góc (radius 10px)

| Token | Hệ số | px |
|---|---|---|
| rounded-sm | .6 | 6 |
| rounded-md | .8 | 8 |
| rounded-lg | 1 | 10 |
| rounded-xl | 1.4 | 14 |
| rounded-2xl | 1.8 | 18 |
| rounded-3xl | 2.2 | 22 |
| rounded-4xl | 2.6 | 26 |

Tính cách Luma: **mềm, tròn**. Nút và ô 36px bo 26/22 nên thành viên thuốc (pill). Thẻ, dialog bo 26; danh sách, alert, toast bo 18.

## 5. Số đo từng component (px ở rem 16)

| Component | Luma gốc |
|---|---|
| Button | rounded-4xl (pill). Cỡ: xs h6 px2.5 chữ xs; sm h8 px3; default h9 px3; lg h10 px4. Icon: 24/32/36/40 vuông. Padding phía có icon (`data-icon`): default 10, sm/xs 8, lg 12 |
| Button biến thể | default (primary), secondary, outline (`border-border bg-background`, **không bóng**), ghost, link, destructive (**đỏ nhạt** `bg-destructive/10 text-destructive`). **Không có destructive đặc** |
| Badge | h5, rounded-3xl, px2 (phía icon 1.5) |
| Input | `bg-input/50`, viền trong suốt, h9, rounded-3xl, px3, chữ base (md: sm) |
| Textarea | rounded-2xl, px3 py3 |
| Input Group | h9, rounded-4xl |
| Tabs | list rounded-full p1 h9; trigger rounded-full px3 py1, cao calc(100% - 1px) = 27 |
| Card | rounded-4xl, `ring-foreground/5`, shadow-md, py6 (size sm: py4); header gap 1.5 |
| Item | rounded-2xl. default px4 py3.5 gap3.5; sm px3.5 py3 gap3.5; xs px3 py2.5 gap2.5; media ảnh size10 rounded-xl |
| Alert | rounded-2xl px4 py3 |
| Dialog | rounded-4xl p6 gap6 shadow-xl ring-1; tiêu đề text-base; nút đóng nền secondary |
| AlertDialog | max-w-xs (320); tiêu đề text-lg; footer size sm = 2 cột đều |
| Lớp phủ | `bg-black/30` + `backdrop-blur-sm` (**8px** trong Tailwind v4) |
| Drawer | nội dung có `::before` là thẻ nổi inset-2 rounded-4xl viền shadow-xl; p4; header p4 gap0.5 căn giữa; tay kéo rộng 100px cao 6 |
| Sheet | shadow-xl, header p6 |
| Switch | viền 2, h5 w11; núm h4 w6, dịch calc(100% - 8px) |
| Toggle | rounded-3xl; outline dùng `border-input`; h9 min-w9 px3 |
| Checkbox | rounded-[5px], `bg-input/90` |
| Select trigger | rounded-3xl |
| Dropdown | content rounded-3xl p1.5; item rounded-2xl |
| Popover | rounded-3xl p4 |
| Tooltip | rounded-xl |
| Accordion | rounded-2xl có viền |
| Toast | rounded-2xl |
| Empty | rounded-2xl p12 |
| Skeleton | rounded-2xl |
| Avatar | 32 |
| Kbd | h5.5 rounded-lg |
| Progress | h3 |
| Table | head h12 px3; cell p3 |

## 6. Basecoat 1.4.3 Luma so với gốc (đã đo bằng trình duyệt)

Khớp: nút 36 bo 26 px12 (xs px10, lg px16), badge bo 22, input nền input/50 bo 22 px12, textarea bo 18, input group bo 26, card bo 26 py24 có bóng, item bo 18 và padding 16/14, 14/12, 12/10, alert bo 18, switch 44×20 viền 2, empty bo 18 p48, dialog bo 26 p24, toast bo 18, drawer `::before` inset 8 bo 26, lớp phủ 30% blur 8px, tab list pill p4, header card gap 6, tiêu đề dialog 16.

Khác: **tab trigger cao 30** (gốc 27). Toggle Basecoat làm bằng input gốc trong label (gốc dùng nút `aria-pressed`): giữ markup Basecoat, chỉ chỉnh hình theo gốc.

Không có kích thước cố định bằng px đáng kể (chỉ checkbox 5px, chi tiết bên trong toast, vạch tab line), nên Luma **không cần** sửa tỉ lệ px khi thu nhỏ như Vega.

Kit tự thêm `destructive-solid` ở các bản cũ: Luma gốc không có, **đã bỏ** từ HL KIT HEAD v6 (v7 hiện tại cũng không có). Nút xoá dùng `destructive` (đỏ nhạt).

## 7. Áp vào điện thoại MGA

- Quy đổi: 288 px CSS = 393 pt, `--k: .7328`; mọi token nhân k. Trang phóng `.phwrap` (dọc 0,988, ngang 1,293), khi đo phải chia cho độ phóng; pt = px / 0,7328.
- Quy tắc Linh đè lên gốc: mọi nút, Toggle, ô nhập, input group, tab nhìn thấy 44 pt (nút icon 44×44); Item bấm được tối thiểu 44 pt; chữ nội dung và ô nhập 16 pt; popup 2 nút chia đều; toast ở trên; nút trên video nền kính mờ; phiên live tối nhưng popup, sheet, toast, hộp thoại hệ điều hành, bàn phím sáng; sheet sát mép (`::before` inset 0, chỉ bo 2 góc trên 26).
- Nút 44 bo 4xl 26 > 22 nên vẫn là pill. Góc ô bọc nút pill (PiP) = padding + 22×k để đồng tâm.
- Kiểm tra: `srccheck_luma44.py` (đối chiếu gốc + 44 pt), `std5.py`, `hit44.py` (bấm 4 cạnh, 4 góc ô 44), `clicks.py`, ảnh iPhone, Android, ngang.

## 8. Luma khác Vega ở đâu (để không nhầm lại)

| | Luma | Vega |
|---|---|---|
| Nút | pill (4xl) | bo md 8 |
| Ô nhập | nền xám nhạt, không viền | có viền, bóng xs |
| Card | bo 26, py24, bóng md | bo xl 14 |
| Lớp phủ | 30% + blur 8 | 10% |
| Drawer | thẻ nổi cách mép 8 | sát mép, bo trên xl |
