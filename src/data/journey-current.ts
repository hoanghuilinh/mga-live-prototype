// App hiện tại (v3.29): màn hình và luồng của app đang chạy, ảnh chụp trên máy thật và máy ảo, để so với bản đề xuất.
// Khác các làn trong journey.ts: chỉ có ảnh (public/journey/current/<mã>.jpg, 786 × 1704), không có case chạy thật, một bộ ảnh cho cả hai ngôn ngữ.
import type { JLane, JText } from './journey'
import type { TapBranch, TapEdge, TapRects, TapState } from './journey-taps'

const t = (vi: string, ja: string): JText => ({ vi, ja })

export const CURRENT_LANES: JLane[] = [
  {
    id: 'current-artist',
    phase: 0,
    title: t('App hiện tại: nghệ sĩ phát live', '現行アプリ：アーティストの配信'),
    desc: t('Ảnh chụp trên máy Samsung, app hiện tại 4.4.0 (DEV), từ Home đến khi kết thúc phát.', 'Samsung端末で撮影した現行アプリ4.4.0（DEV）。ホームから配信終了まで。'),
    spine: [
      { id: 'o1', next: t('Bấm JAM’S Live', '「JAM’S Live」') },
      { id: 'o2', next: t('Bấm Go Live', '「Go Live」') },
      { id: 'o3', next: t('Bấm SEND PUSH', '「SEND PUSH」') },
      { id: 'o4', next: t('Bấm OK', '「OK」') },
      { id: 'o15', next: t('Bấm END', '「END」') },
      { id: 'o16', next: t('Bấm OK', '「OK」') },
      { id: 'o17' },
    ],
    branches: [
      {
        id: 'o2-err',
        from: 'o2',
        error: true,
        title: t('Chưa cấp quyền', '権限がない'),
        chains: [
          { error: true, nodes: [{ id: 'o5', next: t('Từ chối', '拒否') }, { id: 'o6' }] },
        ],
      },
      {
        id: 'o3-opt',
        from: 'o3',
        title: t('Tuỳ chọn khi chuẩn bị', '配信準備のオプション'),
        chains: [
          { action: t('Bấm icon mic', 'マイクアイコン'), nodes: [{ id: 'o7' }] },
          { action: t('Bấm icon camera', 'カメラアイコン'), nodes: [{ id: 'o8' }] },
          { action: t('Bấm icon xoay', '回転アイコン'), nodes: [{ id: 'o9' }] },
          { action: t('Bấm icon ảnh ở COVER', 'COVERの画像アイコン'), nodes: [{ id: 'o10', next: t('Chọn từ thư viện', 'ライブラリから選ぶ') }, { id: 'o11', next: t('Chọn video', '動画を選ぶ') }, { id: 'o12', next: t('Bấm OK', '「OK」') }, { id: 'o13' }] },
          { action: t('Bấm × trên video chờ', 'ふた絵の×'), nodes: [{ id: 'o14' }] },
        ],
      },
      {
        id: 'o4-cover',
        from: 'o4',
        title: t('Có đặt video chờ', 'ふた絵を設定した場合'),
        chains: [
          { action: t('Bấm OK', '「OK」'), nodes: [{ id: 'o18', next: t('Bấm STOP SHARE', '「STOP SHARE」') }, { id: 'o19' }] },
        ],
      },
      {
        id: 'o15-share',
        from: 'o15',
        title: t('Chia sẻ ảnh, video', '写真・動画の共有'),
        chains: [
          { action: t('Bấm icon ảnh', '画像アイコン'), nodes: [{ id: 'o20', next: t('Chọn video', '動画を選ぶ') }, { id: 'o21', next: t('Bấm OK', '「OK」') }, { id: 'o22', next: t('Bấm STOP SHARE', '「STOP SHARE」') }, { id: 'o23' }] },
        ],
      },
      {
        id: 'o15-opt',
        from: 'o15',
        title: t('Thao tác khi đang phát', '配信中の操作'),
        chains: [
          { action: t('Bấm icon camera', 'カメラアイコン'), nodes: [{ id: 'o24', next: t('Bấm lại icon camera', 'もう一度カメラアイコン') }, { id: 'o25' }] },
          { action: t('Bấm icon xoay', '回転アイコン'), nodes: [{ id: 'o26' }] },
        ],
      },
    ],
  },
  {
    id: 'current-viewer',
    phase: 0,
    title: t('App hiện tại: nghệ sĩ vào xem', '現行アプリ：アーティストの視聴'),
    desc: t('Ảnh chụp trên máy Samsung, lúc không còn ai phát.', 'Samsung端末で撮影。配信者がいない状態です。'),
    spine: [
      { key: 'current-viewer-start', go: 'o17', next: t('Bấm Join', '「Join」') },
      { id: 'o27', next: t('Bấm END', '「END」') },
      { id: 'o28', next: t('Bấm OK', '「OK」') },
      { key: 'current-viewer-back', go: 'o17' },
    ],
    branches: [
      {
        id: 'o27-set',
        from: 'o27',
        title: t('Cài đặt', '設定'),
        chains: [
          { action: t('Bấm icon cài đặt', '設定アイコン'), nodes: [{ id: 'o29' }] },
        ],
      },
    ],
  },
  {
    id: 'current-fan',
    phase: 0,
    title: t('App hiện tại: fan xem', '現行アプリ：ファンの視聴'),
    desc: t('Ảnh chụp trên máy ảo Medium Phone vì Samsung đang dùng tài khoản nghệ sĩ.', 'Samsungはアーティストアカウントのため、エミュレーター（Medium Phone）で撮影。'),
    spine: [
      { id: 'o30', next: t('Bấm Join', '「Join」') },
      { id: 'o31', next: t('Bấm END', '「END」') },
      { id: 'o32', next: t('Bấm OK', '「OK」') },
      { key: 'current-fan-back', go: 'o30' },
    ],
    branches: [
      {
        id: 'o31-state',
        from: 'o31',
        title: t('Trong lúc xem', '視聴中のできごと'),
        chains: [
          { nodes: [{ id: 'o33' }] },
          { nodes: [{ id: 'o34' }] },
          { nodes: [{ id: 'o35' }] },
        ],
      },
    ],
  },
]

