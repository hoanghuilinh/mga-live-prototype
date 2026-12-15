# Nhật ký thay đổi prototype HTML (v1.0 đến v2.29)

Trích từ trang F2 của prototype (mảng `R`). Mỗi phiên bản: phạm vi, vấn đề, thay đổi; cột tiếng Nhật đi kèm. Từ repo Next.js, nhật ký mới ghi ở `CHANGELOG.md` (gốc repo) theo cùng định dạng.

## v2.29 (15/12/2026)
- **Phạm vi:** Chip số người trên sân khấu “1/12” ở màn live phase 2 (P14, A8 đến A16 phase 2, dọc và ngang)
- **Vấn đề:** Ở phase 2 chip 1/12 là nút cao 44 pt nhìn thấy được, to gấp đôi chip số người xem bên cạnh (20 pt)
- **Thay đổi:** Chip 1/12 cùng kiểu và cỡ với chip số người xem (20 pt); vẫn bấm được để mở danh sách người tham gia, vùng bấm 44 pt vô hình
- **範囲:** フェーズ2のライブ画面のステージ人数チップ「1/12」（P14、フェーズ2のA8〜A16、縦・横）
- **課題:** フェーズ2ではチップ1/12が高さ44 ptの見えるボタンで、隣の視聴者数チップ（20 pt）の2倍の大きさ
- **変更:** 1/12を視聴者数チップと同じ形・大きさ（20 pt）に。押すと参加者一覧が開く動作はそのまま、44 ptの見えないタップ領域

## v2.28 (15/12/2026)
- **Phạm vi:** Thông báo nhanh (toast) trên mọi màn hình
- **Vấn đề:** Gần như mọi thao tác đều hiện toast (bật/tắt mic, camera, ghim, đổi ảnh, rời sân khấu...), lặp lại điều màn hình đã thể hiện, và hay che các nút ở phía trên
- **Thay đổi:** Chỉ dùng toast khi người dùng không tự thấy kết quả: việc do người khác làm với mình (bị tắt mic, bị mời rời, nhận yêu cầu, từ chối, hết giờ chờ), lý do một nút không có tác dụng (mic bị khoá khi phát âm thanh video, đầy chỗ), thao tác không để lại dấu vết (báo cáo, chặn, sao chép, ẩn bình luận có hoàn tác) và mic tự tắt/bật khi chia sẻ. Bỏ 19 toast có kết quả hiện ngay trên màn hình. Nghệ sĩ khác bắt đầu/kết thúc phát, khách vào/rời sân khấu chuyển thành dòng hệ thống mờ trong bình luận (như TikTok LIVE, Instagram Live), không che màn hình
- **範囲:** すべての画面のトースト通知
- **課題:** ほぼすべての操作でトーストが出る（マイク・カメラのON/OFF、ピン留め、写真変更、ステージ退出など）。画面に表示済みの内容を繰り返し、上部のボタンを隠すことも多い
- **変更:** 結果が画面で分からない時だけトーストを使用：他の人による自分への操作（マイクOFF、退出、リクエスト受信、辞退、時間切れ）、ボタンが効かない理由（動画音声中のマイク、満員）、画面に跡が残らない操作（報告、ブロック、コピー、元に戻せる非表示）、共有に伴うマイクの自動OFF/ON。画面ですぐ分かる19件のトーストを削除。他のアーティストの配信開始・終了、ゲストの参加・退出はコメント欄の控えめなシステム行に（TikTok LIVE・Instagram Liveと同じ）、画面を隠さない

## v2.27 (15/12/2026)
- **Phạm vi:** Nút ghim cạnh ô bình luận của nghệ sĩ (A7 đến A20, dọc và ngang)
- **Vấn đề:** Bấm nút ghim không có dấu hiệu bật: nút vẫn kính mờ như cũ (kiểu chung từ v2.08), nghệ sĩ không biết bình luận đang gõ có được ghim hay không
- **Thay đổi:** Khi bật: nút nền trắng, icon ghim đen tô đặc; gợi ý trong ô nhập đổi thành “ピン留めするコメントを入力”. Tắt thì trở lại kính mờ và gợi ý cũ
- **範囲:** アーティストのコメント欄横のピン留めボタン（A7〜A20、縦・横）
- **課題:** 押してもONの表示がない：ボタンは半透明のまま（v2.08の共通スタイル）で、入力中のコメントがピン留めされるか分からない
- **変更:** ON時：白い背景に黒の塗りつぶしピン、入力欄のヒントを「ピン留めするコメントを入力」に。OFFで半透明と元のヒントに戻る

## v2.26 (15/12/2026)
- **Phạm vi:** Ô nhập bình luận khi đang gõ (mọi màn live; D17 bàn phím mở), màn xem của fan khi có bình luận mới
- **Vấn đề:** Khi gõ, ô nhập có 2 viền chồng nhau (viền và đường focus), trông nặng; ở màn fan, mỗi khoảng 2 đến 3 giây có bình luận mới thì cả màn được vẽ lại, ô nhập và bàn phím chạy lại hiệu ứng như bị reset
- **Thay đổi:** Khi gõ chỉ còn 1 viền mảnh trắng mờ (màn tối); bình luận mới chỉ cập nhật danh sách bình luận, ô nhập, chữ đang gõ và bàn phím đứng yên
- **範囲:** コメント入力中の入力欄（すべてのライブ画面、D17キーボード表示）、新着コメント時のファン視聴画面
- **課題:** 入力中、入力欄に枠線とフォーカス線の2本が重なり重い印象。ファン画面では2〜3秒ごとの新着コメントで画面全体が再描画され、入力欄とキーボードのアニメーションがやり直されてリセットされたように見える
- **変更:** 入力中は細い半透明の白い枠1本のみ（ダーク画面）。新着コメントではコメント一覧だけを更新し、入力欄・入力中の文字・キーボードは動かない

## v2.25 (15/12/2026)
- **Phạm vi:** Điều khiển khi nghệ sĩ đang chia sẻ ảnh hoặc video (A19, dọc và ngang)
- **Vấn đề:** Thẻ “動画を共有中” cao 96 pt chiếm chỗ khoảng 3 dòng bình luận và đè lên bình luận 28 pt; thời gian chia sẻ hiện ở cả thẻ và nhãn trên ô video
- **Thay đổi:** Theo phương án A (chọn 15/12): bỏ thẻ; nút chọn ảnh/video cạnh ô bình luận đổi thành viên kính mờ “■ 00:20”, bấm mở menu 変更 / 共有を停止 (như Zoom, Google Meet). Nhãn trên ô video chỉ ghi 共有中 (giống ô của nghệ sĩ khác), thời gian chỉ ở viên. Ô bình luận rộng thêm 68 pt
- **範囲:** アーティストが写真・動画を共有中の操作（A19、縦・横）
- **課題:** 「動画を共有中」のカードが高さ96 ptでコメント約3行分を占め、コメントに28 pt重なる。共有時間がカードとタイルのラベルの両方に表示
- **変更:** 案A（12/15決定）：カードを削除。コメント欄横の写真・動画ボタンが半透明の「■ 00:20」に変わり、押すと「変更」「共有を停止」のメニュー（Zoom・Google Meetと同じ）。タイルのラベルは「共有中」のみ（他のアーティストのタイルと同じ）、時間はボタンにだけ表示。コメント欄が68 pt広がる

## v2.24 (15/12/2026)
- **Phạm vi:** Ảnh hai thẻ live ở màn danh sách (A1, D1, D22, D23, E8), cả khung xương lúc đang tải
- **Vấn đề:** Ảnh thẻ 1 cao 199 pt, ảnh thẻ 2 cao 164 pt; cả hai không đúng 16:9 nên hai thẻ trông lệch nhau
- **Thay đổi:** Mọi ảnh thẻ live (và khung xương lúc tải) theo đúng tỉ lệ 16:9, rộng hết thẻ (361 × 203 pt trên iPhone); ảnh 16:9 hiện trọn, không bị cắt
- **範囲:** ライブ一覧の2枚のカード写真（A1、D1、D22、D23、E8）、読み込み中のスケルトン
- **課題:** 1枚目の写真は高さ199 pt、2枚目は164 ptで、どちらも16:9ではなく、カードの大きさがそろっていない
- **変更:** すべてのライブカード写真（読み込み中のスケルトンも）をカード幅いっぱいの16:9に統一（iPhoneで361 × 203 pt）。16:9の写真は切れずに全体を表示

## v2.23 (15/12/2026)
- **Phạm vi:** Ảnh thẻ thứ 2 “ツアー直前トーク” ở màn danh sách live (A1, D1, D22, D23, E8)
- **Vấn đề:** Ảnh cũ do Linh đề nghị thay
- **Thay đổi:** Thay bằng ảnh Linh gửi (960 × 540, WebP), hiển thị kiểu lấp đầy khung như ảnh thẻ thứ nhất
- **範囲:** ライブ一覧の2枚目のカード「ツアー直前トーク」の写真（A1、D1、D22、D23、E8）
- **課題:** 写真の差し替え依頼
- **変更:** ご提供の写真（960 × 540、WebP）に差し替え。1枚目と同じく枠いっぱいに表示

## v2.22 (15/12/2026)
- **Phạm vi:** Thẻ live và nhãn ON AIR ở màn danh sách live (A1, D1, D22, D23, E8)
- **Vấn đề:** Thẻ bo góc 26 pt và đổ bóng đậm, trông nặng; nhãn ON AIR nền đỏ nhạt 20% chữ đỏ, khó đọc trên ảnh sáng hoặc nhiều màu
- **Thay đổi:** Thẻ bo 16 pt, đổ bóng mảnh nhẹ (viền 1 pt mờ và bóng 1 đến 2 pt). Nhãn ON AIR nền đỏ đậm, chữ trắng đậm, bóng nhẹ, đọc rõ trên mọi ảnh; cách góc ảnh 8 pt, bo 8 pt để đồng tâm với góc thẻ (16 = 8 + 8)
- **範囲:** ライブ一覧画面のライブカードとON AIRラベル（A1、D1、D22、D23、E8）
- **課題:** カードの角丸が26 ptで影も濃く、重い印象。ON AIRラベルが薄い赤（20%）に赤文字で、明るい写真や色の多い写真では読みにくい
- **変更:** カードの角丸を16 ptに、影を細く軽く（1 ptの薄い枠と1〜2 ptの影）。ON AIRは濃い赤の背景に白の太字、軽い影でどの写真でも読みやすく。写真の角から8 pt、角丸8 ptでカードの角と同心（16 = 8 + 8）

## v2.21 (15/12/2026)
- **Phạm vi:** Tiêu đề LIVE ở màn danh sách live (A1, D1, D22, D23, E8; nghệ sĩ và fan)
- **Vấn đề:** Thanh tiêu đề chỉ có chữ LIVE: không có cách thoát khỏi mục live, làm mới danh sách chỉ bằng kéo xuống (không ai thấy)
- **Thay đổi:** Thêm nút X bên trái để thoát về app MGA (prototype hiện thông báo) và nút làm mới bên phải (tải lại danh sách, hiện khung xương; nút mờ đi khi đang tải). Cả hai là nút icon 44 pt, icon thẳng đường lề 16 pt
- **範囲:** ライブ一覧画面のタイトル「LIVE」（A1、D1、D22、D23、E8、アーティスト・ファン共通）
- **課題:** タイトルバーが「LIVE」のみで、ライブ機能を閉じる手段がない。一覧の更新は下に引く操作のみで、気づかれにくい
- **変更:** 左に×（MGAアプリに戻る。プロトタイプでは通知を表示）、右に更新ボタン（一覧を再読み込みし、スケルトンを表示。読み込み中は無効）を追加。どちらも44 ptのアイコンボタンで、アイコンは16 ptの余白線にそろえる

## v2.20 (15/12/2026)
- **Phạm vi:** Thanh bên và phần mô tả ở chế độ 日本語: D22, D23, E8, P24, P25, P26; ghi chú A3; nhãn đọc màn hình của thanh bên, nút chụp màn hình, hai máy ở F4
- **Vấn đề:** Ở chế độ 日本語, tên 6 case (D22 ライブ一覧, D23, E8, P24 đến P26) và phần cách thử, ghi chú của chúng vẫn là tiếng Việt; A3 còn chữ “nhãn”; nhãn đọc màn hình vẫn là tiếng Việt
- **Thay đổi:** Thêm bản tiếng Nhật cho tên, cách thử và ghi chú của 6 case; sửa chữ còn sót ở A3; nhãn đọc màn hình và ngôn ngữ trang theo chế độ đang chọn. Thêm kiểm tra tự động: quét mọi chữ hiện trên trang và nhãn ẩn ở cả 82 trang (case và tài liệu), phase 1 và 2, không còn chữ tiếng Việt ở chế độ 日本語
- **範囲:** 日本語表示のサイドバーと説明：D22、D23、E8、P24、P25、P26、A3の注記、サイドバー・スクリーンショット・F4の2台の読み上げ用ラベル
- **課題:** 日本語表示でも6つのケース（D22、D23、E8、P24〜P26）の名前、試し方、注記がベトナム語のまま。A3の注記にベトナム語が残る。読み上げ用ラベルがベトナム語
- **変更:** 6ケースの名前、試し方、注記の日本語を追加。A3の残りを修正。読み上げ用ラベルとページの言語を表示言語に合わせる。自動チェックを追加：全82ページ（ケースと資料）、フェーズ1・2の表示文字と非表示ラベルをすべて走査し、日本語表示にベトナム語が残らないことを確認

## v2.19 (14/12/2026)
- **Phạm vi:** Dòng có công tắc hoặc nút ở cuối trong danh sách: 動画の音声も流す (A18), スローモード trong menu bình luận (P1, P3, P5) và mọi dòng làm bằng nút
- **Vấn đề:** Công tắc khi bật nằm sát lề phải nhưng khi tắt lại thụt vào giữa (A18 tiếng Anh: câu mô tả khi tắt ngắn hơn); công tắc スローモード nằm giữa dòng. Nguyên nhân: dòng làm bằng nút (button) co theo độ dài chữ thay vì chạy hết bề ngang
- **Thay đổi:** Mọi dòng trong danh sách chạy hết bề ngang, công tắc hoặc nút ở cuối luôn nằm trên lề phải 16 pt, không đổi theo độ dài chữ, ngôn ngữ hay trạng thái bật/tắt. Thêm kiểm tra tự động: 77 case, tiếng Nhật và tiếng Anh, bật và tắt mọi công tắc, iPhone và Android, dọc và ngang
- **範囲:** 末尾にスイッチやボタンがあるリストの行：「動画の音声も流す」（A18）、コメントメニューの「スローモード」（P1、P3、P5）、ボタンで作られたすべての行
- **課題:** スイッチがONでは右端にあるのにOFFでは内側にずれる（A18の英語：OFF時の説明文が短い）。「スローモード」のスイッチが行の中央にある。原因：ボタン要素の行が文字の長さに合わせて縮み、横幅いっぱいに広がっていなかった
- **変更:** リストのすべての行を横幅いっぱいにし、末尾のスイッチやボタンは文字の長さ・言語・ON/OFFに関係なく常に右の余白16 ptの位置に。自動チェックを追加：77ケース、日本語と英語、全スイッチのON/OFF、iPhone・Android、縦・横

## v2.18 (14/12/2026)
- **Phạm vi:** Sheet lời mời lên sân khấu của fan (D4, D14), khi tắt camera hoặc mic
- **Vấn đề:** Tắt camera hoặc mic thì thêm một dòng “カメラOFFで参加します（声だけが配信されます）” hoặc “マイクOFFで参加します（映像だけが配信されます）”, làm sheet cao lên và nội dung nhảy; thông tin trùng với công tắc, icon và huy hiệu trên ảnh xem trước
- **Thay đổi:** Bỏ dòng trạng thái này; trạng thái chỉ thể hiện bằng công tắc, icon camera/mic có gạch và ảnh xem trước (camera tắt, huy hiệu mic tắt). Sheet giữ nguyên chiều cao khi bật/tắt
- **範囲:** ファンのステージ招待シート（D4、D14）でカメラまたはマイクをOFFにした時
- **課題:** OFFにすると「カメラOFFで参加します（声だけが配信されます）」などの行が追加され、シートが伸びてレイアウトが動く。スイッチ、アイコン、プレビューのバッジと内容が重複
- **変更:** この行を削除。状態はスイッチ、斜線付きのカメラ・マイクアイコン、プレビュー（カメラOFF表示、マイクOFFバッジ）で伝える。ON・OFFでシートの高さが変わらない

## v2.17 (14/12/2026)
- **Phạm vi:** Dòng “動画の音声も流す” ở màn xem trước khi chia sẻ video (A18), cả bật và tắt
- **Vấn đề:** Dòng mô tả dưới “動画の音声も流す” có thêm icon mic (mic gạch khi bật âm thanh video, mic khi tắt), trùng với icon loa ở đầu dòng, rối mắt
- **Thay đổi:** Bỏ icon mic ở dòng mô tả, chỉ còn chữ (màu đỏ khi mic sẽ bị tắt); icon loa ở đầu dòng giữ nguyên
- **範囲:** 動画共有前の確認画面（A18）の「動画の音声も流す」（ON・OFFとも）
- **課題:** 説明文にマイクのアイコン（音声ONで斜線付きマイク、OFFでマイク）があり、行頭のスピーカーアイコンと重なって見づらい
- **変更:** 説明文のマイクアイコンを削除し文字のみに（マイクがOFFになる時は赤字）。行頭のスピーカーアイコンはそのまま

