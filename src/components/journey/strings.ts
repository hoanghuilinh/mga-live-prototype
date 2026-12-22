// Chữ của trang Toàn cảnh luồng (/journey). Chế độ 日本語: tiếng Nhật; chế độ English: tiếng Việt (cho team).
import type { UiLang } from '@/i18n/ui'

const S = {
  title: ['Toàn cảnh luồng', '全体フロー'],
  sub: ['{n} màn, theo vai trò', '{n}画面・役割別'],
  back: ['Prototype', 'プロトタイプ'],
  search: ['Tìm màn: A8, mời, lỗi…', '画面を検索：A8、招待、エラー…'],
  noResult: ['Không có màn phù hợp', '該当する画面がありません'],
  phase: ['Phạm vi', '範囲'],
  ph1: ['Phase 1', 'フェーズ1'],
  ph12: ['Phase 1 + 2', 'フェーズ1＋2'],
  expand: ['Mở hết nhánh', 'すべて展開'],
  collapse: ['Thu gọn nhánh', 'すべて折りたたむ'],
  zoomIn: ['Phóng to', '拡大'],
  zoomOut: ['Thu nhỏ', '縮小'],
  fit: ['Xem toàn bộ (0)', '全体を表示（0）'],
  real: ['Về 100%', '100%に戻す'],
  map: ['Bản đồ thu nhỏ', 'ミニマップ'],
  canvas: ['Sơ đồ luồng màn hình', '画面フロー図'],
  go: ['Đến', '移動'],
  refSame: ['Quay lại màn của luồng này', 'このフローの画面に戻る'],
  refOther: ['Thuộc luồng: {t}', '別フロー：{t}'],
  from: ['Từ', '元の画面'],
  phaseBadge: ['Phase {n}', 'フェーズ{n}'],
  close: ['Đóng', '閉じる'],
  prev: ['Trước', '前へ'],
  next: ['Sau', '次へ'],
  openCase: ['Mở trong prototype', 'プロトタイプで開く'],
  liveT: ['Màn hình chạy thật', '実際に動く画面'],
  helpT: ['Cách xem', '見かた'],
  help: [
    'Kéo hoặc cuộn để di chuyển; Ctrl + cuộn hoặc chụm hai ngón để phóng to. Mỗi hàng là một vai trò, đi từ trái sang phải. Bấm nút dưới màn để mở các trạng thái khác; nhánh đỏ là lỗi. Bấm một màn để xem bản chạy thật.',
    'ドラッグかスクロールで移動、Ctrl＋スクロールかピンチで拡大縮小します。1行が1つの役割で、左から右へ進みます。画面の下のボタンでほかの状態を展開します（赤はエラー）。画面を押すと実際に動く画面を表示します。',
  ],
  keys: ['Phím tắt: + − phóng, 0 xem toàn bộ, 1 về 100%, M bản đồ, ⌘K hoặc / tìm', 'ショートカット：＋ − 拡大縮小、0 全体、1 100%、M ミニマップ、⌘K か / で検索'],
  screens: ['{n} màn', '{n}画面'],
  closeBranch: ['Thu gọn nhánh này', 'このブランチを閉じる'],
  loading: ['Đang tải sơ đồ… {n}%', '読み込み中… {n}%'],
  palette: ['Tìm màn hoặc lệnh', '画面・コマンドを検索'],
  palHint: ['Enter: đến màn · Shift + Enter: mở chi tiết · Esc: đóng', 'Enter：画面へ移動・Shift＋Enter：詳細を開く・Esc：閉じる'],
  grpScreens: ['Màn hình', '画面'],
  grpActions: ['Lệnh', 'コマンド'],
  actFit: ['Xem toàn bộ', '全体を表示'],
  act100: ['Về 100%', '100%で表示'],
  actMini: ['Bật/tắt bản đồ thu nhỏ', 'ミニマップの表示切替'],
  actPhase1: ['Chỉ phase 1', 'フェーズ1のみ'],
  actPhase2: ['Phase 1 + 2', 'フェーズ1＋2'],
  actLang: ['Đổi ngôn ngữ (日本語 / English)', '言語を切り替え（日本語／English）'],
  live: ['Chạy thử', '操作してみる'],
  shot: ['Ảnh màn', 'スクリーンショット'],
  outline: ['Mọi màn', 'すべての画面'],
  zoomHint: ['Bấm đúp để phóng to', 'ダブルクリックで拡大'],
  branches: ['Nhánh từ màn này', 'この画面からのブランチ'],
  zoom: ['Thu phóng', 'ズーム'],
  gotIt: ['Đã hiểu', '閉じる'],
} as const satisfies Record<string, readonly [string, string]>

export type JsKey = keyof typeof S

export function JS(lang: UiLang, key: JsKey, n?: number) {
  const s: string = S[key][lang === 'ja' ? 1 : 0]
  return n == null ? s : s.replace('{n}', String(n))
}
