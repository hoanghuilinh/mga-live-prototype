// Đóng gói prototype thành artifact claude.ai: cùng mã nguồn, cùng CSS và font với bản Next.js.
// Mã, giao diện, ảnh và video được mã hoá bằng mật khẩu; chỉ font (font công khai của Google) và màn khoá là để đọc được.
// Dùng: pnpm build && ARTIFACT_PASSWORD=... node scripts/artifact/build.mjs [thư mục ra, mặc định out/artifact]. Cách đăng: docs/08_ARTIFACT.md
import { build } from 'esbuild'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { key, ROUNDS, SALT, seal } from './crypt.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const out = resolve(process.argv[2] ?? join(root, 'out/artifact'))
const URL_ARTIFACT = 'https://claude.ai/artifact/WNXPMSPSoWyP6RHD2XXx1g'
const k = key()
const version = readFileSync(join(root, 'src/data/changelog.ts'), 'utf8').match(/\["(v[\d.]+)"/)[1]

rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, 'css'), { recursive: true })
mkdirSync(join(out, 'fonts'))

// 1. CSS và font: lấy đúng file Next đã tạo, theo đúng thứ tự trên trang.
const html = readFileSync(join(root, '.next/server/app/case/a1.html'), 'utf8')
const sheets = [...html.matchAll(/<link rel="stylesheet" href="\/_next\/([^"]+)"/g)].map((m) => m[1])
if (!sheets.length) throw new Error('Không thấy CSS trong .next: chạy pnpm build trước')
const css = sheets.map((s) => readFileSync(join(root, '.next', s), 'utf8')).join('\n')
// Tên font ngắn, theo thứ tự trong CSS: lần đăng sau chỉ phải gửi lại file nào đổi nội dung.
const fonts = [...new Set([...css.matchAll(/url\(\.\.\/media\/([^)]+)\)/g)].map((m) => m[1]))]
const short = (f) => `${String(fonts.indexOf(f) + 1).padStart(3, '0')}.woff2`
for (const f of fonts) cpSync(join(root, '.next/static/media', f), join(out, 'fonts', short(f)))
const faces = []
const site = css
  .replace(/url\(\.\.\/media\/([^)]+)\)/g, (_, f) => `url(../fonts/${short(f)})`)
  .replace(/@font-face\s*\{[^}]*\}/g, (f) => (faces.push(f), ''))
if (!faces.length || site.includes('../fonts/')) throw new Error('Tách @font-face không trọn')
writeFileSync(join(out, 'css/fonts.css'), faces.join('\n'))
const cls = html.match(/<html[^>]*class="([^"]+)"/)[1]