## v2.16 (14/12/2026)
- **Phạm vi:** Sheet có danh sách hoặc nội dung cuộn (A2 đến A5, A18, C3, E3, E5, P7, P16, P17, P21), sheet ở chiều ngang (D4, P1, P3, P5, P7, P16, P17, P22)
- **Vấn đề:** Thanh cuộn ngang hiện trong sheet (lỗi của v2.15: dòng danh sách chạy hết bề ngang làm vùng cuộn rộng hơn 16 pt); ở chiều ngang sheet bị đẩy xuống 96 pt, nội dung bị cắt và phải cuộn trong vùng chỉ cao 50 đến 156 pt
- **Thay đổi:** Bỏ thanh cuộn ngang: lề 16 pt của vùng cuộn là đệm bên trong nên dòng danh sách vẫn chạy hết bề ngang mà không tràn; kiểm tra tự động mọi vùng cuộn ở 77 case, iPhone và Android, dọc và ngang. Chiều ngang: sheet được cao gần hết màn hình (cách mép trên 16 pt), sheet 参加者 cũng vậy. Trong điện thoại không còn thanh cuộn kiểu máy tính (Windows, Mac), cuộn như trên iOS và Android
- **範囲:** 一覧やスクロールする内容のあるシート（A2〜A5、A18、C3、E3、E5、P7、P16、P17、P21）、横向きのシート（D4、P1、P3、P5、P7、P16、P17、P22）
- **課題:** シートに横スクロールバーが出る（v2.15の不具合：横いっぱいの行がスクロール領域から16 ptはみ出す）。横向きではシートが上から96 pt下がり、内容が切れて高さ50〜156 ptの中でスクロールが必要
- **変更:** 横スクロールバーを解消：スクロール領域の16 ptの余白を内側のパディングにし、行は横いっぱいのままはみ出さない。77ケース（iPhone、Android、縦・横）のすべてのスクロール領域を自動チェック。横向きではシート（「参加者」も含む）を画面の高さいっぱい（上から16 pt）まで使う。端末内ではPCのスクロールバーを出さず、iOS・Androidと同じ見え方に

## v2.15 (14/12/2026)
- **Phạm vi:** Lề trái phải của mọi sheet (A4, A17, A18, C2, C3, D4, P1 đến P7, P16, P17, P21, P22), màn live, xem và chuẩn bị (A2 đến A20, B1 đến B3, D2 đến D17), khung lưu ý A18
- **Vấn đề:** Lề không đồng bộ: tiêu đề sheet cách mép 38 pt, nút 32 pt, danh sách 16 pt, nút X 32 pt; màn live 13,6 pt, lưới video 8 pt; khung lưu ý A18 chữ 16 pt xuống dòng lạ (“動画は” đứng riêng) và bị cắt
- **Thay đổi:** Một đường lề 16 pt từ mép màn hình cho mọi thứ (như sheet của iOS và Material): tiêu đề, nút X, ảnh và video, tab, ô nhập, dòng danh sách (vùng bấm chạy hết bề ngang), nút; thẻ và khung có viền giữ thêm 16 pt bên trong. Màn live: thanh trên, lưới video, bình luận, ô nhập, thông báo đều ở 16 pt. Hộp thoại giữa màn giữ 24 pt. Khung lưu ý A18 dùng chữ phụ 14 pt, xuống dòng bình thường, không còn bị cắt
- **範囲:** すべてのシート（A4、A17、A18、C2、C3、D4、P1〜P7、P16、P17、P21、P22）、ライブ・視聴・準備画面（A2〜A20、B1〜B3、D2〜D17）の左右の余白、A18の注意書き
- **課題:** 余白がばらばら：シートのタイトルは端から38 pt、ボタン32 pt、リスト16 pt、×ボタン32 pt。ライブ画面は13.6 pt、映像グリッドは8 pt。A18の注意書きが16 ptで不自然に改行（「動画は」だけの行）し、下が切れる
- **変更:** 画面の端から16 ptの1本の線にそろえる（iOS・Materialのシートと同じ）：タイトル、×ボタン、写真・動画、タブ、入力欄、リストの行（押した時の背景は横いっぱい）、ボタン。カードや枠の中はさらに16 pt。ライブ画面も上部バー、映像グリッド、コメント、入力欄、案内をすべて16 ptに。画面中央のダイアログは24 ptのまま。A18の注意書きは補足用の14 ptにし、自然に改行して切れない

## v2.14 (14/12/2026)
- **Phạm vi:** Nút kết thúc phát và nhãn LIVE ở góc trên màn live (A6 đến A20, B1, B3, D2, dọc và ngang)
- **Vấn đề:** Nút END nền đỏ cạnh nhãn LIVE cũng đỏ: hai khối đỏ to nhất màn hình, kéo mắt khỏi người đang phát, khác kiểu với các nút tròn bên phải
- **Thay đổi:** Theo phương án A (chọn 14/12): kết thúc phát bằng nút X tròn kính mờ cùng kiểu nút đổi camera, camera, mic (vẫn hỏi xác nhận 配信を終了, như Instagram Live, TikTok LIVE); nhãn LIVE nền kính mờ, chỉ chấm nhỏ màu đỏ
- **範囲:** ライブ画面上部の配信終了ボタンとLIVEラベル（A6〜A20、B1、B3、D2、縦・横）
- **課題:** 赤い塗りのENDボタンと赤いLIVEラベルが並び、画面で最も大きな赤い要素として配信者から視線を奪う。右側の丸いボタンと見た目が揃っていない
- **変更:** 案A（12/14決定）：配信終了はカメラ切替・カメラ・マイクと同じ半透明の丸い×ボタンに（押すと「配信を終了」の確認はそのまま、Instagram Live・TikTok LIVEと同じ）。LIVEラベルも半透明にし、赤は小さな点だけ

## v2.13 (14/12/2026)
- **Phạm vi:** Nhãn GUEST trên ô video (A9, B3, A10, D2, ô nhỏ khi phóng to), bình luận khi sân khấu đủ 12 người (B3, P18)
- **Vấn đề:** Nhãn GUEST là khối xanh đặc chữ đậm ở góc trên, nổi hơn cả người trong ô và che mặt ở lưới 12 người; dòng bình luận cuối bị khung “配信枠がいっぱいです” che mất nửa
- **Thay đổi:** Theo phương án A (chọn 14/12): GUEST gộp vào nhãn tối mờ ở góc dưới bên trái, cùng icon mic tắt và あなた (ví dụ “あなた · GUEST”), giống cách các app gọi video ghi nhãn người tham gia; phase 2 có tên sẽ thành “tên · GUEST”. Khung bình luận dừng phía trên khung thông báo đủ chỗ, cách 8 pt
- **範囲:** 映像タイルのGUESTラベル（A9、B3、A10、D2、拡大時の小タイル）、ステージ満員時のコメント（B3、P18）
- **課題:** GUESTラベルが緑の塗りに太字で右上にあり、人物より目立ち、12人のグリッドでは顔を隠す。最後のコメント行が「配信枠がいっぱいです」の案内に半分隠れる
- **変更:** 案A（12/14決定）：GUESTを左下の半透明ラベルに統合し、マイクOFFアイコンや「あなた」と同じ場所に（例「あなた · GUEST」）。ビデオ通話アプリの参加者ラベルと同じ考え方。フェーズ2で名前が付くと「名前 · GUEST」。コメント欄は満員の案内の8 pt上で止まる

## v2.12 (14/12/2026)
- **Phạm vi:** Hộp thoại xin quyền của hệ điều hành (D14, A5), menu bình luận (C2, P1, P3, P5, P6), hàng tên người phát (P10, P13), chữ tiếng Nhật trong mọi hộp thoại và sheet
- **Vấn đề:** Nút OK của hộp thoại xin quyền thấp hơn nút 許可しない; dòng đầu menu bình luận tràn 16 pt ra mép phải; chữ tiếng Nhật xuống dòng giữa từ hoặc còn 1 chữ ở dòng cuối (ネットワークエラー, xin quyền camera); hàng tên người phát bị cắt cụt ở mép
- **Thay đổi:** Rà toàn bộ 77 case (iPhone, Android, dọc, ngang) bằng script đo: sửa OK cùng hàng; dòng đầu menu nằm gọn trong lề 16 pt; tiếng Nhật xuống dòng theo cụm từ, không để dòng cuối 1 chữ; hàng tên mờ dần ở mép phải để báo còn cuộn được; nút chính của hộp thoại không còn viền focus khi vừa mở (chỉ hiện khi dùng bàn phím)
- **範囲:** OSの許可ダイアログ（D14、A5）、コメントメニュー（C2、P1、P3、P5、P6）、配信者名の列（P10、P13）、すべてのダイアログとシートの日本語
- **課題:** 許可ダイアログのOKが「許可しない」より下にずれる。コメントメニューの先頭行が右端に16 ptはみ出す。日本語が語の途中で改行されたり最終行が1文字になる（ネットワークエラー、カメラ許可）。配信者名の列が端で唐突に切れる
- **変更:** 77ケース（iPhone、Android、縦・横）をスクリプトで全数チェックし修正：OKを同じ高さに、メニュー先頭行を16 ptの余白内に、日本語は文節で改行し1文字だけの行をなくす、名前の列は右端をフェードしてスクロールできることを示す。ダイアログを開いた直後の主ボタンにフォーカス枠を出さない（キーボード操作時のみ表示）

## v2.11 (14/12/2026)
- **Phạm vi:** Chữ trong mọi màn điện thoại: bình luận, sheet, hộp thoại, toast, thông báo, danh sách
- **Vấn đề:** Mọi chữ nội dung đều 16 pt nên không có phân cấp; bình luận to và thưa (dòng 44 pt), màn live chỉ thấy khoảng 4 bình luận; sheet như A18 dài, phải cuộn
- **Thay đổi:** Phân cấp theo iOS và các app live lớn: tiêu đề sheet và hộp thoại 17 pt đậm; chữ chính 16 pt (tên mục, nhãn công tắc, tiêu đề toast, câu hỏi hộp thoại không tiêu đề); bình luận 15 pt, tên đậm cùng dòng, dòng khoảng 30 pt (ngoại lệ có chủ đích của quy tắc 44 pt, nút vẫn 44 pt); chữ phụ 14 pt (mô tả, cảnh báo, nội dung thông báo, gợi ý); thời gian, số đếm, badge giữ nguyên
- **範囲:** 端末内の全画面の文字：コメント、シート、ダイアログ、トースト、お知らせ、リスト
- **課題:** 本文がすべて16 ptで階層がない。コメントが大きく間隔も広い（行44 pt）ため配信画面で約4件しか見えない。A18などのシートが長くスクロールが必要
- **変更:** iOSと大手ライブアプリに合わせた階層：シート・ダイアログのタイトル17 ptセミボールド、主要テキスト16 pt（項目名、スイッチ名、トーストのタイトル、タイトルなしダイアログの質問）、コメント15 pt（名前は太字で同じ行、行の高さ約30 pt：密な流れのため44 pt規則の意図的な例外、ボタンは44 ptのまま）、補足テキスト14 pt（説明、注意文、お知らせ本文、ヒント）。時刻・件数・バッジは変更なし

## v2.10 (14/12/2026)
- **Phạm vi:** Màn chuẩn bị phát, dòng video chờ (A2 đến A5, E3, E5)
- **Vấn đề:** Sau khi chọn video chờ, nút 解除する là đường link nhỏ dưới mô tả, khó bấm, trông như chữ
- **Thay đổi:** Linh chọn phương án C: nút X tròn ở góc ảnh thu nhỏ (nhìn thấy 24 pt, vùng bấm 44 pt) để xoá, vẫn hỏi xác nhận; nút 変更する giữ bên phải; bỏ link 解除する
- **範囲:** 配信準備画面のふた絵行（A2〜A5、E3、E5）
- **課題:** ふた絵選択後の「解除する」が説明文の下の小さなリンクで、押しにくく文字に見える
- **変更:** 案Cを採用：サムネイルの角に丸い×ボタン（表示24 pt、タップ領域44 pt）で解除（確認ダイアログあり）。「変更する」は右側のまま。リンクの「解除する」は削除

## v2.09 (14/12/2026)
- **Phạm vi:** Màn chuẩn bị phát (A2 đến A5, E3, E5)
- **Vấn đề:** Dưới nút Mic có biểu tượng sóng âm nhấp nháy (mức âm thanh mic)
- **Thay đổi:** Bỏ biểu tượng sóng âm; cột nút chỉ còn Đổi camera, Camera, Mic cùng nhãn
- **範囲:** 配信準備画面（A2〜A5、E3、E5）
- **課題:** マイクボタンの下に音声レベルの波形アイコンが点滅表示
- **変更:** 波形アイコンを削除。ボタン列は反転・カメラ・マイクとラベルのみ

## v2.08 (14/12/2026)
- **Phạm vi:** Nút tròn trên video và màn live tối: quay lại, đổi camera, camera, mic, chia sẻ... (A2 đến A20, B, C, D, E, P)
- **Vấn đề:** Nút không đồng bộ: nút bật/tắt nền trắng mờ (đang bật) hoặc xám đặc, nút đổi camera nền trong suốt; bo góc khác nhau nên trông nút đổi camera nhỏ hơn
- **Thay đổi:** Mọi nút tròn dùng chung một kiểu: nền đen mờ 40% làm mờ phía sau, viền trắng mảnh, icon trắng 20 pt, hình tròn 44 × 44 pt. Trạng thái bật/tắt nhận biết bằng icon (có gạch khi tắt), không đổi màu nền. Popup và sheet sáng giữ nguyên
- **範囲:** 映像上と配信中の暗い画面の丸ボタン：戻る、カメラ反転、カメラ、マイク、共有など（A2〜A20、B、C、D、E、P）
- **課題:** ボタンの見た目が不統一：オン/オフボタンは白の半透明（オン時）またはグレーの塗り、反転は透明背景。角丸も異なり反転ボタンが小さく見える
- **変更:** すべての丸ボタンを同じスタイルに統一：黒40%＋背景ぼかし、細い白の枠線、白アイコン20 pt、44 × 44 ptの円形。オン/オフはアイコン（オフは斜線）で区別し、背景色は変えない。明るいポップアップ・シートは変更なし

## v2.07 (14/12/2026)
- **Phạm vi:** Nút đổi camera trước/sau (反転): màn chuẩn bị A2 đến A5, E3, E5; hàng nút khi đang phát; lời mời lên sân khấu (D4, D14)
- **Vấn đề:** Icon switch-camera (máy ảnh có mũi tên), nhiều chi tiết, khó nhận ra ở cỡ nhỏ
- **Thay đổi:** Icon refresh-ccw của Lucide (hai mũi tên xoay vòng), đơn giản và phổ biến hơn
- **範囲:** カメラ切替（反転）ボタン：配信準備A2〜A5、E3、E5、配信中の上段ボタン、ステージ招待（D4、D14）
- **課題:** アイコンswitch-camera（矢印付きカメラ）は細部が多く、小さいサイズで分かりにくい
- **変更:** Lucideのrefresh-ccw（回転する2本の矢印）に変更。よりシンプルで一般的

## v2.06 (14/12/2026)
- **Phạm vi:** Khung điện thoại ở mọi case; thanh công cụ
- **Vấn đề:** v2.05 luôn hiện đúng kích thước thật, màn hình thấp (1920 × 1080) bị cắt mất đáy máy
- **Thay đổi:** Mặc định thu nhỏ cho vừa màn hình (không bao giờ phóng to quá 100%); DevTools vẫn đo nút 44 px vì máy dựng ở kích thước thật. Nút mới "Kích thước thật" trên thanh công cụ (hiện % đang xem) để xem 100%, trang cuộn nếu dài; nhớ lựa chọn. Giảm khoảng trống phía trên máy
- **範囲:** 全ケースの端末フレーム、ツールバー
- **課題:** v2.05は常に実寸表示のため、高さの低い画面（1920 × 1080）で端末の下部が切れる
- **変更:** 既定で画面に収まるよう縮小（100%を超えて拡大しない）。端末は実寸で組んでいるためDevToolsではボタンが44 pxのまま。ツールバーに「実寸」ボタン（現在の表示倍率を表示）を追加し、オンで100%表示（長い場合はスクロール）、選択を記憶。端末上部の余白を縮小

## v2.05 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại (iPhone, Android, dọc, ngang)
- **Vấn đề:** Khách thấy điện thoại to nhỏ khác nhau theo màn hình (4K to, 1920 nhỏ); DevTools đo nút chỉ khoảng 32 px dù quy định 44 pt, vì máy được vẽ ở khổ 288 px rồi phóng to bằng zoom cho vừa cửa sổ
- **Thay đổi:** Điện thoại vẽ ở kích thước thật: 1 pt = 1 px CSS (iPhone 393 × 852, Android cùng bề ngang 393), không còn tự phóng to theo cửa sổ nên mọi màn hình như nhau; DevTools đo nút đúng 44 px. Chỉ thu nhỏ khi cửa sổ hẹp hơn máy. Head kit v7 (preset b2pjIZwOW). Bố cục, màu, hình dạng giữ nguyên
- **範囲:** 端末内の全画面（iPhone、Android、縦・横）
- **課題:** 画面によって端末の大きさが変わる（4Kでは大きく、1920では小さい）。端末を288 pxで描きウィンドウに合わせてzoomしていたため、DevToolsではボタンが約32 px（規定は44 pt）
- **変更:** 端末を実寸で描画：1 pt = CSS 1 px（iPhone 393 × 852、Androidも幅393）。ウィンドウに合わせた拡大をやめ、どの画面でも同じ大きさ。DevToolsでボタンが44 pxと計測される。ウィンドウが端末より狭い時だけ縮小。キットヘッドv7（プリセットb2pjIZwOW）。レイアウト・色・形は変更なし

