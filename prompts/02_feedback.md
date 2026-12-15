# Prompt gửi feedback (dán kèm ảnh chụp)

Không bắt buộc phải theo mẫu: viết tự nhiên như trước cũng được, Claude Code sẽ tự dùng skill mga-feedback. Mẫu này giúp Claude tái hiện lỗi nhanh hơn.

```
[ảnh chụp]
Case: {A19}  |  Ngôn ngữ: {日本語}  |  Máy: {iPhone, dọc}  |  Phase: {1}
Trạng thái: {đang chia sẻ video, bàn phím mở}
Vấn đề: {mô tả}
Mong muốn: {kết quả muốn có, hoặc "đề xuất giúp mình, tham khảo các nền tảng lớn"}
```

Một số câu tắt thường dùng:
- "Đề xuất cải tiến phần này" hoặc "các nền tảng lớn làm thế nào": Claude dựng trang so sánh phương án (skill mga-compare-options), chưa sửa bản chính.
- "Mình chọn A": đưa phương án A vào bản chính, kèm các lỗi phát hiện thêm.
- "Duyệt tất cả theo đề xuất của bạn": làm toàn bộ đề xuất ở câu trả lời trước.
- "Phát hành" hoặc "gửi khách": skill mga-release.
