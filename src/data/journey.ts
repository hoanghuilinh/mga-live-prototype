// Toàn cảnh luồng (/journey): mỗi làn là một vai trò, trục chính đi từ màn vào đến kết thúc,
// nhánh mở rộng là các trạng thái khác, lỗi và tình huống phụ. Cách trình bày học từ ui-journey-review (MIT).
// Chữ phần trình bày: vi (chế độ English) và ja (chế độ 日本語). Tiêu đề màn lấy từ case (registry).

export type JText = { vi: string; ja: string }

/** Một màn (case) trên trục hoặc trong nhánh; next: thao tác dẫn sang màn kế tiếp. */
export type JScreen = { id: string; next?: JText }
/** Ô chữ (điểm bắt đầu, điểm về): go là node cần bay tới khi bấm. */
export type JText2 = { key: string; text: JText; go?: string; next?: JText }
export type JStep = JScreen | JText2

/** Chuỗi màn trong một nhánh: màn đầu nối từ màn gốc (action), các màn sau nối theo next. */
export type JChain = { action?: JText; error?: boolean; nodes: JScreen[] }
export type JBranch = { id: string; from: string; title: JText; error?: boolean; chains: JChain[] }
export type JLane = { id: string; phase: 1 | 2; title: JText; desc: JText; spine: JStep[]; branches: JBranch[] }

const t = (vi: string, ja: string): JText => ({ vi, ja })
const one = (...ids: string[]): JChain[] => ids.map((id) => ({ nodes: [{ id }] }))
const err = (...ids: string[]): JChain[] => ids.map((id) => ({ error: true, nodes: [{ id }] }))

