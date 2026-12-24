# Nhật ký thay đổi / 変更履歴

Mỗi phiên bản: Phạm vi, Vấn đề, Thay đổi (tiếng Việt) và 範囲, 課題, 変更 (tiếng Nhật). Mới nhất ở trên.
Lịch sử bản HTML (v1.00 đến v2.29): `docs/CHANGELOG-legacy.md`.

## v3.29 (24/12/2026)
- Phạm vi: Toàn cảnh luồng (`/journey`), thêm phạm vi "App hiện tại" (35 màn, 3 luồng), 日本語 và English
- Vấn đề: Chỉ xem được bản đề xuất, chưa có chỗ xem app đang chạy để so sánh.
- Thay đổi: Nút App hiện tại cạnh Phase 1 và Phase 1 + 2: ảnh chụp app 4.4.0 (DEV) theo ba luồng (nghệ sĩ phát, nghệ sĩ vào xem, fan xem), có nhánh, dây nối, tìm kiếm, màn chi tiết và bình luận như các phạm vi khác. Dây từ nút trên thanh đi dưới hàng nút, không đè nút bên cạnh. Link: `?phase=current`.
- 範囲: 全体フロー（`/journey`）に「現行アプリ」を追加（35画面、3フロー）、日本語・English
- 課題: 提案版しか見られず、現在のアプリと比べる場所がなかった。
- 変更: フェーズ1、フェーズ1＋2の横に「現行アプリ」を追加。アプリ4.4.0（DEV）のスクリーンショットを3つのフロー（アーティストの配信、アーティストの視聴、ファンの視聴）で表示し、分岐、線、検索、詳細、コメントはほかの範囲と同じ。上部ボタンからの線はボタン列の下を通し、隣のボタンに重ならない。リンクは`?phase=current`。

## v3.28 (23/12/2026)
- Phạm vi: P26 (fan xem live, giai đoạn 2), Toàn cảnh luồng P26 sang P8, 日本語 và English
- Vấn đề: Luồng ghi từ P26 xin lên sân khấu, nhưng P26 không có nút để bấm.
- Thay đổi: P26 ở trạng thái nghệ sĩ đang nhận yêu cầu nên có nút ステージ参加をリクエスト (nút sẵn có của P8 đến P10); bấm là sang trạng thái đang chờ của P8. Chụp lại ảnh P26, dây đi từ đúng nút này.
- 範囲: P26（ファンの視聴画面、フェーズ2）、全体フローのP26→P8、日本語・English
- 課題: フローではP26からステージ参加をリクエストするとしていたが、P26に押すボタンがなかった。
- 変更: P26をリクエスト受付中の状態にし、「ステージ参加をリクエスト」ボタン（P8〜P10と同じもの）を表示。押すとP8と同じリクエスト中の状態になる。P26の画像を撮り直し、線をこのボタンから引いた。

## v3.27 (23/12/2026)
- Phạm vi: Toàn cảnh luồng (`/journey`), phase 1 và 2, 日本語 và English
- Vấn đề: Dây nối từ cạnh màn sang cạnh màn, phải đọc chữ mới biết bấm vào đâu; nhãn ở A8 gộp hai bước.
- Thay đổi: Linh chọn B: dây đi từ đúng nút hoặc mục được bấm, đầu dây có chấm tròn, nhãn đúng từng bước. Khoanh mặc định ẩn, bật bằng nút Hiện khoanh ở góc phải dưới. Cách cũ còn ở trang so sánh `/compare/journey-wires`.
- 範囲: 全体フロー（`/journey`）、フェーズ1・2、日本語・English
- 課題: 線が画面の端から端へ引かれ、どこを押すのかは文字を読まないと分からなかった。A8の説明は2ステップをまとめていた。
- 変更: B案を採用。押すボタンや項目から線を引き、始点に丸を付け、説明は1ステップずつに。枠は初期状態では非表示で、右下の「枠を表示」で表示できる。以前の版は比較ページ`/compare/journey-wires`に残した。

## v3.26 (23/12/2026)
- Phạm vi: Toàn cảnh luồng, bản thử dây nối từ đúng phần tử, 日本語 và English
- Vấn đề: Dây đã nối đúng phần tử nên viền khoanh quanh nút thành thừa, làm rối ảnh màn.
- Thay đổi: Thêm nút Ẩn khoanh, Hiện khoanh ở góc phải dưới (có cả trong bảng lệnh). Khi ẩn, dây chạm sát phần tử, đầu dây có chấm tròn nhỏ; link giữ lựa chọn (`ring=0`). Dây của Camera ở A2 đi từ đúng nút tròn. Bản hiện tại không đổi, chờ duyệt.
- 範囲: 全体フロー、押す場所から線を引く試作版、日本語・English
- 課題: 線が押す場所につながっているため、ボタンを囲む枠は不要で、画面が見づらくなっていた。
- 変更: 右下に「枠を隠す」「枠を表示」ボタンを追加（コマンド一覧からも可）。隠すと線がボタンに直接触れ、始点に小さな丸が付く。リンクにも状態を保存（`ring=0`）。A2のカメラの線は丸いボタンから始まるよう修正。現在の版は変更なし、確認待ち。

## v3.25 (23/12/2026)
- Phạm vi: Toàn cảnh luồng, bản thử dây nối từ đúng phần tử (`/compare/journey-wires`, `/journey?wires=tap`), 日本語 và English, phase 1 và 2
- Vấn đề: Dây nối từ cạnh màn này sang cạnh màn kia nên phải đọc chữ mới biết bấm vào đâu. Nhãn ở A8 gộp hai bước: bấm X (A8) và bấm 配信を終了 (thật ra nằm ở A12).
- Thay đổi: Bản thử khoanh đúng nút hoặc mục được bấm và kéo dây từ đó; màn tự chuyển hoặc do người khác thao tác thì không khoanh. Rê chuột lên một màn thấy phần tử mở ra nó. Nhãn ghi đúng từng bước. Vị trí đo từ app chạy thật (`scripts/journey-taps.mjs`). Bản hiện tại không đổi, chờ duyệt.
- 範囲: 全体フロー、押す場所から線を引く試作版（`/compare/journey-wires`、`/journey?wires=tap`）、日本語・English、フェーズ1・2
- 課題: 線が画面の端から端へ引かれているため、どこを押すのかは文字を読まないと分からなかった。A8の説明は「×」（A8）と「配信を終了」（実際はA12）の2ステップをまとめていた。
- 変更: 試作版では押すボタンや項目を枠で囲み、そこから線を引く。自動またはほかの人の操作で進む画面には枠なし。画面にカーソルを合わせると、その画面を開く場所を強調。説明は1ステップずつ。位置は実際に動く画面から測定（`scripts/journey-taps.mjs`）。現在の版は変更なし、確認待ち。