// 2. JavaScript: thay next/link, next/navigation, window.location và window.history bằng bản chạy trong artifact.
const shim = join(here, 'router.tsx')
const jsx = join(here, 'jsx-runtime.ts')
const js = await build({
  entryPoints: [join(here, 'main.tsx')],
  write: false,
  outdir: out,
  bundle: true,
  minify: true,
  charset: 'utf8',
  format: 'iife',
  target: 'es2022',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"', __ARTIFACT_URL__: JSON.stringify(URL_ARTIFACT) },
  alias: { '@': join(root, 'src') },
  plugins: [
    {
      name: 'artifact',
      setup(b) {
        b.onResolve({ filter: /^next\/(link|navigation)$/ }, () => ({ path: shim }))
        b.onResolve({ filter: /^next(\/|$)/ }, (a) => ({ errors: [{ text: `${a.path} chưa có bản thay trong artifact` }] }))
        b.onResolve({ filter: /^react\/jsx-runtime$/ }, (a) => (a.importer.startsWith(join(root, 'src')) ? { path: jsx } : undefined))
        b.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, ({ path }) => {
          if (path.includes('node_modules')) return
          const s = readFileSync(path, 'utf8')
            .replace(/\bwindow\.location\b|(?<![.\w'"])location(?=\.(?:pathname|search|origin|hash|href)\b)/g, '__vloc')
            .replace(/\bwindow\.history\b|(?<![.\w'"])history(?=\.(?:pushState|replaceState|back|state)\b)/g, '__vhist')
          const used = [s.includes('__vloc') && 'vloc as __vloc', s.includes('__vhist') && 'vhist as __vhist'].filter(Boolean)
          return { contents: used.length ? `import { ${used} } from ${JSON.stringify(shim)};\n${s}` : s, loader: path.endsWith('x') ? 'tsx' : 'ts', resolveDir: dirname(path) }
        })
      },
    },
  ],
})

// 3. Gói mã hoá: [độ dài mục lục, 4 byte][mục lục JSON: tên, cỡ][nội dung], nén gzip rồi mã hoá.
const sizes = {}
function pack(name, items) {
  const head = Buffer.from(JSON.stringify(items.map(([n, d]) => [n, d.length])))
  const len = Buffer.alloc(4)
  len.writeUInt32LE(head.length)
  const data = seal(k, name, gzipSync(Buffer.concat([len, head, ...items.map(([, d]) => d)]), { level: 9 })).toString('base64')
  // claude.ai không phục vụ file nhị phân lạ (.bin trả 415) nên gói nằm trong JSON, ghi rõ là nội dung mã hoá.
  const json = JSON.stringify({ about: 'Prototype content (code and images), encrypted with AES-256-GCM. The page asks for the password.', data })
  sizes[name] = json.length
  writeFileSync(join(out, `${name}.json`), json)
}
const pub = (dir) => readdirSync(join(root, 'public', dir)).sort().map((f) => [`/${dir}/${f}`, readFileSync(join(root, 'public', dir, f))])
pack('core', [['app.js', Buffer.from(js.outputFiles[0].contents)], ['site.css', Buffer.from(site)], ...pub('assets')])
for (const l of ['ja', 'en']) pack(`journey-${l}`, pub(`journey/${l}`))

// 4. Màn khoá, dùng cho trang chính và khung con (máy chạy thật trong màn chi tiết, F4, trang so sánh).
const conf = { salt: SALT, rounds: ROUNDS, check: seal(k, 'check', Buffer.from('ok')).toString('base64'), sizes }
// Màn khoá chỉ cần nét vẽ của icon Lucide, không cần React.
const iconData = {
  name: 'icon-data',
  setup(b) {
    b.onResolve({ filter: /createLucideIcon/ }, () => ({ path: 'icon', namespace: 'stub' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default () => {}' }))
  },
}
const lock = await build({ entryPoints: [join(here, 'lock.js')], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8', define: { CONF: JSON.stringify(conf) }, plugins: [iconData] })
const lockCss = readFileSync(join(here, 'lock.css'), 'utf8')
const search =
  'Password protected prototype of a live streaming app for phones, in Japanese and English. The first screen asks for a password; the content is encrypted and opens in the browser after the right password is entered.'
// Prototype chỉ có giao diện sáng: khung của claude.ai đặt color-scheme theo người xem, để vậy thì thanh cuộn bị đen.
const page = (title, extra = '') => `<!DOCTYPE html>
<html lang="ja" class="${cls}">
<head>
<meta charset="utf-8">
<title>${title}</title>${extra}
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="css/fonts.css">
<style>html{color-scheme:light!important}</style>
<style id="lock-css">${lockCss}</style>
</head>
<body class="min-h-full">
<div id="root" style="display:contents"></div>
<script>${lock.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>
</body>
</html>
`
writeFileSync(join(out, 'index.html'), page(`MGA Live multi-host: prototype ${version}`, `\n<meta name="claude:search" content="${search}">`))
writeFileSync(join(out, 'frame.html'), page('MGA Live prototype'))

const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
const mb = files.reduce((n, f) => n + statSync(join(f.parentPath, f.name)).size, 0) / 2 ** 20
console.log(`${version}: ${files.length} file, ${mb.toFixed(1)} MB → ${out}`)
