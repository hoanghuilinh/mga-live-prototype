# Bộ khởi đầu Claude Code cho MGA Live

Bộ này chứa đủ bối cảnh, luật, dữ liệu, skill và prompt để Claude Code tiếp tục prototype MGA Live (đang ở v2.29) trên một repo Next.js riêng, deploy Vercel có mật khẩu.

## Có gì trong bộ

| Đường dẫn | Nội dung |
|---|---|
| `CLAUDE.md` | Luật làm việc của repo: giao tiếp, phiên bản, công nghệ, 12 luật giao diện, ngôn ngữ, nhật ký, kiểm tra, những điều không làm. Claude Code tự đọc mỗi phiên |
| `docs/00_HANDOFF_HISTORY.md` | Bối cảnh nghiệp vụ, phase 1/2, câu hỏi còn mở (bản đầy đủ từ Project) |
| `docs/01_UI_RULES.md` | Chuẩn giao diện điện thoại và lịch sử quyết định đến v2.29 |
| `docs/02_SHADCN_LUMA.md` | Số đo component của preset Luma |
| `docs/03_ARCHITECTURE.md` | Cấu trúc code mới và bảng đối chiếu với file HTML cũ |
| `docs/04_MIGRATION_PLAN.md` | 9 đợt chuyển đổi (Đợt 0 đến 8) |
| `docs/05_DEPLOY_SECURITY.md` | Vercel, các cách khoá link, biến môi trường |
| `docs/06_TESTING.md` | Bộ kiểm tra tự động (port từ 13 script cũ) |
| `docs/cases.md`, `docs/data/*.json` | 81 trang (77 case, 4 tài liệu), chữ trong app ja/en, nhóm phase |
| `docs/CHANGELOG-legacy.md` | 151 dòng nhật ký VI/JA từ v1.0 đến v2.29 |
| `legacy/` | File HTML v2.29 (bản đối chiếu) và các script kiểm tra cũ |
| `public-assets/` | 46 ảnh đã tách khỏi file HTML (khung máy, ảnh thành viên, avatar, thumbnail) |
| `.claude/skills/` | 7 skill: verify, mga-ui-rules, mga-feedback, mga-compare-options, mga-new-case, mga-port-case, mga-release |
| `.claude/settings.json` | Quyền: tự chạy lệnh an toàn; hỏi trước khi push, tag, deploy; chặn force push, đọc file mật khẩu, sửa `legacy/` |
| `prompts/` | Prompt phiên đầu, port từng đợt, feedback, đầu phiên |
| `templates/` | `proxy.ts` (mật khẩu Basic Auth), `.env.example`, `robots.txt`, `CHANGELOG.md` v3.00, dòng thêm cho `.gitignore` |
| `user-level/CLAUDE.md` | Gợi ý luật chung cho `~/.claude/CLAUDE.md` (tuỳ chọn) |

## Bắt đầu (khoảng 30 phút)

1. **Cài Claude Code** (cần Node.js 20 trở lên và pnpm: `npm i -g pnpm`). Cách cài và đăng nhập bằng tài khoản Claude Pro: xem https://code.claude.com/docs/en/overview. Có thể dùng trong terminal hoặc tiện ích VS Code.
2. **Tạo repo GitHub private**, ví dụ `hoanghuilinh/mga-live-prototype`, clone về máy.
3. **Giải nén bộ này vào thư mục repo** (để `CLAUDE.md` nằm ở gốc). Kiểm tra thư mục `.claude/` có mặt (thư mục ẩn).
4. **Mở Claude Code trong thư mục repo** (`claude`), dán prompt trong `prompts/00_bootstrap.md`. Claude sẽ dựng Next.js, shadcn, Playwright, trang tạm và commit đầu tiên.
5. **Đẩy lên GitHub** khi Claude báo xong (`git push -u origin main`; Claude sẽ hỏi anh trước khi push).
6. **Vercel:** vercel.com > Add New > Project > chọn repo > Deploy. Sau đó vào Settings > Environment Variables thêm `SITE_USER` và `SITE_PASSWORD` cho Production và Preview, rồi Redeploy. Mở link: trình duyệt hỏi tên và mật khẩu là đúng.
7. **Port màn hình:** mỗi phiên một đợt, dùng `prompts/01_port_batch.md`. Mỗi đợt có link preview để anh duyệt.
8. **Sau v3.00:** gửi feedback như trước (ảnh + mô tả), xem `prompts/02_feedback.md`.

## Lưu ý

- Link artifact cũ (v2.29) vẫn chạy; nên giữ nguyên làm mốc đến khi v3.00 xong, sau đó có thể bỏ chia sẻ công khai.
- Mật khẩu chung (Basic Auth) chặn người lạ và Google, nhưng ai có mật khẩu vẫn lưu được trang. Cần mỗi người một tài khoản thì xem docs/05.
- Giá và tên tính năng Vercel, phiên bản Next.js thay đổi thường xuyên: các tài liệu ghi rõ ngày đọc, Claude Code sẽ kiểm tra lại khi làm.