export const JOURNEY: JLane[] = [
  {
    id: 'artist',
    phase: 1,
    title: t('Nghệ sĩ phát live', 'アーティスト：配信する'),
    desc: t('Từ danh sách live, chuẩn bị, lên sóng, trong buổi phát đến khi kết thúc.', 'ライブ一覧から配信準備、配信開始、配信中のできごと、終了まで。'),
    spine: [
      { id: 'a1', next: t('Bấm 配信を開始する', '「配信を開始する」') },
      { id: 'a2', next: t('Bấm 配信する', '「配信する」') },
      { id: 'a8', next: t('Bấm X, xác nhận 配信を終了', '×→「配信を終了」') },
      { id: 'a12', next: t('Về danh sách', '一覧に戻る') },
      { key: 'artist-back', text: t('Về danh sách live (A1)', 'ライブ一覧へ（A1）'), go: 'a1' },
    ],
    branches: [
      { id: 'a1-err', from: 'a1', error: true, title: t('Không vào được', '入れない'), chains: err('e4') },
      {
        id: 'a2-opt',
        from: 'a2',
        title: t('Tuỳ chọn khi chuẩn bị', '配信準備のオプション'),
        chains: [
          { action: t('Tắt camera', 'カメラOFF'), nodes: [{ id: 'a3' }] },
          { action: t('Chọn video chờ', 'ふた絵を選ぶ'), nodes: [{ id: 'a4', next: t('Bấm 配信する', '「配信する」') }, { id: 'a6' }] },
        ],
      },
      { id: 'a2-err', from: 'a2', error: true, title: t('Lỗi khi chuẩn bị, lên sóng', '準備・配信開始のエラー'), chains: err('a5', 'e5', 'e3') },
      { id: 'a8-size', from: 'a8', title: t('Số người trên sân khấu', 'ステージの人数'), chains: one('a7', 'a9', 'a10', 'a16') },
      { id: 'a8-others', from: 'a8', title: t('Người phát khác', 'ほかの配信者'), chains: one('a13', 'a14', 'a11', 'a15') },
      {
        id: 'a8-share',
        from: 'a8',
        title: t('Chia sẻ ảnh, video', '写真・動画の共有'),
        chains: [
          {
            action: t('Bấm 写真・動画', '「写真・動画」'),
            nodes: [{ id: 'a17', next: t('Chọn một file', 'ファイルを選ぶ') }, { id: 'a18', next: t('Bấm 共有を開始', '「共有を開始」') }, { id: 'a19' }],
          },
          { action: t('Người khác đang chia sẻ', 'ほかの人が共有中'), nodes: [{ id: 'a20' }] },
          { action: t('File không hỗ trợ', '非対応のファイル'), error: true, nodes: [{ id: 'e7' }] },
        ],
      },
      {
        id: 'a8-invite',
        from: 'a8',
        title: t('Mời fan lên sân khấu', 'ファンをステージに招待'),
        chains: [
          { action: t('Bấm vào bình luận', 'コメントをタップ'), nodes: [{ id: 'c2', next: t('Fan nhận lời', 'ファンが参加') }, { id: 'c3' }] },
          { action: t('Fan từ chối', 'ファンが辞退'), nodes: [{ id: 'c4' }] },
          { action: t('Khách tự rời', 'ゲストが退出'), nodes: [{ id: 'c5' }] },
        ],
      },
      {
        id: 'a8-net',
        from: 'a8',
        error: true,
        title: t('Mạng không ổn định', '回線のトラブル'),
        chains: [
          { error: true, nodes: [{ id: 'e6' }] },
          { error: true, nodes: [{ id: 'e1', next: t('Sau 10 giây', '10秒後') }, { id: 'e2' }] },
        ],
      },
    ],
  },
  {
    id: 'viewer',
    phase: 1,
    title: t('Nghệ sĩ vào xem trước', 'アーティスト：視聴から参加'),
    desc: t('Nghệ sĩ vào xem buổi live đang phát, rồi tham gia phát.', '配信中のライブを視聴してから配信に参加します。'),
    spine: [
      { key: 'viewer-start', text: t('Từ danh sách live (A1): bấm 入場する', 'ライブ一覧（A1）で「入場する」'), go: 'a1', next: t('Vào xem', '視聴') },
      { id: 'b1', next: t('Bấm 配信に参加', '「配信に参加」') },
      { key: 'viewer-prep', text: t('Màn chuẩn bị (A2)', '配信準備（A2）へ'), go: 'a2' },
    ],
    branches: [{ id: 'b1-state', from: 'b1', title: t('Trạng thái sân khấu', 'ステージの状態'), chains: one('b2', 'b3') }],
  },
  {
    id: 'fan',
    phase: 1,
    title: t('Fan xem và lên sân khấu', 'ファン：視聴とステージ参加'),
    desc: t('Fan vào phòng, xem hình ghép, nhận lời mời, lên sân khấu, đến khi buổi live kết thúc.', '入室、合成映像の視聴、招待、ステージ参加、ライブ終了まで。'),
    spine: [
      { id: 'd1', next: t('Bấm 入場する', '「入場する」') },
      { id: 'd11', next: t('Tải xong', '読み込み完了') },
      { id: 'd2', next: t('Nghệ sĩ gửi lời mời', '招待が届く') },
      { id: 'd4', next: t('Bấm 参加する', '「参加する」') },
      { id: 'd5', next: t('Nghệ sĩ kết thúc', 'アーティストが終了') },
      { id: 'd8', next: t('Bấm 退出する', '「退出する」') },
      { key: 'fan-back', text: t('Về danh sách live (D1)', 'ライブ一覧へ（D1）'), go: 'd1' },
    ],
    branches: [
      { id: 'd1-state', from: 'd1', title: t('Trạng thái danh sách', '一覧の状態'), chains: [...one('d22', 'd23', 'd7'), ...err('e8')] },
      { id: 'd2-watch', from: 'd2', title: t('Trong lúc xem', '視聴中のできごと'), chains: one('d16', 'd17', 'd21', 'd12') },
      { id: 'd4-perm', from: 'd4', title: t('Chưa cấp quyền camera', 'カメラ権限なし'), chains: one('d14') },
      { id: 'd5-host', from: 'd5', title: t('Nghệ sĩ thao tác với bạn', 'アーティストの操作'), chains: one('d6', 'd13') },
    ],
  },
  {
    id: 'p2-artist',
    phase: 2,
    title: t('Phase 2: nghệ sĩ', 'フェーズ2：アーティスト'),
    desc: t('Đề xuất nâng cấp phía nghệ sĩ: danh sách có avatar, đổi thumbnail, đếm giờ, màn tổng kết, kiểm duyệt và mời.', 'アーティスト側の改善案：アバター付き一覧、サムネイル変更、配信時間、まとめ画面、モデレーションと招待。'),
    spine: [
      { id: 'p12', next: t('Bấm 配信を開始する', '「配信を開始する」') },
      { id: 'p21', next: t('Bấm 配信する', '「配信する」') },
      { id: 'p14', next: t('Bấm 配信を終了', '「配信を終了」') },
      { id: 'p15' },
    ],
    branches: [
      { id: 'p14-mod', from: 'p14', title: t('Kiểm duyệt bình luận', 'コメントのモデレーション'), chains: one('p1', 'p3', 'p5') },
      {
        id: 'p14-invite',
        from: 'p14',
        title: t('Mời và duyệt yêu cầu', '招待とリクエスト'),
        chains: [
          { action: t('Mở 参加者', '「参加者」を開く'), nodes: [{ id: 'p16', next: t('Tìm tên', '検索') }, { id: 'p17' }] },
          { action: t('Có yêu cầu', 'リクエストあり'), nodes: [{ id: 'p7' }] },
        ],
      },
      { id: 'p14-name', from: 'p14', title: t('Thông báo có tên', '名前付きの通知'), chains: one('p13') },
    ],
  },
  {
    id: 'p2-fan',
    phase: 2,
    title: t('Phase 2: fan', 'フェーズ2：ファン'),
    desc: t('Đề xuất nâng cấp phía fan: màn chờ, thả tim, xin lên sân khấu, slow mode, chia sẻ link.', 'ファン側の改善案：待機画面、ハート、ステージ参加リクエスト、スローモード、リンク共有。'),
    spine: [
      { id: 'p23', next: t('Nghệ sĩ bắt đầu phát', 'アーティストが配信開始') },
      { id: 'p26', next: t('Xin lên sân khấu', '参加をリクエスト') },
      { id: 'p8', next: t('Nghệ sĩ mời', 'アーティストが招待') },
      { key: 'p2fan-invite', text: t('Nhận lời mời (D4)', '招待を受ける（D4）へ'), go: 'd4' },
    ],
    branches: [
      { id: 'p23-ended', from: 'p23', title: t('Link buổi đã kết thúc', '終了したライブのリンク'), chains: one('p20') },
      { id: 'p26-watch', from: 'p26', title: t('Tương tác khi xem', '視聴中の操作'), chains: [...one('p24', 'p2', 'p6', 'p22', 'p11', 'p25'), ...err('p19')] },
      { id: 'p26-kick', from: 'p26', error: true, title: t('Bị mời ra khỏi live', 'ライブから退出させられる'), chains: err('p4') },
      { id: 'p8-req', from: 'p8', title: t('Khi đang xin lên', 'リクエスト中'), chains: one('p9', 'p10', 'p18') },
    ],
  },
]