## v2.04 (14/12/2026)
- **Phạm vi:** Chân trang ghi chú (mọi case)
- **Vấn đề:** Ghi "Icon trong màn hình app dùng [HL] Icons" (lỗi thời từ v1.96)
- **Thay đổi:** Ghi đúng: UI trong điện thoại theo shadcn preset b2pjIZwOW (Luma, Neutral, Green), icon Lucide. Rà lại nút 反転 và cửa sổ PiP (P25): đã đúng chuẩn (nền kính mờ nằm ở nút bên trong; vùng bấm PiP là cả cửa sổ), không cần sửa
- **範囲:** 注記のフッター（全ケース）
- **課題:** 「アプリ画面のアイコンは[HL] Iconsを使用」（v1.96以降は古い記載）
- **変更:** 正しい記載に変更：端末内のUIはshadcnプリセットb2pjIZwOW（Luma、Neutral、Green）、アイコンはLucide。反転ボタンとPiPウィンドウ（P25）を再確認：基準どおり（すりガラス背景は内側のボタン、PiPはウィンドウ全体がタップ領域）、修正不要

## v2.03 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại; UI kit chung
- **Vấn đề:** Linh chốt lại preset b2pjIZwOW (Luma, Neutral, Green); v2.02 (Vega) là do gửi nhầm link, bỏ
- **Thay đổi:** Quay về Luma từ v2.01 sau khi rà lại toàn bộ mã gốc shadcn-ui/ui (style-luma.css, themes.ts, globals.css, base ui; commit 08/12/2026) và đo Basecoat Luma: lớp phủ làm mờ 8px (backdrop-blur-sm, trước đặt nhầm 4px), dòng Item bấm được tối thiểu 44 pt, head kit v6 (Luma, bỏ destructive-solid). Giữ 5 chuẩn mobile, nút nhìn thấy 44×44, popup và sheet sáng trong phiên live, sheet sát mép
- **範囲:** 端末内の全画面、共通UIキット
- **課題:** Linhがプリセットb2pjIZwOW（Luma、Neutral、Green）に再決定。v2.02（Vega）はリンクの送り間違いのため破棄
- **変更:** shadcn-ui/uiの元コード（style-luma.css、themes.ts、globals.css、base ui、2026/12/08のコミット）を全面的に見直しBasecoat Lumaを計測したうえでv2.01（Luma）に戻す：オーバーレイのぼかし8px（backdrop-blur-sm、以前は誤って4px）、タップできるItem行は最低44pt、キットヘッドv6（Luma、destructive-solidを削除）。モバイル5基準、表示44×44のボタン、配信中のライトなポップアップ・シート、端までのシートは維持

## v2.01 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại
- **Vấn đề:** Kiểm tra 44×44 bằng cách bấm thử ở mép ô: nút nhìn thấy chỉ 36 pt (vùng chạm vô hình), nút cạnh nhau chồng vùng chạm (màn chuẩn bị), tab chồng ô tìm, số 3/12 và nút PiP bị cắt
- **Thay đổi:** Linh chọn nút nhìn thấy 44×44: mọi nút, Toggle, ô nhập, ô tìm, tab cao 44 pt, nút icon 44×44; số người trên sân khấu thành nút 44 pt; nút menu trên ô video 44 pt nền mờ; hàng số người dịch lên để không chạm lưới video. Vẫn bo tròn hẳn, mỗi hàng một cỡ
- **範囲:** 端末内の全画面
- **課題:** 44×44を枠の端でタップして確認：表示上のボタンは36pt（見えないタップ領域）、隣のボタンとタップ領域が重なる（準備画面）、タブと検索欄が重なる、3/12とPiPのボタンが切れる
- **変更:** Linhの判断で表示サイズ44×44に：ボタン・Toggle・入力欄・検索欄・タブは高さ44pt、アイコンボタンは44×44、ステージ人数を44ptのボタンに、映像タイルのメニューを44pt・半透明背景に、人数の行を上へずらして映像グリッドに重ならないように。角は完全な丸のまま、1行1サイズ

## v2.00 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại
- **Vấn đề:** Cần đạt 5 chuẩn mobile (chỗ bấm từ 44 pt, chữ nội dung và ô nhập 16 pt, popup 2 nút chia đều một hàng, toast ở trên, nút đè lên video có nền mờ). Trong phiên live, popup, sheet, toast cũng bị tối theo nền. Sheet cách mép màn hình, tốn diện tích
- **Thay đổi:** Dòng bình luận cao 44 pt với chữ 16 pt; ô nhập và ô tìm có vùng chạm 44 pt; thanh kéo và nút menu ô video 44 pt; chữ nội dung 16 pt (bình luận, danh sách, hộp thoại, toast, thông báo, trạng thái trống); toast kết nối lại lên trên cùng; nút trên ảnh và video có nền mờ. Popup, sheet, toast, hộp thoại của hệ điều hành và bàn phím dùng giao diện sáng; chỉ nền và điều khiển của phiên live giữ tối. Sheet sát hai cạnh và đáy màn hình, bo góc trên, chừa vùng thanh home
- **範囲:** 端末内の全画面
- **課題:** モバイルの5基準（タップ領域44pt以上、本文と入力欄16pt、ボタン2つのポップアップは1行で均等、トーストは上、映像上のボタンは半透明の背景）を満たす必要があった。配信中はポップアップ・シート・トーストも暗くなっていた。シートが画面端から離れて場所を取っていた
- **変更:** コメント行は44pt・文字16pt、入力欄と検索欄に44ptのタップ領域、ハンドルとタイルのメニューも44pt、本文16pt（コメント・リスト・ダイアログ・トースト・お知らせ・空状態）、再接続トーストを最上部へ、写真と映像の上のボタンに半透明の背景。ポップアップ・シート・トースト・OSのダイアログ・キーボードはライト表示、配信中の背景と操作だけダーク。シートは左右と下の端まで広げ、上の角だけ丸く、ホームバーの領域を確保

## v1.99 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại; thêm D22, D23, E8, P24, P25, P26
- **Vấn đề:** Rà soát UX/UI theo chuẩn mobile (Apple HIG, Material 3, WCAG 2.2): chữ và nút trên ảnh camera khó đọc, ON AIR mờ trên ảnh, thanh báo mạng yếu tràn mép, vùng chạm của dòng bình luận, badge và tab nhỏ, thiếu trạng thái tải, trống, mất mạng ở danh sách, thiếu đo mức mic, thiếu tên cho trình đọc màn hình
- **Thay đổi:** Lớp chuyển màu sau nút và nhãn trên ảnh camera; ON AIR trên nền tối; sửa tràn mép; dòng bình luận cao hơn, vùng chạm 44 pt cho badge và tab; mô tả ふた絵 hiện đủ; thông báo sau khi mời và từ chối yêu cầu; đo mức mic ở màn chuẩn bị; tên trợ năng cho ô video và ô nhập. Case mới: danh sách đang tải, trống, mất mạng; đề xuất thả tim, cửa sổ nhỏ (PiP), avatar trong bình luận
- **範囲:** 端末内の全画面、D22・D23・E8・P24・P25・P26を追加
- **課題:** モバイル標準（Apple HIG、Material 3、WCAG 2.2）でUX/UIを点検：カメラ映像上の文字とボタンが読みにくい、写真上のON AIRが薄い、回線不安定バーが端からはみ出す、コメント行・バッジ・タブのタップ領域が小さい、一覧の読み込み・空・オフライン状態がない、マイクレベル表示がない、スクリーンリーダー用の名前がない
- **変更:** カメラ映像上のボタンとラベルの背後にグラデーション、ON AIRを暗い下地に、はみ出しを修正、コメント行を高く、バッジとタブに44ptのタップ領域、ふた絵の説明を全文表示、招待・リクエスト見送り後に通知、準備画面にマイクレベル、映像タイルと入力欄にアクセシブルな名前。新規：一覧の読み込み中・空・オフライン、提案：ハート、小窓（PiP）、コメントのアイコン

## v1.98 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại
- **Vấn đề:** v1.97 lấy component từ Basecoat (bản chuyển thể), chưa đối chiếu mã gốc shadcn: tab và badge bấm được bị mất padding, nút có icon thiếu padding riêng, Toggle sai viền, hộp thoại rộng hơn chuẩn, lớp phủ quá tối
- **Thay đổi:** Đối chiếu từng component với mã gốc shadcn-ui/ui (style-luma.css, commit 08/12/2026) và sửa theo: padding tab và badge bấm được, padding nút và badge có icon (data-icon), Toggle bo 3xl viền input, AlertDialog rộng tối đa 320 pt, tiêu đề 18 pt, nút xác nhận xoá dùng biến thể destructive của Luma, lớp phủ đen 30% có làm mờ, tay kéo Drawer rộng 100 pt
- **範囲:** 端末内の全画面
- **課題:** v1.97はBasecoat（移植版）のコンポーネントを使い、shadcnの元コードと照合していなかった：タブとタップできるバッジの余白が消える、アイコン付きボタンの余白、Toggleの枠線、ダイアログの幅、オーバーレイの濃さが不一致
- **変更:** shadcn-ui/uiの元コード（style-luma.css、2026/12/08のコミット）と各コンポーネントを照合して修正：タブとバッジの余白、アイコン付きボタン・バッジの余白（data-icon）、Toggleは角丸3xl・枠線input、AlertDialogは最大幅320pt・タイトル18pt、削除確認ボタンはLumaのdestructive、オーバーレイは黒30%＋ぼかし、Drawerのハンドル幅100pt

## v1.97 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại và thanh công cụ của trang
- **Vấn đề:** v1.96 sai preset: dùng style Rhea thay vì Luma, tự đổi bo góc và chiều cao nút nên nút không tròn hẳn, nút cạnh nhau lệch chiều cao, thêm biến thể tự chế
- **Thay đổi:** Theo đúng preset shadcn b2pjIZwOW (Luma, Neutral, Green): Basecoat Luma, màu đọc trực tiếp từ preset, mọi token nhân cùng một tỉ lệ (1 px máy tính = 1 pt điện thoại), không đè kích thước hay bo góc của component. Mỗi hàng dùng một cỡ nút. Camera, mic, ghim dùng Toggle; danh sách dùng Item; sheet dùng Drawer; thông báo dùng Toast; ô tìm kiếm dùng Input Group. Vùng chạm 44 pt là vùng vô hình
- **範囲:** 端末内の全画面とページのツールバー
- **課題:** v1.96はプリセット違い：RheaスタイルのままでLumaでなく、角丸とボタンの高さを独自に変更したためボタンが完全な丸にならず、並んだボタンの高さも不揃い、独自バリアントあり
- **変更:** shadcnプリセットb2pjIZwOW（Luma、Neutral、Green）に準拠：Basecoat Luma、色はプリセットから直接取得、全トークンを同じ比率で縮小（PCの1px＝端末の1pt）、コンポーネントのサイズや角丸は上書きしない。1行のボタンは同じサイズ。カメラ・マイク・ピン留めはToggle、一覧はItem、シートはDrawer、通知はToast、検索はInput Group。タップ領域44ptは見えない領域で確保

## v1.96 (14/12/2026)
- **Phạm vi:** Mọi màn trong điện thoại (A, B, C, D, E, P; iPhone và Android; dọc và ngang)
- **Vấn đề:** UI điện thoại còn màu app cũ, icon [HL], component tự vẽ
- **Thay đổi:** Dựng lại toàn bộ UI điện thoại bằng UI kit (shadcn Rhea, preset Green): chỉ token của kit, nút, badge, dialog, tabs, switch, alert, avatar, empty của Basecoat, icon Lucide, chữ Inter và Noto Sans JP. Cỡ chạm từ 44 pt, chữ nội dung 16 pt. Chỉ có giao diện sáng; phiên live dùng tông tối của kit; điện thoại không đổi theo chế độ sáng/tối của trang. ON AIR/LIVE màu đỏ. Sheet nổi bo góc đồng tâm với màn máy. Thanh công cụ của trang đổi sang xanh lá
- **範囲:** 端末内の全画面（A、B、C、D、E、P、iPhone・Android、縦・横）
- **課題:** 端末内のUIが旧アプリの色・[HL]アイコン・独自描画のコンポーネントのまま
- **変更:** 端末内のUIをすべてUIキット（shadcn Rhea、Greenプリセット）で再構築：キットのトークンのみ、BasecoatのButton・Badge・Dialog・Tabs・Switch・Alert・Avatar・Empty、Lucideアイコン、Inter・Noto Sans JP。タップ領域44pt以上、本文16pt。ライトモードのみ、配信中はキットのダークトーン、ページのライト／ダークには連動しない。ON AIR／LIVEは赤。シートは画面の角と同心円の角丸。ページのツールバーもグリーンに

## v1.95 (09/12/2026)
- **Phạm vi:** Mọi màn Android (dọc và ngang)
- **Vấn đề:** Khung Android vẽ bằng CSS: viền, góc, lỗ camera không giống máy thật
- **Thay đổi:** Dùng khung Pixel 8 thật từ bộ device art của Android Studio (Apache 2.0) làm component .device-android, cùng cấu trúc với .device-iphone (.device-real): khung trên, nội dung dưới, vùng màn hình 1080 × 2400 px (411 × 914 dp), thanh trạng thái căn theo lỗ camera; màn ngang xoay khung 90 độ
- **範囲:** Androidの全画面（縦・横）
- **課題:** CSSで描いたAndroidの枠：ベゼル、角、カメラ穴が実機と異なる
- **変更:** Android Studioのデバイスアート（Apache 2.0）のPixel 8実機フレームをコンポーネント.device-androidとして使用（.device-iphoneと同じ構造.device-real）：枠を上、画面内容を下、画面領域1080 × 2400 px（411 × 914 dp）、ステータスバーはカメラ穴に合わせる。横向きは枠を90度回転

## v1.94 (09/12/2026)
- **Phạm vi:** Mọi màn iPhone (dọc và ngang)
- **Vấn đề:** Chỉ A9 dùng khung thật; các màn khác vẫn khung CSS
- **Thay đổi:** Mọi màn iPhone dùng khung iPhone 16 Black của Apple (dọc và ngang), có bóng đổ mềm; vùng màn hình 393 × 852 pt. Android giữ khung cũ. Sửa luôn nút mic ở hàng trên D5, D6, D13 bị cắt 3px (khoảng cách giữa các nút 6px còn 4px)
- **範囲:** iPhoneの全画面（縦・横）
- **課題:** A9のみ実機ベゼル、ほかはCSSの枠
- **変更:** iPhoneの全画面でAppleのiPhone 16（ブラック）ベゼルを使用（縦・横）、やわらかい影あり、画面領域393 × 852 pt。Androidは従来の枠。D5、D6、D13の上段でマイクボタンが3px切れていた問題も修正（ボタン間隔6px→4px）

## v1.93 (09/12/2026)
- **Phạm vi:** A9 (thử nghiệm, chỉ iPhone, dọc)
- **Vấn đề:** Khung iPhone vẽ bằng CSS: viền, góc, Dynamic Island không giống máy thật
- **Thay đổi:** Dùng khung thật của Apple (iPhone 16, Black) làm component .device-iphone: khung PNG nằm trên, nội dung nằm dưới, vùng màn hình đo theo file 393 × 852 pt, thanh trạng thái tránh Dynamic Island. Các màn khác chưa đổi
- **範囲:** A9（試験導入、iPhone・縦のみ）
- **課題:** CSSで描いたiPhoneの枠：ベゼル、角、Dynamic Islandが実機と異なる
- **変更:** Appleの実機ベゼル（iPhone 16、ブラック）をコンポーネント.device-iphoneとして使用：枠PNGを上、画面内容を下に配置し、画面領域はファイルから計測（393 × 852 pt）、ステータスバーはDynamic Islandを避ける。ほかの画面は未変更

## v1.92 (09/12/2026)
- **Phạm vi:** Vùng điện thoại khi bật mô tả (mọi case)
- **Vấn đề:** Điện thoại và cột mô tả dồn về bên trái, bên phải trống, trông lệch
- **Thay đổi:** Cụm điện thoại và mô tả căn giữa theo chiều ngang như khi tắt mô tả; khoảng cách giữa điện thoại và mô tả 48px
- **範囲:** 説明表示時のスマホ周り（全ケース）
- **課題:** スマホと説明が左に寄り、右側が空いて偏って見える
- **変更:** 説明非表示時と同じく、スマホと説明のまとまりを左右中央に配置。スマホと説明の間は48px

## v1.91 (09/12/2026)
- **Phạm vi:** Vùng hiển thị điện thoại (mọi case)
- **Vấn đề:** Điện thoại sát ngay dưới thanh công cụ, phía dưới còn trống, trông lệch lên trên
- **Thay đổi:** Điện thoại căn giữa theo chiều dọc trong vùng còn lại dưới thanh công cụ, chừa khoảng thở đều trên và dưới; cỡ điện thoại tính theo chiều cao thật của vùng này
- **範囲:** スマホの表示エリア（全ケース）
- **課題:** スマホがツールバーのすぐ下にあり、下に余白が残って上寄りに見える
- **変更:** ツールバー下の残りの領域でスマホを上下中央に配置し、上下に均等な余白。スマホの大きさはこの領域の高さに合わせて計算

## v1.90 (09/12/2026)
- **Phạm vi:** Menu chọn phase (đầu thanh bên)
- **Vấn đề:** Dòng phụ có số case (“· 48 trường hợp”, “· 64 trường hợp”), dễ tràn chữ
- **Thay đổi:** Bỏ số case, dòng phụ chỉ còn mô tả phase (VI và JA)
- **範囲:** フェーズ選択メニュー（サイドバー上部）
- **課題:** 補足行にケース数（「・48ケース」「・64ケース」）があり、文字があふれやすい
- **変更:** ケース数を削除し、補足行はフェーズの説明のみ（VI・JA）

