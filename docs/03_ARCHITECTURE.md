# Kiến trúc repo Next.js

Mục tiêu: giữ đúng mọi thứ prototype HTML v2.29 đang làm được, nhưng chia thành component, dữ liệu case tách riêng, có test tự động và link chia sẻ có mật khẩu.

## 1. Prototype cũ hoạt động thế nào (để port cho đúng)

File `legacy/mga-live-multihost_v2.29.html` là một trang một file:

| Phần trong file cũ | Vai trò | Thay bằng |
|---|---|---|
| `S` (object toàn cục) | Trạng thái mô phỏng: vai trò, màn, danh sách host, bình luận, overlay đang mở, mic/cam, chia sẻ, mạng... | Store `zustand` (`src/lib/sim/store.ts`), kiểu TypeScript đầy đủ |
| `A` (object hành động) | Mọi thao tác bấm, gọi qua `data-act="tên"` | Hàm hành động trong store (`src/lib/sim/actions.ts`) |
| `render()`, `scrList()`, `scrPrep()`, `scrLive()`, `scrFanWatch()`... | Vẽ lại toàn bộ điện thoại bằng chuỗi HTML | Component React theo màn (`src/components/phone/screens/*`) |
| `overlay()` switch theo `S.overlay` | Sheet, hộp thoại, menu | Component overlay (`src/components/phone/overlays/*`), đăng ký theo tên |
| `CASES` (mảng) với `set()` và `later()` | Mỗi case dựng trạng thái ban đầu và kịch bản theo thời gian (ví dụ "sau 3 giây Ren rời") | Registry case (`src/cases/*.ts`): `setup(store)` + `timeline: [{at: 3000, run}]` |
| `T` (335 chuỗi app, ja/en) | Chữ trong app | `src/i18n/app.ja.ts`, `app.en.ts` (dữ liệu gốc: `docs/data/i18n-app-strings.json`) |
| `JA_TXT` + tiêu đề, ghi chú VI trong case | Chữ phần trình bày | Trường `vi`/`ja` trong từng case |
| `R` (151 dòng) | Nhật ký F2 | `src/data/changelog.ts` (lịch sử: `docs/CHANGELOG-legacy.md`) |
| `SC()`, hệ 288 | Quy đổi số đo cũ (288 px CSS = 393 pt, nhân 393/288) | Bỏ. Mọi số đo viết thẳng bằng pt = px |
| `<style id="phone-*-2xx">` (nhiều lớp vá) | Các bản sửa chồng lên nhau | Gộp vào token và component, không vá chồng |
| Ảnh base64 trong CSS | Ảnh thành viên, avatar, thumbnail, khung máy | File trong `public/assets/` (đã tách sẵn: `public-assets/`) |

Bẫy đã gặp ở bản cũ (đừng lặp lại trong bản mới):
- Vẽ lại cả màn khi có bình luận mới làm ô nhập, bàn phím chạy lại hiệu ứng (v2.26). Trong React: tách `CommentList` thành component riêng, ô nhập không phụ thuộc mảng bình luận.
- `<button>` không tự kéo hết bề ngang như `<div>` (v2.19): dòng danh sách luôn `w-full`.
- Lề âm trong vùng cuộn sinh thanh cuộn ngang (v2.16): dùng padding của vùng cuộn.
- Vùng bấm 44 pt vô hình lấn sang nút bên cạnh (v2.29): kiểm tra bằng điểm chạm.
- Hiệu ứng `transition` khiến đo bằng đồng hồ giả bị sai: trong test tắt chuyển động (`reducedMotion`).

## 2. Cấu trúc thư mục đề xuất