export const isScreen = (s: JStep): s is JScreen => 'id' in s

/** Mọi màn theo thứ tự đọc: trục chính của từng làn, rồi các nhánh (dùng cho Trước/Sau trong màn chi tiết). */
export function journeyOrder(lanes: JLane[] = JOURNEY): string[] {
  const out: string[] = []
  for (const l of lanes) {
    for (const s of l.spine) if (isScreen(s)) out.push(s.id)
    for (const b of l.branches) for (const c of b.chains) for (const n of c.nodes) out.push(n.id)
  }
  return out
}

/** Thứ tự xem trong màn chi tiết: mỗi màn trên trục, ngay sau là các màn trong nhánh của nó (như ui-journey-review). */
export function detailOrder(lanes: JLane[] = JOURNEY): { id: string; lane: string; branch?: string; depth: 0 | 1 }[] {
  const out: { id: string; lane: string; branch?: string; depth: 0 | 1 }[] = []
  for (const l of lanes)
    for (const s of l.spine) {
      if (!isScreen(s)) continue
      out.push({ id: s.id, lane: l.id, depth: 0 })
      for (const b of l.branches) if (b.from === s.id) for (const c of b.chains) for (const n of c.nodes) out.push({ id: n.id, lane: l.id, branch: b.id, depth: 1 })
    }
  return out
}
