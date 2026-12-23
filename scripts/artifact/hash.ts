// Đổi qua lại giữa đường dẫn của prototype và tên sau dấu # của artifact.
/** Ký tự ngoài chữ, số, gạch nối: Z + mã hex (dấu chấm thành Z2e). */
const esc = (s: string) => s.replace(/[^A-Ya-z0-9-]/g, (c) => `Z${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
const unesc = (s: string) => s.replace(/Z([0-9a-f]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)))

/** /case/a8?lang=en → a8--lang-en; /journey → journey; /compare/x → compare-x; /embed/a4?opt=B → embed-a4--opt-B */
export function toHash(url: string) {
  const u = new URL(url, 'http://x')
  const path = u.pathname === '/' ? 'a1' : u.pathname.replace(/^\/case\//, '').replace(/^\//, '').replace('/', '-')
  return [path, ...[...u.searchParams].map(([k, v]) => `${esc(k)}-${esc(v)}`)].join('--')
}
export function fromHash(hash: string) {
  const h = hash.replace(/^#/, '')
  // Khung con (frame.html#/embed/a8?opt=B) dùng địa chỉ nguyên dạng, không qua thanh địa chỉ của claude.ai.
  if (h.startsWith('/')) return h
  const [head, ...rest] = h.split('--')
  const path = /^(compare|embed)-/.test(head) ? `/${head.replace('-', '/')}` : head === 'journey' ? '/journey' : `/case/${head || 'a1'}`
  const q = new URLSearchParams()
  for (const r of rest) {
    const i = r.indexOf('-')
    if (i > 0) q.set(unesc(r.slice(0, i)), unesc(r.slice(i + 1)))
  }
  return q.size ? `${path}?${q}` : path
}