/** Nội dung một màn: tiêu đề, ba dòng tóm tắt (mục đích, điều kiện, nội dung) và nơi chụp. */
export type CurrentScreen = { id: string; title: JText; summary: { vi: string[]; ja: string[]; sp: string } }
const s = (id: string, title: JText, sp: string, vi: string[], ja: string[]): CurrentScreen => ({ id, title, summary: { vi, ja, sp } })
const SAMSUNG = 'Samsung, app 4.4.0 (DEV)'
const EMU = 'Medium Phone (fan), app DEV'

export const CURRENT: Record<string, CurrentScreen> = Object.fromEntries(
  [
    s('o1', t('Màn Home', 'ホーム'), SAMSUNG, ['Vào danh sách live từ Home', 'Đã đăng nhập tài khoản nghệ sĩ', 'Thanh JAM’S Live, có nhãn STREAMING khi có chương trình đang phát'], ['ホームからライブ一覧に入る', 'アーティストアカウントでログイン済み', 'JAM’S Liveバー。配信中の番組があるとSTREAMINGを表示']),
    s('o2', t('Danh sách live', 'ライブ一覧'), SAMSUNG, ['Chọn chương trình để phát', 'Tài khoản có quyền phát', 'Tên chương trình, trạng thái Stream offline, nút Go Live'], ['配信する番組を選ぶ', '配信権限のあるアカウント', '番組名、Stream offline、Go Liveボタン']),
    s('o3', t('Chuẩn bị: mặc định', '配信準備：標準'), SAMSUNG, ['Kiểm tra hình trước khi phát', 'Đã cấp quyền camera và mic', 'Nút END, mic, camera, đổi camera, xoay màn hình; hình xem trước; COVER; nút SEND PUSH'], ['配信前に映像を確認する', 'カメラとマイクの権限が許可済み', 'END、マイク、カメラ、カメラ切替、画面回転、プレビュー、COVER、SEND PUSH']),
    s('o4', t('Xác nhận bắt đầu phát', '配信開始の確認'), SAMSUNG, ['Xác nhận trước khi lên sóng', 'Vừa bấm SEND PUSH', 'Hộp thoại báo hình và tiếng sẽ được phát, đồng thời gửi thông báo đẩy; nút Cancel, OK'], ['配信開始前の確認', 'SEND PUSHを押した直後', '映像と音声の配信、PUSH通知の送信を知らせるダイアログ。Cancel、OK']),
    s('o5', t('Xin quyền camera, mic', 'カメラ・マイクの権限確認'), SAMSUNG, ['Xin quyền để phát', 'Mở màn chuẩn bị khi chưa cấp quyền', 'Hộp thoại của máy, hỏi camera rồi đến mic'], ['配信に必要な権限を求める', '権限がない状態で配信準備を開く', '端末のダイアログ。カメラ、マイクの順に確認']),
    s('o6', t('Chuẩn bị: thiếu quyền', '配信準備：権限なし'), SAMSUNG, ['Báo thiếu quyền', 'Đã từ chối quyền camera hoặc mic', 'Hộp thoại Permission is required to stream; nút List of Live Events, Settings'], ['権限不足を知らせる', 'カメラまたはマイクの権限を拒否', 'Permission is required to stream。List of Live Events、Settings']),
    s('o7', t('Chuẩn bị: tắt mic', '配信準備：マイクOFF'), SAMSUNG, ['Tắt mic trước khi phát', 'Bấm icon mic', 'Icon mic có gạch chéo'], ['配信前にマイクを切る', 'マイクアイコンを押す', 'マイクアイコンに斜線']),
    s('o8', t('Chuẩn bị: tắt camera', '配信準備：カメラOFF'), SAMSUNG, ['Chỉ phát tiếng', 'Bấm icon camera', 'Nền đen, tên tài khoản ở giữa; ảnh này mic cũng đang tắt'], ['音声のみで配信する', 'カメラアイコンを押す', '黒い画面にアカウント名。この画像ではマイクもOFF']),
    s('o9', t('Chuẩn bị: màn hình ngang', '配信準備：横向き'), SAMSUNG, ['Phát ở hướng ngang', 'Bấm icon xoay màn hình', 'COVER bên trái, hình xem trước bên phải'], ['横向きで配信する', '画面回転アイコンを押す', '左にCOVER、右にプレビュー']),
    s('o10', t('Video chờ: hộp chọn nguồn', 'ふた絵：選択ダイアログ'), SAMSUNG, ['Chọn video chờ', 'Bấm icon ảnh ở dòng COVER', 'Nút Select a video from your Camera Roll, Cancel'], ['ふた絵を選ぶ', 'COVERの画像アイコンを押す', 'Select a video from your Camera Roll、Cancel']),
    s('o11', t('Video chờ: thư viện của máy', 'ふた絵：端末のライブラリ'), SAMSUNG, ['Chọn file video', 'Bấm Select a video from your Camera Roll', 'Màn chọn file của máy, chỉ hiện video'], ['動画ファイルを選ぶ', 'Select a video from your Camera Rollを押す', '端末のファイル選択画面。動画のみ表示']),
    s('o12', t('Video chờ: xác nhận', 'ふた絵：確認'), SAMSUNG, ['Xem lại video trước khi đặt', 'Đã chọn một video', 'Ảnh video, bấm để xem thử; nút Cancel, OK'], ['設定前に動画を確認する', '動画を選択済み', '動画のサムネイル（押すと再生）。Cancel、OK']),
    s('o13', t('Chuẩn bị: đã đặt video chờ', '配信準備：ふた絵設定済み'), SAMSUNG, ['Video chờ sẽ phát trước khi chuyển sang camera', 'Đã bấm OK', 'Ảnh video chờ ở COVER, nút × để gỡ; ảnh này mic đang tắt'], ['カメラに切り替える前にふた絵を流す', 'OKを押した後', 'COVERにふた絵のサムネイルと×ボタン。この画像ではマイクOFF']),
    s('o14', t('Gỡ video chờ', 'ふた絵の解除'), SAMSUNG, ['Bỏ video chờ đã đặt', 'Bấm × trên video chờ', 'Hộp thoại Remove the “Starting Soon” Screen?; nút huỷ, OK'], ['設定したふた絵を外す', 'ふた絵の×を押す', 'Remove the “Starting Soon” Screen? キャンセル、OK']),
    s('o15', t('Đang phát bằng camera', 'カメラで配信中'), SAMSUNG, ['Phát hình từ camera', 'Đã lên sóng', 'Nút END, tên chương trình, chia sẻ, mic, camera, đổi camera, xoay; hình của mình; icon bình luận. Ảnh này mic đang tắt'], ['カメラ映像を配信する', '配信を開始済み', 'END、番組名、共有、マイク、カメラ、カメラ切替、回転、自分の映像、コメントアイコン。この画像ではマイクOFF']),
    s('o16', t('Xác nhận kết thúc phát', '配信終了の確認'), SAMSUNG, ['Xác nhận trước khi dừng phát', 'Bấm END khi đang phát', 'Hộp thoại This will end the stream; nút Cancel, OK'], ['配信を止める前の確認', '配信中にENDを押す', 'This will end the stream。Cancel、OK']),
    s('o17', t('Danh sách live: có ON AIR', 'ライブ一覧：ON AIR'), SAMSUNG, ['Về danh sách sau khi dừng phát', 'Vừa kết thúc phát', 'Nhãn ON AIR, nút Go Live và Join; nhãn ON AIR vẫn còn ngay sau khi dừng phát'], ['配信終了後に一覧へ戻る', '配信を終了した直後', 'ON AIRラベル、Go LiveとJoin。終了直後もON AIRが残る']),
    s('o18', t('Đang phát video chờ', 'ふた絵を配信中'), SAMSUNG, ['Phát video chờ trước khi lên hình', 'Đã đặt video chờ rồi bắt đầu phát', 'Now Preparing..., thời gian đã phát, ảnh video chờ; nút STOP SHARE'], ['カメラの前にふた絵を流す', 'ふた絵を設定して配信開始', 'Now Preparing...、経過時間、サムネイル、STOP SHARE']),
    s('o19', t('Xác nhận chuyển sang camera', 'カメラへの切り替え確認'), SAMSUNG, ['Dừng video chờ, chuyển sang camera', 'Bấm STOP SHARE khi đang phát video chờ', 'Hộp thoại Live streaming will start; nút Cancel, OK'], ['ふた絵を止めてカメラに切り替える', 'ふた絵の配信中にSTOP SHAREを押す', 'Live streaming will start。Cancel、OK']),
    s('o20', t('Chia sẻ: chọn file', '共有：ファイルを選ぶ'), SAMSUNG, ['Chọn nội dung để chia sẻ', 'Bấm icon ảnh trên thanh nút', 'Màn chọn file của máy'], ['共有する内容を選ぶ', '上部の画像アイコンを押す', '端末のファイル選択画面']),
    s('o21', t('Chia sẻ: xác nhận', '共有：確認'), SAMSUNG, ['Xem lại trước khi chia sẻ', 'Đã chọn một video', 'Share this video, ảnh video; nút Cancel, OK'], ['共有前に確認する', '動画を選択済み', 'Share this video、サムネイル。Cancel、OK']),
    s('o22', t('Đang chia sẻ video', '動画を共有中'), SAMSUNG, ['Người xem thấy video thay cho camera', 'Đã bấm OK', 'Sharing Video, thời gian, ảnh video; nút STOP SHARE'], ['視聴者にはカメラの代わりに動画が表示される', 'OKを押した後', 'Sharing Video、経過時間、サムネイル、STOP SHARE']),
    s('o23', t('Xác nhận dừng chia sẻ', '共有停止の確認'), SAMSUNG, ['Dừng chia sẻ, về lại camera', 'Bấm STOP SHARE', 'Hộp thoại Stop Video Screen Sharing; nút Cancel, OK'], ['共有を止めてカメラに戻す', 'STOP SHAREを押す', 'Stop Video Screen Sharing。Cancel、OK']),
    s('o24', t('Đang phát: tắt camera', '配信中：カメラOFF'), SAMSUNG, ['Chỉ phát tiếng', 'Bấm icon camera khi đang phát', 'Nền đen, icon camera gạch chéo và tên tài khoản'], ['音声のみで配信する', '配信中にカメラアイコンを押す', '黒い画面にカメラOFFアイコンとアカウント名']),
    s('o25', t('Xác nhận bật lại camera', 'カメラONの確認'), SAMSUNG, ['Tránh bật nhầm camera', 'Bấm icon camera khi camera đang tắt', 'Hộp thoại This will end the sound stream; nút Cancel, OK'], ['誤ってカメラをONにするのを防ぐ', 'カメラOFF中にカメラアイコンを押す', 'This will end the sound stream。Cancel、OK']),
    s('o26', t('Đang phát: màn hình ngang', '配信中：横向き'), SAMSUNG, ['Phát ở hướng ngang', 'Bấm icon xoay', 'Hình phát nằm bên trái, bên phải trống'], ['横向きで配信する', '回転アイコンを押す', '左に映像、右側は空き']),
    s('o27', t('Vào xem: chưa có người phát', '視聴：配信者がいない'), SAMSUNG, ['Nghệ sĩ vào xem chương trình', 'Chương trình còn ON AIR nhưng không ai đang phát', 'Ảnh chờ FanStream; nút END, xoay, cài đặt, bình luận. Không có nút tham gia phát'], ['アーティストが番組を視聴する', 'ON AIRだが配信者がいない', 'FanStreamの待機画像。END、回転、設定、コメント。配信に参加するボタンはない']),
    s('o28', t('Xác nhận rời phòng', '退室の確認'), SAMSUNG, ['Xác nhận trước khi rời phòng', 'Bấm END khi đang xem', 'Hộp thoại Are you sure you want to leave the room?; nút Cancel, OK'], ['退室前の確認', '視聴中にENDを押す', 'Are you sure you want to leave the room? Cancel、OK']),
    s('o29', t('Cài đặt khi xem', '視聴中の設定'), SAMSUNG, ['Tải lại video', 'Bấm icon cài đặt', 'Bảng Video Settings, nút Reload Video'], ['映像を再読み込みする', '設定アイコンを押す', 'Video SettingsとReload Video']),
    s('o30', t('Danh sách live (fan)', 'ライブ一覧（ファン）'), EMU, ['Chọn chương trình để xem', 'Tài khoản fan', 'Nhãn ON AIR và nút Join, không có Go Live'], ['視聴する番組を選ぶ', 'ファンのアカウント', 'ON AIRとJoin。Go Liveはない']),
    s('o31', t('Đang xem', '視聴中'), EMU, ['Xem nghệ sĩ phát', 'Nghệ sĩ đang phát bằng camera', 'Hình của nghệ sĩ; nút END, xoay, cài đặt, bình luận'], ['アーティストの配信を見る', 'アーティストがカメラで配信中', 'アーティストの映像。END、回転、設定、コメント']),
    s('o32', t('Xác nhận rời phòng (fan)', '退室の確認（ファン）'), EMU, ['Xác nhận trước khi rời phòng', 'Bấm END khi đang xem', 'Hộp thoại Are you sure you want to leave the room?; nút Cancel, OK'], ['退室前の確認', '視聴中にENDを押す', 'Are you sure you want to leave the room? Cancel、OK']),
    s('o33', t('Xem khi nghệ sĩ chia sẻ video', '動画共有中の視聴'), EMU, ['Xem video được chia sẻ', 'Nghệ sĩ đang chia sẻ video', 'Video thay cho hình camera'], ['共有された動画を見る', 'アーティストが動画を共有中', 'カメラ映像の代わりに動画を表示']),
    s('o34', t('Xem khi nghệ sĩ tắt camera', 'カメラOFF中の視聴'), EMU, ['Biết nghệ sĩ đang tắt camera', 'Nghệ sĩ tắt camera', 'Khung xám, icon camera gạch chéo, không có tên'], ['アーティストのカメラOFFが分かる', 'アーティストがカメラをOFF', 'グレーの枠にカメラOFFアイコン。名前はない']),
    s('o35', t('Nghệ sĩ đã dừng phát', 'アーティストが配信を終了'), EMU, ['Trạng thái sau khi nghệ sĩ dừng phát', 'Khoảng 20 giây sau khi nghệ sĩ dừng', 'Vùng hình màu đen, không có thông báo nào'], ['配信終了後の状態', 'アーティストの終了から約20秒後', '映像部分は黒いまま。お知らせは表示されない']),
  ].map((x) => [x.id, x]),
)

