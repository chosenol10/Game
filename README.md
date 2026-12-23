# Làng nhỏ · v1.2.1

Sạp xanh dùng chung kho cho cả phòng. Bấm B xem túi và kho. Tại sạp, bấm 1 bán hết gỗ (2 xu mỗi khúc), 4 bán hết cá (4 xu mỗi con), 5 mua một gỗ (3 xu), 6 mua một cá (5 xu). Gỗ và cá chỉ có khi người chơi bán vào. Phím 2 mua một táo (2 xu, còn 1 xu khi có 3 tim với Mai). Lúc 7h mỗi ngày trong game, sạp bổ sung táo cho đủ 4 quả.

## AI Playtester trên nhánh main

### Tự giao lỗi cho Developer

Sau khi chạy Playtester, Studio tự xếp phiếu Developer nếu có kịch bản lỗi. Chọn **Diễn tập lỗi giá cá** để xem toàn bộ quy trình trên bản sao. Phiếu diễn tập không cho ghi vào game.

Developer dùng quy tắc cục bộ để khôi phục giá bán cá, gỗ, giá táo thường và ưu đãi, tiền công ba nghề theo mức chuẩn của kịch bản. Mỗi bản sửa chỉ thay các hằng số liên quan trong Play/room.cjs. Lỗi chưa hỗ trợ hoặc bản sửa chưa đạt được giữ ở trạng thái bị chặn để kiểm tra thủ công. Không cần API hoặc tài khoản Codex.

Mở **Xem phiếu QA**, xem dòng trước và sau ở mục Developer. Nếu cả bốn kịch bản trên bản sao đều đạt, bạn có thể duyệt hoặc từ chối bản sửa thật. Sau khi duyệt hoặc hoàn tác, dừng phòng LAN bằng Ctrl+C rồi mở lại để nạp luật. Nếu mã nguồn đã thay đổi, chạy lại Playtester. Studio không tự đẩy bản sửa lên GitHub.

Nhật ký kiểm thử lại nằm tại `.studio/<id phiếu Developer>/retest.json`. Lệnh `node Studio/playtester.cjs` chỉ chạy kiểm thử. Mở Studio để dùng hàng đợi sửa lỗi.

