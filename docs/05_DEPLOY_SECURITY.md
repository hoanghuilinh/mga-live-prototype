# Deploy Vercel và bảo vệ link

**Trạng thái (15/12/2026):** Linh quyết định tạm để link mở, chưa đặt `SITE_PASSWORD`, để mọi người xem. `src/proxy.ts` đã cài và đã thử (không mật khẩu 401, đúng mật khẩu 200, mật khẩu có dấu vẫn đúng): khi cần khoá chỉ thêm biến môi trường trên Vercel rồi redeploy. `noindex` và `robots.txt` vẫn bật. Lưu ý: ảnh thành viên đang công khai theo link.

Kiểm tra lại giá và tên tính năng trên trang Vercel trước khi chọn, vì Vercel thay đổi thường xuyên (thông tin dưới đây đọc ngày 15/12/2026).

## 1. Các cách khoá link

| Cách | Người xem cần gì | Chi phí | Ghi chú |
|---|---|---|---|
| **A. Basic Auth trong `proxy.ts`** (đề xuất bắt đầu) | Một tên đăng nhập và mật khẩu chung | Miễn phí, mọi gói (kể cả Hobby) | Mẫu ở `templates/proxy.ts`. Đổi mật khẩu bằng biến môi trường `SITE_USER`, `SITE_PASSWORD` trên Vercel rồi redeploy. Áp cho cả preview và production |
| B. Vercel Authentication | Tài khoản Vercel và quyền trong team | Miễn phí mọi gói (theo Vercel: bảo vệ được cả production) | Hợp với người trong team; không hợp với khách Nhật không có tài khoản Vercel |
| C. Vercel Password Protection | Một mật khẩu | Gói Pro, tính phí theo từng dự án (Hobby không có) | Trang nhập mật khẩu của Vercel, không cần code |

Đề xuất: dùng **A** cho link gửi khách và đồng nghiệp; bật thêm **B** cho các bản preview nếu muốn chỉ team xem bản nháp.

## 2. Biến môi trường

| Tên | Dùng cho | Đặt ở đâu |
|---|---|---|
| `SITE_USER` | Tên đăng nhập Basic Auth | Vercel > Project > Settings > Environment Variables (Production và Preview) |
| `SITE_PASSWORD` | Mật khẩu Basic Auth; bỏ trống thì không khoá (dùng khi chạy máy cá nhân) | Như trên; máy cá nhân: `.env.local` (không commit) |
| `DATABASE_URL` | Lưu bình luận ở `/journey` (v3.19) | Vercel tự thêm khi tạo database Neon ở mục Storage và nối với dự án; không tự gõ |
| `COMMENTS_INTERNAL_CODE` | Mã nội bộ, tối thiểu 8 ký tự; nhập đúng mới thấy bình luận nội bộ | Vercel, Production. Không đưa mã cho khách. Đổi mã thì mọi người nội bộ phải nhập lại |

### Bình luận (v3.19, trang case từ v3.20)

- Chỉ bật khi có đủ `DATABASE_URL` và `SITE_PASSWORD`. Thiếu một trong hai thì nút Bình luận tự ẩn và API từ chối: link không mật khẩu (Netlify) không ai đọc, viết được.
- Bật lần đầu: tạo database Neon gói miễn phí ở Vercel > Storage, nối với dự án; thêm `COMMENTS_INTERNAL_CODE`; redeploy. Bảng dữ liệu tự tạo ở lần gọi đầu tiên.
- Máy chủ lọc bình luận nội bộ: trình duyệt của khách không nhận được, kể cả khi biết link. Sai mã 20 lần trong 10 phút thì khoá nhập mã tạm thời.
- Tên người viết do họ tự nhập. Nhãn "Đội dự án" do máy chủ gắn cho người đã nhập mã nội bộ.
- Xoá là xoá mềm: dòng vẫn còn trong bảng `mga_comments` (cột `deleted_at`).

## 3. Chống sao chép, lộ nội dung

- Thêm `X-Robots-Tag: noindex, nofollow` (trong `proxy.ts`) và `robots.txt` chặn toàn bộ để không lên Google.
- Không đưa dữ liệu thật của người dùng, khoá API vào repo. Ảnh thành viên đã được cấp phép cho prototype: chỉ dùng trong link có mật khẩu.
- Repo GitHub để **private**.
- Basic Auth không chống được người đã có mật khẩu lưu lại trang. Nếu cần chặn chặt hơn: mỗi người một tài khoản (Vercel Authentication hoặc đăng nhập riêng), làm sau.

## 4. Quy trình deploy

1. Mỗi việc làm trên một nhánh, mở PR: Vercel tạo link preview (có mật khẩu). Gửi link preview cho Linh duyệt.
2. Linh duyệt thì merge vào `main`: Vercel deploy production.
3. Bản gửi khách: gắn tag `vX.YY`, ghi `CHANGELOG.md`.
4. Đặt tên miền riêng nếu cần (ví dụ `mga-live.vercel.app` hoặc tên miền của NTQ).

## 5. Next.js

- Bản ổn định hiện tại là 16.5 (tháng 12/2026). Next.js có đợt vá bảo mật định kỳ (đợt ngày 15/12/2026): luôn cài bản vá mới nhất của dòng 16.5.x (`pnpm up next`).
- Từ Next.js 16, file chặn request ở tầng mạng tên là `proxy.ts` (trước đây `middleware.ts`). Đọc tài liệu đúng phiên bản trong `package.json` trước khi viết.

## 6. Netlify (dự phòng khi Vercel hết lượt deploy)

Chỉ deploy khi Linh yêu cầu (Linh chốt 17/12/2026). Link chính vẫn là Vercel.

- Site: https://mga-live-prototype.netlify.app (tài khoản Netlify của Linh, gói Free, site id `788dd2da-4ad0-429a-b1ca-0506ca179d10`). Đã tắt nhãn "Powered by Netlify" (`built_with_badge_enabled: false`) vì nó đè nút zoom của /journey.
- Mã Netlify lưu trong network secret của môi trường Claude cho `api.netlify.com`; không có trong repo.
- Vai trò: link Netlify chỉ để Linh xem và góp ý; khi ổn mới gửi link Vercel cho khách. Không đặt mật khẩu cho Netlify (Linh chốt 17/12/2026); vẫn noindex.
- Cách deploy (chạy trên bản sao repo ngoài thư mục làm việc, không thêm gói vào package.json):
  1. `git archive HEAD | tar -x -C <thư mục>`, bỏ `legacy/`, chép `node_modules` bằng `cp -al`, tạo `netlify.toml` với `command = "pnpm build"`, `publish = ".next"`.
  2. `export NODE_USE_ENV_PROXY=1 NETLIFY_AUTH_TOKEN=proxy-injected` (Node fetch không tự đi qua proxy; proxy thay mã thật vào).
  3. `npx -y netlify-cli link --id <site id>`, rồi `npx -y netlify-cli build --offline` (bỏ bước lấy extensions, bị 403 vì mã chỉ gắn cho api.netlify.com).
  4. `npx -y netlify-cli deploy --no-build --prod --dir .netlify/static`. Phải có `--dir .netlify/static`: thiếu thì ảnh, robots.txt và file trong public/ báo 404.
