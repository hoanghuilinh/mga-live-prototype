// Bình luận ghim trên màn ở /journey (v3.19). Máy chủ test dùng Postgres trong bộ nhớ (COMMENTS_STORE=memory), cùng câu SQL với bản thật.
import { expect, test, type APIRequestContext, type Browser, type Page } from '@playwright/test'

test.describe.configure({ mode: 'serial' })

const CODE = 'test-only-code'
const API = '/api/comments'
const ORIGIN = 'http://localhost:3100'
const head = (author: string) => ({ origin: ORIGIN, 'x-mga-author': author.padEnd(20, '0') })
const post = (r: APIRequestContext, author: string, data: object) => r.post(API, { headers: head(author), data })
const thread = (screen: string, body: string, scope = 'client') => ({ screen, x: 0.5, y: 0.5, scope, name: '田中', body })
const texts = async (r: APIRequestContext) => JSON.stringify(await (await r.get(API)).json())

async function open(browser: Browser, url: string, viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport, baseURL: ORIGIN, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await ctx.newPage()
  await page.addInitScript(() => localStorage.setItem('mgaJourneyHelp', '0'))
  await page.goto(url)
  return page
}
async function pinAt(page: Page, x: number, y: number) {
  const b = (await page.getByTestId('jd-img').boundingBox())!
  await page.mouse.click(b.x + b.width * x, b.y + b.height * y)
}
async function enter(page: Page) {
  await page.getByTestId('c-enter').click()
  await page.getByTestId('c-code').fill(CODE)
  await page.getByTestId('c-code-ok').click()
  await expect(page.getByTestId('c-internal-on')).toBeVisible()
}

test('khách ghim bình luận: đúng chỗ bấm, còn sau khi tải lại, máy khác thấy, trả lời, xử lý, mở lại', async ({ browser }) => {
  const a = await open(browser, '/journey?detail=a2')
  await a.getByTestId('jd-tab-comments').click()
  await a.getByTestId('c-add').click()
  await expect(a.getByTestId('c-hint')).toBeVisible()
  await pinAt(a, 0.3, 0.7)
  await expect(a.getByTestId('c-send')).toBeDisabled()
  await a.getByTestId('c-name').fill('田中')
  await a.getByTestId('c-body').fill('ボタンの文字を\n大きくしてください')
  await expect(a.getByTestId('c-scope-internal')).toHaveCount(0) // khách không thấy lựa chọn nội bộ
  await a.getByTestId('c-send').click()
  await expect(a.getByTestId('c-thread')).toContainText('大きくしてください')
  await expect(a).toHaveURL(/detail=a2&comment=[0-9a-f-]{36}/)
  // Đầu nhọn của ghim (góc trái dưới) nằm đúng điểm đã bấm.
  const near = async (p: Page) => {
    const img = (await p.getByTestId('jd-img').boundingBox())!
    const pin = (await p.getByTestId('c-pin').boundingBox())!
    expect(Math.abs(pin.x - (img.x + img.width * 0.3))).toBeLessThan(1.5)
    expect(Math.abs(pin.y + pin.height - (img.y + img.height * 0.7))).toBeLessThan(1.5)
  }
  await near(a)
  // Phóng 2 lần: ghim vẫn đúng điểm trên ảnh, không to theo.
  const w0 = (await a.getByTestId('c-pin').boundingBox())!.width
  await pinAt(a, 0.5, 0.3)
  await a.getByTestId('jd-img').dblclick({ position: { x: 150, y: 200 } })
  await a.waitForTimeout(400)
  await near(a)
  expect(Math.abs((await a.getByTestId('c-pin').boundingBox())!.width - w0)).toBeLessThan(1)

  // Máy khác, cửa sổ khác cỡ, mở bằng link của bình luận.
  const b = await open(browser, a.url(), { width: 1200, height: 760 })
  await expect(b.getByTestId('c-thread')).toContainText('田中')
  await near(b)
  await expect(b.getByTestId('c-del')).toHaveCount(0) // không xoá được bình luận của người khác
  await b.getByTestId('c-name').fill('Linh')
  await b.getByTestId('c-body').fill('対応します')
  await b.getByTestId('c-body').press('Control+Enter')
  await expect(b.getByTestId('c-msg')).toHaveCount(2)
  await b.getByTestId('c-resolve').click()
  await expect(b.getByTestId('c-thread')).toContainText('対応済み：Linh')

  await a.reload()
  await expect(a.getByTestId('c-msg')).toHaveCount(2)
  await expect(a.getByTestId('c-del')).toHaveCount(0) // đã có người trả lời thì không xoá được
  await a.getByTestId('c-resolve').click()
  await expect(a.getByTestId('c-thread')).not.toContainText('対応済み：')
  await a.getByTestId('c-copy').click()
  expect(await a.evaluate(() => navigator.clipboard.readText())).toBe(a.url())
})