## v1.89 (09/12/2026)
- **Phạm vi:** Ghi chú rung (haptic) ở A8, D2
- **Vấn đề:** Ghi “rung báo lỗi khi bình luận bị chặn”, trái với Phase 1 (từ cấm bị lọc im lặng)
- **Thay đổi:** Ghi rõ: Phase 1 không rung khi bình luận có từ cấm; Phase 2 rung báo lỗi cùng P19. Rung khi lời mời đến và khi bị tắt mic giữ nguyên
- **範囲:** A8、D2の触覚フィードバックの注記
- **課題:** 「コメントのブロック時に警告」と記載（フェーズ1は通知なしでフィルタのため矛盾）
- **変更:** フェーズ1はNGワードで振動なし、フェーズ2はP19と同時に警告と明記。招待の受信とマイクOFFの振動は変更なし

## v1.88 (09/12/2026)
- **Phạm vi:** F1 (quyết định), F4 (hai máy cạnh nhau)
- **Vấn đề:** F4 còn cặp C6 · D2 và C1 · D4 (C1, C6 đã chuyển sang P16, P17 nên máy nghệ sĩ hiện danh sách live); F1 còn vài dòng cũ (tên trên ô, ai được lên sân khấu, màn chuẩn bị, xuống nền, kết thúc, lưu buổi live, vị trí chọn phase)
- **Thay đổi:** F4: cặp đầu là C2 · D4 (mời từ bình luận và fan nhận lời mời), bỏ cặp C6 · D2, còn 6 cặp. F1: cập nhật các dòng đó theo Phase 1 hiện tại và ghi rõ phần nào ở Phase 2 (P13, P15, P16, P17, P20, P21); nút dải case (ví dụ A2–A5) mở case đầu dải thay vì về A1
- **範囲:** F1（決定事項）、F4（2台を並べて表示）
- **課題:** F4にC6・D2とC1・D4が残り（C1、C6はP16、P17へ移動済みのためアーティスト側にライブ一覧が表示）、F1に古い行が残る（タイルの名前、ステージに上がれる人、配信準備、バックグラウンド、配信終了、保存、フェーズ切替の位置）
- **変更:** F4：最初の組をC2・D4（コメントから招待／ファンが招待を受ける）にし、C6・D2を削除して6組に。F1：該当行を現在のフェーズ1に合わせて更新し、フェーズ2の部分（P13、P15、P16、P17、P20、P21）を明記。範囲のボタン（例：A2–A5）は最初のケースを開く（以前はA1に戻っていた）

## v1.87 (09/12/2026)
- **Phạm vi:** Toàn bộ phần trình bày (thanh bên, thanh công cụ, ghi chú, F1 đến F4, chụp màn hình)
- **Vấn đề:** Giao diện tự viết, màu xanh lá MGA, font Be Vietnam Pro, icon [HL], chỉ có giao diện sáng
- **Thay đổi:** Chuyển sang HL kit v3 (Basecoat 1.4.3 Rhea, Tailwind 4.3.5, Lucide 1.88.0, Inter): Sidebar, Dropdown Menu, Toggle Group, Toggle, Popover, Card, Alert, Badge, Table; màu token, có giao diện tối; bo góc đồng tâm 28/12/16. Màn hình app trong điện thoại giữ nguyên
- **範囲:** 表示まわり全体（サイドバー、ツールバー、説明、F1〜F4、スクリーンショット）
- **課題:** 独自UI、MGAの緑、Be Vietnam Pro、[HL]アイコン、ライトのみ
- **変更:** HLキットv3（Basecoat 1.4.3 Rhea、Tailwind 4.3.5、Lucide 1.88.0、Inter）に移行：Sidebar、Dropdown Menu、Toggle Group、Toggle、Popover、Card、Alert、Badge、Table。トークンの色、ダークモード対応、同心円の角丸28/12/16。スマホ内のアプリ画面は変更なし

## v1.86 (09/12/2026)
- **Phạm vi:** A6 (lên sóng bằng video chờ)
- **Vấn đề:** Góc phải dưới có khung camera nhỏ “Only you / 自分だけに表示”
- **Thay đổi:** Bỏ khung camera đó; màn chỉ tập trung vào ô video chờ đang phát, camera hiện sau khi bấm 配信を開始する. Áp dụng cả Phase 1 và Phase 2
- **範囲:** A6（ふた絵で配信）
- **課題:** 右下に小さなカメラ枠「自分だけに表示」
- **変更:** このカメラ枠を削除。配信中のふた絵のタイルに集中し、カメラは「配信を開始する」の後に表示。フェーズ1・2共通

## v1.85 (09/12/2026)
- **Phạm vi:** Danh sách live, Phase 1 (A1, D1)
- **Vấn đề:** Phase 1 chỉ có thẻ ON AIR (bỏ thẻ buổi sắp tới từ v1.81)
- **Thay đổi:** Thêm lại thẻ Pre-tour Talk (ツアー直前トーク, ngày giờ) dưới thẻ ON AIR, không có nhãn 配信予定 (Upcoming). Phase 2 vẫn có nhãn
- **範囲:** ライブ一覧・フェーズ1（A1、D1）
- **課題:** フェーズ1はON AIRカードのみ（v1.81で次回カードを削除）
- **変更:** ON AIRカードの下に「ツアー直前トーク」（日時）カードを戻す。「配信予定」ラベルはなし。フェーズ2はラベルあり

## v1.84 (09/12/2026)
- **Phạm vi:** Mọi màn phase 1 có host: ô video, ô tắt camera, màn chuẩn bị tắt camera, bảng thao tác khách, thông báo về khách, lời mời phía fan
- **Vấn đề:** Tên host hiện không đồng nhất: ô khách mời có tên, ô tắt camera có tên, ô nghệ sĩ khác thì không; thông báo về khách có tên
- **Thay đổi:** Phase 1 ẩn tên mọi host (nghệ sĩ và fan lên sân khấu) ở mọi chỗ: ô video chỉ có nhãn GUEST hoặc あなた, ô tắt camera chỉ có icon; bảng thao tác khách chỉ ghi GUEST; thông báo ghi “ゲスト” thay tên; lời mời phía fan ghi “ステージに招待されました”, không tên, không ảnh người mời. Phase 2 vẫn hiện tên
- **範囲:** フェーズ1で配信者がいるすべての画面：映像タイル、カメラOFFのタイル、カメラOFFの配信準備、ゲストの操作シート、ゲストの通知、ファンへの招待
- **課題:** 配信者名の表示がまちまち：ゲストとカメラOFFのタイルは名前あり、ほかのアーティストは名前なし。ゲストの通知に名前あり
- **変更:** フェーズ1はすべての配信者（アーティスト、ステージに上がったファン）の名前をどこにも表示しない：タイルはGUESTまたは「あなた」のみ、カメラOFFはアイコンのみ、ゲストの操作シートはGUESTのみ、通知は名前の代わりに「ゲスト」、ファンへの招待は「ステージに招待されました」（招待者の名前・写真なし）。フェーズ2は名前を表示

## v1.83 (09/12/2026)
- **Phạm vi:** Bình luận có từ cấm (D15, D2, mọi ô bình luận); P19
- **Vấn đề:** Phase 1 có D15: gửi bình luận có từ cấm thì báo lỗi đỏ trên ô nhập, giữ chữ
- **Thay đổi:** Phase 1: gửi bình luận có từ cấm thì ô nhập xoá như gửi bình thường, bình luận không hiện lên khung chat, không có thông báo (BE lọc sau khi gửi); bỏ D15. Phase 2 giữ báo lỗi (P19, nằm sau D14)
- **範囲:** NGワードのコメント（D15、D2、すべての入力欄）、P19
- **課題:** フェーズ1にD15：NGワードを含むコメントを送ると入力欄の上に赤いエラー、文章は残る
- **変更:** フェーズ1：NGワードを含むコメントを送ると通常の送信と同じく入力欄が空になり、チャット欄には表示されず通知もなし（BEが送信後にフィルタ）。D15は削除。フェーズ2はエラー表示を残す（P19、D14の後）

## v1.82 (09/12/2026)
- **Phạm vi:** D7 (fan, chưa ai phát); P23 mới
- **Vấn đề:** Bấm vào thẻ thì vào màn chờ riêng (OFF AIR, tên chương trình, buổi sắp tới)
- **Thay đổi:** Phase 1: vẫn ở danh sách live, hộp thoại “まだ配信が始まっていません”, OK để đóng. Màn chờ đầy đủ lưu ở P23 (Phase 2, thay D7)
- **範囲:** D7（ファン、配信者なし）、新規P23
- **課題:** カードを押すと専用の待機画面（OFF AIR、番組名、次回の予定）
- **変更:** フェーズ1：ライブ一覧のまま「まだ配信が始まっていません」のダイアログ、OKで閉じる。待機画面はP23に保存（フェーズ2、D7を置き換え）

## v1.81 (09/12/2026)
- **Phạm vi:** Danh sách live, Phase 1 (A1, D1)
- **Vấn đề:** Thẻ ON AIR và thẻ 配信予定 (Upcoming) của buổi sắp tới
- **Thay đổi:** Phase 1 chỉ còn thẻ ON AIR; thẻ 配信予定 giữ ở Phase 2 (P12)
- **範囲:** ライブ一覧・フェーズ1（A1、D1）
- **課題:** ON AIRカードと次回の「配信予定」カード
- **変更:** フェーズ1はON AIRカードのみ。「配信予定」カードはフェーズ2（P12）に残す

## v1.80 (09/12/2026)
- **Phạm vi:** Thanh bên Phase 2
- **Vấn đề:** Nhãn Nâng cấp (tím) và Mới (cam) cạnh tên case
- **Thay đổi:** Bỏ các nhãn để thanh bên gọn; mã case (P12, P21…) vẫn cho biết màn nào là bản nâng cấp hoặc đề xuất
- **範囲:** フェーズ2のサイドバー
- **課題:** ケース名の横に「改善」（紫）、「新規」（オレンジ）ラベル
- **変更:** ラベルを削除してすっきりさせる。ケースID（P12、P21など）で改善版・追加提案が分かる

## v1.79 (09/12/2026)
- **Phạm vi:** Đầu thanh bên, thanh công cụ
- **Vấn đề:** Công tắc Phase 1 / Phase 2 nằm trên thanh công cụ; khung màu “Phase x” riêng dưới logo; đầu thanh bên ghi “MGA Live multi-host” và số trường hợp
- **Thay đổi:** Công tắc chuyển vào đầu thanh bên: dòng 1 đậm “Phase 1” (hoặc Phase 2), dòng 2 nhạt “MGA Live multi-host”, icon mũi tên lên xuống; bấm mở menu chọn phase (mô tả và số trường hợp của từng phase, dấu ✓ ở phase đang chọn); Esc, phím mũi tên, bấm ra ngoài để đóng. Bỏ công tắc trên thanh công cụ và khung màu
- **範囲:** サイドバー上部、ツールバー
- **課題:** ツールバーに「フェーズ1／フェーズ2」、ロゴの下に色付きの「フェーズx」枠、上部に「MGA Live multi-host」とケース数
- **変更:** 切替をサイドバー上部に移動：1行目に太字「フェーズ1」（またはフェーズ2）、2行目に薄い「MGA Live multi-host」、上下矢印アイコン。押すとフェーズ選択メニュー（各フェーズの説明とケース数、選択中に✓）。Esc、矢印キー、外側のクリックで閉じる。ツールバーの切替と色付き枠は削除

## v1.78 (09/12/2026)
- **Phạm vi:** Thanh công cụ, thanh bên (mọi case)
- **Vấn đề:** Luồng chính và tab Đề xuất thêm chung một thanh bên
- **Thay đổi:** Công tắc Phase 1 / Phase 2 trên thanh công cụ (nhớ lựa chọn). Phase 1: luồng chính, ẩn nhóm Đề xuất thêm. Phase 2: cùng các nhóm như Phase 1, mỗi màn hiện bản nâng cấp (tên, thời lượng, chia sẻ…); màn thay thế có nhãn Nâng cấp (P12 thay A1, P21 thay A2…), màn đề xuất mới xếp đúng nhóm với nhãn Mới; ghi chú chỉ dành cho Phase 1 tự ẩn; link tới case P tự chuyển sang Phase 2
- **範囲:** ツールバー、サイドバー（全ケース）
- **課題:** メインの流れと追加提案が同じサイドバー
- **変更:** ツールバーに「フェーズ1／フェーズ2」（選択を記憶）。フェーズ1：メインの流れ、追加提案グループは非表示。フェーズ2：同じグループ構成で各画面が改善版（名前、配信時間、シェアなど）。置き換えた画面に「改善」（A1→P12、A2→P21など）、新しい提案は該当グループに「新規」ラベル。フェーズ1専用の注記は非表示。Pケースのリンクはフェーズ2に自動切替

## v1.77 (09/12/2026)
- **Phạm vi:** Chia sẻ link buổi live ở mọi vai trò (A, B, C, D, dọc và ngang); D18, D19; P20, P22
- **Vấn đề:** Nút chia sẻ (icon export) ở hàng dưới hoặc góc trên mọi màn; bảng ライブをシェア (D18); mở link khi buổi live đã kết thúc (D19)
- **Thay đổi:** Bỏ nút chia sẻ và bảng chia sẻ ở mọi màn luồng chính (cần BE: link, deeplink, OGP). D18 chuyển thành P22; D19 bỏ khỏi luồng chính (trang buổi live đã kết thúc vẫn ở P20). Nút 写真・動画 giữ nguyên
- **範囲:** ライブのリンク共有（すべての役割、縦・横）、D18、D19、P20、P22
- **課題:** すべての画面にシェアボタン（下部または右上）、「ライブをシェア」シート（D18）、終了後のリンク（D19）
- **変更:** メインの流れのすべての画面からシェアボタンとシェアシートを削除（リンク、ディープリンク、OGPにBE対応が必要）。D18はP22へ、D19はメインの流れから削除（終了した配信のページはP20）。「写真・動画」はそのまま

## v1.76 (09/12/2026)
- **Phạm vi:** Màn chuẩn bị (A2–A5, E3, E5); P21 mới
- **Vấn đề:** Có dòng thumbnail với nút 変更する và dòng “2 streaming now: Motoki, Ryoka” kèm avatar
- **Thay đổi:** Bỏ dòng thumbnail (đổi thumbnail cần BE) và dòng người đang phát (BE không cung cấp danh sách kèm tên); giữ video chờ (lấy từ máy); bản đầy đủ lưu ở P21 cho phase sau
- **範囲:** 配信準備（A2〜A5、E3、E5）、新規P21
- **課題:** サムネイルの行（「変更する」）と、アバター付きの「現在2人が配信中：Motoki、Ryoka」の行
- **変更:** サムネイルの行（変更にBE対応が必要）と配信中の人の行（BEが名前付きリストを提供しない）を削除。ふた絵（端末の動画）は残す。完全版はP21に保存（次のフェーズ）

## v1.75 (09/12/2026)
- **Phạm vi:** Phạm vi phase 1 theo feedback khách: A1, D1, A7–A16, A12–A14, B1, B3, C1–C6, D2, D15, D19; tab Đề xuất thêm (P12–P20)
- **Vấn đề:** Luồng chính có các phần cần BE: avatar và “N人が出演中” trên thẻ live, tên host khác, đếm thời lượng, màn tổng kết, bảng 参加者 (danh sách người xem, tìm), nút báo khi có chỗ, lý do NG word, trang buổi live đã kết thúc
- **Thay đổi:** Luồng chính chỉ còn phần không cần BE: thẻ live không avatar, ô host khác không tên, chip LIVE thay giờ, END xong về danh sách, không có bảng 参加者 (mời từ bình luận, quản lý khách bằng chạm ô), lỗi bình luận chung, link đã kết thúc báo bằng hộp thoại; phía fan bỏ hàng tên 出演中. 9 màn cần BE chuyển sang tab Đề xuất thêm (phase sau) P12–P20, mỗi màn ghi rõ API cần có
- **範囲:** フェーズ1の範囲（お客様のフィードバック）：A1、D1、A7〜A16、A12〜A14、B1、B3、C1〜C6、D2、D15、D19、追加提案（P12〜P20）
- **課題:** メインの流れにBE対応が必要な機能：ライブカードのアバターと「N人が出演中」、ほかの配信者の名前、配信時間、まとめ画面、参加者シート（視聴者リスト・検索）、空き通知、NGワードの理由、終了した配信の画面
- **変更:** メインの流れはBE不要の部分のみ：アバターなしのライブカード、名前なしのタイル、時間の代わりに「LIVE」、終了後はライブ一覧へ、参加者シートなし（招待はコメントから、ゲスト管理はタイルをタップ）、コメントの一般エラー、終了した配信はダイアログ。ファン側の「出演中」の名前の列も削除。BEが必要な9画面は追加提案（次のフェーズ）P12〜P20へ移動し、必要なAPIを明記

## v1.74 (25/11/2026)
- **Phạm vi:** Chụp màn hình (bảng sau khi chụp)
- **Vấn đề:** Hộp xanh riêng với câu dài “Đã sao chép. Dán (Ctrl/⌘ + V) vào Slack, Jira, Figma…”
- **Thay đổi:** Phản hồi ngay trên nút: Sao chép đổi thành “✓ Đã sao chép”, Tải về đổi thành “✓ Đã lưu” (giống nút リンクをコピー ở D18); bỏ hộp xanh, chỉ giữ hộp cam khi có lỗi
- **範囲:** スクリーンショット（撮影後のパネル）
- **課題:** 「コピーしました。Slack、Jira、Figmaなどに貼り付け…」の長い文を別の枠で表示
- **変更:** ボタン上で表示：「コピー」は「✓ コピーしました」、「保存」は「✓ 保存しました」に変化（D18の「リンクをコピー」と同じ）。緑の枠は削除し、エラー時のオレンジの枠のみ残す

