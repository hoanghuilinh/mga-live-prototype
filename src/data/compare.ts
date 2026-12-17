// Trang so sánh phương án (/compare/<chủ đề>), skill mga-compare-options.
// Mỗi phương án là điện thoại thật: iframe /embed/<case>?opt=<A|B>; bản hiện tại không có opt.
// Chữ phần trình bày: ja (chế độ 日本語) và vi (chế độ English, dành cho team).

type T = { ja: string; vi: string }

export type CompareOption = {
  opt: 'A' | 'B' | null
  name: T
  tag: T
  /** Phương án em đề xuất. */
  pick?: boolean
  how: T
  pros: T[]
  cons: T[]
}

export type CompareTopic = {
  title: T
  question: T
  cases: { id: string; label: T; hint: T }[]
  options: CompareOption[]
  /** Các app lớn làm thế nào (ngắn, có nguồn). */
  research: { text: T; url?: string }[]
}

export const COMPARE: Record<string, CompareTopic> = {
  'standby-golive': {
    title: { ja: 'ふた絵で配信開始：カウントダウンと配信画面', vi: 'Lên sóng bằng video chờ: đếm ngược và màn live' },
    question: {
      ja: 'ふた絵を設定して「配信する」を押したあと、どの画面に入るか。カメラへの切り替えはどこで行うか。',
      vi: 'Sau khi chọn video chờ và bấm 配信する, người phát vào màn nào? Chuyển sang camera ở đâu?',
    },
    cases: [
      { id: 'a4', label: { ja: 'A4 ふた絵を選ぶ', vi: 'A4 Chọn video chờ' }, hint: { ja: '動画を選んで「配信する」', vi: 'Chọn video rồi bấm 配信する' } },
      { id: 'a6', label: { ja: 'A6 ふた絵で配信中', vi: 'A6 Đang phát video chờ' }, hint: { ja: 'カメラに切り替える', vi: 'Chuyển sang camera' } },
      { id: 'a2', label: { ja: 'A2 カメラで配信', vi: 'A2 Lên sóng bằng camera' }, hint: { ja: 'ふた絵なしで「配信する」', vi: 'Không video chờ, bấm 配信する' } },
    ],
    options: [
      {
        opt: null,
        name: { ja: '現在', vi: 'Bản hiện tại' },
        tag: { ja: '現在', vi: 'Hiện tại' },
        how: {
          ja: '「配信する」で読み込み後、ふた絵専用の画面（コメントなし）に入り、下の「配信を開始する」でカウントダウン後カメラに切り替え。',
          vi: '配信する: tải 1 giây rồi vào màn video chờ riêng (không có bình luận); nút 配信を開始する ở đáy đếm 3, 2, 1 rồi chuyển camera.',
        },
        pros: [{ ja: 'カメラに切り替える操作が一番目立つ', vi: 'Nút chuyển camera rõ nhất' }],
        cons: [
          { ja: 'もう配信中なのに「配信を開始する」と表示され、意味が矛盾する', vi: 'Đã lên sóng mà nút vẫn ghi 配信を開始する: nghĩa mâu thuẫn' },
          { ja: '配信画面と見た目が違い、コメントが見えない（ファンの反応が分からない）', vi: 'Khác màn live thường, không thấy bình luận của fan' },
          { ja: '配信開始のカウントダウンがない', vi: 'Không đếm ngược khi lên sóng' },
        ],
      },
      {
        opt: 'A',
        name: { ja: 'A：共有と同じ形のピル', vi: 'A: viên ふた絵 như viên chia sẻ' },
        tag: { ja: 'おすすめ', vi: 'Đề xuất' },
        pick: true,
        how: {
          ja: '「配信する」で3・2・1のカウントダウン、そのまま通常の配信画面へ。自分のタイルにふた絵。コメント欄の横に「↻ 00:12 ⌃」のピル、押すと「カメラに切り替える／ふた絵を変更」。切り替え時も3・2・1。',
          vi: '配信する: đếm 3, 2, 1 rồi vào thẳng màn live thường. Ô của mình phát video chờ. Cạnh ô bình luận có viên "↻ 00:12 ⌃", bấm mở menu: カメラに切り替える / ふた絵を変更. Chuyển camera cũng đếm 3, 2, 1.',
        },
        pros: [
          { ja: '配信画面が1種類だけ（カメラ・ふた絵・共有で同じ）', vi: 'Chỉ một kiểu màn live cho camera, video chờ và chia sẻ' },
          { ja: '動画共有（A19）と同じ操作で覚えやすい', vi: 'Cùng cách làm với chia sẻ video (A19), dễ học' },
          { ja: 'ふた絵中もコメントが読める', vi: 'Đang phát video chờ vẫn đọc được bình luận' },
        ],
        cons: [
          { ja: 'カメラへの切り替えが1タップ増える（ピル→メニュー）', vi: 'Chuyển camera thêm 1 lần bấm (viên rồi menu)' },
          { ja: 'ふた絵中は写真・動画の共有ボタンがピルに置き換わる', vi: 'Khi phát video chờ, nút chia sẻ ảnh/video nhường chỗ cho viên' },
        ],
      },
      {
        opt: 'B',
        name: { ja: 'B：カメラボタンで切り替え', vi: 'B: nút camera để chuyển' },
        tag: { ja: '最小', vi: 'Gọn nhất' },
        how: {
          ja: '「配信する」で3・2・1、通常の配信画面へ。上のチップに「ふた絵映像を配信中 00:12」。上部のカメラボタン（OFF表示）を押すと3・2・1でカメラに切り替え。',
          vi: '配信する: đếm 3, 2, 1, vào màn live thường. Chip trên cùng ghi ふた絵映像を配信中 00:12. Nút camera ở thanh trên (đang hiện tắt) bấm là đếm 3, 2, 1 rồi chuyển camera.',
        },
        pros: [
          { ja: '新しい部品が増えない', vi: 'Không thêm thành phần mới' },
          { ja: '切り替えが1タップ', vi: 'Chuyển camera chỉ 1 lần bấm' },
        ],
        cons: [
          { ja: 'カメラボタンの意味が状態で変わる（ON/OFF と 切り替え）', vi: 'Nút camera đổi nghĩa theo trạng thái (bật/tắt hay chuyển)' },
          { ja: '切り替え方法に気づきにくい', vi: 'Khó nhận ra cách chuyển sang camera' },
          { ja: 'ふた絵の変更ができない', vi: 'Không đổi được video chờ khi đang phát' },
        ],
      },
    ],
    research: [
      {
        text: {
          ja: 'YouTube（モバイル）：「ライブ配信を開始」を押すと全画面で3→1のカウントダウン、その後配信が始まる（Google ヘルプ）。',
          vi: 'YouTube (điện thoại): bấm Go live là đếm 3 đến 1 toàn màn hình rồi mới phát (trang trợ giúp Google).',
        },
        url: 'https://support.google.com/youtube/answer/9228390',
      },
      {
        text: {
          ja: 'TikTok LIVE・Instagram ライブ：「LIVEを開始」後に3秒のカウントダウン（公式ヘルプでの記載は未確認、各種解説記事による）。',
          vi: 'TikTok LIVE, Instagram Live: bấm Go LIVE thì đếm 3 giây (chưa thấy trang trợ giúp chính thức ghi rõ; theo các bài hướng dẫn).',
        },
        url: 'https://buffer.com/library/tiktok-live/',
      },
      {
        text: {
          ja: '待機映像を流しながら配信を始める機能は主要アプリのスマホ版にはない。近いのは OBS などの「Be right back」シーンや Twitch の切断保護（代替画面）で、配信画面はそのまま、映像だけを差し替える（画面の観察と解説記事による）。',
          vi: 'App lớn trên điện thoại không có sẵn tính năng lên sóng bằng video chờ. Gần nhất là cảnh "Be right back" của OBS và tính năng giữ phòng khi rớt mạng của Twitch: màn live giữ nguyên, chỉ thay hình (quan sát giao diện và bài viết, không có tài liệu chính thức).',
        },
        url: 'https://streamscharts.com/news/twitch-mobile-livestreaming-updates-explained',
      },
    ],
  },
}
