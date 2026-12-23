# Bản artifact trên claude.ai

- Link (công khai, không đổi): https://claude.ai/artifact/WNXPMSPSoWyP6RHD2XXx1g , mã `edda5db0-24e0-4e87-8212-a503df9a3613`.
- Bản chính để gửi khách vẫn là Vercel. Chỉ cập nhật artifact khi Linh yêu cầu.
- Từ v3.25: link vẫn công khai nhưng nội dung được mã hoá, mở bằng mật khẩu riêng (khác mật khẩu Vercel). Linh giữ mật khẩu; không ghi vào repo. Vẫn không đưa khoá, bình luận của khách vào.

## Cách làm
`scripts/artifact/build.mjs` đóng gói đúng mã nguồn trong `src/` (không có bản sao thứ hai của màn nào). CSS và font lấy từ bản build của Next. Chỉ thay:
- `router.tsx`, `hash.ts`: định tuyến. `/case/a8?lang=en` thành `#a8--lang-en`, `/journey` thành `#journey`, `/compare/x` thành `#compare-x`.
- `jsx-runtime.ts`: đường dẫn ảnh, video thành địa chỉ blob của file đã giải mã. Khung con dùng `frame.html`.
- `main.tsx`: điểm vào, tải ảnh chụp qua quyền `downloads` của artifact.

## Mật khẩu
- `crypt.mjs`: khoá = PBKDF2-SHA256 (600.000 vòng) của mật khẩu, mã hoá AES-256-GCM. Bỏ qua hoa thường, dấu cách, gạch nối.
- `core.json`: mã, giao diện, ảnh, video. `journey-ja.json`, `journey-en.json`: ảnh Toàn cảnh luồng, chỉ tải khi mở trang đó. Để đọc được: font (font công khai của Google), màn khoá, tên artifact.
- `lock.js`, `lock.css`: màn khoá 日本語 / English. Mở đúng thì nhớ khoá trong localStorage (`mga-key`), lần sau và sau mỗi lần cập nhật không phải nhập lại.
- Đổi mật khẩu: đóng gói lại với mật khẩu mới rồi đăng; mọi người phải nhập lại. Quên mật khẩu: làm như đổi mật khẩu.
- Giới hạn: ai có mật khẩu đều chia sẻ tiếp được; bản đã tải trước đó không thu hồi được; repo GitHub công khai thì mã và ảnh vẫn xem được ở đó.

## Cập nhật
Mọi lệnh cần biến `ARTIFACT_PASSWORD` (hỏi Linh nếu phiên mới không có).
1. `pnpm build && node scripts/artifact/build.mjs` ra `out/artifact` (không commit).
2. Thử: `node scripts/artifact/serve.mjs 3100` và bản Next ở 3300, rồi `node scripts/artifact/compare.mjs http://localhost:3300 http://localhost:3100 ja` (và `en`). Còn lệch vài chục điểm ở vòng xoay đang tải là bình thường: so 3300 với chính 3300 để biết mức dao động.
3. Xem trong khung giả lập của claude.ai (skill artifact-emulator), cả giao diện tối: bấm thanh bên, Toàn cảnh luồng, 操作してみる.
4. Đăng bằng `publish_files` lên đúng mã ở trên (`shared_live: public`, `artifact_title` là tên đang có, `title` theo phiên bản mới). Mỗi lần tối đa 256 file: các file ngoài `fonts/` phải đăng trong cùng một lần. Lần sau chỉ gửi file đổi nội dung (so sha256 với `list_files`), thường là 5 file ngoài `fonts/`. Kiểm tra không còn file cũ chưa mã hoá.

## Bài học
- Link tuyệt đối tới claude.ai trong trang bị khung bắt trước khi tới React, bấm không chuyển màn: dùng `#ten`.
- Khung đặt `color-scheme` theo người xem: phải ghim `light`, không thì thanh cuộn bị đen.
- Không chạy được trong artifact: bình luận (không có máy chủ), phần này tự ẩn.
- claude.ai không phục vụ `.bin` (415): gói mã hoá để trong `.json`.
- Khung claude.ai không cho `fetch` tới blob: `main.tsx` trả nội dung từ bộ nhớ, nhờ đó nút chụp màn hình chạy được.
- claude.ai duyệt từng file trước khi cho người ngoài mở; file mã hoá có thể không duyệt được. Sau khi đăng phải mở thử link bằng cửa sổ ẩn danh.
