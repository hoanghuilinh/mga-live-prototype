// Màn khoá của bản artifact: nhập đúng mật khẩu thì tải và giải mã các gói ngay trong trình duyệt, rồi chạy prototype.
// CONF do build.mjs điền: salt, số vòng, mẫu thử mật khẩu, cỡ các gói. Không có mật khẩu hay khoá nào ở đây.
import { __iconData as eye } from 'lucide-react/dist/esm/icons/eye.mjs'
import { __iconData as eyeOff } from 'lucide-react/dist/esm/icons/eye-off.mjs'
import { __iconData as loader } from 'lucide-react/dist/esm/icons/loader-circle.mjs'
import { __iconData as lock } from 'lucide-react/dist/esm/icons/lock-keyhole.mjs'

const C = CONF
const SAVED = 'mga-key'
const T = {
  ja: { h: 'パスワードを入力してください', d: 'このプロトタイプは限定公開です。', l: 'パスワード', go: '開く', show: 'パスワードを表示', wrong: 'パスワードが違います。もう一度入力してください。', net: '読み込めませんでした。通信環境を確認して、もう一度お試しください。', old: 'このブラウザでは開けません。最新のChrome、Safari、Edgeをお使いください。', wait: '読み込み中', note: '次回から、このブラウザでは入力不要です。' },
  en: { h: 'Enter the password', d: 'This prototype is shared with a limited group.', l: 'Password', go: 'Open', show: 'Show password', wrong: 'Wrong password. Please try again.', net: 'Could not load. Check your connection and try again.', old: 'This browser cannot open the page. Please use the latest Chrome, Safari or Edge.', wait: 'Loading', note: 'You only need to enter it once in this browser.' },
}
const root = document.getElementById('root')
const enc = new TextEncoder()
function b64(s) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s)
  const t = atob(s)
  const d = new Uint8Array(t.length)
  for (let i = 0; i < t.length; i++) d[i] = t.charCodeAt(i)
  return d
}
// Phải khớp norm() trong crypt.mjs.
const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/[\s-]/g, '')
const svg = ({ node }, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${node.map(([t, a]) => `<${t} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`
const store = {
  get() {
    try {
      return localStorage.getItem(SAVED)
    } catch {
      return null
    }
  },
  set(v) {
    try {
      if (v) localStorage.setItem(SAVED, v)
      else localStorage.removeItem(SAVED)
    } catch {}
  },
}

const load = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
const open = (k, name, d) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.subarray(0, 12), additionalData: enc.encode(name) }, k, d.subarray(12))
const right = (k) => open(k, 'check', b64(C.check)).then(() => true, () => false)
async function derive(pw) {
  const m = await crypto.subtle.importKey('raw', enc.encode(norm(pw)), 'PBKDF2', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(C.salt), iterations: C.rounds }, m, 256))
}

