# MGA Live multi-host prototype

Prototype bấm được (clickable) cho tính năng live nhiều người phát của MGA App (app fan chính thức của Mrs. GREEN APPLE, khách Nhật, NTQ Solution). Người làm: Linh (UX/UI kiêm BA, design engineer). Repo này thay cho prototype HTML một file trước đây (`legacy/mga-live-multihost_v2.29.html`, 3,9 MB, v1.0 đến v2.29).

Đọc theo thứ tự khi bắt đầu một việc mới:
1. File này (luật làm việc).
2. @docs/01_UI_RULES.md (chuẩn giao diện điện thoại, quyết định đã chốt, trạng thái mới nhất). Mục 3c là luật bắt buộc.
3. @docs/03_ARCHITECTURE.md (cấu trúc code).
4. Khi cần: `docs/02_SHADCN_LUMA.md` (số đo component), `docs/cases.md` (81 trang: 77 case và 4 tài liệu), `docs/00_HANDOFF_HISTORY.md` (bối cảnh nghiệp vụ, phase 1/2, câu hỏi còn mở), `docs/CHANGELOG-legacy.md` (lý do của từng thay đổi v1.0 đến v2.29).

## 1. Giao tiếp với Linh

- Trả lời bằng tiếng Việt, gọi Linh là "anh", xưng "em". Rõ ràng, có bảng trước/sau khi phù hợp.
- Không bao giờ dùng dấu gạch ngang dài (em dash, ký tự U+2014) ở bất kỳ đâu: câu trả lời, code, chú thích, commit, tài liệu. Dùng dấu phẩy, ngoặc, hai chấm, chấm phẩy hoặc tách câu.
- Mỗi lần giao một thay đổi: 1 dòng changelog dạng `v3.01: …` trong câu trả lời.
- Khi Linh gửi ảnh chụp: tìm nguyên nhân gốc, sửa ở mọi màn và vai trò liên quan (không chỉ màn trong ảnh), nói rõ vì sao lỗi lọt qua kiểm tra và thêm kiểm tra để không lặp lại.
- Khi Linh hỏi "các nền tảng lớn đang làm thế nào" hoặc xin đề xuất: tra cứu (nói rõ khi không có nguồn chính thức), rồi làm trang so sánh nhiều phương án chạy thật (skill `mga-compare-options`). Chỉ đưa vào bản chính khi Linh chọn.
- "Duyệt tất cả theo đề xuất của bạn" nghĩa là làm hết các đề xuất đang mở trong câu trả lời gần nhất.

## 2. Phiên bản, nhật ký, không mất lịch sử

- Số phiên bản tiếp nối prototype cũ: bản đầu tiên trên repo là **v3.00** (mốc chuyển sang Next.js), sau đó v3.01, v3.02...
- Mỗi thay đổi Linh thấy được: 1 commit (hoặc 1 PR) + 1 dòng ở đầu `CHANGELOG.md` (định dạng ở mục 6) + dòng tương ứng trong `src/data/changelog.ts` để trang F2 trong app hiển thị (cột VI và JA).
- Không xoá lịch sử: không `git push --force` lên `main`, không rewrite history, không xoá tag. Mỗi bản giao cho khách gắn tag `vX.YY`.
- Không commit hoặc push khi Linh chưa yêu cầu (trừ khi Linh đã bật quy trình tự động cho phiên đó).

## 3. Công nghệ (đã chốt)

- Next.js 16 (App Router, TypeScript, Turbopack), React 19, Tailwind CSS v4, pnpm.
- shadcn/ui preset **b2pjIZwOW**: style Luma, base Neutral, theme Green, chart Green, font Inter, icon Lucide, radius 0.625rem. Khởi tạo bằng `npx shadcn@latest init --preset b2pjIZwOW` (xem docs/02). Không dùng preset khác (Rhea b1au7YYAi, Luma Blue b1aIcEacC, Vega b2oWHw1HU đều đã bỏ).
- Icon: chỉ `lucide-react`. Không emoji làm icon, không tự vẽ SVG icon.
- Deploy: Vercel (preview cho mỗi PR, production từ `main`), có lớp mật khẩu (docs/05).
- Link chính để xem và chia sẻ luôn là Vercel. Khi Vercel hết lượt deploy trong ngày: KHÔNG tự dựng link tạm (artifact claude.ai không gửi được cho người khác, không dùng). Báo Linh, chỉ deploy lên Netlify khi Linh yêu cầu (Linh chốt 17/12/2026). Khi Vercel deploy được thì không hỏi, không nhắc đến Netlify; chỉ gửi link Vercel.
- Test: Playwright (TS) chạy lại toàn bộ bộ kiểm tra của prototype cũ (docs/06).

## 4. Luật giao diện điện thoại (tóm tắt, chi tiết ở docs/01 mục 3c)

