# Đánh giá trước v1.0

| Phần | Đã kiểm tra | Kết luận |
|---|---|---|
| Logic C# | test.ps1 chạy 720 giờ, tiền và lương thực | Đạt trên Windows. Chưa kiểm tra Unity Editor hoặc bản Unity độc lập. |
| Studio | Tests/studio.mjs kiểm tra quy trình, lỗi biên dịch, duyệt, hoàn tác và mở lại | Đạt với phản hồi AI giả lập và C# thật. Chưa phải hệ thống tự phát triển mọi tính năng. |
| Game WebGL | Tests/village3d.cjs kiểm tra ruộng, va chạm, mua bán, NPC, cá, nhà, giường, lưu và năng lượng | Đạt logic. Không dùng kết quả này để suy ra FPS trên máy khác. |
| Phòng hai người | Hai tab 3D thấy nhau, gặt trên một tab và kiểm tra lúa chung ở cả hai. Tests/lan.cjs kiểm tra giao dịch, tranh tài nguyên, gửi lặp, nối lại và khởi động lại. | Đạt trên một máy. Chạy thêm --network để đi qua địa chỉ IPv4 nội bộ thay vì chỉ loopback. |
| Mốc G5 | Kiểm tra qua hai thiết bị vật lý khác nhau | Chưa xác nhận. Giữ nhãn RC1. |

## Quyết định

Phòng LAN có luật chơi riêng để tránh hai trình duyệt cùng sửa một kho. Máy chủ tạo bản đồ từ cùng mã cảnh, kiểm tra giao dịch theo khoảng cách và phiên bản trạng thái, giới hạn hai chỗ và lưu hai ví. Máy khách dự đoán chuyển động, nội suy đồng đội và không ghi vào lượt chơi đơn. Đây là đồng bộ trong mạng tin cậy, chưa có bảo vệ chống gian lận toàn diện.

Vòng đầu giới hạn ở gặt, bán, ăn, gỗ và sạp hàng. Chưa đưa ngủ qua ngày và dựng nhà vào phòng vì hai hành vi này có thể đổi thời gian hoặc chặn đường của người khác. Xem [cách chơi và nghiệm thu](../Play/LAN.md).

## RC2

Hai phiên trên một máy đã qua kiểm tra LAN. Kiểm thử máy chủ xác nhận hai người có thể câu cùng lúc, giao gỗ riêng, gửi lại lệnh mà không nhận thưởng hai lần và đọc dữ liệu RC1. Đã câu được cá trong trình duyệt. Còn kiểm tra trên hai thiết bị cùng mạng.

## RC3

Nhà và kho chung. Chạy node Tests/lan-client.cjs để thử phím trong cảnh 3D không GPU và node Tests/lan.cjs để thử tranh lô, kho và tải lại. Còn thử hai máy thật cùng chọn đất và kiểm tra nhà sau khi mở phòng lại.

## RC4

Đạt test.ps1, node Tests/lan.cjs --network, node Tests/lan-client.cjs và node Tests/village3d.cjs. Kiểm thử hai phiên trên một máy, gồm chờ ngủ, hủy, khách offline, lưu bố trí và giờ. Đã giảm cập nhật giao diện lặp và giới hạn vẽ ở chế độ nhẹ trên màn hình tần số cao. Chưa đo FPS trên GPU hoặc thử hai máy riêng.

## RC5

Đã thử bằng Tests/lan.cjs và Tests/lan-client.cjs với hai người chia bữa, tranh phần cuối, tải lại phần còn dư và đổi bố trí. Còn thử hai thiết bị. Bản đơn giữ bàn sách.

## RC6

Đạt test.ps1, Tests/lan-client.cjs, Tests/village3d.cjs và Tests/lan.cjs --network trên một máy. Đã thử nhận ca, hủy, tính công riêng cho ba nghề, gửi lại lệnh lĩnh lương và đọc ca từ dữ liệu lưu. Còn thử hai thiết bị thật.

## RC7

Đạt test.ps1, Tests/lan-client.cjs, Tests/village3d.cjs và Tests/lan.cjs --network trên một máy. Kiểm tra sổ quan hệ, hội thoại, quà theo ngày, ưu đãi riêng, tải lại và chuyển dữ liệu cũ. Còn thử trên hai thiết bị.

## RC8

Đạt test.ps1, Tests/village3d.cjs, Tests/lan-client.cjs và Tests/lan.cjs --network. Với góc nhìn thử cố định, 120 truy vấn lặp tránh được 5280 lần kiểm tra va chạm. Trình duyệt hiển thị 56–60 FPS trong lần thử nhanh phím I ngoài làng và trong nhà, Nhẹ 100%, một người. Chưa đo đối chứng RC7 hoặc thử hai thiết bị.