const TYPE = { webp: 'image/webp', png: 'image/png', mp4: 'video/mp4' }
function vault(k) {
  const packs = {}
  const me = { urls: new Map(), blobs: new Map(), code: '', css: '' }
  async function get(name, tick) {
    const r = await fetch(`${name}.json`)
    if (!r.ok) throw new Error(`${name}: ${r.status}`)
    const rd = r.body.pipeThrough(new TextDecoderStream()).getReader()
    let text = ''
    for (;;) {
      const { done, value } = await rd.read()
      if (done) break
      text += value
      tick?.(Math.min(1, text.length / C.sizes[name]))
    }
    const plain = await open(k, name, b64(JSON.parse(text).data))
    const raw = new Uint8Array(await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
    let at = 4 + new DataView(raw.buffer).getUint32(0, true)
    for (const [f, len] of JSON.parse(new TextDecoder().decode(raw.subarray(4, at)))) {
      const d = raw.subarray(at, (at += len))
      if (f === 'app.js') me.code = new TextDecoder().decode(d)
      else if (f === 'site.css') me.css = new TextDecoder().decode(d)
      else {
        const b = new Blob([d], { type: TYPE[f.split('.').pop()] })
        const u = URL.createObjectURL(b)
        me.urls.set(f, u)
        me.blobs.set(u, b)
      }
    }
  }
  // Lỗi mạng thì bỏ kết quả để lần sau tải lại.
  me.pack = (name, tick) => (packs[name] ??= get(name, tick).catch((e) => ((packs[name] = undefined), Promise.reject(e))))
  return me
}

function run(v) {
  window.__mga = v
  const st = document.createElement('style')
  st.textContent = v.css.replace(/url\((["']?)(\/assets\/[^"')]+)\1\)/g, (_, _q, f) => `url("${v.urls.get(f)}")`)
  document.getElementById('lock-css').replaceWith(st)
  root.replaceChildren()
  const s = document.createElement('script')
  s.textContent = v.code
  document.body.append(s)
  s.remove()
}

let lang = /--lang-en\b|lang=en/.test(location.hash) ? 'en' : 'ja'

function waiting() {
  root.innerHTML = `<main class="lk"><p class="wait mu" role="status">${svg(loader, 'sp')}<span></span></p></main>`
  const t = root.querySelector('span')
  t.textContent = T[lang].wait
  return (x) => (t.textContent = `${T[lang].wait} ${Math.round(x * 100)}%`)
}

function ask(error = '') {
  root.innerHTML = `<main class="lk"><form novalidate><header><span class="ic">${svg(lock)}</span><span class="lg" role="group" aria-label="言語 / Language"><button type="button" data-l="ja">日本語</button><button type="button" data-l="en">English</button></span></header>
<div><h1></h1><p class="mu" data-t="d"></p></div>
<div class="fd"><label for="lk-pw" data-t="l"></label><div class="in"><input id="lk-pw" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" aria-describedby="lk-er"><button type="button" class="eye" aria-pressed="false"></button></div><p class="er" id="lk-er" role="alert"></p></div>
<button class="go"></button><p class="mu" data-t="note"></p></form></main>`
  const $ = (s) => root.querySelector(s)
  const input = $('input')
  let busy = false
  const paint = () => {
    const t = T[lang]
    document.documentElement.lang = lang
    $('h1').textContent = t.h
    for (const e of root.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t]
    for (const b of root.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', String(b.dataset.l === lang))
    const shown = input.type === 'text'
    $('.eye').innerHTML = svg(shown ? eyeOff : eye)
    $('.eye').setAttribute('aria-pressed', String(shown))
    $('.eye').setAttribute('aria-label', t.show)
    $('.go').innerHTML = busy ? svg(loader, 'sp') : ''
    $('.go').append(busy ? t.wait : t.go)
    $('.go').disabled = busy
    $('.er').textContent = error ? t[error] : ''
    input.setAttribute('aria-invalid', String(error === 'wrong'))
  }
  root.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => ((lang = b.dataset.l), paint())))
  $('.eye').onclick = () => {
    input.type = input.type === 'text' ? 'password' : 'text'
    paint()
  }
  input.oninput = () => error && ((error = ''), paint())
  $('form').onsubmit = async (e) => {
    e.preventDefault()
    if (busy) return
    if (!input.value.trim()) return input.focus()
    busy = true
    error = ''
    paint()
    try {
      const raw = await derive(input.value)
      const k = await load(raw)
      if (await right(k)) {
        // Chọn English ở màn khoá thì prototype cũng mở bằng English.
        if (lang === 'en' && !/lang/.test(location.hash)) history.replaceState(history.state, '', `#${location.hash.slice(1) || 'a1'}--lang-en`)
        store.set(btoa(String.fromCharCode(...raw)))
        return await enter(k)
      }
      error = 'wrong'
    } catch {
      error = 'old'
    }
    busy = false
    paint()
    input.focus()
    input.select()
  }
  paint()
}

async function enter(k) {
  const v = vault(k)
  const tick = waiting()
  try {
    await v.pack('core', tick)
  } catch {
    return ask('net')
  }
  run(v)
}

async function start() {
  // Khung con: dùng luôn phần trang ngoài đã giải mã.
  try {
    if (window.parent !== window && window.parent.__mga) return run(window.parent.__mga)
  } catch {}
  if (!window.crypto?.subtle || !window.DecompressionStream) return ask('old')
  const saved = store.get()
  if (saved) {
    const k = await load(b64(saved)).catch(() => null)
    if (k && (await right(k))) return enter(k)
    store.set('')
  }
  ask()
}
void start()
