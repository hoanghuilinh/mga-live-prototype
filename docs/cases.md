# Danh sách case (trích từ prototype v2.29, 15/12/2026)

Nguồn đầy đủ (tóm tắt ja/en/vi, ghi chú, diễn biến tl, mã spec): `docs/data/cases.json`. Nhóm theo phase: `docs/data/phase-groups.json`.

| ID | Phase | Nhóm | Tiêu đề (VI) | タイトル (JA) | Spec |
|---|---|---|---|---|---|
| A1 | 1 | Nghệ sĩ phát | Danh sách live | ライブ一覧 | UI-01, UI-02, BR-001 |
| A2 | 1 | Nghệ sĩ phát | Chuẩn bị: mặc định | 配信準備：標準 | UI-06〜UI-12, FR-03, FR-07 |
| A3 | 1, 2 | Nghệ sĩ phát | Chuẩn bị: tắt camera (音声配信) | 配信準備：カメラOFF（音声配信） | FR-05, BR-003 |
| A4 | 1, 2 | Nghệ sĩ phát | Chuẩn bị: chọn video chờ | 配信準備：ふた絵を選ぶ | UI-48〜UI-51, FR-22, FR-23 |
| A5 | 1, 2 | Nghệ sĩ phát | Chuẩn bị: thiếu quyền camera, mic | 配信準備：カメラ・マイクの権限なし | FR-03（ERR-002を置き換え） |
| A6 | 1, 2 | Nghệ sĩ phát | Lên sóng bằng video chờ | ふた絵で配信を開始 | UI-52, UI-53, FR-24, FR-25 |
| A7 | 1 | Nghệ sĩ phát | Đang phát: 1 người | 配信中：1人 | FR-11 |
| A8 | 1, 2 | Nghệ sĩ phát | Đang phát: 4 người | 配信中：4人 | UI-17〜UI-23, FR-11, FR-18 |
| A9 | 1, 2 | Nghệ sĩ phát | Đang phát: 7 người, có khách | 配信中：7人（ゲストあり） | FR-11, NEW-INV-01 |
| A10 | 1, 2 | Nghệ sĩ phát | Đang phát: 10 người | 配信中：10人 | Bảng 4.1 |
| A11 | 1, 2 | Nghệ sĩ phát | Người phát xuống nền | 配信者がバックグラウンドに移行 | UI-47, FR-21 |
| A12 | 1 | Nghệ sĩ phát | Kết thúc phát | 配信を終了 | UI-31, FR-15, BR-002 |
| A13 | 1, 2 | Nghệ sĩ phát | Nghệ sĩ khác rời buổi live | 他のアーティストが配信を終了 | FR-10, BR-002 |
| A14 | 1 | Nghệ sĩ phát | Nghệ sĩ khác bắt đầu phát | 他のアーティストが配信を開始 | FR-09, FR-11 |
| A15 | 1, 2 | Nghệ sĩ phát | Không nhận được hình của người phát | 配信者の映像を受信できない | FR-13 |
| A16 | 1, 2 | Nghệ sĩ phát | Đang phát: đủ 12 người (tối đa) | 配信中：満員（12人） | Bảng 4.1, NEW-INV-02 |
| A17 | 1, 2 | Nghệ sĩ phát | Chia sẻ ảnh, video: chọn từ thư viện | 写真・動画の共有：ライブラリから選ぶ | NEW-MED-01 |
| A18 | 1, 2 | Nghệ sĩ phát | Chia sẻ ảnh, video: xem trước | 写真・動画の共有：確認 | NEW-MED-02 |
| A19 | 1, 2 | Nghệ sĩ phát | Đang chia sẻ video (người chia sẻ) | 動画を共有中（共有者） | NEW-MED-03 |
| A20 | 1, 2 | Nghệ sĩ phát | Nghệ sĩ khác đang chia sẻ | ほかのアーティストが共有中 | NEW-MED-04 |
| B1 | 1, 2 | Nghệ sĩ chỉ xem | Xem trực tiếp các người phát | 配信者を視聴する | BR-008, FR-19 |
| B2 | 1, 2 | Nghệ sĩ chỉ xem | Chưa có người phát | 配信者がいない | UI-46, FR-20 |
| B3 | 1 | Nghệ sĩ chỉ xem | Xem khi sân khấu đã đủ 12 người | 満員のステージを視聴 | Bảng 4.1, iOS OQ-005 |
| C2 | 1, 2 | Mời fan lên sân khấu | Mời từ bình luận | コメントから招待 | NEW-CMT-01, NEW-INV-03 |
| C3 | 1, 2 | Mời fan lên sân khấu | Quản lý khách trên sân khấu | ステージ上のゲストを管理 | NEW-MOD-01 |
| C4 | 1, 2 | Mời fan lên sân khấu | Fan từ chối hoặc không trả lời | ファンが辞退・無応答 | NEW-INV-04 |
| C5 | 1, 2 | Mời fan lên sân khấu | Khách tự rời sân khấu | ゲストが自分で退出 | NEW-INV-09 |
| D1 | 1, 2 | Fan | Danh sách live (fan) | ライブ一覧（ファン） | UI-01, FR-01 |
| D22 | 1, 2 | Fan | Danh sách live: đang tải | ライブ一覧：読み込み中 | NEW-LS-01 |
| D23 | 1, 2 | Fan | Danh sách live: chưa có buổi nào | ライブ一覧：ライブがない | NEW-LS-02 |
| D2 | 1, 2 | Fan | Xem hình ghép và bình luận | 合成映像とコメントを見る | UI-03, FR-14, BR-006, NEW-CMT-03 |
| D4 | 1, 2 | Fan | Nhận lời mời | 招待を受ける | NEW-INV-06 |
| D5 | 1, 2 | Fan | Đang trên sân khấu | ステージに参加中 | NEW-INV-07, BR-008 |
| D6 | 1, 2 | Fan | Bị nghệ sĩ tắt mic | アーティストにマイクをOFFにされた | NEW-MOD-02 |
| D7 | 1 | Fan | Chưa có người phát | 配信者がいない | UI-04, FR-14 |
| D8 | 1, 2 | Fan | Buổi live kết thúc | ライブが終了 | UI-39, UI-40, FR-17 |
| D11 | 1, 2 | Fan | Đang vào phòng (tải) | 入室中（読み込み） | NEW-VW-01 |
| D12 | 1, 2 | Fan | Video bị dừng để tải | 映像が読み込みで止まる | NEW-VW-02, FR-16 |
| D13 | 1, 2 | Fan | Bị mời rời sân khấu (phía fan) | ステージから退出させられた（ファン側） | NEW-MOD-03 |
| D14 | 1, 2 | Fan | Được mời nhưng chưa cấp quyền camera | 招待されたがカメラ権限が未許可 | NEW-INV-10 |
| D16 | 1, 2 | Fan | Bình luận mới khi đang đọc bình luận cũ | 過去のコメントを読んでいる間に新着コメント | NEW-CMT-04 |
| D17 | 1, 2 | Fan | Đang gõ bình luận (bàn phím mở) | コメント入力中（キーボード表示） | NEW-CMT-05 |
| D21 | 1, 2 | Fan | Fan xem khi nghệ sĩ chia sẻ | 共有中のライブを見る（ファン） | NEW-MED-05 |
| E1 | 1, 2 | Lỗi và kết nối | Mất kết nối tạm thời | 一時的な接続断 | UI-35, UI-36, FR-16, BR-007 |
| E2 | 1, 2 | Lỗi và kết nối | Mất kết nối hẳn | 接続が完全に切れた | UI-37, UI-38, FR-16 |
| E3 | 1, 2 | Lỗi và kết nối | Lỗi khi lên sóng | 配信開始時のエラー | UI-32〜UI-34, FR-07 |
| E4 | 1, 2 | Lỗi và kết nối | App bản cũ | 古いバージョンのアプリ | UI-42, UI-43, FR-01, FR-02 |
| E5 | 1, 2 | Lỗi và kết nối | Không đọc được video chờ | ふた絵を読み込めない | UI-55, FR-22 |
| E6 | 1, 2 | Lỗi và kết nối | Mạng yếu | 回線が不安定 | FR-16 |
| E7 | 1, 2 | Lỗi và kết nối | File không chia sẻ được | 共有できないファイル | NEW-MED-06 |
| E8 | 1, 2 | Lỗi và kết nối | Danh sách live: không có mạng | ライブ一覧：オフライン | NEW-LS-03 |
| P1 | 2 | Nghệ sĩ phát | Slow mode: nghệ sĩ bật | スローモード：アーティストがONにする | NEW-CMT-06 |
| P2 | 2 | Fan | Slow mode: phía fan | スローモード：ファン側 | NEW-CMT-06 |
| P3 | 2 | Nghệ sĩ phát | Đuổi fan khỏi live: phía nghệ sĩ | ライブから退出させる：アーティスト側 | NEW-MOD-04 |
| P4 | 2 | Fan | Đuổi fan khỏi live: phía fan | ライブから退出させる：ファン側 | NEW-MOD-04 |
| P5 | 2 | Nghệ sĩ phát | Chặn fan | ブロック | NEW-MOD-05 |
| P6 | 2 | Fan | Fan báo cáo bình luận | ファンによるコメント通報 | NEW-CMT-02 |
| P7 | 2 | Mời fan lên sân khấu | Nghệ sĩ nhận và duyệt yêu cầu lên sân khấu | アーティストが参加リクエストを確認・承認 | NEW-INV-01 |
| P8 | 2 | Fan | Xin lên sân khấu | ステージ参加をリクエスト | NEW-INV-05 |
| P9 | 2 | Mời fan lên sân khấu | Nghệ sĩ tắt nhận yêu cầu khi fan đang chờ | リクエスト中に受付が終了 | NEW-INV-08 |
| P10 | 2 | Fan | Xem khi sân khấu đã đủ 12 người | 満員（12人）のステージを視聴（ファン） | NEW-INV-02 |
| P11 | 2 | Fan | Giai đoạn 2: nội dung chia sẻ hiện to (fan) | 第2段階：共有内容を大きく表示（ファン） | NEW-MED-07 |
| P12 | 2 | Nghệ sĩ phát | Danh sách live: avatar người đang phát và số người | ライブ一覧：配信者のアバターと人数 | UI-01, UI-02, BR-001 |
| P13 | 2 | Nghệ sĩ phát | Tên host khác trên ô video và trong thông báo | ほかの配信者の名前（タイル・通知） | FR-09, FR-11 |
| P14 | 2 | Nghệ sĩ phát | Đếm thời lượng phát cạnh END | END横の配信時間 | FR-11 |
| P15 | 2 | Nghệ sĩ phát | Kết thúc phát: màn tổng kết | 配信終了：まとめ画面 | UI-31, FR-15, BR-002 |
| P16 | 2 | Mời fan lên sân khấu | Bảng 参加者: danh sách người xem để mời | 参加者シート：視聴者リストから招待 | NEW-INV-01 |
| P17 | 2 | Mời fan lên sân khấu | Tìm người xem để mời | 視聴者を検索して招待 | NEW-INV-08 |
| P18 | 2 | Nghệ sĩ chỉ xem | Xem khi đủ 12 người: nút báo khi có chỗ | 満員時：空きが出たら通知 | Bảng 4.1, iOS OQ-005 |
| P19 | 2 | Fan | Bình luận bị chặn (NG word): báo đúng lý do | NGワード：理由を表示 | NEW-CMT-03 |
| P20 | 2 | Fan | Mở link khi buổi live đã kết thúc: trang riêng | 終了した配信のリンク：専用画面 | NEW-VW-04 |
| P21 | 2 | Nghệ sĩ phát | Màn chuẩn bị: đổi thumbnail và dòng người đang phát | 配信準備：サムネイル変更と配信中の人 | UI-06〜UI-12, FR-03, FR-07 |
| P22 | 2 | Fan | Chia sẻ buổi live (link, OGP, menu hệ điều hành) | ライブをシェア（リンク、OGP、端末の共有メニュー） | NEW-VW-03 |
| P23 | 2 | Fan | Chưa có người phát: màn chờ (fan) | 配信者がいない：待機画面（ファン） | UI-04, FR-14 |
| P24 | 2 | Fan | Đề xuất: thả tim khi xem | 提案：視聴中にハートで反応 | PROP-01 |
| P25 | 2 | Fan | Đề xuất: xem tiếp bằng cửa sổ nhỏ (PiP) | 提案：小窓（PiP）で視聴を続ける | PROP-02 |
| P26 | 2 | Fan | Đề xuất: avatar trong bình luận | 提案：コメントにアイコンを表示 | PROP-03 |
| F1 | 1, 2 | Quyết định | Các quyết định đã chốt | 決定事項 |  |
| F2 | 1, 2 | Quyết định | Nhật ký thay đổi | 変更履歴 |  |
| F3 | 1, 2 | Quyết định | Bản đồ luồng | 画面フロー図 |  |
| F4 | 1, 2 | Quyết định | Hai máy cạnh nhau | 2台を並べて表示 |  |