## v1.73 (25/11/2026)
- **Phạm vi:** Chụp màn hình (thanh công cụ)
- **Vấn đề:** Bảng chụp có 2 lựa chọn: Chỉ màn hình, Kèm khung máy
- **Thay đổi:** Bỏ lựa chọn Kèm khung máy; luôn chụp chỉ màn hình như máy thật; bảng gọn hơn
- **範囲:** スクリーンショット（ツールバー）
- **課題:** 「画面のみ」「端末フレーム付き」の2つの選択肢
- **変更:** 「端末フレーム付き」を削除し、常に実機と同じ画面のみを撮影。パネルをシンプルに

## v1.72 (25/11/2026)
- **Phạm vi:** Thanh công cụ (mọi case)
- **Vấn đề:** Muốn lấy ảnh màn hình phải dùng công cụ chụp của máy tính, ảnh dính nền trang và bị mờ
- **Thay đổi:** Nút Chụp màn hình (phím S): chụp đúng màn điện thoại đang hiện ở đúng độ phân giải máy thật (iPhone 1179 × 2556, Android 1080 × 2340) hoặc kèm khung máy (nền trong suốt); tự sao chép vào bộ nhớ tạm để dán ngay; nút Tải về; tên file có mã case, ngôn ngữ, hệ điều hành, giờ chụp
- **範囲:** ツールバー（全ケース）
- **課題:** 画面を撮るにはPCのスクリーンショット機能が必要で、背景が入り画質も粗い
- **変更:** 「スクリーンショット」ボタン（Sキー）：表示中の端末画面を実機と同じ解像度（iPhone 1179 × 2556、Android 1080 × 2340）で、または端末フレーム付き（透過背景）で撮影。自動でクリップボードにコピーしてすぐ貼り付け可能。「保存」ボタン。ファイル名にケースID、言語、OS、撮影時刻

## v1.71 (23/11/2026)
- **Phạm vi:** Toàn trang (mở trong khung xem trước)
- **Vấn đề:** Mở file trong khung xem trước của Claude thì mỗi lần chọn case báo lỗi SecurityError (replaceState)
- **Thay đổi:** Ghi mã case lên địa chỉ trang chỉ khi trình duyệt cho phép; khung xem trước không còn báo lỗi, các chức năng giữ nguyên
- **範囲:** ページ全体（プレビュー枠で開いた場合）
- **課題:** Claudeのプレビュー枠で開くと、ケースを選ぶたびにSecurityError（replaceState）
- **変更:** ブラウザが許可する場合のみページのアドレスにケースIDを記録。プレビュー枠でもエラーが出ず、機能は変わりません

## v1.70 (23/11/2026)
- **Phạm vi:** Chia sẻ ảnh, video: A17–A20, D21, E7; P11 mới; bảng quyết định
- **Vấn đề:** Nội dung to, người phát thu thành dải nhỏ; tạm dừng và tiếng trên nội dung; video tự dừng khi hết; giới hạn 3 phút, 200 MB; chưa nói mic khi chia sẻ video
- **Thay đổi:** Theo cách app đang làm và nâng cấp: nội dung thay camera trong ô của người chia sẻ, lưới giữ nguyên, hiện trọn không cắt (nền mờ); ô của mình hiện đúng thứ fan thấy, nhãn 共有中 và thời gian; thanh điều khiển trên bình luận (変更 đổi không cần dừng, 停止 không hỏi lại); video phát lặp; video có tiếng thì mic tắt và khoá, có báo trước ở màn xem trước; fan thấy nhãn 共有中 cạnh tên; lỗi E7 chỉ còn định dạng, dung lượng; các case chia sẻ chỉ bản dọc; P11: phương án nội dung hiện to (giai đoạn 2, IVS featured slot)
- **範囲:** 写真・動画の共有：A17〜A20、D21、E7、新規P11、決定事項
- **課題:** 内容を大きく、配信者は小さな列。内容上に一時停止・音声。動画終了で自動停止。3分・200MBの上限。動画共有中のマイクが不明確
- **変更:** 現在のアプリをもとに改善：共有者のタイルでカメラ映像と置き換え、グリッドはそのまま、切り抜かず全体を表示（ぼかし背景）。自分のタイルにもファンと同じ内容、「共有中」と時間。コメント上の操作バー（「変更」は停止不要、「停止」は確認なし）。動画はくり返し再生。音声ありの動画ではマイクOFF・ロック、確認画面で事前に案内。ファンは名前の横に「共有中」。E7は形式と容量のみ。共有ケースは縦画面のみ。P11：内容を大きく表示する案（第2段階、IVSの注目枠）

## v1.69 (23/11/2026)
- **Phạm vi:** Menu bình luận (C2, A7–A16, P1, P3, P5, P6)
- **Vấn đề:** Tiêu đề nhóm “コメント”, “投稿者” cho chỉ 2 thao tác; ẩn đứng trước mời; dòng phụ giải thích dưới mục ẩn
- **Thay đổi:** Danh sách phẳng, không tiêu đề nhóm; ステージに招待する lên đầu, コメントを非表示 sau; giải thích “người gửi vẫn thấy” chuyển vào thông báo sau khi ẩn, có nút 元に戻す 5 giây; ghim chỉ có dòng phụ khi đã có ghim khác; thao tác đỏ ở tab Đề xuất tách bằng đường kẻ
- **範囲:** コメントメニュー（C2、A7〜A16、P1、P3、P5、P6）
- **課題:** 操作が2つなのに「コメント」「投稿者」の見出しがある。非表示が招待より上。非表示の下に補足文
- **変更:** 見出しなしの一列に。「ステージに招待する」を先頭、「コメントを非表示」を次に。「投稿者には見えたまま」は非表示後の通知に移し、5秒間「元に戻す」を表示。ピン留めの補足は既にピンがあるときだけ。提案タブの赤い操作は区切り線で分ける

## v1.68 (23/11/2026)
- **Phạm vi:** Thanh bên, thẻ xem trước link (D18), icon tab
- **Vấn đề:** Logo tạm hình quả táo vẽ bằng CSS; thẻ xem trước chỉ ghi chữ RingoJam
- **Thay đổi:** Logo chính thức của app MGA ở đầu thanh bên và icon tab trình duyệt; thẻ xem trước link có logo nhỏ cạnh chữ RingoJam (ghi chú D18 ghi OGP có logo app)
- **範囲:** サイドバー、リンクプレビュー（D18）、タブアイコン
- **課題:** CSSで描いた仮のりんごロゴ。リンクプレビューは「RingoJam」の文字のみ
- **変更:** MGAアプリの公式ロゴをサイドバー上部とブラウザのタブアイコンに使用。リンクプレビューは「RingoJam」の横に小さなロゴ（D18の注記どおりOGPにアプリロゴを表示）

## v1.67 (23/11/2026)
- **Phạm vi:** Thanh công cụ (mọi case)
- **Vấn đề:** Mở trang thì phần mô tả hiện sẵn; có nút Vừa màn / 1:1 và nút Trình chiếu
- **Thay đổi:** Mặc định ẩn mô tả, điện thoại nằm giữa (bấm Hiện mô tả để xem; nhớ lựa chọn khi mở lại); luôn vừa màn, bỏ nút Vừa màn / 1:1; bỏ chế độ Trình chiếu
- **範囲:** ツールバー（全ケース）
- **課題:** ページを開くと説明欄が表示される。「画面に合わせる／1:1」と「プレゼン」ボタンあり
- **変更:** 説明欄は初期状態で非表示、端末を中央に表示（「説明を表示」で表示、設定を保持）。常に画面に合わせて表示し、「画面に合わせる／1:1」ボタンを削除。プレゼンモードを削除

## v1.66 (21/11/2026)
- **Phạm vi:** Bảng 参加者 (C1, C6, A10, A16…) và menu bình luận (C2)
- **Vấn đề:** Chỉ biết hết chỗ khi đã đầy hoặc khi bấm mời
- **Thay đổi:** Còn 1 hoặc 2 chỗ: nhãn “あと1人” cạnh ステージ x/12 và dòng phụ ở mục mời trong menu bình luận; đủ 12: mục ステージに招待する trong menu bình luận mờ, không bấm được, kèm lý do
- **範囲:** 参加者シート（C1、C6、A10、A16など）とコメントメニュー（C2）
- **課題:** 満員になるか招待を押すまで、残り枠が分からなかった
- **変更:** 残り1〜2人：「ステージ x/12」の横に「あと1人」、コメントメニューの招待にも補足。12人：コメントメニューの「ステージに招待する」を無効にし理由を表示

## v1.65 (21/11/2026)
- **Phạm vi:** A10, A16, C1, C4, C5, C6, P7, P10, bảng quyết định
- **Vấn đề:** Giới hạn riêng 4 khách và giữ 2 chỗ cho nghệ sĩ; dòng ゲスト枠 x/4 trong bảng 参加者
- **Thay đổi:** Chỉ còn một giới hạn 12 người dùng chung; bỏ dòng ゲスト枠 và mọi thông báo liên quan; đủ 12 (tính cả người đang được mời) thì tab 視聴者 có thông báo hết chỗ và nút 招待 bị khoá; A10 đổi thành “Đang phát: 10 người”
- **範囲:** A10、A16、C1、C4、C5、C6、P7、P10、決定事項
- **課題:** ゲスト4人の上限とアーティスト用2枠確保、参加者シートの「ゲスト枠 x/4」
- **変更:** 上限は共有の12人のみ。「ゲスト枠」と関連の案内を削除。招待中を含め12人になると「視聴者」タブに満員の案内、「招待」は無効。A10は「配信中：10人」に

## v1.64 (21/11/2026)
- **Phạm vi:** Mọi màn liên quan yêu cầu lên sân khấu (A7, A9, A10, A16, C1, C4, D2, D17…); D3, D10, D20 chuyển thành P8 đến P10; P7 mới
- **Vấn đề:** Fan xin lên sân khấu có trong luồng chính: tab リクエスト, công tắc nhận yêu cầu, thông báo yêu cầu, badge, nút ステージ参加をリクエスト
- **Thay đổi:** Luồng chính chỉ còn nghệ sĩ mời, 2 cách: từ bình luận (C2) và từ danh sách người xem có ô tìm (C1, C6). Bảng 参加者 còn 2 tab 出演中, 視聴者; người đang được mời ở mục 招待中. Toàn bộ phần xin lên sân khấu chuyển vào tab Đề xuất thêm: P7 nghệ sĩ duyệt yêu cầu, P8 fan xin lên, P9 tắt nhận yêu cầu khi fan chờ, P10 hết chỗ
- **範囲:** ステージ参加リクエストに関わる全画面（A7、A9、A10、A16、C1、C4、D2、D17など）。D3・D10・D20はP8〜P10へ、P7を新設
- **課題:** ファンのステージ参加リクエストがメインの流れに含まれていた（リクエストタブ、受付スイッチ、通知、バッジ、リクエストボタン）
- **変更:** メインの流れはアーティストからの招待のみ（コメントから＝C2、検索付き視聴者一覧から＝C1・C6）。参加者シートは「出演中」「視聴者」の2タブ、招待中は「招待中」に表示。リクエスト関連はすべて「追加提案」へ：P7 承認、P8 リクエスト、P9 受付終了、P10 満員

## v1.63 (21/11/2026)
- **Phạm vi:** C1, C6 (tab 視聴者)
- **Vấn đề:** Danh sách xếp theo tên (名前順)
- **Thay đổi:** Danh sách theo thời gian vào phòng, người mới vào ở trên (新しく入室した順): thứ tự BE trả về sẵn, không cần sắp xếp; tìm người cụ thể bằng ô tìm
- **範囲:** C1、C6（「視聴者」タブ）
- **課題:** 名前順に表示
- **変更:** 入室順（新しい人が上、「新しく入室した順」）：BEが返す順のままで並べ替え不要。特定の人は検索で探す

## v1.62 (21/11/2026)
- **Phạm vi:** C1, C6 (tab 視聴者)
- **Vấn đề:** Nhóm “最近コメントした人” lên đầu, nhãn コメントあり
- **Thay đổi:** Bỏ phân nhóm theo bình luận; danh sách xếp theo tên (A đến Z, あいうえお), nhãn “名前順”; tìm kiếm giữ nguyên
- **範囲:** C1、C6（「視聴者」タブ）
- **課題:** 「最近コメントした人」を上に表示、「コメントあり」ラベル
- **変更:** コメントによる分類を削除。名前順（A〜Z、あいうえお順）に表示し「名前順」と表示。検索はそのまま

## v1.61 (21/11/2026)
- **Phạm vi:** C1, C6 (mới): tab 視聴者 trong bảng 参加者
- **Vấn đề:** Danh sách người xem không tìm được, chỉ cuộn
- **Thay đổi:** Ô tìm theo tên cố định trên cùng, lọc ngay khi gõ, tô phần khớp, nút ×; nhóm “最近コメントした人” lên trên; trạng thái không tìm thấy; tab hiện số người xem
- **範囲:** C1、C6（新規）：参加者シートの「視聴者」タブ
- **課題:** 視聴者一覧は検索できずスクロールのみ
- **変更:** 名前検索欄を上部に固定。入力と同時に絞り込み、一致部分を強調、×で消去。「最近コメントした人」を上に。該当なしの表示。タブに視聴者数

## v1.60 (21/11/2026)
- **Phạm vi:** A17–A20, D21, E7 (mới); hàng dưới màn nghệ sĩ
- **Vấn đề:** Chưa có chia sẻ ảnh, video trong máy
- **Thay đổi:** Tính năng chia sẻ ảnh, video từ thư viện (khách yêu cầu): nút 写真・動画 ở hàng dưới; chọn 1 ảnh hoặc 1 video; xem trước có công tắc tiếng và lời nhắc bản quyền; đang chia sẻ thì nội dung to, người phát thành dải nhỏ, người chia sẻ có tạm dừng, tiếng, 共有を停止; mỗi lúc 1 người chia sẻ; fan thấy hình ghép đổi bố cục; lỗi file quá dài, quá lớn
- **範囲:** A17〜A20、D21、E7（新規）、アーティスト画面の下部
- **課題:** 端末の写真・動画を共有する機能がなかった
- **変更:** 写真・動画の共有（お客様要望）：下部に「写真・動画」ボタン。1回に1つ選択、確認画面（音声スイッチ、著作権の注意）。共有中は内容を大きく、配信者は小さな列。共有者は一時停止・音声・「共有を停止」。同時に共有できるのは1人。ファンの合成映像も切り替え。長すぎる・大きすぎるファイルはエラー

## v1.59 (21/11/2026)
- **Phạm vi:** Menu bình luận (C2, A7–A16) và ô nhập của nghệ sĩ
- **Vấn đề:** Nghệ sĩ ghim được bình luận của fan
- **Thay đổi:** Chỉ ghim bình luận của chính nghệ sĩ: nút ghim cạnh nút gửi khi đang gõ (ピン留めして送信), hoặc chạm bình luận của mình → ピン留めする; chỉ 1 ghim, ghim mới thay ghim cũ; chạm khung ghim để bỏ; menu bình luận của fan còn ẩn và mời lên sân khấu
- **範囲:** コメントメニュー（C2、A7〜A16）とアーティストの入力欄
- **課題:** ファンのコメントもピン留めできた
- **変更:** ピン留めはアーティスト自身のコメントのみ：入力中に送信ボタン横のピン（ピン留めして送信）、または自分のコメント→「ピン留めする」。ピンは1件で上書き。ピン欄をタップで解除。ファンのコメントのメニューは非表示とステージ招待のみ

## v1.58 (19/11/2026)
- **Phạm vi:** A2–A5, E3, E5
- **Vấn đề:** Nút quay lại 38 px; icon vòng lặp trước “カメラ開始までループ再生”
- **Thay đổi:** Nút quay lại thu nhỏ còn 32 px; bỏ icon vòng lặp, chỉ còn chữ
- **範囲:** A2〜A5、E3、E5
- **課題:** 戻るボタン38 px、「カメラ開始までループ再生」の前にループアイコン
- **変更:** 戻るボタンを32 pxに縮小。ループアイコンを削除し文字のみ

## v1.57 (19/11/2026)
- **Phạm vi:** Màn chuẩn bị (A2–A5, E3, E5) và ảnh thành viên
- **Vấn đề:** Ảnh xem trước dùng bản cắt 520 × 693, nén webp chất lượng 95
- **Thay đổi:** Ảnh xem trước toàn màn dùng nguyên ảnh gốc 600 × 800 (không cắt), nén không mất dữ liệu; ảnh ô video cũng nén không mất dữ liệu
- **範囲:** 配信準備（A2〜A5、E3、E5）とメンバー写真
- **課題:** プレビューは520×693の切り抜き、WebP品質95
- **変更:** 全画面プレビューは元画像600×800をそのまま（切り抜きなし）可逆圧縮で使用。タイル用も可逆圧縮

## v1.56 (19/11/2026)
- **Phạm vi:** Thanh công cụ (mọi case)
- **Vấn đề:** Phần mô tả luôn hiện cạnh điện thoại
- **Thay đổi:** Nút “Ẩn mô tả / 説明を隠す” trên thanh công cụ: ẩn phần mô tả ở mọi case, điện thoại nằm giữa; bấm lại để hiện; nhớ lựa chọn khi mở lại trang
- **範囲:** ツールバー（全ケース）
- **課題:** 説明欄が常に端末の横に表示
- **変更:** ツールバーに「説明を隠す」ボタン：全ケースで説明欄を隠し、端末を中央に表示。もう一度押すと表示。ページを開き直しても設定を保持

