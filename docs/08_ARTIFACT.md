# Bản artifact trên claude.ai

- Link (công khai, không đổi): https://claude.ai/artifact/WNXPMSPSoWyP6RHD2XXx1g , mã `edda5db0-24e0-4e87-8212-a503df9a3613`.
- Bản chính để gửi khách vẫn là Vercel. Chỉ cập nhật artifact khi Linh yêu cầu.
- Artifact công khai và không có mật khẩu: không đưa mật khẩu, khoá, bình luận của khách vào.

## Cách làm
`scripts/artifact/build.mjs` đóng gói đúng mã nguồn trong `src/` (không có bản sao thứ hai của màn nào). CSS và font lấy từ bản build của Next. Chỉ thay:
- `router.tsx`, `hash.ts`: định tuyến. `/case/a8?lang=en` thành `#a8--lang-en`, `/journey` thành `#journey`, `/compare/x` thành `#compare-x`.
- `jsx-runtime.ts`: đường dẫn ảnh, video, khung con thành tương đối. Khung con dùng `frame.html`.
- `main.tsx`: điểm vào, tải ảnh chụp qua quyền `downloads` của artifact.

## Cập nhật
1. `pnpm build && node scripts/artifact/build.mjs` ra `out/artifact` (không commit).
2. Thử: `node scripts/artifact/serve.mjs 3100` và bản Next ở 3300, rồi `node scripts/artifact/compare.mjs http://localhost:3300 http://localhost:3100 ja` (và `en`). Còn lệch vài chục điểm ở vòng xoay đang tải là bình thường: so 3300 với chính 3300 để biết mức dao động.
3. Xem trong khung giả lập của claude.ai (skill artifact-emulator), cả giao diện tối: bấm thanh bên, Toàn cảnh luồng, 操作してみる.
4. Đăng bằng `publish_files` lên đúng mã ở trên (`shared_live: public`, `artifact_title` là tên đang có, `title` theo phiên bản mới). Mỗi lần tối đa 256 file: đăng font, ảnh trước, `index.html`, `app.js` sau cùng. Lần sau chỉ gửi file đổi nội dung (so sha256 với `list_files`).

## Bài học
- Link tuyệt đối tới claude.ai trong trang bị khung bắt trước khi tới React, bấm không chuyển màn: dùng `#ten`.
- Khung đặt `color-scheme` theo người xem: phải ghim `light`, không thì thanh cuộn bị đen.
- Không chạy được trong artifact: bình luận (không có máy chủ), phần này tự ẩn.