Mở **Studio.cmd** trên Windows với Node.js 22+, chọn **Chạy 6 kịch bản** trong [Studio](http://127.0.0.1:4731/), rồi chọn **Xem phiếu QA** và **Xem lại đường đi**. Kéo thanh trượt để xem phím, tọa độ và ví ở từng bước. Phiếu có thể tải về dưới dạng JSON. Chạy lại sau khi sửa game để so sánh kết quả.

Bot tìm đường theo chiều rộng trên lưới 0,4 m và dùng phím mô phỏng để chơi bốn tình huống định trước. Mỗi lượt dùng một phòng trong bộ nhớ, thời gian mô phỏng và đầu vào cố định. Bot kiểm tra logic game, không cần API, không đo FPS, chất lượng hình ảnh hoặc độ trễ mạng thực. Không dùng dữ liệu lưu của người chơi.

Chạy riêng bằng `node Studio/playtester.cjs` để nhận JSON trên đầu ra chuẩn và mã thoát 1 khi phát hiện sai lệch. Chạy qua Studio để tự tạo phiếu trong Sổ bàn giao. Nhật ký nằm tại `.studio/<id>/playtest.json`. Bộ thử `node Tests/studio.mjs` còn thay đổi giá cá trên bản sao để xác minh bot báo lỗi.

Trong phòng mới, đến sạp mua táo bằng phím 2 rồi đứng gần sạp. Khoảng 6 giây sau khi vào làng, Mai có thể tìm đến xin táo. Đứng gần và bấm U để chia một quả, sau đó bấm T để nghe Mai nhắc lại. Bấm N để xem hoạt động và nhu cầu của dân làng. Đóng sổ trước khi giúp. Khi mở Coach bằng Q, phím U bật hoặc tắt gợi ý.

Mai, An và Lan tự chọn đi làm, ăn hoặc nghỉ theo lịch và nhu cầu. Hành vi chạy theo quy tắc trên máy chủ LAN. Bấm Q để xem Coach. [Hướng dẫn](Play/LAN.md)

[Tải bản phát hành v1.2.1](https://github.com/chosenol10/Game/releases/tag/v1.2.1) · [Hướng dẫn bắt đầu](BAT-DAU.txt)

Bản WebGL cho một hoặc hai người trong phòng LAN. Chạy Choi-LAN.cmd để dùng đầy đủ nghề nghiệp, quan hệ và bếp chung kể cả khi chơi một mình. Đã thử hai phiên trên một máy. Chưa xác nhận hai thiết bị vật lý riêng biệt.

**Hai người** — chủ phòng mở [Choi-LAN.cmd](Choi-LAN.cmd) trên Windows với Node.js 22+. Gửi đường dẫn MOI BAN cho người cùng mạng. [Cách chơi LAN](Play/LAN.md) · [Kết quả kiểm thử](Docs/Review-v1.md)

Bấm **I** xem hướng dẫn trong LAN, **G** đổi đồ họa. Bấm **N** ngoài trời để xem sổ quan hệ, **T** để nói chuyện và **P** để tặng quà trong hội thoại. Bấm **V** ngoài trời trong LAN để chọn nghề và nhận lương.

## Chơi đơn WebGL 0.9

**Chơi ngay trên máy tính** — tải hoặc clone kho rồi mở [Play/index.html](Play/index.html) bằng trình duyệt. Bấm H để chọn lô và xây nhà bằng 6 gỗ. Bấm E trước cửa để vào nhà và E cạnh giường để ngủ. Bấm C để tìm bờ sông hoặc thả câu. Bấm T gần Mai để nhận nhiệm vụ giao gỗ. Đi WASD tới ruộng, bấm E gặt lúa, bán ở cối xay rồi ăn cơm. [Điều khiển và đóng gói ngoại tuyến](Play/README.md).

## Studio 0.3

**[Lộ trình và nghiệm thu](Docs/Plan.md) · [Ví dụ bàn giao AI](Docs/Example.md) · [Luật game](Docs/Decisions.md)**

## Dùng ngay trên Windows

Cần Node.js 22 trở lên và .NET Framework 4.x 64-bit. Không cần npm install hoặc Unity để dùng Studio. Mở **Studio.cmd**, giữ cửa sổ lệnh và truy cập [Bàn điều phối](http://127.0.0.1:4731/). Hoặc chạy `node Studio/server.mjs` từ thư mục gốc. Dừng bằng Ctrl+C khi hàng đợi trống.

### Chơi và sửa luật trong v0.3

**Bữa trưa của Nam** chạy mã C# trên Windows ngay trong Dashboard. Mỗi phiên bắt đầu với 10 xu, đói 80 và 20 phần. Mua hai lần sẽ còn 4 xu và 18 phần theo luật mặc định. Bấm **+1 giờ** để cả làng sinh hoạt. **Chơi lại** xóa lượt thử. Tải lại trang cũng đặt lại phiên. Giới hạn 240 thao tác mỗi phiên.

Trong **Viết luật bữa ăn bằng AI**, nhập yêu cầu rồi chọn **Giao viết C#**. Cần Codex CLI đã đăng nhập. Director chốt phạm vi, Design viết ví dụ, Architect xác định thứ tự điều kiện, Developer sinh hai biểu thức C# và QA rà soát. Tối đa 7 lượt gồm một vòng sửa. Mỗi lần biên dịch dùng bản sao riêng. Lỗi cú pháp, kiểm thử thất bại hoặc QA trả lại sẽ được chuyển cho Developer.

Trong **Sổ bàn giao**, xem các bước và dòng mã trước/sau. Chọn **Chơi thử đề xuất**, thử mua 2 lần với yêu cầu mẫu. Giá tiếp theo phải còn 2 xu. **Về bản hiện tại** để đối chiếu. **Áp dụng vào game** ghi MealRule.cs trên máy. **Hoàn tác** khôi phục phiên bản trước khi duyệt nếu mã lõi chưa đổi. Không tự đẩy thay đổi lên GitHub. Các phiếu của phiên bản cũ giữ lịch sử và cần chạy lại nếu mã đã đổi.

Phạm vi viết mã chỉ gồm giá mua thủ công 1–20 xu và mức giảm đói 1–100 dựa trên xu, độ đói, kho. NPC tự ăn vẫn theo giá 3 xu. Không nhập khóa hoặc dữ liệu nhạy cảm. Chỉ mở kho mã đáng tin vì máy chủ biên dịch và chạy tệp C# của dự án.

### Các chức năng khác

1. **Thử cân bằng kho**. Nhập 50, chọn **Chạy thử cục bộ**. Studio biên dịch hai bản C# tách biệt và so sánh 720 giờ. Mở từng dòng trong sổ bàn giao để đọc bằng chứng. Từ chối để giữ nguyên. Áp dụng sẽ ghi ngay vào Game/Assets/Core/Balance.cs trên máy. Muốn hoàn tác, thử lại giá trị cũ và duyệt. Khởi động lại Play trong Unity để dùng cấu hình mới.
2. **Giao thiết kế cho AI**. Cần Codex CLI đã đăng nhập, chạy được `codex login status`. Gửi mục tiêu và điều kiện đạt. Mỗi phiếu dùng 3–5 lượt Codex qua tài khoản của bạn. Director chọn một trong sáu phòng theo yêu cầu. Phòng này viết đặc tả, QA có thể trả lại một lần. Duyệt lưu vào `.studio/<id>/approved.md`. Chưa tự sinh hoặc hợp nhất mã tính năng.
3. **Kiểm tra tiến độ**. Xem phiếu đang chạy, từng lần bàn giao, phiếu bị chặn và tổng số đã duyệt. Phiếu bị chặn có thể điền lại rồi sửa. Nếu mã lõi đã đổi, từ chối phiếu cũ và thử lại. [Bảng T01–T08](Studio/tasks.csv) theo dõi dự án riêng, cập nhật thủ công bằng bằng chứng theo [quy trình](AGENTS.md).

Lịch sử, tệp trung gian và kết quả nằm trong .studio cục bộ, không đồng bộ Git. Chạy một máy chủ cho mỗi bản sao dự án. Hàng đợi chạy tuần tự khi máy chủ mở. Khởi động lại chuyển việc dang dở sang bị chặn để tránh tự tiêu thêm lượt. Mỗi lượt Codex giới hạn 4 phút. Dữ liệu gửi cho Codex gồm yêu cầu, hồ sơ phòng ban, luật, mã mô phỏng và bàn giao trước trong phiếu. Không nhập bí mật. Luồng cục bộ không gọi AI.

## Kiểm thử và chơi thử

- PowerShell tại thư mục gốc, chạy `.\test.ps1` rồi `node Tests/studio.mjs`. Bài sau dùng bản sao trong build, cổng 4749, mô phỏng câu trả lời AI và chạy C# thật.
- Unity Hub → mở **Game** với Unity 6 (mốc 6000.0.23f1) → scene trống → Play. VillagePanel tự tạo, chọn **+1 giờ**, **+30 ngày** hoặc **Chạy**. Chưa xác minh giao diện Unity trên máy này. Dữ liệu làng chỉ tồn tại trong phiên Play.
- `.\studio.ps1 T01` xem hồ sơ và việc theo mã. `Studio.cmd` mở hệ thống điều phối.
