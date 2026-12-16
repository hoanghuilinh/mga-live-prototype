// Sinh src/i18n/app-strings.ts từ docs/data/i18n-app-strings.json (chữ trong app, ja/en, lấy từ T của v2.29).
// Chuỗi dạng "n=>`...`" là hàm, giữ nguyên thành hàm. Chạy: node scripts/gen-app-strings.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const data = JSON.parse(readFileSync(path.join(root, 'docs/data/i18n-app-strings.json'), 'utf8'))
const isFn = (s) => typeof s === 'string' && /^\(?[\w\s,]*\)?\s*=>/.test(s)
// S.p2 của v2.29 (phase 2 hiện tên người) đổi thành strCtx.p2, Phone gán theo case đang mở.
const val = (s) => (isFn(s) ? s.replace(/\bS\.p2\b/g, 'strCtx.p2') : JSON.stringify(s))
const lines = Object.entries(data).map(([k, v]) => `  ${JSON.stringify(k)}: { ja: ${val(v.ja)}, en: ${val(v.en)} },`)
const out = `// Sinh tự động bởi scripts/gen-app-strings.mjs, không sửa tay.
/* eslint-disable @typescript-eslint/no-explicit-any */
export type AppStr = string | ((...a: any[]) => string)

/** Ngữ cảnh cho chuỗi phụ thuộc phase (S.p2 của v2.29). */
export const strCtx = { p2: false }

export const APP_STRINGS: Record<string, { ja: AppStr; en: AppStr }> = {
${lines.join('\n')}
}
`
writeFileSync(path.join(root, 'src/i18n/app-strings.ts'), out)
console.log('OK', lines.length)