1. Điện thoại vẽ ở kích thước thật: 1 pt = 1 px CSS (iPhone 393 × 852, Android rộng 393). Chế độ "vừa màn" chỉ thu nhỏ bằng CSS `zoom`, DevTools vẫn đo đúng.
2. Mọi chỗ bấm nhìn thấy tối thiểu 44 × 44 pt. Chip, badge, dòng bình luận được nhỏ hơn về hình nhưng vùng bấm vô hình vẫn 44 pt và không được lấn vùng bấm của nút bên cạnh (đo bằng elementFromPoint, không chỉ đo kích thước).
3. Phân cấp chữ: tiêu đề sheet, hộp thoại 17 pt semibold; chữ chính 16; bình luận 15; chữ phụ, cảnh báo 14; thời gian, số đếm 13; badge 12.
4. Lề: một đường 16 pt từ mép màn hình cho mọi màn và sheet; nội dung trong thẻ, khung có viền thêm 16 pt; hộp thoại giữa màn 24 pt. Không dùng lề âm cho phần tử nằm trong vùng cuộn.
5. Góc đồng tâm: phần tử bo góc nằm sát góc khung chứa thì bán kính trong = bán kính ngoài trừ khoảng cách, khoảng cách bằng nhau các cạnh. Linh rất khó chịu khi sai.
6. App chỉ có light mode. Phiên live: nền và điều khiển tối; popup, sheet, toast, hộp thoại hệ điều hành, bàn phím vẫn sáng. Sheet sát mép (edge to edge), bo 2 góc trên.
7. Nút tròn trên video và màn live tối: một kiểu kính mờ (đen 40%, blur 16, viền trắng 22%, icon trắng 20, 44 × 44). Nút bật/tắt có icon dạng tắt (mic, camera) thì đổi icon; nút không có icon dạng tắt (ghim) thì khi bật đổi nền (trắng, icon đen tô đặc).
8. Popup 2 nút chia đều một hàng. Toast hiện ở trên cùng.
9. Toast chỉ khi người dùng không tự thấy kết quả (docs/01 mục 3c.10). Sự kiện do người khác gây ra trong buổi live là dòng hệ thống trong bình luận.
10. Dòng danh sách chạy hết bề ngang, công tắc/nút cuối dòng luôn sát lề phải ở mọi độ dài chữ, mọi ngôn ngữ, mọi trạng thái.
11. Không thêm dòng chữ nhắc lại trạng thái mà công tắc, icon đã thể hiện; không để giao diện nhảy chiều cao khi bật/tắt.
12. Ảnh thẻ live 16:9 đồng nhất; ảnh không phóng to quá điểm ảnh gốc.

## 5. Ngôn ngữ trong prototype

- Màn hình app: tiếng Nhật (mặc định) và tiếng Anh.
- Phần trình bày (thanh bên, ghi chú, tài liệu F1 đến F4): chế độ 日本語 thì toàn bộ tiếng Nhật; chế độ English thì app tiếng Anh, phần trình bày tiếng Việt (dành cho team).
- Mỗi case phải có đủ: tiêu đề VI và JA; tóm tắt ja/en/vi; cách thử VI và JA; ghi chú VI và JA. Chế độ 日本語 không được còn một chữ tiếng Việt nào (test `lang-scan`).

## 6. Định dạng nhật ký

Mỗi phiên bản trong `CHANGELOG.md` (mới nhất ở trên):

```
## v3.01 (16/12/2026)
- Phạm vi: <màn, case, vai trò, dọc/ngang>
- Vấn đề: <Linh thấy gì, vì sao sai>
- Thay đổi: <sau khi sửa ra sao>
- 範囲: …
- 課題: …
- 変更: …
```

## 7. Trước khi báo xong (skill `verify`, bắt buộc)

Chạy `pnpm verify` (typecheck, lint, Playwright). Phải đạt hết, rồi xem bằng mắt ảnh chụp các màn đã đổi ở cả 日本語 và English, cả hai trạng thái (bật/tắt) nếu có, iPhone và Android, dọc và ngang nếu màn đó có chiều ngang. Báo kết quả đo cụ thể (ví dụ "chip 20 pt, vùng bấm 45 pt, nút X giữ trọn vùng bấm").

## 8. Skill và prompt có sẵn

- `.claude/skills/`: `verify` (trước mọi lần báo xong), `mga-ui-rules` (trước khi dựng/sửa giao diện), `mga-feedback` (mỗi feedback của Linh), `mga-compare-options` (khi cần đề xuất), `mga-new-case`, `mga-port-case` (giai đoạn chuyển đổi), `mga-release` (phát hành).
- `prompts/`: mẫu prompt cho phiên đầu, port từng đợt, feedback.
- `legacy/` là bản đối chiếu, chỉ đọc, không sửa. `legacy/tests/*.py` là các kiểm tra cũ để tham khảo khi viết spec Playwright.
- Feedback về màn chưa port: ghi vào `docs/BACKLOG.md`.

## 9. Không làm

- Không đồng bộ Figma khi Linh chưa nói "đồng bộ Figma". File cho khách bình luận: `QRoTZ53FvvTX0rFBnKJex5`; quy trình ở `docs/07_FIGMA_SYNC.md` (giữ nguyên khung màn, chỉ thay ruột).
- Bản artifact claude.ai (công khai): chỉ cập nhật khi Linh yêu cầu, giữ nguyên link; quy trình ở `docs/08_ARTIFACT.md`.
- Thứ tự làm khi Linh góp ý (duyệt 23/12/2026): sửa mã nguồn trong repo, kiểm tra, đẩy lên Vercel, Linh duyệt trên Vercel; sau đó mới đồng bộ khi Linh nói "đồng bộ artifact" hoặc "đồng bộ Figma", từ đúng bản đã duyệt. Không sửa thẳng vào artifact.
- Không sửa [HL] Design System trong việc của MGA.
- Không đưa dữ liệu thật của khách, khoá API, mật khẩu vào repo (dùng biến môi trường Vercel).
- Không đổi preset, font, icon set, thang lề, thang chữ khi Linh chưa duyệt.
