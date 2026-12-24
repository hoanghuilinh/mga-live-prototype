// Nối dây từ đúng phần tử ở Toàn cảnh luồng (v3.25, Linh chọn làm bản chính ở v3.27).
// Chỉ khai báo thao tác bấm thật; màn tự chuyển, do người khác hoặc hết giờ thì không có ở đây, dây vẫn đi từ cạnh màn.
// Vị trí phần tử đo từ app chạy thật bằng scripts/journey-taps.mjs, không gõ tay.
import type { JText } from './journey'
import { CURRENT_RECTS, CURRENT_TAP_BRANCH, CURRENT_TAP_EDGE, CURRENT_TAP_STATE } from './journey-current'
import rects from './journey-taps.json'

export type TapRects = Record<string, number[]>
export const TAP_RECTS: Record<'ja' | 'en', TapRects> = { ja: { ...rects.ja, ...CURRENT_RECTS }, en: { ...rects.en, ...CURRENT_RECTS } }

const t = (vi: string, ja: string): JText => ({ vi, ja })

/** Hướng dây ra khỏi phần tử: thẳng sang phải, hoặc vòng qua khoảng trống khi bên phải có phần tử khác. */
export type TapEdge = { el: string; exit?: 'top' | 'above' | 'below'; label?: JText }
/** under: đi dưới hàng nút sang phải, không đè nút bên cạnh; phần tử sát mép phải thì đi thẳng ra. */
export type TapBranch = { els: string[]; exit: 'left' | 'right' | 'down' | 'under' }
export type TapState = { el: string; text?: JText }
/** Dây giữa hai màn (khoá là "màn>màn kế"). */
export const TAP_EDGE: Record<string, TapEdge> = {
  'a1>a2': { el: 'a1.start', label: t('Bấm 配信を開始する', '「配信を開始する」') },
  'a2>a8': { el: 'a2.go', label: t('Bấm 配信する', '「配信する」') },
  'a8>a12': { el: 'a8.end', exit: 'top', label: t('Bấm X', '「×」') },
  'a12>artist-back': { el: 'a12.ok', label: t('Bấm 配信を終了, về danh sách', '「配信を終了」') },
  'a4>a6': { el: 'a4.pick', label: t('Chọn video, rồi bấm 配信する', '動画を選び「配信する」') },
  'a17>a18': { el: 'a17.item', exit: 'above', label: t('Chọn một file', 'ファイルを選ぶ') },
  'a18>a19': { el: 'a18.go', label: t('Bấm 共有を開始', '「共有を開始」') },
  'c2>c3': { el: 'c2.invite', label: t('Bấm ステージに招待する, fan nhận lời', '「ステージに招待する」→ファンが参加') },
  'viewer-start>b1': { el: 'a1.join', exit: 'below', label: t('Bấm 入場する', '「入場する」') },
  'b1>viewer-prep': { el: 'b1.go', label: t('Bấm 配信に参加', '「配信に参加」') },
  'd1>d11': { el: 'd1.join', label: t('Bấm 入場する', '「入場する」') },
  'd4>d5': { el: 'd4.ok', label: t('Bấm 参加する', '「参加する」') },
  'd8>fan-back': { el: 'd8.ok', label: t('Bấm 退出する', '「退出する」') },
  'p12>p21': { el: 'p12.start', label: t('Bấm 配信を開始する', '「配信を開始する」') },
  'p21>p14': { el: 'p21.go', label: t('Bấm 配信する', '「配信する」') },
  'p14>p15': { el: 'p14.end', exit: 'top', label: t('Bấm X, xác nhận 配信を終了', '「×」→「配信を終了」') },
  'p26>p8': { el: 'p26.req', label: t('Bấm ステージ参加をリクエスト', '「ステージ参加をリクエスト」') },
  'p16>p17': { el: 'p16.search', label: t('Gõ tên vào ô tìm', '名前で検索') },
  ...CURRENT_TAP_EDGE,
}

/** Nhánh mà mọi màn đều mở từ phần tử này; nhánh trạng thái (không bấm gì) vẫn nối từ cạnh màn. */
export const TAP_BRANCH: Record<string, TapBranch> = {
  'a1-err': { els: ['a1.join'], exit: 'left' },
  'a2-opt': { els: ['a2.cam', 'a2.set'], exit: 'right' },
  'a8-share': { els: ['a8.media'], exit: 'down' },
  'a8-invite': { els: ['a8.comment'], exit: 'left' },
  'p14-mod': { els: ['p14.comment'], exit: 'left' },
  'p14-invite': { els: ['p14.parts'], exit: 'down' },
  ...CURRENT_TAP_BRANCH,
}

/** Màn đầu chuỗi trong nhánh: mở từ phần tử nào (khoanh khi rê chuột) và dòng ghi thao tác. */
export const TAP_STATE: Record<string, TapState> = {
  e4: { el: 'a1.join', text: t('Bấm 入場する', '「入場する」') },
  a3: { el: 'a2.cam' },
  a4: { el: 'a2.set', text: t('Bấm 設定する', '「設定する」') },
  e5: { el: 'a2.set', text: t('Bấm 設定する, chọn video', '「設定する」→動画を選ぶ') },
  e3: { el: 'a2.go', text: t('Bấm 配信する', '「配信する」') },
  a17: { el: 'a8.media' },
  e7: { el: 'a8.media' },
  c2: { el: 'a8.comment' },
  p1: { el: 'p14.comment', text: t('Bấm vào bình luận', 'コメントをタップ') },
  p3: { el: 'p14.comment', text: t('Bấm vào bình luận', 'コメントをタップ') },
  p5: { el: 'p14.comment', text: t('Bấm vào bình luận', 'コメントをタップ') },
  p16: { el: 'p14.parts', text: t('Bấm nút 参加者', '「参加者」ボタン') },
  p2: { el: 'p26.input', text: t('Gửi một bình luận', 'コメントを送信') },
  p19: { el: 'p26.input', text: t('Gửi bình luận có từ cấm', 'NGワードを送信') },
  p6: { el: 'p26.comment', text: t('Bấm vào bình luận', 'コメントをタップ') },
  p22: { el: 'p26.share', text: t('Bấm nút chia sẻ', '共有ボタン') },
  ...CURRENT_TAP_STATE,
}