```
src/
  app/
    layout.tsx                 font Inter + Noto Sans JP, <html lang> theo ngôn ngữ trình bày
    page.tsx                   chuyển tới /case/a1
    case/[id]/page.tsx         khung trình bày: thanh bên, thanh công cụ, điện thoại, ghi chú
    compare/[topic]/page.tsx   trang so sánh phương án (skill mga-compare-options)
    embed/[id]/page.tsx        chỉ điện thoại, dùng trong F4, trang so sánh và màn chi tiết /journey (iframe)
    journey/page.tsx           Toàn cảnh luồng (v3.04, làm lại v3.05 theo ui-journey-review): canvas mọi màn; dữ liệu src/data/journey.ts,
                               bố cục src/lib/journey-layout.ts (cây: nhánh xếp dọc dưới màn gốc, v3.15; phương án B còn ở ?layout=rows), camera src/lib/journey-camera.ts (chạy ngoài React:
                               không đưa vị trí camera vào state, mọi cử chỉ ghi thẳng transform), bảng lệnh JourneyPalette, chi tiết JourneyDetail;
                               ảnh public/journey/<ja|en>/<id>.webp (786 × 1704, phẳng như nút Chụp màn hình: không khung, không bo; v3.10) chụp bằng `pnpm journey:capture` (chạy lại khi giao diện màn đổi)
                               v3.27: dây nối từ đúng phần tử, khoanh ẩn mặc định, ?ring=1 là hiện; cách cũ còn ở ?wires=edge (khai báo src/data/journey-taps.ts, vị trí journey-taps.json
                               đo bằng scripts/journey-taps.mjs: chạy lại cùng lúc với journey:capture), so sánh ở /compare/journey-wires
                               v3.29: phạm vi App hiện tại (?phase=current, mã O1 đến O35): chỉ có ảnh chụp app đang chạy ở public/journey/current/<mã>.jpg, nội dung, luồng và vị trí
                               phần tử ở src/data/journey-current.ts (đo trên ảnh); không có case, không chạy thử, không nằm trong Figma
    api/comments/              Bình luận ghim trên màn /journey (v3.19): route.ts (đọc, viết, xử lý, xoá), access/route.ts (mã nội bộ);
                               logic ở src/lib/comments (store.ts: Postgres, Neon trên Vercel, PGlite trong bộ nhớ khi test; access.ts; client.ts),
                               giao diện CommentParts.tsx, CommentFlow.tsx (dùng chung), JourneyDetail và shell/CaseComments.tsx (trang case, v3.20: ghim lưu dev, or, scene = màn:overlay); v3.21 như Figma: PinPopup là khung cạnh ghim (bám ghim bằng requestAnimationFrame, đặt ngoài vùng zoom), CommentPanel chỉ là danh sách, cảm xúc ở bảng mga_comment_reactions, đã đọc ở localStorage mgaCommentSeen; điều kiện bật và biến môi trường ở docs/05
  components/
    ui/                        component shadcn (sinh bằng CLI, không sửa tay trừ khi cần)
    shell/                     Sidebar, PhaseSwitcher, Toolbar, NotesPanel, CaseSearch
    device/                    DeviceFrame (iPhone 16, Pixel 8; dọc/ngang; kích thước thật/vừa màn), StatusBar, HomeIndicator, Keyboard
    phone/
      screens/                 ListScreen, PrepScreen, LiveScreen, FanWatchScreen, FanStageScreen, SummaryScreen, WaitScreen...
      parts/                   TopBar, GlassButton, StageGrid, Tile, CommentList, CommentRow, SystemRow, CommentInput, SharePill, PinBox...
      overlays/                Sheet (edge to edge), AlertDialog, ActionMenu, CommentMenu, ShareMenu, InviteSheet, Participants...
      feedback/                Toast (trên cùng), Banner
  cases/
    index.ts                   registry: thứ tự, nhóm, phase, P2SWAP / P2BEFORE / P2AFTER
    artist.ts  viewer.ts  invite.ts  fan.ts  errors.ts  proposals.ts  docs.ts
  lib/
    sim/store.ts  sim/actions.ts  sim/timeline.ts  sim/types.ts
    phase.ts                   phase 1/2: S.p2 và các nhánh cần BE
    url-state.ts               ?lang=ja&dev=ios&or=port&phase=1&zoom=fit (link chia sẻ mở đúng trạng thái)
  i18n/
    app.ja.ts  app.en.ts       chữ trong app
    ui.ja.ts   ui.vi.ts        chữ phần trình bày (thanh công cụ, thanh bên)
  data/
    changelog.ts               nhật ký F2 (VI, JA)
  styles/
    globals.css                token shadcn (preset) + lớp `.phone` (luật mobile của Linh)
public/assets/                 ảnh (đã tách sẵn trong public-assets/)
tests/                         Playwright (docs/06)
```