test('nội bộ: khách không nhận được bình luận nội bộ, kể cả gọi thẳng API và biết id', async ({ browser, playwright }) => {
  const p = await open(browser, '/journey?detail=a4&lang=en')
  await p.getByTestId('jd-tab-comments').click()
  await p.getByTestId('c-enter').click()
  await p.getByTestId('c-code').fill('sai-ma-roi')
  await p.getByTestId('c-code-ok').click()
  await expect(p.getByRole('alert').filter({ hasText: 'Mã không đúng' })).toBeVisible()
  await p.getByTestId('c-code').fill(CODE)
  await p.getByTestId('c-code-ok').click()
  await expect(p.getByTestId('c-internal-on')).toBeVisible()
  await p.getByTestId('c-add').click()
  await pinAt(p, 0.5, 0.5)
  await expect(p.getByTestId('c-scope-internal')).toHaveAttribute('aria-pressed', 'true') // mặc định an toàn
  await p.getByTestId('c-name').fill('Linh')
  await p.getByTestId('c-body').fill('SECRET hỏi lại BE')
  await p.getByTestId('c-send').click()
  await expect(p.getByTestId('c-thread')).toContainText('SECRET')
  await expect(p).toHaveURL(/comment=[0-9a-f-]{36}/)
  const id = new URL(p.url()).searchParams.get('comment')!

  const client = await playwright.request.newContext({ baseURL: ORIGIN })
  expect(await texts(client)).not.toContain('SECRET')
  expect((await post(client, 'x', thread('a4', 'x', 'internal'))).status()).toBe(403)
  expect((await post(client, 'x', { parent: id, name: 'x', body: 'x' })).status()).toBe(404)
  expect((await client.patch(API, { headers: head('x'), data: { id, resolved: true, name: 'x' } })).status()).toBe(404)
  expect((await client.delete(API, { headers: head('x'), data: { id } })).status()).toBe(404)
  // Cookie tự chế không có tác dụng.
  const fake = await client.get(API, { headers: { cookie: `mga_internal=${Math.floor(Date.now() / 1000) + 9999}.abc` } })
  expect(await fake.text()).not.toContain('SECRET')

  const c = await open(browser, p.url())
  await expect(c.getByTestId('c-gone')).toBeVisible()
  await expect(c.getByTestId('c-pin')).toHaveCount(0)

  await p.getByTestId('c-leave').click()
  await expect(p.getByTestId('c-pin')).toHaveCount(0)
  await expect(p.getByTestId('c-gone')).toBeVisible()
})

test('API: chặn dữ liệu sai, trang khác gửi hộ; HTML chỉ là chữ; xoá theo quyền', async ({ playwright, browser }) => {
  const r = await playwright.request.newContext({ baseURL: ORIGIN })
  const bad = [
    thread('zz', 'x'),
    { ...thread('a6', 'x'), x: 1.2 },
    { ...thread('a6', 'x'), x: '0.5' },
    thread('a6', '   '),
    thread('a6', 'x'.repeat(2001)),
    { ...thread('a6', 'x'), name: '' },
    thread('a6', 'x', 'public'),
    { parent: "' or 1=1", name: 'x', body: 'x' },
    [],
  ]
  for (const d of bad) expect((await post(r, 'me', d)).status(), JSON.stringify(d).slice(0, 80)).toBe(400)
  expect((await r.post(API, { headers: { ...head('me'), origin: 'https://evil.example' }, data: thread('a6', 'x') })).status()).toBe(403)
  expect((await r.post(API, { headers: { 'x-mga-author': 'me'.padEnd(20, '0') }, data: thread('a6', 'x') })).status()).toBe(403)

  const { id } = await (await post(r, 'me', thread('a6', `<img src=x onerror="document.title='XSS'">'; drop table mga_comments;--`))).json()
  const p = await open(browser, `/journey?detail=a6&comment=${id}`)
  await expect(p.getByTestId('c-thread')).toContainText('<img src=x')
  expect(await p.title()).not.toBe('XSS')
  expect((await r.delete(API, { headers: head('other'), data: { id } })).status()).toBe(404)
  expect((await r.delete(API, { headers: head('me'), data: { id } })).status()).toBe(200)
  expect(await texts(r)).not.toContain(id)
  expect(await texts(r)).not.toContain('"author"') // mã người viết không lộ ra ngoài
})