/** Vị trí phần tử được bấm trên ảnh, pt của máy 393 × 852: [x, y, rộng, cao, bo góc]. Đo trên ảnh chụp. */
export const CURRENT_RECTS: TapRects = {
  'o1.live': [16, 122.3, 361, 50.2, 22],
  'o2.go': [40, 524.4, 312.9, 60, 22],
  'o3.mic': [236.2, 30.6, 34.2, 34.2, 17],
  'o3.cam': [270.4, 30.6, 34.2, 34.2, 17],
  'o3.cover': [337, 423.9, 40, 40, 10],
  'o3.push': [159, 660.8, 75, 75, 37],
  'o3.rotate': [338.8, 30.6, 34.2, 34.2, 17],
  'o4.ok': [208.5, 431.9, 101.2, 40, 20],
  'o10.pick': [81.1, 378.1, 230.3, 32, 16],
  'o11.item': [22.2, 231.4, 172.1, 223.4, 8],
  'o12.ok': [227.4, 505.4, 90.2, 32, 16],
  'o15.end': [20, 34.2, 58.2, 26.9, 13],
  'o15.share': [203, 30.6, 31.3, 34.2, 10],
  'o16.ok': [208.5, 431.9, 101.2, 40, 20],
  'o17.join': [40, 524.4, 312.9, 60, 22],
  'o18.stop': [166.7, 689.6, 60, 60, 30],
  'o20.item': [22.2, 231.4, 172.1, 223.4, 8],
  'o21.ok': [204.5, 474.5, 90.2, 32, 16],
  'o22.stop': [166.7, 689.6, 60, 60, 30],
  'o24.cam': [270.4, 30.6, 34.2, 34.2, 17],
  'o27.end': [5.8, 37.8, 44.4, 26.9, 13],
  'o28.ok': [208.5, 431.9, 101.2, 40, 20],
  'o30.join': [42.8, 427.8, 308.8, 55.7, 22],
  'o31.end': [10.5, 34.8, 41.5, 24.8, 12],
  'o32.ok': [208.6, 462.6, 94.4, 38, 19],
}

