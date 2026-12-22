# Mùa lúa chín · 0.9

Mở **index.html** trong trình duyệt máy tính có WebGL. Không cần máy chủ, npm hay kết nối mạng. Bản này dùng luật mặc định của làng.

1. Đi bằng WASD, giữ Shift để chạy, Space để nhảy. Kéo chuột hoặc dùng phím trái phải để xoay. Cuộn để thay đổi khoảng cách.
2. Từ đường làng đi thẳng đến ngang ruộng rồi rẽ trái. Đến gần từng dấu vàng và bấm E để gặt. Ba bó làm độ đói tăng từ 55 lên 79.
3. Qua cổng ruộng phía cối xay, bán bằng E để nhận 6 xu. Đi đến quán mái đỏ và bấm E ăn cơm. Vụ mới bắt đầu, bạn còn 13 xu và độ đói 29 theo luật mặc định.
4. R đưa nhân vật về đường làng và giữ tiến độ. Game tự lưu trong trình duyệt theo địa chỉ mở game. Khi mở lại, dùng cùng trình duyệt và địa chỉ. Nếu trình duyệt chặn lưu tệp cục bộ, game sẽ báo trên màn hình.

Để đóng gói một tệp ngoại tuyến có luật bữa ăn đã duyệt trong Studio, chạy **.\Play\build.ps1** từ thư mục gốc bằng PowerShell rồi mở **build/LangNho.html**. Chạy lại sau khi đổi luật. Tệp này dùng hai biểu thức Price và Relief từ MealRule.cs tại thời điểm đóng gói. Lượt chơi độc lập với mô phỏng NPC của Unity và dữ liệu Dashboard.

Kiểm thử bằng **node Tests/village3d.cjs**. Bài thử chạy cảnh và lệnh bàn phím với phần vẽ được thay thế, không kiểm tra GPU. Mô hình dựng bằng hình học trong game.js. Three.js 0.160.0 có giấy phép MIT trong vendor/LICENSE.

B mở túi. Đến sát cây trong làng, bấm F nhận 2 gỗ. Cây mọc lại sau mỗi vụ. Bấm R về làng, đi sang phải tới sạp xanh. Phím 1 bán toàn bộ gỗ với giá 2 xu mỗi gỗ, phím 2 mua một táo giá 2 xu. Bấm 3 ở bất cứ đâu để ăn táo và giảm 20 điểm đói.

## Dân làng 0.6

Lại gần Mai ở sạp xanh, An ở cối xay hoặc Lan ngoài ruộng. Bấm T để nói chuyện, T hoặc Esc để rời đi. Họ di chuyển theo lộ trình định sẵn, nhận lương khi xong ca và trả tiền ăn. Hội thoại theo tình huống, không cần mạng.

Mai mặc áo đỏ. Bấm T rồi Y để nhận việc, chặt cây bằng F và mang 2 gỗ về cho Mai. Bấm T rồi Y để nhận 6 xu một lần. Đừng bán gỗ bằng phím 1 trước khi giao. Vị trí, nhiệm vụ và trạng thái dân làng lưu cùng lượt chơi cũ. Dùng đúng địa chỉ và trình duyệt trước đó.

## Câu cá · 0.7

Bấm C trong làng để xem hướng tới bờ sông. Đứng bên bờ, cách xa lan can cầu, bấm C thả câu. Khi hiện “Kéo ngay!”, bấm C trong vòng 2 giây để bắt cá. Kéo sớm hoặc muộn sẽ hụt. Esc thu cần. B mở túi. Đến sạp xanh và bấm 4 để bán hết cá, mỗi con được 4 xu. Game lưu cá đã bắt, không lưu lượt thả câu đang diễn ra.

Bấm F bên thân cây để vung rìu. Gỗ chỉ được cộng khi rìu hạ xuống.

## Hiệu năng 0.7.1

G chuyển giữa Nhẹ (mặc định, bóng đơn giản) và Đẹp (bóng thời gian thực). Game nhớ lựa chọn trong trình duyệt. Góc dưới trái hiển thị tốc độ khung hình theo giây.

## Xây nhà 0.8

F chặt 3 cây để lấy 6 gỗ. Bấm H để xem trước. A/D chọn một trong ba lô đất, W/S đổi mái. Esc hủy miễn phí. Enter xây một căn cố định, trừ 6 gỗ và đưa bạn về cửa. Nếu còn nhiệm vụ của Mai, để riêng 2 gỗ trong túi để giao sau.

Sau khi xây, H đưa bạn về nhà. Tại cửa bấm Z cất một gỗ, X lấy một gỗ. Gỗ trong kho không bị bán khi bấm 1 ở sạp. Nhà, màu mái và kho lưu cùng dữ liệu trình duyệt. Chưa hỗ trợ đổi đất hoặc phá nhà.

## Trong nhà và ngày đêm 0.9

H đưa bạn về căn nhà đã xây. E trước cửa để vào phòng. Di chuyển bằng WASD. M đổi màu thảm, rèm và chăn giữa ba bảng màu. L hoán đổi giường với bàn. E cạnh giường ngủ đến 07:00 ngày kế, hồi đầy năng lượng và tăng 12 điểm đói. Esc ra cửa. Vị trí trong nhà và nội thất được lưu khi tải lại.

Một ngày dài khoảng 12 phút chơi ở tốc độ bình thường. Đồng hồ dừng khi trò chuyện và xem trước nhà. NPC ngoài làng tạm dừng khi bạn ở trong phòng. Chạy, nhảy và lao động tốn năng lượng. Khi hết sức bạn vẫn đi bộ được. Đứng yên ngoài trời hồi tới 40 điểm. Táo hồi 15 điểm, cơm hồi 25 điểm.
