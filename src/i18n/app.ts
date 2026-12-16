import type { Lang } from '@/lib/url-state'
import { MEMBERS } from '@/cases/registry'
import { APP_STRINGS } from './app-strings'

export type AppKey = keyof typeof APP_STRINGS

/** Tên hiển thị của thành viên theo ngôn ngữ app (dn của v2.29). */
export function displayName(name: string, lang: Lang) {
  return MEMBERS[name]?.[lang] ?? name
}

/** Chữ trong app (t của v2.29). Tham số là tên thành viên thì đổi sang tên hiển thị. */
export function tr(lang: Lang, key: AppKey, ...args: (string | number)[]): string {
  const v = APP_STRINGS[key]
  if (!v) return String(key)
  const x = v[lang]
  if (typeof x === 'function') return x(...args.map((a) => (typeof a === 'string' ? displayName(a, lang) : a)))
  return x
}