## v3.24 (23/12/2026)
- Phạm vi: Bản trên claude.ai (artifact), cùng link cũ: toàn bộ case, Toàn cảnh luồng, trang so sánh, tài liệu F1 đến F4
- Vấn đề: Link claude.ai vẫn là bản v2.29.
- Thay đổi: Link giữ nguyên, nội dung đóng gói từ đúng mã nguồn của prototype nên giống bản trên Vercel; mỗi màn có link riêng (thêm #a8 vào cuối link). Phần bình luận chỉ có trên Vercel. Prototype không đổi. Thêm bộ đóng gói và cách so với bản Next.js (`docs/08_ARTIFACT.md`).
- 範囲: claude.ai版（アーティファクト）、リンクは従来のまま：全ケース、全体フロー、案の比較、資料F1〜F4
- 課題: claude.aiのリンクはv2.29のままだった。
- 変更: リンクを変えずに、プロトタイプと同じソースコードから作り直し、Vercel版と同じ内容に更新。画面ごとのリンクも利用可（末尾に#a8など）。コメント機能はVercel版のみ。プロトタイプ自体の変更はなし。作成スクリプトとNext.js版との比較手順を追加（`docs/08_ARTIFACT.md`）。

## v3.23 (22/12/2026)
- Phạm vi: rà file Figma với prototype và Toàn cảnh luồng, 77 màn, 日本語 và English; hàng chip ở màn live giai đoạn 2
- Vấn đề: ảnh Toàn cảnh luồng và Figma chụp ở hai lúc khác nhau nên số người xem, giờ phát lệch nhau; script xuất Figma vẽ sai video chờ ở A6 mà không báo. Ở giai đoạn 2, chip số người trên sân khấu thấp hơn chip người xem vài px.
- Thay đổi: ảnh Toàn cảnh luồng và file xuất Figma dùng chung một cách chụp với đồng hồ cố định, chụp lại toàn bộ 154 ảnh. Sửa script xuất (video chờ, "1/12", đồng hồ). Thêm công cụ so Figma với prototype và bài học (`docs/07_FIGMA_SYNC.md`). Hai chip nằm thẳng hàng. File Figma của khách đã đồng bộ theo bản này, giữ nguyên khung của từng màn.
- 範囲: Figmaファイルとプロトタイプ・全体フローの照合、77画面、日本語・English。フェーズ2の配信画面のチップ
- 課題: 全体フローの画像とFigmaは別々のタイミングで撮影していたため、視聴者数や配信時間が一致していなかった。A6のふた絵映像の書き出しも正しくなかった。フェーズ2では参加人数のチップが視聴者数のチップより数px下にずれていた。
- 変更: 全体フローの画像とFigmaの書き出しを、時刻を固定した同じ撮影方法に統一し、154枚をすべて撮り直した。書き出しスクリプトを修正（ふた絵映像、「1/12」、時計）。Figmaとプロトタイプの比較ツールと注意点を追加（`docs/07_FIGMA_SYNC.md`）。2つのチップの高さを揃えた。お客様用Figmaファイルもこの版に同期済み（各画面の枠はそのまま）。

## v3.22 (22/12/2026)
- Phạm vi: file Figma cho khách bình luận, 77 màn, iPhone dọc, 日本語 và English
- Vấn đề: khách quen góp ý trong Figma; file Figma cũ dừng ở v1.7.2.
- Thay đổi: file Figma mới với toàn bộ màn dạng layer sửa được (chữ, icon, ảnh), xếp theo luồng như Toàn cảnh luồng, có hướng dẫn bình luận bằng tiếng Nhật; bấm tên màn để mở đúng màn trong prototype. Khung từng màn giữ nguyên qua các lần đồng bộ để bình luận không mất chỗ. Thêm script xuất và quy trình đồng bộ (`docs/07_FIGMA_SYNC.md`). Prototype không đổi. Chưa gồm: máy ngang, Android, tài liệu F1 đến F4.
- 範囲: お客様のコメント用Figmaファイル、77画面、iPhone縦、日本語・English
- 課題: お客様はFigmaでのフィードバックに慣れているが、従来のFigmaファイルはv1.7.2のままだった。
- 変更: 全画面を編集できるレイヤー（文字・アイコン・画像）で新しいFigmaファイルに用意し、全体フローと同じ順に配置。日本語のコメント案内付き。画面名を押すとプロトタイプの同じ画面が開く。再同期しても画面の枠は残り、コメントの位置を保つ設計。書き出しスクリプトと同期手順（`docs/07_FIGMA_SYNC.md`）を追加。プロトタイプ自体の変更はなし。横向き、Android、資料F1〜F4は未収録。

## v3.21 (22/12/2026)
- Phạm vi: bình luận ở trang case và Toàn cảnh luồng, máy tính và điện thoại, 日本語 và English
- Vấn đề: khách quen bình luận trong Figma, nhưng ở đây bấm trên máy xong phải sang bảng bên phải để viết và đọc; không biết có gì mới; viết sai phải xoá viết lại; ghim đặt lệch không chuyển được.
- Thay đổi (Linh chọn phương án A): viết, đọc, trả lời trong khung mở ngay cạnh ghim (điện thoại: tấm trượt từ đáy), bấm lên máy hoặc Esc để đóng; bảng bên phải chỉ còn là danh sách. Rê chuột lên ghim để xem nhanh. Ghim hiện chữ đầu của tên. Chấm đỏ báo chưa đọc, đánh dấu lại chưa đọc được. Sửa bình luận của mình, kéo ghim, thả cảm xúc. Enter để gửi, Shift + Enter xuống dòng (gõ tiếng Nhật không bị gửi nhầm). Danh sách: mới nhất hoặc chưa đọc trước, chỉ của tôi, đánh dấu tất cả đã đọc. Shift + C ẩn hiện ghim. "Chưa đọc", "của tôi" và quyền sửa nhớ theo trình duyệt.
- 範囲: ケース画面と全体フローのコメント、PC・スマートフォン、日本語・English
- 課題: Figmaでのコメントに慣れたお客様にとって、画面を押したあと右のパネルに移って入力・閲覧する操作は分かりにくかった。新着が分からず、書き間違いは削除して書き直すしかなく、ピンの位置も直せなかった。
- 変更（A案を採用）: ピンのすぐ横に開く枠で入力・閲覧・返信（スマートフォンでは下から開くシート）。端末を押すかEscで閉じる。右のパネルは一覧専用。ピンにマウスを重ねるとプレビュー。ピンに名前の頭文字を表示。赤い点で未読を表示し、未読に戻すこともできる。自分のコメントの編集、ピンのドラッグ移動、リアクション。Enterで送信、Shift + Enterで改行（日本語入力の変換確定では送信されない）。一覧は新しい順・未読順、自分のコメントのみ、すべて既読に対応。Shift + Cでピンの表示切替。未読・自分のコメント・編集権限はブラウザごとに記憶。

## v3.20 (22/12/2026)
- Phạm vi: trang từng case, dọc và ngang, iPhone và Android, máy tính và điện thoại, 日本語 và English
- Vấn đề: đang bấm thử prototype mà muốn góp ý thì phải quay về Toàn cảnh luồng; ảnh ở đó chỉ có trạng thái ban đầu, chiều dọc.
- Thay đổi: nút Bình luận (phím C) ở trang case, ghim thẳng lên điện thoại đang chạy, ở bất kỳ bước nào. Ghim nhớ loại máy, chiều máy và bước đang mở nên không trỏ nhầm chỗ ở bước khác. Bấm một bình luận đặt lúc máy ngang thì máy xoay theo. Dữ liệu dùng chung với Toàn cảnh luồng; thanh bên hiện số chưa xử lý của từng case.
- 範囲: 各ケース画面、縦・横、iPhone・Android、PC・スマートフォン、日本語・English
- 課題: 操作しながらフィードバックするには全体フローに戻る必要があり、そこには縦向きの初期状態の画像しかなかった。
- 変更: ケース画面に「コメント」ボタン（Cキー）を追加し、動いている端末のどの段階にもピンを付けられる。ピンは端末の種類・向き・開いている画面を記録し、別の段階では誤った位置に表示されない。横向きで付けたコメントを押すと端末も横向きになる。データは全体フローと共有し、サイドバーにケースごとの未対応件数を表示。

## v3.19 (22/12/2026)
- Phạm vi: Toàn cảnh luồng và màn chi tiết, máy tính và điện thoại, 日本語 và English
- Vấn đề: khách và nội bộ chưa có chỗ góp ý, đặt câu hỏi ngay trên màn.
- Thay đổi: thêm bình luận ghim trên ảnh màn (nút Thêm bình luận hoặc phím C), trả lời, đánh dấu đã xử lý, link riêng cho từng bình luận. Sơ đồ hiện số bình luận chưa xử lý trên màn và trên nhánh đang thu gọn; danh sách chung có bộ lọc. Khách chỉ cần nhập tên. Bình luận nội bộ chỉ người có mã nội bộ xem được, máy chủ không gửi cho khách. Chỉ bật khi có database và mật khẩu trang; chưa đủ thì tự ẩn.
- 範囲: 全体フローと詳細画面、PC・スマートフォン、日本語・English
- 課題: お客様と社内メンバーが、画面上で直接フィードバックや質問をする場所がなかった。
- 変更: 画面の画像にピンで付けるコメントを追加（「コメントを追加」ボタンまたはCキー）。返信、対応済み、コメントごとのリンクに対応。全体フローでは画面と折りたたんだブランチに未対応の件数を表示し、一覧で絞り込める。お客様は名前の入力だけで利用可能。社内コメントは社内コードを入力した人だけが閲覧でき、お客様には送信されない。データベースとサイトのパスワードがそろったときだけ有効になり、それ以外は非表示。

## v3.18 (22/12/2026)
- Phạm vi: màn chi tiết của Toàn cảnh luồng, máy tính và điện thoại, 日本語 và English
- Vấn đề: nền xấu, mờ, tương phản kém. Nền là lớp trắng 90% làm mờ sơ đồ phía sau nên bóng các màn loang ra; danh sách bên trái bắt đầu giữa màn, mờ hai đầu, chữ xám nhạt; màn trắng lẫn vào nền trắng.
- Thay đổi: ba vùng nền đặc: danh sách và mô tả nền trắng, vùng ảnh ở giữa nền xám. Danh sách bắt đầu từ trên cùng, chữ đậm màu, tên dài xuống 2 dòng, màn đang xem nền xanh nhạt. Nút Trước, Sau ghi mã và tên màn sẽ tới. Các nhánh chuyển sang cột phải, có số màn. Nút X không còn viền khi vừa mở; "Chạy thử" không còn ô trắng quanh máy. Test tương phản mọi chữ từ 4,5:1.
- 範囲: 全体フローの詳細画面、PC・スマートフォン、日本語・English
- 課題: 背景がぼやけて見た目が悪く、コントラストも低い。90%の白い膜で後ろの図をぼかしていたため、画面の影がにじんでいた。左の一覧は中央から始まり、上下が薄く、文字も薄いグレー。白い画面が白い背景に溶け込んでいた。
- 変更: 背景を不透明な3つの領域に分けた。一覧と説明は白、中央の画像エリアはグレー。一覧は一番上から始まり、文字を濃くし、長い名前は2行まで表示、表示中の画面は薄い緑。「前へ」「次へ」に移動先の番号と名前を表示。ブランチは右の列に移し、画面数を付けた。開いた直後の×の枠と、「操作してみる」で端末のまわりに出ていた白い四角をなくした。すべての文字のコントラスト4.5:1以上をテスト。

## v3.17 (22/12/2026)
- Phạm vi: Toàn cảnh luồng, mọi mức phóng
- Vấn đề: phóng to (ví dụ 147%) thì ảnh và chữ trong sơ đồ nhoè. Không phải do ảnh hay hiệu ứng blur: cả sơ đồ được giữ thành một lớp vẽ sẵn để kéo cho mượt, nên trình duyệt có thể kéo giãn lớp cũ thay vì vẽ lại.
- Thay đổi: lớp vẽ sẵn chỉ dùng trong lúc kéo hoặc phóng; dừng tay 0,15 giây thì trình duyệt vẽ lại đúng cỡ.
- 範囲: 全体フロー、すべての拡大率
- 課題: 拡大すると（例：147%）図の中の画像と文字がぼやける。画像やぼかし効果が原因ではなく、なめらかに動かすため図全体を描画済みのレイヤーとして保持していたので、ブラウザーが描き直さず引き伸ばすことがあった。
- 変更: 描画済みレイヤーはドラッグ・拡大縮小の間だけ使い、止めて0.15秒後にブラウザーが正しい大きさで描き直す。

## v3.16 (22/12/2026)
- Phạm vi: Toàn cảnh luồng, đầu và cuối mọi luồng: A1 trước B1, A2 sau B1, A1 cuối luồng nghệ sĩ, D1 cuối luồng fan, D4 cuối luồng fan phase 2
- Vấn đề: muốn biết màn nào dẫn tới B1 phải bấm "Đến A1", rời luồng đang xem, vì chỗ đó chỉ là ô chữ
- Thay đổi: vẽ ảnh màn thật ngay tại chỗ, cùng cỡ và cùng hàng với các màn khác. Khung nét đứt và dòng ghi thuộc luồng nào để biết là màn nhắc lại. Bấm ảnh để xem bản chạy thật, đóng thì ở nguyên chỗ; nút Đến vẫn còn bên dưới. Nhãn mũi tên vào B1 ghi rõ nút bấm.
- 範囲: 全体フローの各フローの始点・終点：B1 の前の A1、B1 の後の A2、アーティストの最後の A1、ファンの最後の D1、フェーズ2ファンの最後の D4
- 課題: B1 にどの画面から来るのかを見るには「移動 A1」を押してフローを離れる必要があった。始点と終点が文字だけだったため。
- 変更: 実際の画面をその場に、ほかの画面と同じ大きさ・同じ行で表示。点線の枠と「別フロー」の表示で再掲と分かる。画像を押すと実際に動く画面が開き、閉じても位置は変わらない。「移動」ボタンは画像の下に残した。B1 への矢印には押すボタン名を明記。

## v3.15 (22/12/2026)
- Phạm vi: Toàn cảnh luồng (/journey), phase 1 và 2, 日本語 và English
- Vấn đề: dây nối đứt đoạn, song song, đè nhau; nhánh mở trôi xa màn gốc
- Thay đổi: Linh chọn phương án A (/compare/journey-lines). Nhánh xếp dọc ngay dưới màn gốc như cây thư mục; bấm nút thì khung mở tại chỗ, bấm X thì về lại nút. Dây một màu, trục chính đậm hơn; rê chuột lên một màn trong nhánh thì đường từ màn gốc nổi lên. Dùng bàn phím: con trỏ chuyển sang nút X của khung vừa mở, và về lại nút khi đóng. Bỏ cách xếp cũ; phương án B còn ở trang so sánh.
- 範囲: 全体フロー（/journey）、フェーズ1・2、日本語・English
- 課題: 線が途切れ、平行に走って重なる。開いたブランチが元の画面から離れる
- 変更: A案を採用（/compare/journey-lines）。ブランチは元の画面の真下にフォルダのツリーのように縦に並び、ボタンを押すとその場で枠が開き、×でボタンに戻る。線は1色で、メインの流れだけ太い。ブランチ内の画面にカーソルを合わせると、元の画面からの経路が強調される。キーボード操作では、開いた枠の×へ、閉じると元のボタンへフォーカスが移る。以前の並べ方は廃止、B案は比較ページに残した。

## v3.14 (22/12/2026)
- Phạm vi: phương án A và B ở /compare/journey-lines
- Vấn đề: dây đỏ và xám lẫn lộn. Thân dây chung màu xám nhưng nét rẽ vào nhánh lỗi màu đỏ, nên một đường đổi màu giữa chừng.
- Thay đổi: mọi dây và mũi tên một màu trung tính, chỉ trục chính đậm hơn. Đỏ chỉ dùng cho nút, khung và tên màn lỗi. Test: mọi dây nhánh cùng một màu, kể cả sau khi rê chuột.
- 範囲: /compare/journey-lines の A 案・B 案
- 課題: 線の赤とグレーが混ざっていた。共通の幹はグレー、エラーのブランチへ曲がる部分だけ赤で、1本の線の途中で色が変わっていた。
- 変更: 線と矢印はすべて同じ中間色にし、メインの流れだけ太くした。赤はエラーのボタン・枠・画面名だけに使用。カーソルを合わせた後も含め、線が同じ色であることをテスト。

## v3.13 (22/12/2026)
- Phạm vi: trang so sánh mới /compare/journey-lines cho Toàn cảnh luồng (bản chính /journey chưa đổi)
- Vấn đề: dây nối khó hiểu, đứt đoạn, rối. Mọi nhánh mở dồn vào một hàng ngang nên trôi xa màn gốc; dây bắt đầu từ khoảng trống dưới các nút; các dây chạy song song và đè nhau.
- Thay đổi: 2 phương án chạy thật cạnh bản hiện tại. A (đề xuất): nhánh xếp dọc ngay dưới màn gốc như cây thư mục. B: mỗi nhánh một hàng riêng, không dây đi xuống. Test: ở cả hai, dây không cắt, không đè nhau, đầu dây luôn chạm màn, nút hoặc khung.
- 範囲: 全体フローの比較ページ /compare/journey-lines を追加（本番の /journey は変更なし）
- 課題: 線が途切れて見え、絡み合って分かりにくい。開いたブランチがすべて横一列に並んで元の画面から離れ、線はボタンの下の何もない所から始まり、平行に走って重なっていた。
- 変更: 実際に動く2案を現在の表示と並べて比較。A（おすすめ）：元の画面の真下にフォルダのツリーのように縦に並べる。B：ブランチごとに1行、下へ伸びる線なし。どちらも線が交差・重複せず、端が必ず画面・ボタン・枠に触れることをテスト。

## v3.12 (22/12/2026)
- Phạm vi: A6, A19 và mọi màn phát ふた絵 hoặc chia sẻ ảnh, video (nghệ sĩ), dọc và ngang, 日本語 và English
- Vấn đề: ふた絵 và chia sẻ đều là nội dung phát thay camera của mình nhưng khác nhau: icon trên viên (⇄ và ô vuông đỏ), nhãn trên ô (khối đen và viên xanh), thứ tự và chữ trong menu; ふた絵 là ảnh vẫn ghi 映像. Nguyên nhân: v3.06 chép hình dạng viên chia sẻ, không dùng chung component.
- Thay đổi: Linh chọn phương án A (/compare/media-controls). Dùng chung: viên có ảnh tròn nhỏ của nội dung đang phát, thời gian, ⌃ (màn ngang là nút tròn 44 pt); nhãn trên ô là viên xanh có icon, cùng vị trí; menu 変更 trước, mục dừng màu đỏ sau. ふた絵を停止 ghi rõ カメラに切り替わります, đếm 3, 2, 1 rồi sang camera. Tiêu đề thành ふた絵を配信中. Sửa ghi chú A19 còn tả thanh điều khiển đã bỏ từ v2.25. Test: hai bên phải cùng kiểu viên, nhãn, thứ tự menu, màu mục dừng.
- 範囲: A6・A19、ふた絵または写真・動画の共有中のすべての画面（アーティスト）、縦・横、日本語・English
- 課題: ふた絵と共有はどちらも自分のカメラの代わりに流す内容なのに、ピルのアイコン（⇄と赤い■）、タイルのラベル（黒い角丸と緑のピル）、メニューの順序と言葉が不統一。写真のふた絵でも「映像」と表示。v3.06で共有ピルの形だけを写し、部品を共通化していなかったため。
- 変更: A案を採用（/compare/media-controls）。共通のピル（内容の丸いサムネイル・時間・⌃、横向きは44ptの丸ボタン）、同じ位置の緑のアイコン付きラベル、「変更」が先で赤い停止が後のメニューに統一。「ふた絵を停止」には「カメラに切り替わります」と明記し、3・2・1のあとカメラへ。タイトルは「ふた絵を配信中」。v2.25で廃止した操作バーの説明が残っていたA19のメモを修正。ピル・ラベル・メニュー順・停止の色が一致することをテスト。

## v3.11 (17/12/2026)
- Phạm vi: Toàn cảnh luồng (/journey) và ghi chú case, tài liệu F1 đến F4; 日本語 và English
- Vấn đề: (1) 14 ảnh không đúng tên màn (A13, A14, P13, C4, C5, D6, D13, D22, E3, E4, E5, P4, P9, P15), ví dụ E4 không có hộp thoại cập nhật app, E3 không có lỗi khi lên sóng. Nguyên nhân: mọi ảnh chụp ở giây 1,8 khi mở case, không bấm nút và không chờ sự kiện đến sau. (2) Chế độ English, chữ tiếng Việt vẫn gọi nút bằng tên tiếng Nhật (“Bấm 配信を開始する”) vì được viết từ thời app chỉ có tiếng Nhật.
- Thay đổi: (1) Mỗi màn cần bấm hoặc chờ có cách chụp riêng (scripts/journey-shots.mjs) kèm dấu hiệu bắt buộc; script chụp dừng, không ghi ảnh khi không thấy dấu hiệu. Chụp lại 28 ảnh. Test: mỗi cách chụp đưa tới đúng màn; case mới có diễn biến muộn phải được xếp loại. (2) Bảng đổi tên nút JA sang chữ English của app (src/data/ui-glossary.ts), áp cho nhãn luồng, màn chi tiết, thanh bên, ghi chú, tài liệu: “Bấm Go Live”. Test: mọi chữ tiếng Việt sau khi đổi không còn chữ Nhật. Nhật ký F2 giữ nguyên (lịch sử).
- 範囲: 全体フロー（/journey）、ケースのメモ、資料F1〜F4、日本語・English
- 課題: (1) 14枚の画像が画面名と合っていない（A13、A14、P13、C4、C5、D6、D13、D22、E3、E4、E5、P4、P9、P15）。例：E4にアプリ更新ダイアログがない、E3に配信開始時のエラーがない。すべてケースを開いて1.8秒で撮影し、ボタン操作や後から来るイベントを待たなかったため。(2) English表示のベトナム語説明で、ボタン名が日本語のまま（「配信を開始する」）。アプリが日本語のみだった時期に書いたため。
- 変更: (1) 操作や待ちが必要な画面ごとに撮影手順と必須の目印を定義（scripts/journey-shots.mjs）。目印が見えないと撮影を中止し画像を保存しない。28枚を撮り直し。各手順が正しい画面に届くこと、遅いイベントを持つ新しいケースが分類されていることをテスト。(2) 日本語のボタン名をアプリの英語表記に置き換える対応表（src/data/ui-glossary.ts）をフロー、詳細ビュー、サイドバー、メモ、資料に適用（「Go Live」）。置換後のベトナム語に日本語が残らないことをテスト。F2の変更履歴は履歴のためそのまま。

## v3.10 (17/12/2026)
- Phạm vi: Toàn cảnh luồng (/journey): ảnh 77 màn trên canvas và ở màn chi tiết, 日本語 và English
- Vấn đề: ảnh màn chụp cả phần khung máy: góc màn bo 54 pt nhưng khung hiển thị bo 28 (40) nên lộ khoảng đen ở 4 góc, mép trái có vạch đen 1 px vì máy nằm ở vị trí lẻ nửa điểm. Ảnh chỉ 393 × 852 nên mờ khi phóng to.
- Thay đổi: chụp lại 154 ảnh phẳng như nút Chụp màn hình: không khung máy, không bo góc, không thanh home, gấp 2 (786 × 1704) cho nét. Toàn cảnh luồng và màn chi tiết hiện ảnh chữ nhật, không bo. Thêm test: ảnh đúng cỡ, không bo, 4 góc và 2 mép của A1 đều sáng.
- 範囲: 全体フロー（/journey）：キャンバスと詳細ビューの77画面の画像、日本語・English
- 課題: 画面画像に端末フレームの一部が写り、画面の角丸54ptと表示の角丸28（40）の差で四隅に黒い部分、左端に1pxの黒い線（端末が0.5pt単位の位置にあったため）。393×852のため拡大するとぼやける。
- 変更: スクリーンショットボタンと同じく、フレーム・角丸・ホームバーなしのフラットな画像（2倍、786×1704）で154枚を撮り直し。全体フローと詳細ビューは角丸なしの長方形で表示。画像サイズ・角丸なし・A1の四隅と左右端が明るいことのテストを追加。

## v3.09 (17/12/2026)
- Phạm vi: Toàn cảnh luồng (/journey), bảng lệnh ⌘K, máy tính và điện thoại, 日本語 và English
- Vấn đề: danh sách trong bảng lệnh hiện thanh cuộn ngang, chữ nhánh bên phải bị cắt ở mép. Nguyên nhân: danh sách là lưới không khai báo cột nên cột rộng theo dòng dài nhất; chữ bên phải không được co.
- Thay đổi: cột danh sách co theo khung (không còn cuộn ngang); bảng rộng hơn (672 thay 576). Màn rộng: chữ nhánh nằm bên phải, dài quá thì cắt gọn trong dòng, rê chuột xem đủ. Màn hẹp (điện thoại): chữ nhánh xuống dòng dưới tên màn để tên không bị cắt. Thêm test: không tràn ngang ở 1280, 1900 và 390, cả hai ngôn ngữ.
- 範囲: 全体フロー（/journey）のコマンドパレット（⌘K）、PC・スマートフォン、日本語・English
- 課題: コマンドパレットの一覧に横スクロールバーが出て、右側の分岐名が端で切れていた。一覧のグリッドに列幅の指定がなく、最も長い行に合わせて広がっていたため。
- 変更: 一覧の列を枠に合わせて縮小（横スクロールなし）、パレットの幅を672に拡大。広い画面では分岐名を右側に表示し、長い場合は行内で省略（ホバーで全文）。狭い画面（スマートフォン）では分岐名を画面名の下の行に表示。1280・1900・390の幅、両言語で横にはみ出さないことをテストに追加。

## v3.08 (17/12/2026)
- Phạm vi: A4, A6, E5 (chọn và đổi ふた絵), dọc và ngang, phase 1 và 2, 日本語 và English
- Vấn đề: v3.07 lọc thư viện ふた絵 chỉ còn video (theo FR-22 cũ "待機動画"). Linh chốt: ふた絵 chọn được cả ảnh lẫn video vì đều lặp lại trong buổi live; thư viện phải giống A17.
- Thay đổi: thư viện ふた絵 hiện cả ảnh và video như A17 (6 mục, tiêu đề 写真・動画を選択, dòng phụ 動画はくり返し再生されます). Nút đổi thành カメラロールから写真・動画を選択, tiêu đề sheet ふた絵にする写真・動画を選択してください, gợi ý ghi rõ 60 giây, 100 MB và âm thanh chỉ áp dụng cho video. Chọn ảnh thì ô video, ô ở màn chuẩn bị, menu ふた絵 hiện ảnh đó (không có thời lượng). Thumbnail giữ chỉ ảnh. Test: thư viện có 2 video và 4 ảnh, chọn ảnh làm ふた絵 ở A4 và A6.
- 範囲: A4・A6・E5（ふた絵の選択・変更）、縦・横、フェーズ1・2、日本語・English
- 課題: v3.07でふた絵のライブラリを動画のみに絞っていた（旧FR-22「待機動画」に基づく）。決定：ふた絵は配信中くり返し表示されるため写真・動画のどちらも選べる。ライブラリはA17と同じにする。
- 変更: ふた絵のライブラリはA17と同じく写真と動画を表示（6件、タイトル「写真・動画を選択」、補足「動画はくり返し再生されます」）。ボタンは「カメラロールから写真・動画を選択」、シートのタイトルは「ふた絵にする写真・動画を選択してください。」、推奨の60秒・100MB・音声は動画のみと明記。写真を選ぶとタイル・準備画面・ふた絵メニューにその写真を表示（再生時間なし）。サムネイルは写真のみのまま。テスト：ライブラリの動画2件・写真4件、A4・A6で写真をふた絵に選択。

## v3.07 (17/12/2026)
- Phạm vi: A4, A6, E5 (chọn và đổi video chờ), A2, P21 (đổi thumbnail), dọc và ngang, phase 1 và 2, 日本語 và English
- Vấn đề: bấm カメラロールから動画を選択 (ở màn chuẩn bị và khi đổi video chờ giữa buổi live) chỉ hiện vòng tải rồi tự gán video, không có bước chọn trong thư viện máy như khi chia sẻ ảnh, video (A17). Nút カメラロールから選択 của thumbnail cũng vậy. Lỗi có từ bản HTML cũ; test chỉ kiểm tra kết quả cuối (đã có video chờ), không kiểm tra bước chọn.
- Thay đổi: hai nút mở sheet thư viện cùng kiểu A17 (lưới 3 cột, nút X, chú thích thư viện mô phỏng): video chờ chỉ hiện video (4 mục, có thời lượng), thumbnail chỉ hiện ảnh (6 mục), như bộ chọn iOS, Android có lọc loại; màn ngang lưới 6 cột (cả thư viện chia sẻ A17) để không phải cuộn. Chọn xong mới tải; ô video, ảnh ở màn chuẩn bị, menu ふた絵 dùng đúng video, ảnh đã chọn; đổi video giữa buổi thì đồng hồ viên ふた絵 chạy lại từ 00:00. Thêm test cho cả 3 lối vào (A4, A6 ふた絵を変更, P21) và vùng bấm 44 pt của thư viện.
- 範囲: A4・A6・E5（ふた絵の選択・変更）、A2・P21（サムネイル変更）、縦・横、フェーズ1・2、日本語・English
- 課題: 「カメラロールから動画を選択」（準備画面、配信中のふた絵変更）を押すと読み込み表示のあとすぐ動画が設定され、写真・動画の共有（A17）のようなライブラリからの選択手順がなかった。サムネイルの「カメラロールから選択」も同様。旧HTML版からの不具合で、テストは最終結果のみ確認していた。
- 変更: 2つのボタンでA17と同じ形のライブラリシート（3列グリッド、×ボタン、イメージである旨の注記）を表示。ふた絵は動画のみ（4件、再生時間付き）、サムネイルは写真のみ（6件）。iOS・Androidの種類指定ピッカーと同じ。横画面は6列（A17の共有ライブラリも）でスクロール不要。選んでから読み込み、タイル・準備画面・ふた絵メニューに選んだ動画／画像を表示。配信中に変更するとふた絵ピルの時間は00:00から。3つの入口（A4、A6「ふた絵を変更」、P21）とライブラリのタップ領域44ptのテストを追加。

## v3.06 (17/12/2026)
- Phạm vi: A2, A4, A6, E3 (nghệ sĩ lên sóng, video chờ), dọc và ngang, phase 1 và 2, 日本語 và English
- Vấn đề: chọn video chờ rồi bấm 配信する thì vào một màn riêng không có bình luận, nút đáy ghi 配信を開始する dù đã lên sóng: vô lý và không đồng bộ với màn live, người phát không thấy phản ứng của fan. Bấm 配信する không đếm ngược như YouTube, TikTok LIVE, Instagram Live.
- Thay đổi: Linh chọn phương án A (so sánh: /compare/standby-golive). Bấm 配信する luôn đếm 3, 2, 1 có nút キャンセル rồi lên sóng (camera hay video chờ). Đang phát video chờ là màn live bình thường (bình luận, ô nhập); ô của mình phát video chờ; cạnh ô bình luận có viên ふた絵 "↻ 00:12 ⌃" cùng kiểu viên chia sẻ (v2.25), bấm mở menu カメラに切り替える (đếm 3, 2, 1 với chữ カメラに切り替えます) / ふた絵を変更. Bỏ màn video chờ riêng và nút 配信を開始する. Thêm test: đếm ngược khi lên sóng và huỷ, viên ふた絵 cùng chỗ với viên chia sẻ, chuyển camera, cột bình luận ngang như A8.
- 範囲: A2・A4・A6・E3（アーティストの配信開始、ふた絵）、縦・横、フェーズ1・2、日本語・English
- 課題: ふた絵を設定して「配信する」を押すと、コメントのない専用画面に入り、配信中なのに下に「配信を開始する」と表示されていた。配信画面と揃っておらず、ファンの反応も見えない。「配信する」にカウントダウンがない（YouTube、TikTok LIVE、Instagram ライブにはある）。
- 変更: A案を採用（比較：/compare/standby-golive）。「配信する」は常にキャンセル付きの3・2・1カウントダウン後に配信開始（カメラ・ふた絵とも）。ふた絵配信中も通常の配信画面（コメント・入力欄あり）。自分のタイルにふた絵、コメント欄の横に共有ピル（v2.25）と同じ形のふた絵ピル「↻ 00:12 ⌃」、押すと「カメラに切り替える」（「カメラに切り替えます」の3・2・1）／「ふた絵を変更」。ふた絵専用画面と「配信を開始する」ボタンは廃止。

## v3.05 (16/12/2026)
- Phạm vi: trang Toàn cảnh luồng (/journey), máy tính và điện thoại, 日本語 và English
- Vấn đề: giữ Ctrl (⌘) và cuộn chuột nhảy từ 16% lên 200% sau vài nấc (mỗi nấc nhân 2,7 lần); kéo, phóng chưa mượt vì mỗi khung hình vẽ lại toàn bộ cây React. Lọt qua kiểm tra vì test chỉ bấm nút + −, không thử cuộn chuột có nấc, không đo độ mượt.
- Thay đổi: làm lại theo đúng ui-journey.bymona.dev (OffloopHQ/ui-journey-review, MIT). Camera chạy ngoài React (ghi thẳng transform trong requestAnimationFrame): Ctrl + cuộn mỗi nấc 1,28 lần qua lò xo, trackpad theo delta, kéo có quán tính, chạm mép co giãn rồi bật lại, chụm hai ngón, Space + kéo, chuột giữa, bấm đúp chỗ trống để phóng, bay tới màn theo đường cong van Wijk. Mở đầu 100% từ góc trái trên. Nhánh mở thành khung xám riêng bên dưới trục (tiêu đề, số màn, nút X), khung giữ chỗ cố định nên không chồng nhau; mở nhánh thì bay tới khung, thu gọn thì về chỗ cũ; màn mới hiện dần. Rê chuột lên màn làm nổi đường nối của màn. Bản đồ thu nhỏ vẽ bằng canvas, kéo để đi, tự ẩn khi đã thấy toàn bộ (phím M). Bảng lệnh ⌘K hoặc /: tìm không cần dấu, Enter bay tới màn, Shift + Enter mở chi tiết, kèm lệnh xem. Màn chi tiết phủ cả cửa sổ: danh sách mọi màn bên trái (màn trên trục, ngay sau là các màn trong nhánh của nó), ảnh lớn bay ra từ thẻ và bay về khi đóng, bấm đúp phóng 2 lần, vuốt xuống để đóng, nút nhánh của màn, "Chạy thử" đổi sang máy thật, mô tả bên phải. Thêm test: một nấc Ctrl + cuộn phải trong khoảng 1,24 đến 1,32 lần, cuộn không dựng lại DOM, khung nhánh không chồng nhau, máy chạy thử không đè nút.
- 範囲: 全体フロー（/journey）、PC・スマートフォン、日本語・English
- 課題: Ctrl（⌘）＋ホイールで数ノッチで16%から200%に跳ぶ（1ノッチ2.7倍）。ドラッグや拡大がなめらかでない（毎フレームReactツリー全体を再描画）。テストは＋−ボタンのみで、ノッチ付きホイールやなめらかさを確認していなかった。
- 変更: ui-journey.bymona.dev（OffloopHQ/ui-journey-review、MIT）に合わせて作り直し。カメラをReactの外で動かし（requestAnimationFrameでtransformを直接更新）、Ctrl＋ホイールは1ノッチ1.28倍でばね補間、トラックパッドはdeltaに追従、ドラッグに慣性、端でラバーバンド、ピンチ、Space＋ドラッグ、中ボタン、空白ダブルクリックで拡大、van Wijk曲線で画面へ移動。初期表示は100%・左上。分岐は幹の下の灰色の枠（タイトル・画面数・×）に展開し、枠の位置は固定で重ならない。展開で枠へ移動、閉じると元の位置へ。新しい画面はフェードイン。画面にホバーでその接続線を強調。ミニマップはcanvas描画、ドラッグで移動、全体が見えると自動で非表示（Mキー）。⌘Kまたは / でコマンドパレット（あいまい検索、Enterで移動、Shift＋Enterで詳細）。詳細は全画面：左に全画面の一覧（幹の画面の直後にその分岐）、カードから画像が拡大し閉じると戻る、ダブルクリックで2倍、下スワイプで閉じる、分岐ボタン、「操作してみる」で実機に切替、右に説明。テスト追加：Ctrl＋ホイール1ノッチが1.24〜1.32倍、スクロールでDOMを作り直さない、分岐枠が重ならない、実機がボタンに重ならない。

## v3.04 (16/12/2026)
- Phạm vi: trang mới Toàn cảnh luồng (/journey), link ở thanh bên và F3
- Vấn đề: khách muốn hiểu toàn bộ luồng, mọi màn và các nhánh trạng thái, lỗi trên một trang (như ui-journey.bymona.dev); F3 chỉ có danh sách chữ, phải mở từng case.
- Thay đổi: canvas kéo, phóng to (chuột, cuộn, chụm hai ngón, phím + − 0 1) với ảnh thật của 77 màn (日本語 và English), 5 làn theo vai trò (phase 1: nghệ sĩ, nghệ sĩ vào xem, fan; phase 1 + 2 thêm 2 làn đề xuất). Trục chính đi từ trái sang phải, đường nối có nhãn thao tác; nút dưới mỗi màn mở nhánh trạng thái khác, nhánh lỗi màu đỏ, nhánh không chồng nhau dùng chung hàng. Bấm một màn mở màn chi tiết: máy chạy thật (iframe), mục đích, điều kiện, kết quả, spec, cách thử, Trước/Sau, Mở trong prototype. Tìm màn (/ hoặc ⌘K), bản đồ thu nhỏ, hướng dẫn cách xem; link giữ trạng thái (?lang, ?phase, ?detail, ?node). Ảnh chụp bằng `pnpm journey:capture`. Cách trình bày học từ OffloopHQ/ui-journey-review (MIT), dựng lại bằng shadcn và Lucide, không thêm thư viện.
- 範囲: 新しいページ「全体フロー」（/journey）、サイドバーとF3からのリンク
- 課題: すべての流れ・画面・状態やエラーの分岐を1ページで把握したい（ui-journey.bymona.devのように）。F3は文字の一覧のみで、ケースを1つずつ開く必要がある。
- 変更: ドラッグ・拡大縮小（マウス、スクロール、ピンチ、＋ − 0 1キー）できるキャンバスに77画面の実際の画像（日本語・English）を配置。役割別に5レーン（フェーズ1：アーティスト、視聴から参加、ファン。フェーズ1＋2で提案の2レーンを追加）。左から右へ進み、矢印に操作名。各画面の下のボタンで状態の分岐を展開、エラーは赤、重ならない分岐は同じ行に。画面を押すと詳細：実際に動く画面（iframe）、目的・前提・期待結果・仕様・試し方、前へ／次へ、プロトタイプで開く。画面検索（/ または ⌘K）、ミニマップ、見かたの説明。リンクで状態を共有（?lang、?phase、?detail、?node）。画像は `pnpm journey:capture` で撮影。表示方法はOffloopHQ/ui-journey-review（MIT）を参考に、shadcnとLucideで実装（ライブラリ追加なし）。

## v3.03 (16/12/2026)
- Phạm vi: P20 (dọc và ngang), P23, P18, A12, P15 và mọi hộp thoại có nút đỏ, menu bình luận (C2, P1 đến P5), sheet khách C3 phase 2, thanh công cụ trên điện thoại
- Vấn đề: 7 mục rà UX/UI Linh duyệt: P20 ngang cắt mất thẻ buổi tiếp theo, không cuộn được; GUEST 10 pt ở ô hẹp; nút 配信を終了 tương phản 3,97:1; avatar chữ cái mờ (4,35:1) và cùng người lúc ảnh lúc chữ; sheet khách không rõ là ai; thẻ buổi tiếp theo không trông như bấm được, không có lối về danh sách; thanh công cụ trên điện thoại 5 hàng.
- Thay đổi: P20 luôn dọc như v2.29. GUEST 12 pt. Nút destructive trong điện thoại chữ đỏ đậm (đạt 4,5:1), nền giữ Luma. Avatar dùng chung: có ảnh thì ảnh, không thì chữ cái màu chữ chính; menu bình luận và sheet khách phase 2 hiện ảnh. Thẻ buổi tiếp theo (P20, P23) có mũi tên, bấm báo toast 番組ページを開きます; P20 thêm nút ライブ一覧へ. Dưới 768: thanh công cụ một hàng (ngôn ngữ, hướng, máy, mô tả, 実寸 gom vào menu 表示設定; やり直す và スクリーンショット chỉ còn icon).
- 範囲: P20（縦・横）、P23、P18、A12、P15など赤いボタンのあるダイアログ、コメントメニュー（C2、P1〜P5）、C3ゲストシート（フェーズ2）、スマートフォンでのツールバー
- 課題: UX/UIレビューで承認された7項目：P20横向きで次回配信カードが切れてスクロールできない、狭いタイルのGUESTが10pt、「配信を終了」のコントラスト3.97:1、頭文字アバターが薄く（4.35:1）同じ人で写真と頭文字が混在、ゲストシートで対象者が分からない、次回配信カードが押せるように見えず一覧へ戻る導線がない、スマートフォンでツールバーが5行。
- 変更: P20はv2.29と同じく常に縦。GUESTを12ptに。端末内の破壊的ボタンは文字を濃い赤に（4.5:1以上）、背景はLumaのまま。アバターを共通化：写真があれば写真、なければ本文色の頭文字。コメントメニューとフェーズ2のゲストシートは写真を表示。次回配信カード（P20、P23）に矢印を付け、タップで「番組ページを開きます」トースト。P20に「ライブ一覧へ」ボタン。幅768未満ではツールバーを1行に（言語・向き・端末・説明・実寸を「表示設定」メニューに集約、やり直す・スクリーンショットはアイコンのみ）。

## v3.02 (16/12/2026)
- Phạm vi: trang trình bày trên điện thoại (rộng 390) và máy tính bảng, mọi case dọc và ngang, trang F4
- Vấn đề: trên điện thoại, máy luôn bị kẹp ở 50% nên nhỏ khó chạm, còn máy chiều ngang (rộng 456 ở 50%) tràn khỏi màn 390 và phải cuộn ngang; F4 có 2 khung cố định 500 × 960 tràn ngang ở điện thoại và máy tính bảng dọc; nút 実寸 vẫn bấm được ở trang tài liệu; gợi ý phím S hiện cả trên máy cảm ứng.
- Thay đổi: cửa sổ dưới 768 thì máy vừa theo bề ngang (iPhone 390: dọc khoảng 75%), trang cuộn dọc; máy ngang thu dưới 50% khi cần để không tràn. F4: khung co theo bề ngang, giữ tỉ lệ 500:960. Nút 実寸 tắt ở trang tài liệu. Ẩn phím tắt S trên máy cảm ứng. Kiểm tra thêm: điện thoại 390 và iPad dọc không tràn ngang, chạm mở thanh bên, chọn case thì thanh bên tự đóng.
- 範囲: スマートフォン（幅390）・タブレットでの表示、全ケースの縦・横、F4
- 課題: スマートフォンでは端末が常に50%に固定され小さくタップしにくく、横向き（50%で幅456）は画面幅390からはみ出して横スクロールが発生。F4の2つの枠（500 × 960固定）がスマートフォンとタブレット縦で横にはみ出す。資料ページでも「実寸」が押せる。タッチ端末でもSキーの表示が出る。
- 変更: 幅768未満では端末を横幅に合わせて表示（iPhone 390で縦約75%）、ページは縦スクロール。横向きは必要に応じて50%未満に縮小しはみ出さない。F4の枠は横幅に合わせて縮み、500:960を維持。資料ページでは「実寸」を無効化。タッチ端末ではSキーの表示を隠す。

## v3.01 (16/12/2026)
- Phạm vi: thanh công cụ, mọi case (日本語 và English, iPhone và Android, dọc và ngang)
- Vấn đề: bản Next.js chưa có nút Chụp màn hình như v2.29, team phải tự chụp và cắt ảnh.
- Thay đổi: nút Chụp màn hình (phím tắt S) chụp màn điện thoại đúng độ phân giải máy thật (iPhone 1179 × 2556, Android 1080 × 2400, ngang thì đảo chiều), tự sao chép vào clipboard, có nút Tải về; tên tệp ghi case, ngôn ngữ, máy, hướng, phiên bản, giờ chụp. Thêm thư viện `html-to-image` (Linh duyệt 16/12/2026) và component Popover của shadcn.
- 範囲: ツールバー、全ケース（日本語・English、iPhone・Android、縦・横）
- 課題: Next.js版にv2.29のスクリーンショットボタンがなく、手動で撮影・切り抜きが必要だった。
- 変更: スクリーンショットボタン（Sキー）で実機と同じ解像度（iPhone 1179 × 2556、Android 1080 × 2400、横向きは入れ替え）の端末画面を撮影し、自動でクリップボードにコピー、「保存」も可能。ファイル名にケース・言語・端末・向き・バージョン・撮影時刻を記載。

## v3.00 (16/12/2026)

Tiến độ: Đợt 0 (khung repo) và Đợt 1 (khung trình bày, khung máy, link giữ trạng thái) xong 15/12/2026. Đợt 2 (màn danh sách live A1, D1, D22, D23, E8, P12 và màn chuẩn bị A2 đến A5, E3, E5, P21: số đo khớp v2.29) xong 16/12/2026. Hai chỗ sửa so với v2.29: bảng chuẩn bị không còn cao thêm 5 pt khi đặt video chờ (luật không nhảy chiều cao); thanh home trên bảng sáng màu tối để nhìn thấy (v2.29 màu trắng trên nền trắng). Đợt 3a (màn live dọc: lưới 1 đến 12 người, bình luận chạy, dòng hệ thống, ghim) xong 16/12/2026; nút quay lại màn chuẩn bị trên Android đổi thành mũi tên như v2.29, icon nút kính mờ đúng 20 pt. Đợt 3b (kết thúc phát A12, P15 và màn tổng kết; video chờ A6 có đếm ngược; bấm ô để phóng to, quản lý khách; menu bình luận ghim, ẩn có nút 元に戻す, mời lên sân khấu; bàn phím mô phỏng iPhone/Android, gửi bình luận, ghim khi gửi, chặn từ không phù hợp ở phase 2) xong 16/12/2026; thẻ số liệu ở màn tổng kết theo lề 16 pt (v2.29 lệch 21,8 pt), phím 送信 mờ khi ô nhập trống. Đợt 3c (màn live nằm ngang ở mọi case live, iPhone và Android) xong 16/12/2026; sửa lỗi lọt từ 3a: thanh home trên màn live tối bị đen nên không thấy, nay trắng như v2.29 (tối lại khi bàn phím hoặc sheet sáng mở), có test riêng. Đợt 4 (đổi thứ tự theo đề xuất Linh duyệt: màn xem của nghệ sĩ B1 đến B3, P18 và lỗi mạng trong buổi live E1, E2, E6, lỗi app cũ E4, dọc và ngang) xong 16/12/2026; nút 配信を始める ở B2 theo lề 16 pt (v2.29 lệch 21,8 pt); chữ trong khung thông báo (lỗi bình luận P19, mạng yếu, sân khấu đầy) 16 pt như v2.29 (trước 14 pt). Đợt 5a (chia sẻ ảnh, video A17 đến A20, E7: thư viện, xem trước có công tắc tiếng video, ô 共有中, viên ■ 00:19 mở menu 変更 / 共有を停止, mic khoá khi phát tiếng video, chia sẻ thì máy về dọc) xong 16/12/2026. Đợt 5b (mời fan lên sân khấu C2 đến C5, P16, P17: sheet 参加者 có tab 出演中 / 視聴者, ô tìm, lời mời chờ 30 giây có nút 取り消す, fan từ chối hoặc không trả lời, sân khấu đầy 12 người; chip ステージ n/12 ở phase 2 mở sheet) xong 16/12/2026. Đợt 6 (màn của fan: xem hình ghép dọc và ngang D2, D7, D8, D11, D12, D16, D17, D21, P11, P20, P23, P24, P26; lên sân khấu D4, D5, D6, D13, D14 với lời mời đếm 30 giây, quyền camera iOS và Android, 退出 có hỏi; chia sẻ buổi live P22; cửa sổ nhỏ P25) xong 16/12/2026; sửa lỗi v2.29: nút 新着コメント trôi ra ngoài màn (D16) nay nằm trên ô nhập; nút ở P20, P23 theo lề 16 pt (v2.29 10,9 pt); nhãn ô khách rộng một dòng “あなた · GUEST” như quyết định v2.13; nền màn hình chính ở P25 theo màu chart Green của preset (v2.29 còn sót màu xanh dương của bộ kit cũ). Kịch bản theo thời gian của case không còn bị huỷ ở chế độ dev. Đợt 7 (đề xuất phase 2 P1 đến P10, P19: slow mode có công tắc trong menu bình luận và nút gửi đếm 5 giây phía fan; đuổi, chặn fan có hộp thoại xác nhận; fan báo cáo bình luận; fan xin lên sân khấu với tab リクエスト, badge trên nút 参加者, nút xin ở màn xem; đóng nhận yêu cầu; sân khấu đầy; bình luận có từ không phù hợp. Tài liệu F1 đến F4: quyết định đã chốt, nhật ký đọc từ `src/data/changelog.ts`, bản đồ luồng, hai máy cạnh nhau qua `/embed`) xong 16/12/2026; sửa lỗi v2.29: ở màn ngang của fan, lưới nhỏ bên phải lấn cột bình luận khoảng 24 pt khi có từ 4 người (D2, P10), nay không lấn cột (chỉ thu lưới lại khi thực sự lấn). Đợt 8 (so toàn bộ 77 case với v2.29 bằng 208 ảnh chụp: 日本語 và English, iPhone và Android, dọc và ngang) xong 16/12/2026: sheet ngang cách mép trên 16 pt và nút cuối sheet luôn thấy (D4, P22 trước đây tràn khỏi màn); P20, P23 có bố cục ngang như v2.29; hộp xin quyền camera ngang ở giữa màn (D14); D16 ngang bình luận vẫn chạy như v2.29; D17 fan mở bàn phím có lớp tối như màn live; sheet 参加者 cao 80% màn trên Android như v2.29 (trước thấp hơn 17 pt). Sau khi sửa, 197 trên 208 ảnh lệch dưới 2%; phần còn lại là khung hình video, thời điểm bình luận chạy và các chỗ sửa có chủ đích.

- **Phạm vi:** toàn bộ prototype
- **Vấn đề:** bản HTML một file khó chia sẻ an toàn (ai có link cũng xem và sao chép được, không có mật khẩu), khó làm nhiều người, tốn công kiểm tra tay.
- **Thay đổi:** chuyển sang Next.js, deploy Vercel (mật khẩu Basic Auth sẵn trong `src/proxy.ts`, tạm để mở theo quyết định của Linh 15/12/2026); giữ nguyên giao diện và hành vi của v2.29; thêm kiểm tra tự động.

- **範囲:** プロトタイプ全体
- **課題:** 単一HTMLのため、リンクを知っていれば誰でも閲覧・複製でき、パスワード保護もできない。複数人での作業や確認にも手間がかかる。
- **変更:** Next.js に移行し、Vercel で公開（パスワード保護は `src/proxy.ts` に用意済み、2026/12/15 の判断で当面は無効）。v2.29 の画面と動作はそのまま維持し、自動テストを追加。
