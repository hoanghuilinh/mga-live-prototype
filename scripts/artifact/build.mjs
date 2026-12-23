// Đóng gói prototype thành artifact claude.ai: cùng mã nguồn, cùng CSS và font với bản Next.js.
// Dùng: pnpm build && node scripts/artifact/build.mjs [thư mục ra, mặc định out/artifact]. Cách đăng: docs/08_ARTIFACT.md
import { build } from 'esbuild'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../..')
const out = resolve(process.argv[2] ?? join(root, 'out/artifact'))
const URL_ARTIFACT = 'https://claude.ai/artifact/WNXPMSPSoWyP6RHD2XXx1g'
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
writeFileSync(
  join(out, 'css/site.css'),
  css.replace(/url\(\.\.\/media\/([^)]+)\)/g, (_, f) => `url(../fonts/${short(f)})`).replaceAll('url(/assets/', 'url(../assets/'),
)
const cls = html.match(/<html[^>]*class="([^"]+)"/)[1]

// 2. Ảnh, video.
cpSync(join(root, 'public/assets'), join(out, 'assets'), { recursive: true })
cpSync(join(root, 'public/journey'), join(out, 'journey'), { recursive: true })

// 3. JavaScript: thay next/link, next/navigation, window.location và window.history bằng bản chạy trong artifact.
const shim = join(here, 'router.tsx')
const jsx = join(here, 'jsx-runtime.ts')
await build({
  entryPoints: [join(here, 'main.tsx')],
  outfile: join(out, 'app.js'),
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

// 4. Trang chính và khung con (máy chạy thật trong màn chi tiết, F4, trang so sánh).
const search =
  'Clickable prototype of a multi-host live streaming app (artist and fan phones), in Japanese and English. Pick a case in the sidebar, use the phone on screen, switch iPhone or Android, portrait or landscape, phase 1 or 2. Includes a full flow map of every screen, a decision list and a changelog.'
// Prototype chỉ có giao diện sáng: khung của claude.ai đặt color-scheme theo người xem, để vậy thì thanh cuộn bị đen.
const page = (title, extra = '') => `<!DOCTYPE html>
<html lang="ja" class="${cls}">
<head>
<meta charset="utf-8">
<title>${title}</title>${extra}
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="css/site.css">
<style>html{color-scheme:light!important}</style>
</head>
<body class="min-h-full">
<div id="root" style="display:contents"></div>
<script src="app.js"></script>
</body>
</html>
`
writeFileSync(join(out, 'index.html'), page(`MGA Live multi-host: prototype ${version}`, `\n<meta name="claude:search" content="${search}">`))
writeFileSync(join(out, 'frame.html'), page('MGA Live prototype'))

const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
const mb = files.reduce((n, f) => n + statSync(join(f.parentPath, f.name)).size, 0) / 2 ** 20
console.log(`${version}: ${files.length} file, ${mb.toFixed(1)} MB → ${out}`)
