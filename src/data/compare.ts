// Trang so sánh phương án (/compare/<chủ đề>), skill mga-compare-options.
// Mỗi phương án là điện thoại thật: iframe /embed/<case>?opt=<A|B>; bản hiện tại không có opt.
// Chữ phần trình bày: ja (chế độ 日本語) và vi (chế độ English, dành cho team).

import type { Opt } from '@/lib/sim/types'

type T = { ja: string; vi: string }

export type CompareOption = {
  opt: Opt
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
      ja: 'ふた絵を設定して「配信する」を押したあと、どの画面に入るか。カメラへの切り替えはどこで行うか。v3.05 までは読み込み後にふた絵専用の画面（コメントなし、「配信を開始する」ボタン）に入っていました。17/12 に A を採用。',
      vi: 'Sau khi chọn video chờ và bấm 配信する, người phát vào màn nào? Chuyển sang camera ở đâu? Đến v3.05: tải 1 giây rồi vào màn video chờ riêng (không bình luận, nút 配信を開始する). Linh chọn A ngày 17/12/2026.',
    },
    cases: [
      { id: 'a4', label: { ja: 'A4 ふた絵を選ぶ', vi: 'A4 Chọn video chờ' }, hint: { ja: '動画を選んで「配信する」', vi: 'Chọn video rồi bấm 配信する' } },
      { id: 'a6', label: { ja: 'A6 ふた絵で配信中', vi: 'A6 Đang phát video chờ' }, hint: { ja: 'カメラに切り替える', vi: 'Chuyển sang camera' } },
      { id: 'a2', label: { ja: 'A2 カメラで配信', vi: 'A2 Lên sóng bằng camera' }, hint: { ja: 'ふた絵なしで「配信する」', vi: 'Không video chờ, bấm 配信する' } },
    ],
    options: [
      {
        opt: null,
        name: { ja: 'A：共有と同じ形のピル', vi: 'A: viên ふた絵 như viên chia sẻ' },
        tag: { ja: '採用（v3.06）', vi: 'Đã chọn (v3.06)' },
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
  'media-controls': {
    title: { ja: 'ふた絵と共有：ピル・メニュー・タイルのラベルを統一', vi: 'Video chờ và chia sẻ: thống nhất viên, menu, nhãn trên ô' },
    question: {
      ja: 'ふた絵（A6）と写真・動画の共有（A19）はどちらも「自分の枠に映像の代わりに流しているもの」なのに、見た目と操作がばらばら：ピルのアイコン（⇄ と赤い■）、タイルのラベル（黒の角丸「ふた絵」と緑のピル「共有中」、位置も違う）、メニューの順序（ふた絵は「カメラに切り替える」が先、共有は「変更」が先）、ラベル（「ふた絵を変更」と「変更」）、写真なのに「ふた絵映像を配信中」。どこまで揃えるか。',
      vi: 'Video chờ (A6) và chia sẻ ảnh/video (A19) đều là "thứ đang phát thay cho camera của mình" nhưng nhìn và thao tác khác nhau: icon trên viên (⇄ và ô vuông đỏ), nhãn trên ô (khối đen bo nhỏ "ふた絵" và viên xanh "共有中", lệch vị trí), thứ tự menu (video chờ: カメラに切り替える trước; chia sẻ: 変更 trước), chữ ("ふた絵を変更" và "変更"), chọn ảnh vẫn ghi "ふた絵映像を配信中" (映像 là video). Thống nhất tới đâu?',
    },
    cases: [
      { id: 'a6', label: { ja: 'A6 ふた絵で配信中', vi: 'A6 Đang phát video chờ' }, hint: { ja: 'ピルを押してメニューを開く', vi: 'Bấm viên để mở menu' } },
      { id: 'a19', label: { ja: 'A19 動画を共有中', vi: 'A19 Đang chia sẻ video' }, hint: { ja: 'ピルを押してメニューを開く', vi: 'Bấm viên để mở menu' } },
      { id: 'a17', label: { ja: 'A17 写真を共有する', vi: 'A17 Chia sẻ ảnh' }, hint: { ja: '写真を選んで共有、ピルを確認', vi: 'Chọn ảnh, chia sẻ, xem viên' } },
    ],
    options: [
      {
        opt: null,
        name: { ja: '現在：別々の形', vi: 'Hiện tại: mỗi thứ một kiểu' },
        tag: { ja: '現在', vi: 'Hiện tại' },
        how: {
          ja: 'ふた絵：ピル「⇄ 00:12 ⌃」、タイルは黒の角丸「ふた絵」、メニューは「カメラに切り替える／ふた絵を変更」。共有：ピル「赤■ 00:12 ⌃」、タイルは緑のピル「共有中」、メニューは「変更／共有を停止（赤）」。',
          vi: 'Video chờ: viên "⇄ 00:12 ⌃", ô có khối đen "ふた絵", menu カメラに切り替える / ふた絵を変更. Chia sẻ: viên "■ đỏ 00:12 ⌃", ô có viên xanh "共有中", menu 変更 / 共有を停止 (đỏ).',
        },
        pros: [{ ja: 'すでに実装済み', vi: 'Đã có sẵn' }],
        cons: [
          { ja: '同じ役割なのに見た目・順序・言葉が違い、覚え直しが必要', vi: 'Cùng vai trò nhưng khác hình, thứ tự, chữ: phải học lại hai lần' },
          { ja: '写真のふた絵でも「映像」と表示', vi: 'Video chờ là ảnh vẫn ghi 映像 (video)' },
          { ja: 'ピルからは何を流しているか分からない', vi: 'Nhìn viên không biết đang phát gì' },
        ],
      },
      {
        opt: 'M1',
        name: { ja: 'A：完全に統一（停止で揃える）', vi: 'A: thống nhất hoàn toàn (cùng là "dừng")' },
        tag: { ja: 'おすすめ', vi: 'Đề xuất' },
        pick: true,
        how: {
          ja: 'ピルは両方「流している画像の丸いサムネイル＋時間＋⌃」。タイルは両方、緑のピル（アイコン＋「ふた絵」／「共有中」）を同じ位置に。メニューも同じ形：上に内容、「変更」、最後に赤い「停止」（ふた絵は「ふた絵を停止：カメラに切り替わります」、3・2・1 のあとカメラへ）。',
          vi: 'Viên: cả hai là "ảnh tròn nhỏ của thứ đang phát + thời gian + ⌃". Ô: cả hai viên xanh (icon + ふた絵 / 共有中) cùng vị trí. Menu cùng khung: đầu là nội dung, rồi 変更, cuối là mục dừng màu đỏ (video chờ: "ふた絵を停止: カメラに切り替わります", đếm 3, 2, 1 rồi sang camera).',
        },
        pros: [
          { ja: '一度覚えれば両方使える（形・位置・順序・言葉が同じ）', vi: 'Học một lần dùng cho cả hai: hình, vị trí, thứ tự, chữ giống nhau' },
          { ja: 'サムネイルで何を流しているか一目で分かる', vi: 'Nhìn ảnh nhỏ trên viên là biết đang phát gì' },
          { ja: 'Zoom の「共有の停止」と同じく、終了は赤で最後に', vi: 'Giống Zoom: nút dừng màu đỏ, nằm cuối' },
        ],
        cons: [
          { ja: '「ふた絵を停止」がカメラに戻ることは説明文で補う必要', vi: 'Cần dòng mô tả để biết "dừng video chờ" là quay về camera' },
        ],
      },
      {
        opt: 'M2',
        name: { ja: 'B：形は統一、行き先の言葉は別', vi: 'B: cùng hình, giữ chữ theo đích đến' },
        tag: { ja: '穏やか', vi: 'Nhẹ nhàng' },
        how: {
          ja: 'ピル・タイルのラベル・メニューの形と順序は A と同じ。最後の項目は赤にせず、ふた絵は「カメラに切り替える」、共有は「共有を停止」（Google Meet の「画面共有を停止」のように通常色）。',
          vi: 'Viên, nhãn trên ô, khung và thứ tự menu giống A. Mục cuối không đỏ: video chờ giữ "カメラに切り替える", chia sẻ "共有を停止" (màu thường, như Google Meet).',
        },
        pros: [
          { ja: '行き先（カメラ）がそのまま書いてあり説明不要', vi: 'Ghi thẳng đích đến (camera), không cần mô tả' },
          { ja: '赤が減り、配信中の操作が落ち着いて見える', vi: 'Bớt màu đỏ, menu trong buổi live nhẹ mắt hơn' },
        ],
        cons: [
          { ja: '最後の項目の言葉が2種類残る', vi: 'Mục cuối vẫn hai cách nói' },
          { ja: '共有の停止が目立たなくなる', vi: 'Nút dừng chia sẻ kém nổi hơn' },
        ],
      },
    ],
    research: [
      {
        text: {
          ja: 'Zoom：共有中は画面上に小さなツールバーが出て、その下に赤い「共有の停止」（公式ページ）。',
          vi: 'Zoom: khi chia sẻ có thanh công cụ nhỏ, bên dưới là nút đỏ Stop Share (trang chính thức).',
        },
        url: 'https://explore.zoom.us/en/products/meetings/features/screen-sharing/',
      },
      {
        text: {
          ja: 'Google Meet：共有中は右下の「画面を共有しています」から「共有を停止」。止める操作は通常色のメニュー項目（ヘルプ、PC 版）。モバイルは「共有を停止」。',
          vi: 'Google Meet: khi trình bày, bấm "You are presenting" ở góc rồi "Stop presenting", mục màu thường (trang trợ giúp, bản máy tính). Điện thoại ghi "Stop sharing".',
        },
        url: 'https://support.google.com/meet/answer/9308856',
      },
      {
        text: {
          ja: 'iOS の画面収録・ブロードキャストは、何を流していても同じ赤いインジケータと同じ停止操作（画面の観察）。TikTok LIVE・Instagram Live にふた絵に当たる機能の公式説明は見つからず、OBS の「Be right back」シーンも通常の映像ソースと同じ切り替え方。',
          vi: 'iOS: ghi màn hình hay phát sóng thì cùng một chỉ báo đỏ và một cách dừng, dù đang phát gì (quan sát giao diện). TikTok LIVE, Instagram Live không có tài liệu chính thức cho tính năng giống video chờ; cảnh "Be right back" của OBS cũng bật tắt như mọi nguồn hình khác.',
        },
      },
    ],
  },
}