test('sơ đồ và danh sách: số trên màn, trên nhánh thu gọn; lọc; bấm dòng mở đúng bình luận; Esc lùi từng bước', async ({ browser, playwright }) => {
  const r = await playwright.request.newContext({ baseURL: ORIGIN })
  const { id } = await (await post(r, 'me', thread('a10', '10人の並び順を確認したいです'))).json()
  await post(r, 'me', thread('a8', '全体の余白について'))
  const p = await open(browser, '/journey')
  await expect(p.locator('[data-testid=j-card][data-id=a8] [data-testid=j-notes]')).toHaveText('1')
  await expect(p.getByTestId('j-chip-notes').first()).toBeVisible() // a10 nằm trong nhánh đang thu gọn
  await p.getByTestId('j-comments').click()
  const row = p.locator(`[data-testid=c-row][data-id="${id}"]`)
  await expect(row).toContainText('A10')
  await p.getByTestId('c-st-done').click()
  await expect(row).toHaveCount(0)
  await p.getByTestId('c-st-open').click()
  await row.click()
  await expect(p).toHaveURL(new RegExp(`detail=a10&comment=${id}`))
  await expect(p.getByTestId('c-thread')).toContainText('10人')
  // Gõ chữ trong ô viết: ← → c không chuyển màn, không bật ghim.
  await p.getByTestId('c-body').fill('cc')
  await p.getByTestId('c-body').press('ArrowLeft')
  await p.getByTestId('c-body').press('c')
  await expect(p).toHaveURL(/detail=a10/)
  await expect(p.getByTestId('c-hint')).toHaveCount(0)
  await p.keyboard.press('Escape')
  await expect(p.getByTestId('c-thread')).toHaveCount(0)
  await expect(p.getByTestId('jd')).toBeVisible()
  await p.keyboard.press('c')
  await expect(p.getByTestId('c-hint')).toBeVisible()
  await p.keyboard.press('Escape')
  await p.keyboard.press('Escape')
  await expect(p.getByTestId('jd')).toHaveCount(0)
  await expect(p).not.toHaveURL(/comment=/)
  // Thu nhỏ sơ đồ: số vẫn đọc được.
  await p.getByTestId('c-list-x').click()
  await p.getByTestId('j-fit').click()
  await p.waitForTimeout(500)
  const scale = Number((await p.getByTestId('j-pct').innerText()).replace('%', '')) / 100
  const h = (await p.locator('[data-testid=j-card][data-id=a8] [data-testid=j-notes]').boundingBox())!.height
  expect(h).toBeGreaterThanOrEqual(Math.min(24, 24 * 3 * scale) - 1)
})

test('mất mạng: báo lỗi và giữ chữ đã viết; đổi chỗ ghim vẫn còn chữ', async ({ browser }) => {
  const p = await open(browser, '/journey?detail=a9&lang=en')
  await p.getByTestId('jd-tab-comments').click()
  await p.getByTestId('c-add').click()
  await pinAt(p, 0.5, 0.5)
  await p.getByTestId('c-name').fill('Linh')
  await p.getByTestId('c-body').fill('chữ đang viết')
  await p.route('**/api/comments', (x) => (x.request().method() === 'POST' ? x.abort() : x.continue()))
  await p.getByTestId('c-send').click()
  await expect(p.getByTestId('c-form').getByRole('alert')).toContainText('Chưa gửi được')
  await p.getByTestId('c-cancel').click()
  await p.getByTestId('c-add').click()
  await pinAt(p, 0.2, 0.2)
  await expect(p.getByTestId('c-body')).toHaveValue('chữ đang viết')
})

test('màn hẹp: bảng bình luận trượt từ dưới, ghim được, không tràn ngang; 日本語 không còn chữ Việt', async ({ browser }) => {
  const p = await open(browser, '/journey?detail=a16', { width: 390, height: 844 })
  await p.getByTestId('jd-comments-m').click()
  await expect(p.getByTestId('jd-comments')).toBeInViewport()
  await p.getByTestId('c-add').click()
  await expect(p.getByTestId('jd-comments')).toBeHidden()
  await pinAt(p, 0.5, 0.2)
  await p.getByTestId('c-name').fill('田中')
  await p.getByTestId('c-body').fill('文字が小さいです')
  await p.getByTestId('c-send').click()
  await expect(p.getByTestId('c-thread')).toContainText('文字が小さいです')
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(await p.getByTestId('jd').innerText()).not.toMatch(/[ăâđêôơưạảãàáậặẹẻẽếềểễệịọộợụứừửữựỳỵ]/i)
})

test('không có mật khẩu trang hoặc database thì tắt hẳn: không nút, không ghim', async ({ page }) => {
  await page.route('**/api/comments', (x) => x.fulfill({ json: { enabled: false, internal: false, threads: [] } }))
  await page.goto('/journey?detail=a8')
  await expect(page.getByTestId('jd-img')).toBeVisible()
  await expect(page.getByTestId('jd-tab-comments')).toHaveCount(0)
  await expect(page.getByTestId('c-pins')).toHaveCount(0)
  await expect(page.getByTestId('j-comments')).toHaveCount(0)
})

test('danh sách người nội bộ: lọc khách và nội bộ', async ({ browser }) => {
  const p = await open(browser, '/journey?lang=en')
  await p.getByTestId('j-comments').click()
  await enter(p)
  await p.getByTestId('c-sc-internal').click()
  await expect(p.getByTestId('c-row')).toHaveCount(1)
  await expect(p.getByTestId('c-row')).toContainText('SECRET')
  await p.getByTestId('c-sc-client').click()
  await expect(p.getByTestId('c-row').filter({ hasText: 'SECRET' })).toHaveCount(0)
})
