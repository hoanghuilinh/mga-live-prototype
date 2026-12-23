// Mã hoá các gói của bản artifact. Khoá = PBKDF2-SHA256 của mật khẩu; mỗi gói = 12 byte IV + AES-256-GCM.
// Mật khẩu lấy từ biến ARTIFACT_PASSWORD, không bao giờ ghi vào repo.
import { createCipheriv, createHmac, pbkdf2Sync } from 'node:crypto'

// Salt không cần giữ bí mật; giữ cố định để trình duyệt đã nhớ khoá không phải nhập lại sau mỗi lần cập nhật.
export const SALT = 'edda5db0-24e0-4e87-8212-a503df9a3613'
export const ROUNDS = 600_000

/** Bỏ qua hoa thường, dấu cách, gạch nối: dễ gõ trên điện thoại. Phải khớp norm() trong lock.js. */
export const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/[\s-]/g, '')

export function key() {
  const pw = norm(process.env.ARTIFACT_PASSWORD ?? '')
  if (pw.length < 12) throw new Error('Đặt ARTIFACT_PASSWORD (ít nhất 12 ký tự, không tính dấu cách và gạch nối)')
  return pbkdf2Sync(pw, SALT, ROUNDS, 32, 'sha256')
}

/** IV tính từ khoá, tên và nội dung: nội dung không đổi thì file không đổi, lần đăng sau không phải gửi lại. */
export function seal(k, name, data) {
  const iv = createHmac('sha256', k).update(`${name}\0`).update(data).digest().subarray(0, 12)
  const c = createCipheriv('aes-256-gcm', k, iv)
  c.setAAD(Buffer.from(name))
  return Buffer.concat([iv, c.update(data), c.final(), c.getAuthTag()])
}
