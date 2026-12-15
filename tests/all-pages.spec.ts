// Mọi trang, phase 1 và 2: không lỗi console; chế độ 日本語 không còn ký tự tiếng Việt (chữ hiện và nhãn ẩn).
import { test, expect } from '@playwright/test'
import content from '../src/data/legacy-content.json'

const VI = /[ăâđêôơưĂÂĐÊÔƠƯàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/

const ids = Object.keys(content.cases)

test.describe.configure({ mode: 'parallel' })

for (const chunk of [0, 1, 2, 3]) {
  test(`日本語: không có tiếng Việt, không lỗi console (nhóm ${chunk + 1}/4)`, async ({ page }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(e.message))
    const mine = ids.filter((_, i) => i % 4 === chunk)
    for (const id of mine) {
      for (const phase of [1, 2]) {
        await page.goto(`/case/${id}?phase=${phase}&notes=1`)
        await page.locator('[data-testid=device]:visible, [data-testid=doc]:visible').first().waitFor()
        await expect(page).toHaveURL(new RegExp(`phase=${/^p\d/.test(id) ? 2 : phase}`))
        const found = await page.evaluate((re) => {
          const rx = new RegExp(re)
          const bad: string[] = []
          const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
          while (walk.nextNode()) {
            const t = walk.currentNode.textContent ?? ''
            if (rx.test(t)) bad.push(t.trim().slice(0, 60))
          }
          document.querySelectorAll('[aria-label],[title],[placeholder]').forEach((e) => {
            for (const a of ['aria-label', 'title', 'placeholder']) {
              const v = e.getAttribute(a)
              if (v && rx.test(v)) bad.push(`${a}=${v.slice(0, 60)}`)
            }
          })
          return bad
        }, VI.source)
        expect(found, `${page.url()}`).toEqual([])
      }
    }
    expect(errors).toEqual([])
  })
}