## v1.55 (19/11/2026)
- **Phạm vi:** Mọi ô bình luận khi bàn phím mở
- **Vấn đề:** Khi gõ vẫn hiện nút chia sẻ, 参加者, 配信に参加 cạnh ô nhập
- **Thay đổi:** Khi bàn phím mở chỉ còn ô nhập (rộng hết hàng) và nút gửi khi đã có chữ; đóng bàn phím thì các nút trở lại
- **範囲:** キーボード表示中のすべてのコメント欄
- **課題:** 入力中もシェア、参加者、配信に参加のボタンが表示
- **変更:** キーボード表示中は入力欄（全幅）と、文字入力時の送信ボタンのみ。キーボードを閉じるとボタンが戻る

## v1.54 (19/11/2026)
- **Phạm vi:** Nghệ sĩ phát (A), nghệ sĩ chỉ xem (B), fan xem (D2…), fan trên sân khấu (D5); dọc và ngang
- **Vấn đề:** Chỉ fan xem có nút chia sẻ (góc phải trên)
- **Thay đổi:** Mọi vai trò có nút chia sẻ ở cùng một chỗ: hàng dưới cạnh ô bình luận (nghệ sĩ: cạnh 参加者); màn ngang: cụm nút góc phải trên. Mở cùng một bảng chia sẻ
- **範囲:** アーティスト（A）、視聴のみ（B）、ファン視聴（D2など）、ステージ参加中（D5）。縦・横
- **課題:** シェアボタンはファン視聴画面（右上）のみ
- **変更:** すべての役割で同じ位置にシェアボタン：下部のコメント欄の横（アーティストは「参加者」の隣）。横画面は右上のボタン群。同じシェアシートを開く

## v1.53 (19/11/2026)
- **Phạm vi:** Mọi danh sách bình luận (nghệ sĩ, fan, dọc, ngang)
- **Vấn đề:** Bình luận trên cùng bị cắt ngang chữ ở mép khung
- **Thay đổi:** Mép trên danh sách mờ dần (khoảng 44 px), bình luận cũ tan dần thay vì bị cắt; bình luận ghim không bị mờ; bình luận của fan không còn nền khi rê chuột
- **範囲:** すべてのコメント一覧（アーティスト、ファン、縦・横）
- **課題:** 一番上のコメントが枠の端で文字の途中から切れていた
- **変更:** 一覧の上端を約44 pxかけてフェードさせ、古いコメントが自然に消えるように。ピン留めはフェードしない。ファン側はホバー時の背景なし

## v1.52 (19/11/2026)
- **Phạm vi:** E6 (mạng yếu)
- **Vấn đề:** Chip “Weak connection. Streaming at lower quality” xuống 2 dòng
- **Thay đổi:** Rút gọn: “回線が不安定なため画質を下げています” / “Weak signal: lower quality”, nằm trên 1 dòng
- **範囲:** E6（回線が不安定）
- **課題:** チップの文言が2行に折り返していた
- **変更:** 短く：「回線が不安定なため画質を下げています」／「Weak signal: lower quality」で1行に

## v1.51 (19/11/2026)
- **Phạm vi:** B2, D7, D19
- **Vấn đề:** Nút “配信開始の通知を受け取る / Notify me when it starts” và câu “ファンに通知が届きます”
- **Thay đổi:** Bỏ tính năng nhận thông báo khi live bắt đầu (không làm): bỏ nút ở D7, D19; B2 chỉ còn “あなたが最初に配信を始められます”; D19 đổi câu phụ thành “次回の配信をお楽しみに”
- **範囲:** B2、D7、D19
- **課題:** 「配信開始の通知を受け取る」ボタンと「ファンに通知が届きます」
- **変更:** 配信開始通知の機能は実装しないため削除：D7・D19のボタンを削除、B2は「あなたが最初に配信を始められます」のみ、D19の補足は「次回の配信をお楽しみに」に

## v1.50 (19/11/2026)
- **Phạm vi:** Mọi màn fan xem (D2, D3, D10–D18, D20…)
- **Vấn đề:** Hình ghép khung 16:9: một ô lớn và các ô rất nhỏ; đông người thì không thấy rõ mặt; nền trắng, khác màn nghệ sĩ
- **Thay đổi:** Bố cục giống màn nghệ sĩ: nền tối, hàng trên, hàng tên người phát, lưới đều khung dọc (12 người vẫn rõ mặt), bình luận và ô nhập ở đáy; màn đang vào phòng cũng theo bố cục này. Đề xuất BE đổi cấu hình hình ghép IVS sang lưới khung dọc
- **範囲:** ファンの視聴画面（D2、D3、D10〜D18、D20など）
- **課題:** 16:9の合成映像で1人だけ大きく、ほかはとても小さい。人数が多いと顔が見えない。白背景でアーティスト画面と異なる
- **変更:** アーティスト画面と同じ構成：暗い背景、上部、出演者の名前の行、縦長の均等グリッド（12人でも顔が見える）、下部にコメントと入力欄。入室中の画面も同じ構成。IVSの合成設定を縦長グリッドに変更することをBEに提案

## v1.49 (19/11/2026)
- **Phạm vi:** B2 (chưa có người phát)
- **Vấn đề:** Màn chờ có viên “1,204人が配信を待っています”
- **Thay đổi:** Bỏ số fan đang chờ (không làm chức năng này)
- **範囲:** B2（配信者がいない）
- **課題:** 待機画面に「1,204人が配信を待っています」
- **変更:** 待っているファンの数を削除（この機能は実装しないため）

## v1.48 (19/11/2026)
- **Phạm vi:** A2–A5, E3, E5 (màn chuẩn bị)
- **Vấn đề:** Nút quay lại nền trắng mờ, khác các nút đổi camera, camera, mic
- **Thay đổi:** Nút quay lại cùng kiểu với cột nút bên phải: tròn 38 px, nền đen mờ, làm mờ ảnh phía sau, viền trắng mảnh
- **範囲:** A2〜A5、E3、E5（配信準備）
- **課題:** 戻るボタンが白い半透明で、反転・カメラ・マイクのボタンと異なっていた
- **変更:** 戻るボタンを右側のボタンと同じスタイルに：直径38 px、暗い半透明、背景ぼかし、細い白枠

## v1.47 (19/11/2026)
- **Phạm vi:** A1, D1 (danh sách live)
- **Vấn đề:** Nhãn ON AIR xanh và chip “マルチ配信 / Multi-host”
- **Thay đổi:** Bỏ chip Multi-host; nhãn ON AIR nền tối mờ, chấm xanh có hiệu ứng toả sóng (tắt khi máy bật giảm chuyển động)
- **範囲:** A1、D1（ライブ一覧）
- **課題:** 緑のON AIRラベルと「マルチ配信」チップ
- **変更:** 「マルチ配信」チップを削除。ON AIRは半透明の暗い背景に、波紋のように広がる緑のドット（視差効果を減らす設定では停止）

## v1.46 (19/11/2026)
- **Phạm vi:** D2 và mọi màn fan; D9 chuyển thành P6
- **Vấn đề:** Fan chạm bình luận mở menu: 通報する và ẩn bình luận của người đó
- **Thay đổi:** Fan chạm bình luận không mở gì (fan không được ẩn bình luận của người khác). D9 chuyển vào tab Đề xuất thêm thành P6, chỉ còn 通報する, chờ khách quyết định
- **範囲:** D2ほかファンの画面、D9はP6へ
- **課題:** ファンがコメントをタップするとメニュー（通報、その人のコメントを非表示）
- **変更:** ファンがコメントをタップしても何も開かない（ほかの人のコメントは非表示にできない）。D9は「追加提案」のP6に移し、「通報する」のみ残してご判断待ち

## v1.45 (18/11/2026)
- **Phạm vi:** D4, D14b (lời mời)
- **Vấn đề:** Câu “配信ガイドラインに同意のうえ参加してください” và nút 同意して参加する
- **Thay đổi:** Bỏ câu nhắc đồng ý quy định (dư thừa), giữ câu “参加すると、あなたの映像と音声が全視聴者に配信されます。”; nút đổi thành 参加する / Join cho khớp
- **範囲:** D4、D14b（招待）
- **課題:** 「配信ガイドラインに同意のうえ参加してください」と「同意して参加する」ボタン
- **変更:** 冗長な同意文を削除し「参加すると、あなたの映像と音声が全視聴者に配信されます。」のみに。ボタンも「参加する」に

## v1.44 (18/11/2026)
- **Phạm vi:** Mọi bảng thao tác (menu bình luận, bảng chọn…)
- **Vấn đề:** Dòng thao tác cuối cùng vẫn có đường kẻ xám bên dưới, dễ hiểu nhầm còn mục phía dưới
- **Thay đổi:** Bỏ đường kẻ dưới dòng thao tác cuối cùng của mọi bảng
- **範囲:** すべての操作シート（コメントメニューなど）
- **課題:** 最後の項目の下にも区切り線があり、下にまだ項目があるように見えた
- **変更:** すべてのシートで最後の項目の下の区切り線を削除

## v1.43 (18/11/2026)
- **Phạm vi:** C2, D9, P1, P3, P5 (menu bình luận)
- **Vấn đề:** Nội dung bình luận nổi ở giữa màn, cách xa danh sách thao tác bên dưới
- **Thay đổi:** Bình luận nằm ngay đầu bảng thao tác (chữ cái đầu tên, tên, nhãn ARTIST/GUEST, nội dung); thao tác chia nhóm “コメント” và “投稿者” (và “ライブ設定” cho slow mode), giống cách YouTube làm
- **範囲:** C2、D9、P1、P3、P5（コメントメニュー）
- **課題:** コメント本文が画面中央に浮かび、操作メニューと離れていた
- **変更:** コメントを操作シートの先頭に表示（頭文字、名前、ARTIST／GUESTラベル、本文）。操作を「コメント」「投稿者」（スローモードは「ライブ設定」）に分類

## v1.42 (18/11/2026)
- **Phạm vi:** D4, D14b (bảng lời mời của fan)
- **Vấn đề:** Tắt mic thì khung xem trước không đổi; icon công tắc luôn cố định
- **Thay đổi:** Khung xem trước có huy hiệu mic gạch khi tắt mic; tắt camera hiện icon camera tắt và tên; icon cạnh công tắc đổi theo trạng thái; thêm dòng nhắc phía trên nút đồng ý (ví dụ “マイクOFFで参加します（映像だけが配信されます）”)
- **範囲:** D4、D14b（ファンへの招待）
- **課題:** マイクをOFFにしてもプレビューが変わらない。スイッチ横のアイコンも固定
- **変更:** マイクOFF時はプレビューにマイクOFFのバッジ、カメラOFF時はカメラOFFアイコンと名前を表示。スイッチ横のアイコンも状態に連動。参加ボタンの上に「マイクOFFで参加します（映像だけが配信されます）」などの案内

## v1.41 (18/11/2026)
- **Phạm vi:** P3, P5 (menu bình luận)
- **Vấn đề:** Icon của “退出させる” và “ブロック” màu đen, chữ màu đỏ
- **Thay đổi:** Icon cùng màu đỏ với chữ
- **範囲:** P3、P5（コメントメニュー）
- **課題:** 「退出させる」「ブロック」のアイコンが黒、文字は赤
- **変更:** アイコンも文字と同じ赤に

## v1.40 (18/11/2026)
- **Phạm vi:** C2, D2 và tab mới “Đề xuất thêm”
- **Vấn đề:** Slow mode có sẵn trong luồng chính (menu bình luận, D2)
- **Thay đổi:** Theo trao đổi với team: giữ ghim, ẩn bình luận, lọc NG word; slow mode, đuổi fan khỏi live, chặn fan chưa có ở BE nên ẩn khỏi luồng chính và đưa vào tab mới “Đề xuất thêm (chờ khách)” với 5 case P1 đến P5
- **範囲:** C2、D2と新タブ「追加提案」
- **課題:** スローモードがメインの流れ（コメントメニュー、D2）に含まれていた
- **変更:** チーム確認を受け、ピン留め・非表示・NGワードは維持。スローモード・ライブからの退出・ブロックはBE未対応のためメインの流れから外し、新タブ「追加提案（ご確認待ち）」にP1〜P5として掲載

## v1.39 (18/11/2026)
- **Phạm vi:** D5, D6, D13 (fan trên sân khấu, dọc)
- **Vấn đề:** Bố cục khác nghệ sĩ: nhãn ở trên, nút camera/mic và ステージを退出 ở đáy, không có ô bình luận
- **Thay đổi:** Cùng bố cục với màn nghệ sĩ: 退出 ở vị trí END, nhãn ステージ参加中 ở vị trí giờ phát, camera và mic góc phải, hàng số người và lượt xem, bình luận và ô nhập ở đáy
- **範囲:** D5、D6、D13（ステージ参加中のファン、縦）
- **課題:** アーティストと異なるレイアウト：ラベルが上、カメラ・マイクと「ステージを退出」が下、コメント入力なし
- **変更:** アーティスト画面と同じレイアウト：ENDの位置に「退出」、時間の位置に「ステージ参加中」、右上にカメラ・マイク、人数と視聴者数の行、下部にコメントと入力欄

## v1.38 (18/11/2026)
- **Phạm vi:** Màn ngang: A (nghệ sĩ phát), B (chỉ xem), D2 (fan xem), D5 (fan trên sân khấu)
- **Vấn đề:** Mỗi vai trò một bố cục: bình luận khi ở trái, khi ở phải; nút điều khiển khi bên phải, khi bên trái
- **Thay đổi:** Một bố cục chung cho mọi vai trò: video hoặc lưới bên trái; khung bình luận cố định bên phải (danh sách, nút hành động chính, ô nhập); hàng trên: điều hướng và trạng thái bên trái, nút điều khiển bên phải
- **範囲:** 横画面：A（配信中）、B（視聴のみ）、D2（ファン視聴）、D5（ステージ参加中）
- **課題:** 役割ごとにレイアウトが異なり、コメントが左や右、操作ボタンも左右に分かれていた
- **変更:** 全役割で共通のレイアウト：左に映像／グリッド、右に固定のコメントパネル（一覧、主要ボタン、入力欄）。上部は左に戻る・状態、右に操作ボタン

## v1.37 (18/11/2026)
- **Phạm vi:** A2–A5, E3, E5
- **Vấn đề:** Ô vuông video chờ nhỏ hơn thumbnail, có chữ 1:1
- **Thay đổi:** Ô vuông rộng bằng thumbnail 16:9 phía trên (66 px), bỏ chữ 1:1, icon lớn hơn một chút
- **範囲:** A2〜A5、E3、E5
- **課題:** ふた絵の正方形がサムネイルより小さく、「1:1」の文字があった
- **変更:** 正方形の幅を上のサムネイル（16:9）と同じに。「1:1」の文字を削除し、アイコンを少し大きく

## v1.36 (18/11/2026)
- **Phạm vi:** A2, A4, A6 (video chờ)
- **Vấn đề:** Khung video chờ dọc 9:16; trên sóng video bị thu vào ô vuông nên có dải đen hai bên
- **Thay đổi:** Video chờ theo ô vuông 1:1: khung ở màn chuẩn bị vuông (chữ 1:1), gợi ý khi chọn video ghi 1:1 và nói rõ video khác tỉ lệ sẽ bị cắt lấy phần giữa; trên sóng video chờ phủ kín ô, không còn dải đen
- **範囲:** A2、A4、A6（ふた絵）
- **課題:** ふた絵の枠が縦9:16。配信中は正方形の枠に収めるため左右に黒帯
- **変更:** ふた絵は正方形1:1に：配信準備の枠を正方形に（「1:1」表示）、選択時の案内も1:1とし、ほかの比率は中央を切り取ることを明記。配信中は枠いっぱいに表示し黒帯なし

## v1.35 (18/11/2026)
- **Phạm vi:** D18 (chia sẻ)
- **Vấn đề:** 3 nút (sao chép, gửi tin nhắn, khác) và nút キャンセル ở đáy
- **Thay đổi:** Tiêu đề ライブをシェア và nút × góc phải; 2 nút: リンクをコピー (nút chính, đổi thành コピーしました ngay trên nút) và ほかのアプリ (mở menu chia sẻ của hệ điều hành, có hình minh hoạ iOS và Android); bỏ メッセージで送る và キャンセル
- **範囲:** D18（シェア）
- **課題:** 3つのボタン（コピー、メッセージで送る、その他）と下部の「キャンセル」
- **変更:** タイトル「ライブをシェア」と右上の×。ボタンは「リンクをコピー」（メイン、その場で「コピーしました」に変化）と「ほかのアプリ」（端末の共有メニュー、iOS／Androidのイメージ付き）の2つ。「メッセージで送る」と「キャンセル」を削除

## v1.34 (18/11/2026)
- **Phạm vi:** Mọi ô bình luận (dọc, ngang)
- **Vấn đề:** Nút gửi luôn hiện cạnh ô nhập dù chưa gõ gì; slow mode chỉ báo bằng toast
- **Thay đổi:** Nút gửi chỉ hiện khi đã gõ ít nhất 1 ký tự (hiện ra nhẹ); khi trống, ô nhập rộng hết; phím 送信 trên bàn phím mờ khi trống; slow mode hiện số giây đếm ngược ngay trên nút gửi; giới hạn 100 ký tự, hiện bộ đếm từ 80 ký tự; màn ngang có nút gửi
- **範囲:** すべてのコメント欄（縦・横）
- **課題:** 入力前から送信ボタンが常に表示。スローモードはトーストのみ
- **変更:** 1文字以上入力すると送信ボタンが表示（ふわっと出現）。空のときは入力欄が全幅。キーボードの「送信」も空のときは無効表示。スローモード中は送信ボタンに残り秒数を表示。100文字まで、80文字から文字数を表示。横画面にも送信ボタンを追加

