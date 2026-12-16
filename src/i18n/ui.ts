// Chữ phần trình bày (thanh bên, thanh công cụ, ghi chú). Chế độ 日本語: tiếng Nhật; chế độ English: tiếng Việt (cho team).
// Lấy nguyên từ CH và các nhãn trong syncToolbar() của v2.29.
export type UiLang = 'vi' | 'ja'

const UI = {
  sideLabel: ['Luồng và trường hợp', 'フローとケース'],
  caseList: ['Danh sách case', 'ケース一覧'],
  journey: ['Toàn cảnh luồng', '全体フロー'],
  phMenuT: ['Phase', 'フェーズ'],
  ph1: ['Phase 1', 'フェーズ1'],
  ph2: ['Phase 2', 'フェーズ2'],
  ph1T: ['Luồng chính, làm trước', 'メインの流れ・先に実装'],
  ph2T: ['Bản nâng cấp, làm sau', '改善版・次に実装'],
  pbUp: ['Nâng cấp', '改善'],
  pbNew: ['Mới', '新規'],
  search: ['Tìm case: A8, mời, FR-09…', 'ケースを検索：A8、招待、FR-09…'],
  noResult: ['Không có case phù hợp', '該当するケースがありません'],
  title: ['Live multi-host: prototype', 'Live multi-host: prototype'],
  appLang: ['Ngôn ngữ giao diện app', 'アプリの言語'],
  orient: ['Hướng màn hình', '画面の向き'],
  device: ['Loại máy', '端末'],
  dir: ['Dọc', '縦'],
  land: ['Ngang', '横'],
  portOnly: ['Màn hình này chỉ có bản dọc trong prototype', 'この画面はプロトタイプでは縦向きのみです'],
  hideN: ['Ẩn mô tả', '説明を隠す'],
  showN: ['Hiện mô tả', '説明を表示'],
  real: ['Kích thước thật', '実寸'],
  realTip: [
    'Bật: luôn đúng kích thước thật (1 pt = 1 px, dài quá thì cuộn). Tắt: thu nhỏ cho vừa màn hình (DevTools vẫn đo kích thước thật)',
    'オン：常に実寸（1 pt = 1 px、はみ出す場合はスクロール）。オフ：画面に収まるよう縮小（DevToolsの値は実寸のまま）',
  ],
  reset: ['Chạy lại', 'やり直す'],
  view: ['Hiển thị', '表示設定'],
  shot: ['Chụp màn hình', 'スクリーンショット'],
  shotT: ['Ảnh chụp màn hình', 'スクリーンショット'],
  shotCopy: ['Sao chép', 'コピー'],
  shotDl: ['Tải về', '保存'],
  shotBusy: ['Đang chụp…', '撮影中…'],
  shotCopied: ['Đã sao chép', 'コピーしました'],
  shotNoCopy: [
    'Trình duyệt không cho sao chép ảnh tự động. Bấm Tải về, hoặc chuột phải vào ảnh > Sao chép ảnh.',
    'ブラウザが画像のコピーを許可していません。「保存」を押すか、画像を右クリックしてコピーしてください',
  ],
  shotSaved: ['Đã lưu', '保存しました'],
  shotSaveFail: ['Không lưu được. Chuột phải vào ảnh > Lưu ảnh.', '保存できませんでした。画像を右クリックして保存してください'],
  shotErr: ['Không chụp được màn này. Thử lại.', '撮影できませんでした。もう一度お試しください'],
  shotTip: ['Phím tắt S: chụp lại', 'S キーでもう一度撮影'],
  shotClose: ['Đóng', '閉じる'],
  tryL: ['Thử', '試す'],
  flow: ['Diễn biến', '時間の流れ'],
  tagS: ['SRS', 'SRS'],
  tagP: ['Đã chốt', '決定済み'],
  tagN: ['Đề xuất mới', '新しい提案'],
  sumL0: ['Mục đích', '目的'],
  sumL1: ['Điều kiện', '前提'],
  sumL2: ['Kết quả mong đợi', '期待結果'],
  sumL3: ['Spec', '仕様'],
  foot: [
    'Ghi chú <b>SRS</b> bám theo SRS Android v2.17.0 và test case iOS 2.0.0 / Android 1.2.0. Ghi chú <b>Đã chốt</b> là phần mới hoặc thay đổi so với SRS, khách đã đồng ý; cần cập nhật vào SRS. Ghi chú <b>Đề xuất mới</b> là phần bổ sung sau rà soát, chờ khách duyệt. UI trong điện thoại theo shadcn preset b2pjIZwOW (Luma, Neutral, Green), icon Lucide.',
    '<b>SRS</b>はSRS Android v2.17.0とテストケースiOS 2.0.0／Android 1.2.0に基づく記載です。<b>決定済み</b>はSRSからの追加・変更でご承認済みのもの（SRSへの反映が必要）です。<b>新しい提案</b>はレビュー後の追加で、ご確認待ちです。端末内のUIはshadcnプリセットb2pjIZwOW（Luma、Neutral、Green）、アイコンはLucide。',
  ],
  sec: ['{n} giây', '{n}秒'],
} as const satisfies Record<string, readonly [string, string]>

export type UiKey = keyof typeof UI

export function ui(lang: UiLang, key: UiKey, n?: number) {
  const s: string = UI[key][lang === 'ja' ? 1 : 0]
  return n == null ? s : s.replace('{n}', String(n))
}

/** Đổi tham chiếu SRS sang tiếng Nhật (refJ của v2.29). */
export function refText(r: string, lang: UiLang) {
  if (lang !== 'ja') return r
  return r
    .replace(/thay đổi so với /g, '変更：')
    .replace(/^thay /, '変更：')
    .replace(/nhãn /g, 'ラベル ')
    .replace(/Bảng /g, '表 ')
    .replace(/Phụ lục /g, '付録 ')
    .replace(/bổ sung /g, '追加：')
    .replace(/ và /g, '、')
}