export const CURRENT_TAP_EDGE: Record<string, TapEdge> = {
  'o4>o15': { el: 'o4.ok', label: t('Bấm OK', '「OK」') },
  'o15>o16': { el: 'o15.end', exit: 'top', label: t('Bấm END', '「END」') },
  'o16>o17': { el: 'o16.ok', label: t('Bấm OK', '「OK」') },
  'o18>o19': { el: 'o18.stop', label: t('Bấm STOP SHARE', '「STOP SHARE」') },
  'o20>o21': { el: 'o20.item', label: t('Chọn video', '動画を選ぶ') },
  'o21>o22': { el: 'o21.ok', label: t('Bấm OK', '「OK」') },
  'o22>o23': { el: 'o22.stop', label: t('Bấm STOP SHARE', '「STOP SHARE」') },
  'o24>o25': { el: 'o24.cam', label: t('Bấm lại icon camera', 'もう一度カメラアイコン') },
  'current-viewer-start>o27': { el: 'o17.join', label: t('Bấm Join', '「Join」') },
  'o27>o28': { el: 'o27.end', exit: 'top', label: t('Bấm END', '「END」') },
  'o28>current-viewer-back': { el: 'o28.ok', label: t('Bấm OK', '「OK」') },
  'o30>o31': { el: 'o30.join', label: t('Bấm Join', '「Join」') },
  'o31>o32': { el: 'o31.end', exit: 'top', label: t('Bấm END', '「END」') },
  'o32>current-fan-back': { el: 'o32.ok', label: t('Bấm OK', '「OK」') },
  'o1>o2': { el: 'o1.live', label: t('Bấm JAM’S Live', '「JAM’S Live」') },
  'o2>o3': { el: 'o2.go', label: t('Bấm Go Live', '「Go Live」') },
  'o3>o4': { el: 'o3.push', label: t('Bấm SEND PUSH', '「SEND PUSH」') },
  'o10>o11': { el: 'o10.pick', label: t('Bấm Select a video…', '「Select a video…」') },
  'o11>o12': { el: 'o11.item', label: t('Chọn video', '動画を選ぶ') },
  'o12>o13': { el: 'o12.ok', label: t('Bấm OK', '「OK」') },
}

export const CURRENT_TAP_BRANCH: Record<string, TapBranch> = {
  'o2-err': { els: ['o2.go'], exit: 'left' },
  'o3-opt': { els: ['o3.rotate', 'o3.mic', 'o3.cam', 'o3.cover'], exit: 'under' }, // phần tử cao nhất đứng đầu: thân dây bắt đầu từ đó
  'o15-share': { els: ['o15.share'], exit: 'under' },
}

export const CURRENT_TAP_STATE: Record<string, TapState> = {
  o7: { el: 'o3.mic' },
  o8: { el: 'o3.cam' },
  o9: { el: 'o3.rotate' },
  o10: { el: 'o3.cover' },
  o20: { el: 'o15.share' },
}
