// Chạy thử bản artifact trên máy với chính sách bảo mật gần giống claude.ai: node scripts/artifact/serve.mjs [cổng] [thư mục]
// Đường dẫn của prototype (/case/a8?lang=en) được chuyển sang địa chỉ của artifact, nên chạy được cả bộ test:
//   node scripts/artifact/serve.mjs 3100 & pnpm exec playwright test --project=chromium
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'

const port = Number(process.argv[2] ?? 3100)
const dir = resolve(process.argv[3] ?? 'out/artifact')
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4', '.woff2': 'font/woff2' }
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self'"
const esc = (s) => s.replace(/[^A-Ya-z0-9-]/g, (c) => `Z${c.charCodeAt(0).toString(16).padStart(2, '0')}`)

createServer((req, res) => {
  const u = new URL(req.url, 'http://x')
  const m = u.pathname.match(/^\/(?:(case|embed|compare)\/([\w-]+)|(journey))?$/)
  if (m) {
    const embed = m[1] === 'embed' || u.searchParams.has('embed')
    const name = m[3] ?? (m[1] === 'compare' ? `compare-${m[2]}` : (m[2] ?? 'a1'))
    const hash = [name, ...[...u.searchParams].map(([k, v]) => `${esc(k)}-${esc(v)}`)].join('--')
    return res.writeHead(302, { location: embed ? `/frame.html#${u.pathname}${u.search}` : `/index.html#${hash}` }).end()
  }
  const f = join(dir, decodeURIComponent(u.pathname))
  if (!f.startsWith(dir) || !existsSync(f) || !statSync(f).isFile()) return res.writeHead(404).end()
  const size = statSync(f).size
  const head = { 'content-type': TYPE[extname(f)] ?? 'application/octet-stream', 'content-security-policy': CSP, 'accept-ranges': 'bytes' }
  const r = req.headers.range?.match(/bytes=(\d+)-(\d*)/)
  if (r) {
    const a = +r[1]
    const b = r[2] ? +r[2] : size - 1
    res.writeHead(206, { ...head, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 })
    return createReadStream(f, { start: a, end: b }).pipe(res)
  }
  res.writeHead(200, { ...head, 'content-length': size })
  createReadStream(f).pipe(res)
}).listen(port, () => console.log(`http://localhost:${port}`))