## v1.33 (18/11/2026)
- **Phạm vi:** Chế độ phóng to (A8–A10, A16, B1, B3)
- **Vấn đề:** Viền trắng của ô đang xem trong dải bị cắt ở trên và dưới
- **Thay đổi:** Viền vẽ vào bên trong ô nên luôn hiện đủ; ô đang xem và đang nói có thêm viền xanh bên trong
- **範囲:** 拡大表示（A8〜A10、A16、B1、B3）
- **課題:** 列の中で表示中のタイルの白枠が上下で切れていた
- **変更:** 枠をタイルの内側に描き、常に全体が見えるように。表示中かつ発話中は内側に緑の枠を追加

## v1.32 (18/11/2026)
- **Phạm vi:** A8, A9, A10, A16, B1, B3 (chế độ phóng to)
- **Vấn đề:** Dải ô nhỏ khi phóng to bị cắt ở mép phải, không cuộn được; người đang xem không có trong dải
- **Thay đổi:** Dải cuộn ngang (kéo, vuốt, lăn chuột), mờ dần ở mép để báo còn người; dải có đủ mọi người, ô đang xem viền trắng và tự cuộn vào giữa tầm nhìn; màn ngang là dải dọc cuộn được
- **範囲:** A8、A9、A10、A16、B1、B3（拡大表示）
- **課題:** 拡大時の小さいタイルの列が右端で切れ、スクロールできない。表示中の人が列にいない
- **変更:** 横スクロールできる列（ドラッグ、スワイプ、ホイール）。端をぼかして続きがあることを表示。全員を表示し、表示中の人は白枠で自動的に見える位置へ。横画面は縦スクロールの列

## v1.31 (18/11/2026)
- **Phạm vi:** A2–A5, E3, E5
- **Vấn đề:** Dòng ふた絵 căn theo mép trên: khung, chữ, nút lệch nhau
- **Thay đổi:** Căn giữa theo chiều dọc: khung 9:16, tiêu đề, mô tả và nút 設定する / 変更する
- **範囲:** A2〜A5、E3、E5
- **課題:** ふた絵の行が上揃えで、枠・文字・ボタンがずれていた
- **変更:** 上下中央揃え：9:16の枠、タイトル、説明、「設定する」／「変更する」ボタン

## v1.30 (18/11/2026)
- **Phạm vi:** A2, A4, A6 (dòng ふた絵 ở màn chuẩn bị)
- **Vấn đề:** Khung ảnh của video chờ nằm ngang như thumbnail, dễ khiến nghệ sĩ dùng video ngang
- **Thay đổi:** Khung dọc 9:16 (khi chưa đặt có chữ 9:16), khớp với video chờ trên sóng; thumbnail vẫn 16:9
- **範囲:** A2、A4、A6（配信準備のふた絵の行）
- **課題:** ふた絵の枠がサムネイルと同じ横長で、横向きの動画を選びやすかった
- **変更:** 枠を縦長9:16に（未設定時は「9:16」と表示）。配信中のふた絵と一致。サムネイルは16:9のまま

## v1.29 (18/11/2026)
- **Phạm vi:** A2–A5, E3, E5 và mọi ảnh thành viên
- **Vấn đề:** Ảnh thành viên bị mờ (cắt rồi phóng to, nén mạnh); dải tối phía trên màn chuẩn bị cắt ngang giờ và icon (khung màn cắt phần ảnh tràn lên)
- **Thay đổi:** Ảnh giữ nguyên điểm ảnh gốc, không phóng to, nén chất lượng cao; ảnh xem trước tràn kín dưới thanh trạng thái; thêm bài kiểm tra tự động dải trạng thái cho mọi case
- **範囲:** A2〜A5、E3、E5とメンバー写真
- **課題:** メンバー写真がぼやけていた（切り抜き後に拡大、強い圧縮）。配信準備画面の上部に暗い帯があり、時刻やアイコンにかかっていた
- **変更:** 元の画素のまま拡大せず高画質で保存。プレビュー映像をステータスバーの下まで表示。全ケースでステータスバー部分の自動チェックを追加

## v1.28 (17/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Kịch bản xoay quanh 藤澤涼架
- **Thay đổi:** Đổi nhân vật chính thành 若井滉斗 (Hiloto): phía nghệ sĩ, người dùng chính là Hiloto (ô “あなた”, màn chuẩn bị, bình luận ghim); phía fan, Hiloto ở ô lớn, đứng đầu hàng 出演中 và là người gửi lời mời; 大森元貴, 藤澤涼架 là hai người phát còn lại
- **範囲:** 全体
- **課題:** 藤澤涼架を中心にしたシナリオ
- **変更:** 主人公を若井滉斗に変更：アーティスト側の操作ユーザーは若井滉斗（「あなた」のタイル、配信準備、ピン留めコメント）。ファン側では若井滉斗が合成映像の大きい枠、「出演中」の先頭、招待の送り主。大森元貴と藤澤涼架はほかの配信者

## v1.27 (17/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Người dùng phía nghệ sĩ là nhân vật giả (Aoi); 藤澤涼架 là một người phát khác
- **Thay đổi:** Kịch bản xoay quanh 藤澤涼架 (Ryoka): phía nghệ sĩ, người dùng chính là Ryoka (ô “あなた”, màn chuẩn bị, bình luận ghim); phía fan, Ryoka ở ô lớn của hình ghép, đứng đầu hàng 出演中 và là người gửi lời mời
- **範囲:** 全体
- **課題:** アーティスト側のユーザーが仮の人物（Aoi）、藤澤涼架は別の配信者
- **変更:** 藤澤涼架を中心にしたシナリオに変更：アーティスト側の操作ユーザーは藤澤涼架（「あなた」のタイル、配信準備、ピン留めコメント）。ファン側では藤澤涼架が合成映像の大きい枠、「出演中」の先頭、招待の送り主

## v1.26 (17/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Ảnh tạm cho 3 thành viên
- **Thay đổi:** Ảnh chính thức (đã được cấp phép) cho 大森元貴, 若井滉斗, 藤澤涼架: ảnh ô video (3:4, nửa người) và avatar tròn
- **範囲:** 全体
- **課題:** 3人のメンバーは仮の写真
- **変更:** 大森元貴、若井滉斗、藤澤涼架の公式写真（使用許諾済み）に差し替え：映像タイル用（3:4、上半身）と丸いアバター

## v1.25 (17/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Tên người phát giả (Ren, Haru, Kai)
- **Thay đổi:** 3 thành viên Mrs. GREEN APPLE là 3 người phát chính: 大森元貴, 若井滉斗, 藤澤涼架 (EN: Motoki, Hiloto, Ryoka); Motoki ở ô nổi bật của hình ghép; người khác là nghệ sĩ khác, staff, fan. Ảnh vẫn là ảnh tạm, chờ ảnh chính thức
- **範囲:** 全体
- **課題:** 仮の配信者名（Ren、Haru、Kai）
- **変更:** 主要な配信者をMrs. GREEN APPLEの3人に：大森元貴、若井滉斗、藤澤涼架（英語：Motoki、Hiloto、Ryoka）。合成映像の大きい枠は大森元貴。ほかはゲストのアーティスト、スタッフ、ファン。写真は仮のままで、公式写真に差し替え予定

## v1.24 (17/11/2026)
- **Phạm vi:** A16, B3, D20 (mới)
- **Vấn đề:** Chưa có trường hợp sân khấu đủ 12 người
- **Thay đổi:** Case mới: đang phát đủ 12 người (lưới 4 × 3, ステージ 12/12, ゲスト枠 4/4); nghệ sĩ đang xem không vào phát được (nút khoá kèm lý do); fan không xin lên được (nút khoá kèm lý do)
- **範囲:** A16、B3、D20（新規）
- **課題:** ステージ満員（12人）のケースがなかった
- **変更:** 新規：12人で配信中（4×3のグリッド、ステージ 12/12、ゲスト枠 4/4）。視聴中のアーティストは参加できない（理由付きで無効）。ファンはリクエストできない（理由付きで無効）

## v1.23 (17/11/2026)
- **Phạm vi:** D2, D3, D12, D15–D18, màn ngang
- **Vấn đề:** Nút thả tim, tim bay lên chỉ trên máy người bấm
- **Thay đổi:** Bỏ hẳn tính năng thả tim (tính năng nhỏ nhưng tốn công: gửi, gom, hiển thị cho nghệ sĩ). Ô bình luận rộng hơn
- **範囲:** D2、D3、D12、D15〜D18、横画面
- **課題:** いいねボタン。ハートは押した本人の端末にだけ表示
- **変更:** いいね機能を削除（小さな機能のわりに送信・集計・アーティストへの表示の開発コストが大きいため）。コメント欄が広くなる

## v1.22 (17/11/2026)
- **Phạm vi:** D2, D5, các màn fan
- **Vấn đề:** Thả tim liên tục hiện huy hiệu đếm ×N
- **Thay đổi:** Bỏ số đếm; chỉ còn hiệu ứng tim bay lên, vì thả tim chỉ để vui
- **範囲:** D2、D5ほかファンの画面
- **課題:** 連続でいいねすると「×N」のカウントを表示
- **変更:** カウントを削除し、ハートが浮かぶ演出のみに（いいねは楽しむための機能のため）

## v1.21 (17/11/2026)
- **Phạm vi:** A3, A7–A15 (đang phát)
- **Vấn đề:** Bật lại camera khi đang 音声配信 phải qua hộp thoại xác nhận (UI-30)
- **Thay đổi:** Bật, tắt camera ngay, không hỏi; có thông báo ngắn カメラをONにしました / カメラをOFFにしました
- **範囲:** A3、A7〜A15（配信中）
- **課題:** 音声配信中にカメラをONに戻すと確認ダイアログ（UI-30）
- **変更:** 確認なしですぐに切り替え。「カメラをONにしました／OFFにしました」と短く通知

## v1.20 (17/11/2026)
- **Phạm vi:** Thanh bên, ghi chú, trang tài liệu
- **Vấn đề:** Thanh bên có nhãn phiên bản và “Mới”; giao diện trình bày chỉ tiếng Việt; ghi chú phiên bản bị chèn nhầm vào tóm tắt EN
- **Thay đổi:** Bỏ nhãn ở thanh bên; 日本語: toàn bộ trang tiếng Nhật; English: màn hình app tiếng Anh, phần trình bày tiếng Việt; sửa ghi chú lỗi thời và đưa ghi chú về đúng chỗ
- **範囲:** サイドバー、ノート、資料ページ
- **課題:** サイドバーにバージョンと「新規」ラベル。説明部分はベトナム語のみ。一部のノートが英語の要約に誤って入っていた
- **変更:** サイドバーのラベルを削除。日本語：ページ全体を日本語で表示。English：アプリ画面は英語、説明部分はベトナム語。古いノートを更新し、正しい場所に戻した

## v1.19 (17/11/2026)
- **Phạm vi:** D5, D6, D13, D5L
- **Vấn đề:** Banner xanh lớn “ステージ参加中” 2 dòng luôn hiện, che bớt giao diện
- **Thay đổi:** Nhãn nhỏ “● ステージ参加中” (chấm nhấp nháy, có icon mic khi tắt mic); câu giải thích thành thông báo 4 giây khi vừa lên sân khấu; lưới video rộng hơn
- **範囲:** D5, D6, D13, D5L
- **課題:** 常に表示される2行の大きな緑バナー「ステージ参加中」が画面を隠していた
- **変更:** 小さなラベル「● ステージ参加中」（点滅するドット、マイクOFF時はマイクアイコン）。説明文はステージに上がった直後の4秒間の通知に。映像グリッドを拡大

## v1.18 (17/11/2026)
- **Phạm vi:** B2, D7, D11 (khi chưa có người phát)
- **Vấn đề:** Ảnh chờ có chữ in sẵn: chữ nhỏ, khung 16:9 bị viền 2 bên trong ô vuông, không đổi theo ngôn ngữ
- **Thay đổi:** Màn chờ dựng bằng giao diện, phủ kín khung: thumbnail chương trình làm mờ, nhãn OFF AIR, tiêu đề lớn; B2 thêm lời mời, số fan đang chờ, tên giờ chương trình, nút 配信を始める
- **範囲:** B2、D7、D11（配信者がいないとき）
- **課題:** 文字入りの待機画像：文字が小さく、16:9の画像が正方形の枠で左右に黒帯、言語で切り替わらない
- **変更:** UIで作る待機画面を枠いっぱいに表示：ぼかした番組サムネイル、OFF AIRラベル、大きなタイトル。B2には案内文、待っているファンの数、番組名と時刻、「配信を始める」ボタンを追加

## v1.17 (17/11/2026)
- **Phạm vi:** C1, C3, C4, A9, A10, C1L
- **Vấn đề:** Thanh 12 ghế 4 màu và chú thích 4 mục, rối mắt; mỗi người có 会員歴…年
- **Thay đổi:** Chỉ hiện ゲスト枠 x/4 bằng 4 chấm (khi đủ, dùng thông báo vàng sẵn có); tổng ghế giữ ở góc phải; bỏ 会員歴…年, dòng yêu cầu chỉ còn thời gian gửi
- **範囲:** C1, C3, C4, A9, A10, C1L
- **課題:** 12席・4色のバーと4項目の凡例が見づらい。各行に「会員歴…年」
- **変更:** 「ゲスト枠 x/4」を4つのドットで表示（満員時は既存の黄色い通知）。合計は右上のまま。「会員歴…年」を削除し、リクエスト行は送信時間のみ

## v1.16 (17/11/2026)
- **Phạm vi:** C1, C4, A9, A10, C1L
- **Vấn đề:** Thanh ghế liền, phần giữ cho nghệ sĩ là nét đứt xám khó hiểu; dòng chữ giải thích dài
- **Thay đổi:** Thanh 12 ô, mỗi ô một ghế, màu đặc; chú thích ngắn có ô màu và số: アーティスト, ゲスト x/4, アーティスト用, 空き
- **範囲:** C1, C4, A9, A10, C1L
- **課題:** 連続したバーで、アーティスト用の確保枠がグレーの点線で分かりにくい。説明文が長い
- **変更:** 1席1マスの12マスのバー（単色）と、色付きマスと数字の短い凡例

## v1.15 (17/11/2026)
- **Phạm vi:** Bàn phím (A7–A15, B1, C5, D2–D18, màn ngang)
- **Vấn đề:** Có dòng gợi ý chữ tiếng Nhật; chọn English vẫn hiện phím あいう
- **Thay đổi:** Bỏ dòng gợi ý (bàn phím thấp hơn); phím chuyển chế độ theo ngôn ngữ: あいう (JA), 123 (EN)
- **範囲:** キーボード（A7〜A15、B1、C5、D2〜D18、横画面）
- **課題:** 日本語の予測変換の行があり、Englishでも「あいう」キーが表示されていた
- **変更:** 予測変換の行を削除（キーボードを低く）。切替キーを言語に合わせて「あいう」（JA）／「123」（EN）に

## v1.14 (17/11/2026)
- **Phạm vi:** A12 (tổng kết)
- **Vấn đề:** Dòng 配信時間 và コメント không có icon (thiếu trong bộ icon); có dòng いいね
- **Thay đổi:** Thêm icon [HL] clock và msg; bỏ dòng いいね
- **範囲:** A12（まとめ）
- **課題:** 「配信時間」「コメント」のアイコンが表示されない（アイコン不足）。「いいね」の行があった
- **変更:** [HL]のclock・msgアイコンを追加。「いいね」の行を削除

## v1.13 (17/11/2026)
- **Phạm vi:** A7–A15, B1, C, D2–D18, màn ngang
- **Vấn đề:** Chạm ô bình luận không có bàn phím (chỉ D17 có hình bàn phím tĩnh)
- **Thay đổi:** Bàn phím của hệ điều hành hiện khi chạm ô bình luận ở mọi màn (iOS, Android, dọc, ngang): ô nhập và bình luận đẩy lên, phím gõ được, 送信 gửi, chạm ra ngoài hoặc Esc để ẩn
- **範囲:** A7〜A15、B1、C、D2〜D18、横画面
- **課題:** コメント欄をタップしてもキーボードが出ない（D17に静止画のキーボードがあるのみ）
- **変更:** すべての画面でコメント欄をタップするとOSのキーボードを表示（iOS／Android、縦／横）。入力欄とコメントが押し上げられ、キー入力・「送信」が可能。外側のタップかEscで閉じる

## v1.12 (17/11/2026)
- **Phạm vi:** A2, A4, A6, B1–B2, C, D
- **Vấn đề:** EN “Cover Art”, nhãn COVER; ai cũng đổi được thumbnail
- **Thay đổi:** EN “Standby video”, nhãn STANDBY (JA: ふた絵); bỏ chip COVER thừa ở màn chuẩn bị; chỉ nghệ sĩ tạo chương trình hoặc staff mới thấy nút đổi thumbnail
- **範囲:** A2, A4, A6, B1〜B2, C, D
- **課題:** 英語名「Cover Art」、COVERラベル。誰でもサムネイルを変更できた
- **変更:** 英語名「Standby video」、ラベルSTANDBY（日本語は「ふた絵」）。準備画面の不要なCOVERチップを削除。サムネイル変更ボタンは番組作成者とスタッフのみ

## v1.11 (17/11/2026)
- **Phạm vi:** A6
- **Vấn đề:** Nhãn cố định “Applies after switching” bị cắt ở bản EN; nhãn “Only you can see this” xuống 2 dòng
- **Thay đổi:** Bỏ nhãn cố định; khi bấm camera hoặc mic lúc đang phát ふた絵, hiện thông báo ngắn nói rõ thay đổi sẽ áp dụng khi chuyển sang camera; EN rút gọn thành “Only you”
- **範囲:** A6
- **課題:** 固定ラベル「Applies after switching」が英語で切れ、「Only you can see this」が2行に
- **変更:** 固定ラベルを削除。ふた絵配信中にカメラ・マイクを押すと、カメラ切替時に反映される旨を短く通知。英語は「Only you」に短縮