## 3. Mô hình một case

```ts
export const a13: CaseDef = {
  id: 'a13',
  group: 'artist',            // nhóm ở thanh bên
  phase: [1, 2],              // có trong phase nào
  spec: 'FR-12',              // mã SRS
  title: { vi: 'Nghệ sĩ khác rời buổi live', ja: '他のアーティストが配信を終了' },
  summary: { ja: [...], en: [...], vi: [...] },   // mục đích, tiền đề, kết quả mong đợi
  try: { vi: '...', ja: '...' },
  notes: [{ kind: 'n', vi: '...', ja: '...' }],
  orientations: ['port', 'land'],
  setup: (s) => { s.hosts = [art('Ren'), art('Kai'), art('Sho'), me()]; s.screen = 'live'; seedComments(s, 5) },
  timeline: [{ at: 3000, run: (a) => a.hostLeft('Ren') }],
}
```

Dữ liệu gốc của 81 trang nằm ở `docs/data/cases.json` (tóm tắt, ghi chú, diễn biến `tl`, mã spec). Phần `setup` là code: đọc hàm `set()` của case tương ứng trong file cũ để port.

## 4. Điện thoại và luật mobile

- `DeviceFrame` dựng màn hình 393 × 852 pt (iPhone) và 393 × theo tỉ lệ Pixel 8 (Android), dùng ảnh khung trong `public/assets/device-*.webp`.
- Chế độ "vừa màn" (mặc định): thu nhỏ cả khung bằng `zoom` để vừa chiều cao cửa sổ, không phóng to quá 100%. Nút "Kích thước thật / 実寸" bật 100%, nhớ bằng localStorage.
- Luật của Linh viết thành token và class dùng chung trong `.phone`: `--tap: 44px`, thang chữ 17/16/15/14/13/12, lề 16, kính mờ, `GlassButton`, `Sheet` sát mép. Không viết số tay trong từng màn.
- Màn live tối dùng `.dark` cục bộ trên vùng màn; overlay sáng thì không nằm trong `.dark`.

## 5. Thời gian và kịch bản

- Mọi hẹn giờ trong mô phỏng đi qua `timeline.ts` (một bộ hẹn giờ có thể dừng, chạy lại, tua nhanh). Nút "Chạy lại / やり直す" huỷ toàn bộ hẹn giờ cũ rồi chạy `setup` lại.
- Test dùng đồng hồ giả của Playwright; không dùng `setTimeout` rải rác trong component.

## 6. Trang tài liệu F1 đến F4

- F1 quyết định đã chốt, F2 nhật ký (từ `changelog.ts`), F3 bản đồ luồng, F4 hai máy cạnh nhau (2 iframe `/embed/...`). Đọc nội dung trong file cũ (tìm `id:'f1'`...) để port.

## 7. Bảo mật link

- `src/proxy.ts` (cùng cấp `src/app`; Next.js 16 đổi tên `middleware.ts` thành `proxy.ts`; kiểm tra lại tài liệu Next.js đúng phiên bản trong `package.json`) chặn mọi request bằng Basic Auth khi có biến môi trường `SITE_PASSWORD`. Mẫu: `templates/proxy.ts`. Chi tiết và phương án Vercel: docs/05.
