# Prompt phiên đầu tiên (dán vào Claude Code sau khi chép kit vào thư mục repo trống)

```
Đây là repo mới cho prototype MGA Live (ứng dụng live nhiều nghệ sĩ cho khách Nhật). Thư mục đã có sẵn bộ khởi đầu: CLAUDE.md, docs/, .claude/, legacy/, public-assets/, templates/.

Việc của phiên này là Đợt 0 trong docs/04_MIGRATION_PLAN.md:

1. Đọc CLAUDE.md, rồi docs/03_ARCHITECTURE.md, docs/04, docs/05, docs/06. Chưa cần đọc hết file legacy.
2. Dựng app Next.js (bản 16.5.x mới nhất có vá bảo mật), TypeScript, Tailwind v4, App Router, thư mục src/, pnpm, ngay trong thư mục này (không tạo thư mục con, không xoá file đang có). Nếu create-next-app không chịu chạy vì thư mục không trống thì tạo ở thư mục tạm rồi chuyển file vào.
3. Khởi tạo shadcn với preset b2pjIZwOW (Luma, Neutral, Green, Inter, Lucide). Lệnh tham khảo: npx shadcn@latest init --preset b2pjIZwOW; kiểm tra lại cú pháp với tài liệu shadcn hiện tại trước khi chạy. Sau đó đối chiếu biến màu trong globals.css với docs/02_SHADCN_LUMA.md.
4. Cài lucide-react, zustand, @playwright/test (kèm trình duyệt chromium).
5. Chép public-assets/ vào public/assets/; chép templates/proxy.ts vào src/proxy.ts (cùng cấp src/app, không đặt ở gốc), templates/.env.example, templates/robots.txt (vào public/), templates/CHANGELOG.md vào đúng chỗ; thêm templates/gitignore-additions.txt vào .gitignore. Đối chiếu proxy.ts với tài liệu Next.js đúng phiên bản đã cài. Kiểm tra .env.example vẫn được git theo dõi (git check-ignore không được trả về nó).
6. Thêm script trong package.json: typecheck, lint, test:e2e, verify (= typecheck + lint + test:e2e).
7. Một trang /case/[id] tạm (khung trống ghi "MGA Live v3.00") và 1 test Playwright khởi động để verify chạy được.
8. Chạy pnpm build và pnpm verify. Thử khoá: chạy bản build với SITE_PASSWORD=test, request không mật khẩu phải nhận 401, có mật khẩu đúng nhận 200. Mở trang bằng Playwright, chụp màn hình để tự kiểm tra.
9. git init, commit "v3.00-dev: khung repo".

Trước khi chạy lệnh cài đặt, tóm tắt kế hoạch cho mình trong 5 đến 8 dòng. Gặp chỗ cần quyết định (tên, cấu trúc, công cụ ngoài danh sách) thì hỏi, đừng tự chọn.
Cuối phiên: báo những gì đã xong, lệnh mình cần tự chạy (kết nối GitHub, Vercel), và đề xuất phiên tiếp theo (Đợt 1).
```