## v1.10 (17/11/2026)
- **Phạm vi:** A2, A4, C1, C2, C3, D4, D9, D18…
- **Vấn đề:** Mở bảng chọn (変更する, 設定する) thì bảng cài đặt phía sau cũng trượt lên lại như bị lỗi
- **Thay đổi:** Chỉ lớp phủ vừa mở mới chuyển động: action sheet và bottom sheet trượt lên, lớp tối hiện dần, dialog hiện dần; nội dung màn phía sau đứng yên
- **範囲:** A2, A4, C1, C2, C3, D4, D9, D18…
- **課題:** 選択シート（変更する・設定する）を開くと、背後の設定シートまで下からせり上がり不具合に見えた
- **変更:** 開いたオーバーレイだけを動かす：アクションシートとボトムシートはせり上がり、背景の暗幕とダイアログはフェードイン。背後の画面は動かない

## v1.9 (17/11/2026)
- **Phạm vi:** A2–A5, E3, E5
- **Vấn đề:** Thanh mức âm xanh dưới nút mic; tắt cả camera và mic vẫn ghi 音声のみ配信
- **Thay đổi:** Bỏ thanh mức âm; nhãn theo trạng thái: chỉ tắt camera = 音声のみ配信, tắt cả hai = カメラ・マイクOFF kèm dòng giải thích, chỉ tắt mic = nhãn マイクOFF：映像のみ配信 trên hình
- **範囲:** A2〜A5, E3, E5
- **課題:** マイクボタン下の緑のレベルメーター。カメラ・マイク両方OFFでも「音声のみ配信」と表示
- **変更:** レベルメーターを削除。状態に応じたラベル：カメラのみOFF＝「音声のみ配信」、両方OFF＝「カメラ・マイクOFF」と説明文、マイクのみOFF＝映像上に「マイクOFF：映像のみ配信」

## v1.8 (17/11/2026)
- **Phạm vi:** A2–A5, E3, E5
- **Vấn đề:** Dải đen phía trên cắt ngang giờ và icon; nhãn 回線良好; cột điều khiển có nền tối lớn; thumbnail chỉ xem; thanh nắm không có tác dụng
- **Thay đổi:** Hình camera tràn dưới thanh trạng thái (có lớp tối dần để đọc chữ); chỉ hiện nhãn mạng khi yếu; bỏ nền cột điều khiển, giữ nút tròn mờ và chữ có bóng; cho sửa thumbnail (chọn ảnh, về ảnh mặc định, gợi ý 16:9); kéo hoặc chạm thanh nắm để thu gọn bảng còn nút 配信する
- **範囲:** A2〜A5, E3, E5
- **課題:** 上部の黒帯で時刻やアイコンが切れていた。「回線良好」ラベル。操作ボタンに大きな暗い背景。サムネイルは閲覧のみ。つまみが機能しない
- **変更:** カメラ映像をステータスバーの下まで表示（文字が読めるよう上部をグラデーション）。回線ラベルは不安定時のみ。操作ボタンの背景を削除し、半透明の丸ボタンと影付き文字に。サムネイル変更（画像選択、初期画像に戻す、16:9の案内）。つまみのドラッグ・タップでシートを縮め「配信する」だけを残す

## v1.7.1 (16/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Từ v1.6, một khối CSS bị cắt cụt làm mất khung máy (Dynamic Island, thanh trạng thái thật), skeleton, hộp thoại quyền, bàn phím, vùng an toàn khi xoay ngang
- **Thay đổi:** Khôi phục đầy đủ; thêm bước kiểm tra tính toàn vẹn CSS trước mỗi lần publish
- **範囲:** 全体
- **課題:** v1.6以降、CSSの一部が欠けて端末フレーム（Dynamic Island、ステータスバー）、スケルトン、権限ダイアログ、キーボード、横画面のセーフエリアが崩れていた
- **変更:** すべて復元。公開前にCSSの整合性チェックを追加

## v1.7 (16/11/2026)
- **Phạm vi:** D18, D19
- **Vấn đề:** Link tạm live.ringojam.app/r/8KQ2, chưa có ảnh xem trước
- **Thay đổi:** Link /live/{mã chương trình}, thẻ xem trước OGP (ảnh, LIVE, tiêu đề, mô tả), chữ soạn sẵn khi chia sẻ; case mới D19 mở link khi buổi live đã kết thúc
- **範囲:** D18, D19
- **課題:** 仮リンク live.ringojam.app/r/8KQ2、リンクプレビューなし
- **変更:** リンク /live/{番組ID}、OGPプレビュー（画像、LIVE、タイトル、説明）、シェア時の定型文。新規ケースD19：終了後にリンクを開いた場合

## v1.6 (16/11/2026)
- **Phạm vi:** A2, A4, A6
- **Vấn đề:** Lẫn ふた絵 và 蓋絵
- **Thay đổi:** Khách chốt ふた絵 cho cả iOS và Android
- **範囲:** A2, A4, A6
- **課題:** 「ふた絵」と「蓋絵」が混在
- **変更:** iOS・Androidとも「ふた絵」に統一（ご決定）

## v1.6 (16/11/2026)
- **Phạm vi:** A16
- **Vấn đề:** Hướng dẫn lần đầu (coach mark)
- **Thay đổi:** Bỏ: khách không cần tính năng này
- **範囲:** A16
- **課題:** 初回ガイド（コーチマーク）
- **変更:** 削除：この機能は不要とのご判断

## v1.6 (16/11/2026)
- **Phạm vi:** D14
- **Vấn đề:** Câu xin quyền tạm
- **Thay đổi:** Câu đề xuất cho Info.plist: camera và mic, dùng chung cho nghệ sĩ và fan
- **範囲:** D14
- **課題:** 仮の権限説明文
- **変更:** Info.plist用の文言案：カメラとマイク、アーティストとファン共通

## v1.6 (16/11/2026)
- **Phạm vi:** D4
- **Vấn đề:** Câu đồng ý chờ quyết định lưu buổi live
- **Thay đổi:** Không lưu để xem lại: giữ nguyên câu đồng ý
- **範囲:** D4
- **課題:** ライブ保存の可否が未決定で同意文が保留
- **変更:** 見逃し配信は保存しない：同意文はそのまま

## v1.6 (16/11/2026)
- **Phạm vi:** A14
- **Vấn đề:** Thứ tự ô khi vào cùng lúc chờ dev
- **Thay đổi:** Đã xác nhận: thêm vào cuối theo thứ tự vào phòng
- **範囲:** A14
- **課題:** 同時入室時のタイル順が開発確認待ち
- **変更:** 確認済み：入室順に末尾へ追加

## v1.5.1 (13/11/2026)
- **Phạm vi:** Trình chiếu, màn ngang
- **Vấn đề:** Bật Trình chiếu thì máy bị lệch trái và cắt mất; xoay ngang thì Dynamic Island che bình luận
- **Thay đổi:** Trang một cột và căn giữa khi trình chiếu, thu phóng theo cả chiều rộng và chiều cao, nút đổi thành Thoát trình chiếu; màn ngang chừa vùng an toàn cạnh Dynamic Island và lỗ camera
- **範囲:** プレゼンテーション、横画面
- **課題:** プレゼンテーションで端末が左にずれて切れる。横画面でDynamic Islandがコメントに重なる
- **変更:** プレゼンテーション時は1カラムで中央に配置し、幅と高さの両方で拡縮。ボタン名は「プレゼン終了」に。横画面はDynamic Island・カメラ穴の横にセーフエリア

## v1.5 (13/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** 21 cỡ chữ, 24 bo góc, màu viết thẳng trong mã
- **Thay đổi:** Token trong một chỗ: 12 màu app theo tên [HL], thang chữ 8 bậc, 6 bậc bo góc
- **範囲:** 全体
- **課題:** 21種類の文字サイズ、24種類の角丸、色の直書き
- **変更:** トークンに集約：[HL]の名前に対応した12色、8段階の文字サイズ、6段階の角丸

## v1.5 (13/11/2026)
- **Phạm vi:** Ô video
- **Vấn đề:** Nhãn tên cùng cỡ ở mọi kích thước lưới
- **Thay đổi:** Ô nhỏ (dưới 110 px) dùng nhãn nhỏ, ô lớn dùng nhãn lớn hơn; bo góc và khoảng cách thống nhất
- **範囲:** 映像タイル
- **課題:** どのグリッドでも名前ラベルが同じサイズ
- **変更:** 小さいタイル（110 px未満）は小さいラベル、大きいタイルは大きいラベル。角丸と余白を統一

## v1.5 (13/11/2026)
- **Phạm vi:** f4
- **Vấn đề:** Chưa có
- **Thay đổi:** Trang Hai máy cạnh nhau: 7 cặp màn nghệ sĩ và fan cùng thời điểm
- **範囲:** f4
- **課題:** なし
- **変更:** 「2台を並べて表示」ページ：アーティストとファンの同じ瞬間を7組

## v1.4 (13/11/2026)
- **Phạm vi:** A16, D17, D18, f3
- **Vấn đề:** Chưa có
- **Thay đổi:** Case mới: hướng dẫn lần đầu (coach mark 3 bước); bàn phím mở khi gõ bình luận (iOS và Android); chia sẻ buổi live; trang Bản đồ luồng
- **範囲:** A16, D17, D18, f3
- **課題:** なし
- **変更:** 新規：初回ガイド（3ステップ）、コメント入力時のキーボード（iOS・Android）、ライブのシェア、画面フロー図ページ

## v1.4 (13/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Chuyển cảnh tức thì
- **Thay đổi:** Ô video trượt về chỗ mới khi có người vào hoặc rời, viền đang nói có nhịp; sheet trượt lên và kéo thanh nắm xuống để đóng; dialog, toast có chuyển động vào; thả tim liên tục hiện ×N; tôn trọng giảm chuyển động
- **範囲:** 全体
- **課題:** 画面が瞬時に切り替わる
- **変更:** 人の出入りでタイルが滑らかに移動、発話中の枠が脈動。シートのせり上がりとつまみで閉じる操作、ダイアログ・トーストのアニメーション、連続いいねの「×N」。「視差効果を減らす」設定に対応

## v1.4 (13/11/2026)
- **Phạm vi:** Công cụ
- **Vấn đề:** Không có
- **Thay đổi:** Chế độ Trình chiếu (← → chuyển case, Esc thoát), ô tìm case ở thanh bên
- **範囲:** ツール
- **課題:** なし
- **変更:** プレゼンテーションモード（← →で切替、Escで終了）、サイドバーのケース検索

## v1.3 (13/11/2026)
- **Phạm vi:** C5, D11–D16
- **Vấn đề:** Chưa có
- **Thay đổi:** Case mới: khách tự rời; đang vào phòng (skeleton); video đang tải; fan bị mời rời; xin quyền camera của hệ điều hành; bình luận bị chặn hiện ngay dưới ô; nút bình luận mới khi đang đọc
- **範囲:** C5, D11〜D16
- **課題:** なし
- **変更:** 新規：ゲストの自主退出、入室中（スケルトン）、映像の読み込み、ステージから退出させられたファン、OSのカメラ権限ダイアログ、NGワードのエラーを入力欄に表示、新着コメントボタン

## v1.3 (13/11/2026)
- **Phạm vi:** D2, A8
- **Vấn đề:** Không nói hành vi nút quay lại và rung
- **Thay đổi:** Ghi chú quay lại hệ thống (Esc mô phỏng) và haptic cho dev
- **範囲:** D2, A8
- **課題:** 戻る操作と触覚フィードバックの記載なし
- **変更:** OSの戻る操作（Escで再現）と触覚フィードバックを開発向けに記載

## v1.3 (13/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Chữ nhỏ nhất 7 px (≈9 pt)
- **Thay đổi:** Chữ nhỏ nhất 8,5 px (≈11 pt)
- **範囲:** 全体
- **課題:** 最小文字7 px（約9 pt）
- **変更:** 最小文字8.5 px（約11 pt）

## v1.2 (13/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Khung máy đơn giản, thanh trạng thái vẽ trong app
- **Thay đổi:** Khung iPhone (Dynamic Island, viền titan, nút cạnh, thanh Home) và Android (lỗ camera, thanh cử chỉ); nút chọn iPhone / Android; thanh trạng thái theo hệ điều hành
- **範囲:** 全体
- **課題:** 簡素な端末フレーム、ステータスバーをアプリ内に描画
- **変更:** iPhoneフレーム（Dynamic Island、チタン枠、側面ボタン、ホームバー）とAndroid（カメラ穴、ジェスチャーバー）。iPhone／Android切替、OSに合わせたステータスバー

## v1.1 (13/11/2026)
- **Phạm vi:** A12
- **Vấn đề:** Dialog kết thúc: 配信を終了します。, nút キャンセル / OK
- **Thay đổi:** Thêm dòng phụ “ほかのアーティストの配信は続きます。”, nút 配信を終了 màu đỏ (khớp Figma)
- **範囲:** A12
- **課題:** 終了ダイアログ：「配信を終了します。」、キャンセル／OK
- **変更:** 補足「ほかのアーティストの配信は続きます。」と赤い「配信を終了」ボタンを追加（Figmaと一致）

## v1.1 (13/11/2026)
- **Phạm vi:** A14, A15
- **Vấn đề:** Chưa có
- **Thay đổi:** Case mới: nghệ sĩ khác bắt đầu phát (FR-09), không nhận được hình (FR-13)
- **範囲:** A14, A15
- **課題:** なし
- **変更:** 新規：他のアーティストが配信開始（FR-09）、映像を受信できない（FR-13）

## v1.1 (13/11/2026)
- **Phạm vi:** A3
- **Vấn đề:** EN dialog bật lại camera: “This will end the sound stream. (This will show camera image.)”
- **Thay đổi:** “Turn your camera on? You’ll switch from audio only to video.”
- **範囲:** A3
- **課題:** カメラON確認ダイアログの英語が不自然
- **変更:** 「Turn your camera on? You’ll switch from audio only to video.」に修正

## v1.1 (13/11/2026)
- **Phạm vi:** B2, D7
- **Vấn đề:** EN ảnh chờ: “This live stream is not currently available.”
- **Thay đổi:** “No live stream right now. Please wait for the next one.” (vẽ lại ảnh chờ EN)
- **範囲:** B2, D7
- **課題:** 待機画像の英語「This live stream is not currently available.」
- **変更:** 「No live stream right now. Please wait for the next one.」（英語の待機画像を作り直し）

## v1.1 (13/11/2026)
- **Phạm vi:** A6
- **Vấn đề:** 蓋絵映像を配信中
- **Thay đổi:** ふた絵映像を配信中 (thống nhất với ふた絵設定; chờ khách xác nhận)
- **範囲:** A6
- **課題:** 蓋絵映像を配信中
- **変更:** ふた絵映像を配信中（ふた絵設定と統一）

## v1.1 (13/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Ghi chú chỉ tiếng Việt
- **Thay đổi:** Thêm tóm tắt 目的・前提・期待結果・仕様, đổi theo nút 日本語 / English
- **範囲:** 全体
- **課題:** ノートはベトナム語のみ
- **変更:** 目的・前提・期待結果・仕様の要約を追加（日本語／Englishに連動）

## v1.1 (13/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** Khung máy 304 × 636, vùng bấm nhỏ (END, nút tròn, tab)
- **Thay đổi:** Khung 304 × 659 (đúng tỉ lệ 393 × 852), nút Vừa màn / 1:1, vùng bấm tối thiểu 46 pt
- **範囲:** 全体
- **課題:** 端末フレーム304 × 636、タップ領域が小さい（END、丸ボタン、タブ）
- **変更:** フレーム304 × 659（393 × 852の比率）、「画面に合わせる／1:1」ボタン、タップ領域は最小46 pt

## v1.1 (13/11/2026)
- **Phạm vi:** Dialog, toast
- **Vấn đề:** Không có aria-modal, không focus, không phím Esc
- **Thay đổi:** aria-modal, focus vào nút chính, Esc đóng dialog đóng được, toast đọc bằng trình đọc màn hình
- **範囲:** ダイアログ、トースト
- **課題:** aria-modal・フォーカス・Escキーなし
- **変更:** aria-modal、主ボタンにフォーカス、閉じられるダイアログはEscで閉じる、トーストをスクリーンリーダーで読み上げ

## v1.1 (13/11/2026)
- **Phạm vi:** A6, A13, C1, C4, D3, E1
- **Vấn đề:** Không thấy trước diễn biến theo thời gian
- **Thay đổi:** Thêm mục “Diễn biến” trong ghi chú; nút Chạy lại có chữ
- **範囲:** A6, A13, C1, C4, D3, E1
- **課題:** 時間経過による変化が事前に分からない
- **変更:** ノートに「時間の流れ」を追加。「やり直す」ボタンに文字を追加

## v1.1 (13/11/2026)
- **Phạm vi:** B2, D8, E2
- **Vấn đề:** Không có hướng dẫn thử
- **Thay đổi:** Thêm “Thử:”
- **範囲:** B2, D8, E2
- **課題:** 操作ガイドなし
- **変更:** 「試す」を追加

## v1.1 (13/11/2026)
- **Phạm vi:** C, D, A9, A10
- **Vấn đề:** Không có mã spec
- **Thay đổi:** Mã tạm NEW-INV, NEW-CMT, NEW-MOD để bổ sung vào SRS
- **範囲:** C, D, A9, A10
- **課題:** 仕様IDなし
- **変更:** SRSに追加するための仮ID：NEW-INV、NEW-CMT、NEW-MOD

## v1.0 (13/11/2026)
- **Phạm vi:** Tất cả
- **Vấn đề:** 
- **Thay đổi:** Mốc ban đầu, khớp Figma 37 frame
- **範囲:** 全体
- **課題:** 
- **変更:** 初版。Figma 37フレームと一致
