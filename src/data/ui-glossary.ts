// Tên nút, nhãn của app trong chữ tiếng Việt (ghi chú, cách thử, nhãn luồng) được viết bằng tiếng Nhật
// từ thời app chỉ có tiếng Nhật. Khi app đang ở English, đổi sang đúng chữ English của app (theo app-strings)
// để người xem đọc "Bấm Go Live" khớp với nút trên màn hình, không phải "Bấm 配信を開始する" (v3.11).

/** Cặp [chữ Nhật, chữ English]. Áp theo thứ tự dài trước để cụm dài thắng cụm ngắn nằm bên trong. */
const PAIRS: [string, string][] = [
  ['配信枠がいっぱいです。誰かが配信を終えると参加できます', 'The stage is full. You can join when someone leaves.'],
  ['マイクOFFは、カメラに切り替えたときに反映されます', 'Mic off takes effect when you switch to your camera'],
  ['このライブを視聴できなくなりました', 'You can no longer watch this live'],
  ['カメラロールから写真・動画を選択', 'Select a photo or video from your Camera Roll'],
  ['アーティストが配信を終了しました', 'An artist ended their stream'],
  ['アーティストが配信を開始しました', 'An artist started streaming'],
  ['ほかのアーティストが共有中です', 'Another artist is sharing'],
  ['さんは今回は参加を見送りました', 'declined the invitation'],
  ['スローモード中（5秒に1回）', 'Slow mode (one every 5 s)'],
  ['ステージが満員です（12/12）', 'The stage is full (12/12)'],
  ['カメラロールから動画を選択', 'Select a video from your Camera Roll'],
  ['マイクOFF：映像のみ配信', 'Mic off: video only'],
  ['このライブから退出させる', 'Remove from this live'],
  ['さんが配信を開始しました', 'started streaming'],
  ['LIVE配信を開始します。', 'Live streaming will start'],
  ['カメラをONにしました', 'Camera on'],
  ['カメラロールから選択', 'Choose from Camera Roll'],
  ['カメラに切り替える', 'Switch to camera'],
  ['ステージに招待する', 'Invite to stage'],
  ['配信を終了します。', 'This will end the stream.'],
  ['配信を終了しました', 'Stream ended'],
  ['共有を停止しました', 'Sharing stopped'],
  ['ネットワークエラー', 'Network Error'],
  ['ステージ参加をリクエスト', 'Ask to join the stage'],
  ['ステージが満員です', 'The stage is full'],
  ['動画の音声も流す', 'Play the video’s sound'],
  ['再接続しています', 'Reconnecting'],
  ['新しく入室した順', 'Newest first'],
  ['空きが出たら通知', 'Notify me'],
  ['メッセージで送る', 'Send as message'],
  ['配信を開始する', 'Go Live'],
  ['今回は辞退する', 'Not this time'],
  ['ステージを退出', 'Leave stage'],
  ['ステージ参加中', 'On stage'],
  ['リクエスト中…', 'Request sent…'],
  ['リンクをコピー', 'Copy link'],
  ['コピーしました', 'Copied'],
  ['ふた絵 / STANDBY', 'STANDBY'],
  ['ふた絵を変更', 'Change standby video'],
  ['カメラに切り替わります', 'Switches to your camera'],
  ['ふた絵を配信中', 'Standby on'],
  ['ふた絵を停止', 'Stop standby'],
  ['共有を停止', 'Stop sharing'],
  ['音声のみ配信', 'Audio only'],
  ['配信を始める', 'Start streaming'],
  ['ピン留めする', 'Pin comment'],
  ['読み込み中…', 'Loading…'],
  ['スローモード', 'Slow mode'],
  ['ほかのアプリ', 'More apps'],
  ['マルチ配信', 'Multi-host'],
  ['配信を終了', 'End stream'],
  ['配信に参加', 'Go live'],
  ['写真・動画', 'Photo or video'],
  ['共有を開始', 'Start sharing'],
  ['視聴モード', 'Viewing only'],
  ['許可しない', 'Don’t Allow'],
  ['回線不安定', 'Weak signal'],
  ['再読み込み', 'Try again'],
  ['リクエスト', 'Requests'],
  ['キャンセル', 'Cancel'],
  ['マイクOFF', 'Mic off'],
  ['カメラOFF', 'Camera off'],
  ['入場する', 'Join'],
  ['配信する', 'Stream'],
  ['音声配信', 'Audio only'],
  ['解除する', 'Remove'],
  ['変更する', 'Change'],
  ['設定する', 'Set'],
  ['ステージ', 'Stage'],
  ['元に戻す', 'Undo'],
  ['更新する', 'Refresh'],
  ['参加する', 'Join'],
  ['退出する', 'Leave Room'],
  ['接続中…', 'Connecting…'],
  ['ブロック', 'Block'],
  ['通報する', 'Report'],
  ['取り消す', 'Withdraw'],
  ['ゲスト枠', 'Guest slots'],
  ['配信終了', 'Ended'],
  ['配信予定', 'Upcoming'],
  ['大森元貴', 'Motoki'],
  ['若井滉斗', 'Hiloto'],
  ['藤澤涼架', 'Ryoka'],
  ['ふた絵', 'standby video'],
  ['あなた', 'You'],
  ['カメラ', 'Camera'],
  ['マイク', 'Mic'],
  ['設定へ', 'Settings'],
  ['参加者', 'Participants'],
  ['共有中', 'Sharing'],
  ['再接続', 'Reconnect'],
  ['再試行', 'Retry'],
  ['閉じる', 'Close'],
  ['視聴者', 'Viewers'],
  ['出演中', 'On stage'],
  ['招待中', 'Invited'],
  ['休憩', 'Break'],
  ['停止', 'Stop'],
  ['変更', 'Change'],
  ['招待', 'Invite'],
  ['退出', 'Leave'],
  ['送信', 'Send'],
]

/** Cụm có số hoặc chỗ trống: chạy trước bảng cố định. */
const PATTERNS: [RegExp, (...m: string[]) => string][] = [
  [/「(…|[^」]*)」に一致する視聴者はいません/g, (_, q) => `No viewers match “${q}”`],
  [/現在 ?(\d+)人が配信中/g, (_, n) => `${n} streaming now`],
  [/([N\d]+)人が出演中/g, (_, n) => `${n} on stage`],
  [/新着コメント ?(\d+)件/g, (_, n) => `${n} new comments`],
  [/あと(\d+)人/g, (_, n) => `${n} spot${n === '1' ? '' : 's'} left`],
]

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const MAP = new Map(PAIRS)
const RE = new RegExp([...PAIRS].sort((a, b) => b[0].length - a[0].length).map(([ja]) => esc(ja)).join('|'), 'g')

/** Chữ được giữ nguyên tiếng Nhật có chủ đích (ví dụ từ bị lọc trong bình luận). */
export const KEEP_JA = ['バカ']

/** Đổi tên nút, nhãn tiếng Nhật trong chữ tiếng Việt sang chữ English của app. */
export function enUi(s: string): string {
  if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(s)) return s
  let out = s
  for (const [re, f] of PATTERNS) out = out.replace(re, f as (...a: string[]) => string)
  return out.replace(RE, (m) => MAP.get(m) ?? m)
}
