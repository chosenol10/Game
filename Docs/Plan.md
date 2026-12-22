# Kế hoạch giao từng bản dùng được

## Đích đầu tiên

Một người có thể sống qua một ngày trong làng, làm việc lấy xu, mua thức ăn, lưu rồi quay lại. Mục tiêu tiếp theo là hai người cùng tham gia qua LAN. Studio là công cụ sản xuất, tiến độ Studio không được cộng vào tiến độ chơi game.

## Trạng thái và thứ tự

| Mốc | Việc người dùng làm được khi giao | Điều kiện kết thúc | Hiện tại |
|---|---|---|---|
| G0 · Làng tự vận hành | Chạy test.ps1 xem kết quả 30 ngày | 720 giờ, 10 NPC, không âm, tổng 600 xu, kho khớp, đói và mệt dưới 100 | Đạt phần C# |
| S1 · Điều phối | Giao một yêu cầu, đọc thiết kế, xem QA và duyệt hoặc trả | Có phản biện, chặn lỗi, lưu lịch sử sau mở lại | Đã thử quy trình, chờ chủ dự án dùng giao diện |
| S2 · Thay đổi game | So sánh hai ngưỡng kho rồi áp dụng | Hai lần chạy C# đạt, chỉ ghi khi duyệt, từ chối giữ nguyên, chặn bản cũ | Đã thử trên bản sao |
| S3 · Viết luật C# | Giao luật, thử bản riêng, so sánh, duyệt, hoàn tác | Biên dịch và thử lại, không áp dụng khi QA trả lại | Đã thử luồng Codex thật và bản sao kiểm thử |
| G1 · Mua một bữa | Tạm dừng, mua cho Nam, thấy xu, kho và đói cập nhật | [Ca thử](Example.md) đạt, thử trong Unity, có bản chạy Windows | Chơi được trên Dashboard. Chưa thử Unity và chưa đóng gói bản Unity Windows |
| G2 · Một ngày làm việc | Nhận ca, kiếm 3 xu, mua bữa, kết thúc ngày | Chơi liên tục 24 giờ game, không cần lệnh thử, tiền và kho khớp | Chưa làm |
| G3 · Trở lại làng | Lưu, thoát, mở lại và chơi tiếp | Khớp giờ, tiền, kho, từng NPC. File lỗi có thông báo và không mất bản tốt | Chưa làm |
| G4 · Đi bộ trong làng | Đi giữa ruộng và quán, bấm E làm ca và mua đồ | Ngoài tầm không tương tác, lưu và tải được vị trí | Chưa làm |
| G5 · Hai người LAN | Host và Join cùng làm, mua, rời và vào lại | Hai máy tranh phần cuối chỉ một người trả tiền, dữ liệu hai bên khớp | RC1 · Đã thử 2 phiên một máy, chờ 2 máy |

Chưa cam kết ngày phát hành khi chưa có thời gian đo trên Unity. Sau G1, ghi thời gian thực tế từ khi nhận việc đến bản chơi được để ước lượng G2. Nghề khác, xe, xây nhà, xếp hạng và LLM trong game để sau vòng chơi này.

## Cách giao từng mốc

1. Director chốt một thao tác có ích và ví dụ đầu vào → kết quả. Design và Architect thống nhất luật, quyền sửa trạng thái và trường hợp thất bại.
2. Developer hoàn thành từ nút bấm đến logic, phản hồi và ca thử trong cùng thay đổi. AI kiểm tra ảnh hưởng lên NPC. Art kiểm tra khả năng đọc và thao tác nếu có giao diện.
3. QA chạy lại mốc cũ và thử đường thành công, thất bại, thao tác lặp. Knowledge ghi cách mở, kết quả thật, giới hạn, phiên bản và cách quay về bản trước.
4. Đưa bản dùng được cho chủ dự án. Khi chưa có bằng chứng hoặc chủ dự án chưa duyệt, ghi rõ đang thử hoặc chờ duyệt. Không đánh dấu game hoàn thành vì đặc tả đã qua QA. Chưa có bộ tự động làm toàn bộ bốn bước này.

## Bằng chứng T01

Phạm vi 0.2 là S1 và S2, tiếp đến G1. Ở ngưỡng 40, test.ps1 cho 741 ca, 720 bữa, 41 phần. Tests/studio.mjs kiểm tra trả việc, chặn QA, xếp hàng, từ chối, duyệt, bản cũ và mở lại. Lần chạy Codex thực tế cho G1 chọn Design và được QA thông qua ở cấp đặc tả. [Đọc phiếu](Example.md).

## Nghiệm thu 0.3

- Lượt thật trên máy đi qua 5 phòng. Luật mới dùng điều kiện coins < 5. Trên Dashboard sau hai bữa, Nam còn 4 xu, giá mới 2 xu. Phiếu cục bộ chờ chủ dự án duyệt.
- Tests/studio.mjs dùng câu trả lời mô phỏng để chủ động gây lỗi C# rồi sửa, biên dịch thật, thử giá, duyệt và hoàn tác trên bản sao. Lượt Codex thật đã đạt ngay lần đầu.
- Mốc tiếp theo là thử nút mua khi tạm dừng trong Unity rồi đóng gói bản chơi Windows. Chỉ sau khi kiểm tra bản chạy mới kết thúc G1.

## Bản chơi 3D 0.4

Đã giao một vòng gặt, bán, mua cơm và bắt đầu vụ mới trên WebGL. Chủ dự án có thể chơi qua Play/index.html. Đã chơi thủ công trong trình duyệt và thử tự động bằng Tests/village3d.cjs. Đây là nhánh chơi độc lập, chưa đạt các tiêu chí bản Unity G1–G5. Chưa lưu tiến độ khi đóng trang.
