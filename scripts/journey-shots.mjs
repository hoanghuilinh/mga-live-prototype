// Cách chụp ảnh Toàn cảnh luồng cho các màn không hiện ngay khi mở case (v3.11).
// Linh gửi ảnh: E4 phải là hộp thoại cập nhật app, E3 phải là lỗi khi lên sóng... vì trước đây mọi màn
// chụp ở giây 1,8 mà không bấm gì. Toàn cảnh luồng là ảnh tĩnh, không bấm được, nên ảnh phải đúng tên màn.
//   steps: các nút bấm theo thứ tự (tên nút theo ngôn ngữ; within: chỉ tìm trong hộp thoại hoặc vùng có testid)
//   wait:  chờ (ms) sau khi bấm xong rồi mới chụp (mặc định 1800)
//   see:   dấu hiệu bắt buộc phải thấy trên điện thoại (chữ ja/en, testid hoặc data-slot); thiếu là script dừng
// Case có diễn biến sau giây 1,8 (timeline) mà ảnh đầu vẫn đúng tên màn: ghi ở FIRST_FRAME kèm lý do
// (test tests/journey.spec.ts bắt case mới có diễn biến muộn mà chưa được xếp vào một trong hai danh sách).
const B = (ja, en, within) => ({ ja, en, within })
const T = (ja, en) => ({ ja, en })

export const SHOTS = {
  a13: { wait: 3800, see: T('アーティストが配信を終了しました', 'An artist ended their stream') },
  a14: { wait: 3800, see: T('アーティストが配信を開始しました', 'An artist started streaming') },
  p13: { wait: 3800, see: T('Sho さんが配信を開始しました', 'Sho started streaming') },
  c4: { wait: 7000, see: T('応答がありませんでした', 'didn’t respond in time') },
  c5: { wait: 3800, see: T('ステージを退出しました', 'left the stage') },
  d6: { wait: 3200, see: T('アーティストがあなたのマイクをオフにしました', 'An artist turned off your mic') },
  d13: { wait: 3800, see: T('アーティストによってステージから退出しました', 'An artist moved you off the stage') },
  d22: { wait: 400, see: { slot: 'skeleton' } }, // khung xương chỉ hiện 1,6 giây đầu
  p4: { wait: 3200, see: T('このライブを視聴できなくなりました', 'You can no longer watch this live') },
  p9: { wait: 3800, see: T('アーティストがリクエストの受付を終了しました', 'The artist stopped taking requests') },
  e3: { steps: [B('配信する', 'Stream', 'prep-sheet')], wait: 3800, see: T('エラーが発生しました', 'An error occurred') },
  e4: { steps: [B('入場する', 'Join')], wait: 600, see: T('新しいアプリが公開されています', 'A new version of the app') },
  e5: {
    steps: [B('設定する', 'Set'), B('カメラロールから写真・動画を選択', 'Select a photo or video from your Camera Roll'), { testid: 'media-item' }],
    wait: 1500,
    see: T('ファイルの取得に失敗しました', 'Failed to get the file'),
  },
  p15: { steps: [B('配信を終了', 'End stream', 'alertdialog')], wait: 1200, see: { testid: 'summary-card' } },
}

/** Có diễn biến sau giây 1,8 nhưng ảnh lúc mở case đã đúng tên màn (đã soát bằng mắt 17/12/2026). */
export const FIRST_FRAME = {
  a6: 'tên màn là lên sóng bằng video chờ: lúc mở là màn live phát ふた絵; giây 3 mới chuyển sang camera',
  a15: 'tên màn là mất hình: lúc mở ô Kai đen; giây 4 hình trở lại',
  d11: 'tên màn là đang vào phòng: khung tải hiện tới giây 2,2',
  d12: 'tên màn là video dừng để tải: lớp 読み込み中… hiện tới giây 4',
  e1: 'tên màn là mất kết nối tạm thời: băng 再接続しています; giây 10 mới ra hộp thoại ERR-008 (nhánh khác)',
  p7: 'tên màn là duyệt yêu cầu: lúc mở là bảng yêu cầu; giây 3 là kết quả sau khi duyệt',
  p8: 'tên màn là xin lên sân khấu: lúc mở nút リクエスト中…; giây 4 là lời mời (màn kế tiếp trong luồng)',
  p16: 'tên màn là bảng 参加者: lúc mở là bảng; giây 3 là kết quả sau khi mời',
}
