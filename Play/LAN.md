# Làng nhỏ v1.2.1 · Hai người cùng làng

Sạp xanh dùng chung kho cho cả phòng. Bấm B xem túi và kho. Tại sạp, bấm 1 bán hết gỗ (2 xu mỗi khúc), 4 bán hết cá (4 xu mỗi con), 5 mua một gỗ (3 xu), 6 mua một cá (5 xu). Gỗ và cá chỉ có khi người chơi bán vào. Phím 2 mua một táo (2 xu, còn 1 xu khi có 3 tim với Mai). Lúc 7h mỗi ngày trong game, sạp bổ sung táo cho đủ 4 quả.

Trong phòng mới, đến sạp mua táo bằng phím 2 rồi đứng gần sạp. Khoảng 6 giây sau khi vào làng, Mai có thể tìm đến xin táo. Đứng gần và bấm U để chia một quả, sau đó bấm T để nghe Mai nhắc lại. Bấm N để xem hoạt động và nhu cầu của dân làng. Đóng sổ trước khi giúp. Khi mở Coach bằng Q, phím U bật hoặc tắt gợi ý.

Mỗi người có thể hỏi xin táo một lần mỗi ngày khi đói, ưu tiên người thân thiết ở gần có táo. Sau 45 phút trong game, họ tự đi ăn nếu chưa được giúp. Mỗi lần giúp tăng 1 tim, tối đa 5. Quan hệ và số lần giúp được lưu riêng theo vị trí chủ hoặc khách. Sạp vẫn bán hàng khi Mai đi vắng.

## Huấn luyện viên cá nhân

Bấm Q khi rảnh trong nhà hoặc ngoài làng. Q hoặc Esc đóng bảng. U trong bảng bật hoặc tắt gợi ý mà vẫn giữ thống kê. Thử bấm F hai lần khi đứng xa cây rồi chặt thành công một cây và xem lại Q.

Mỗi tab giữ tối đa 30 kết quả tương tác trong bộ nhớ. Tải lại trang để xóa. Không ghi lịch sử đánh giá vào tệp phòng hay chuyển sang dịch vụ AI. Theo dõi thu hoạch, mua bán, ăn, chặt, kéo cá, trò chuyện, quà, nhiệm vụ, lương, xây dựng, kho, bếp và ngủ. Không chấm đường đi, mở bảng hay nhập tên.

Tỉ lệ hiển thị là số lần thành công chia số lượt được tính. Từ 10 lượt, bảng so sánh hai nhóm 5 lượt mới nhất. Mô hình Beta–Bernoulli ước tính rủi ro lỗi mỗi loại bằng (số lỗi + 1) / (số lần + 2). Ưu tiên lỗi lặp lại có rủi ro cao và bỏ gợi ý sau khi làm đúng. Thiếu nguyên liệu cũng tính là chưa thành công. Tỉ lệ này phản ánh kết quả tương tác trong phiên.

Để tiếp tục chơi sau khi cập nhật, dừng phòng bằng Ctrl+C và sao lưu thư mục .studio. Giữ thư mục này ở cạnh Choi-LAN.cmd và dùng lại cùng cổng. Máy chủ lưu thêm bản sao .bak. Khi tệp JSON bị cắt, máy chủ giữ tệp lỗi với đuôi .damaged kèm thời gian và thử đọc bản sao. Sao lưu riêng trước khi nâng cấp vì bản .bak được cập nhật theo tiến độ.

## Hướng dẫn và đồ họa

Bấm I khi rảnh để xem phím trong nhà hoặc ngoài làng. Bấm I hoặc Esc để đóng. Phòng vẫn chạy. G chuyển giữa Đẹp và Nhẹ. Nhẹ tự giảm độ phân giải 3D từng 10 điểm phần trăm sau 3 giây dưới 38 FPS, thấp nhất 70%. Sau 8 giây từ 55 FPS, game tăng lại một mức, tối đa 100%. Chữ trên giao diện giữ nguyên kích thước.

## Mở phòng

1. Chủ phòng dùng Windows có Node.js 22 trở lên. Giải nén toàn bộ nếu dùng ZIP. Bấm đúp **Choi-LAN.cmd** ở thư mục gốc hoặc chạy `node Play/host.cjs`. Giữ cửa sổ lệnh mở.
2. Mở đường dẫn **CHU PHONG** trên máy chủ nếu trình duyệt chưa tự mở. Nhập tên và bấm **Vào làng**.
3. Gửi riêng đúng một đường dẫn **MOI BAN** cho bạn cùng mạng Wi-Fi hoặc Ethernet. Nếu có nhiều địa chỉ, chọn địa chỉ IPv4 của kết nối đang dùng. Máy khách chỉ cần trình duyệt WebGL và bàn phím. Nếu không kết nối được, kiểm tra hai máy có cùng mạng riêng, mạng có cô lập thiết bị không và Node có được phép nhận kết nối riêng ở cổng TCP 4780 không. Không cần mở cổng trên router.
4. Kiểm tra góc trái hiển thị **LAN 2/2** và tên người còn lại. Để ra khỏi phòng, đóng tab. Chờ 6 giây trước khi mở lại cùng liên kết nếu bị báo chỗ đang dùng. Chủ phòng dùng Ctrl+C để lưu và dừng. Khi mở lại sẽ có liên kết mới.

## Quan hệ với dân làng

Ngoài trời, bấm N để xem hướng và khoảng cách tới từng người. Lại gần và bấm T để nói chuyện, P trong hội thoại để tặng một món trong túi. T hoặc Esc đóng hội thoại. Mỗi ngày trong game, lần trò chuyện đầu tiên tăng 1 tim và lần tặng quà tăng 2 tim cho từng người. Tối đa 5 tim. Hoàn thành việc giao gỗ cho Mai được thêm 1 tim, kể cả khi dùng dữ liệu cũ.

| Cư dân | Quà | Ưu đãi từ 3 tim |
|---|---|---|
| Mai | Táo | Giá táo còn 1 xu |
| An | Cá | Thêm 1 xu khi cả làng bán lúa |
| Lan | Gỗ | Thêm 1 xu khi nhận lương ca nông dân |

Quan hệ lưu riêng theo chỗ chủ và khách. Cư dân dừng khi nói chuyện và tiếp tục lộ trình khi bạn rời đi. Lời thoại theo quy tắc trong game, không cần dịch vụ AI bên ngoài.

## Việc làm

Bấm V ngoài trời khi đang rảnh. Chọn bằng chuột hoặc phím số.

| Phím | Nghề | Mục tiêu cá nhân | Tiền công |
|---|---|---|---|
| 1 | Nông dân | Gặt 2 bó bằng E | 5 xu |
| 2 | Tiều phu | Chặt 2 cây bằng F | 6 xu |
| 3 | Ngư dân | Câu 1 cá bằng C | 4 xu |

Mỗi người nhận một ca riêng. Chỉ hành động thành công sau khi nhận ca mới được tính. Nếu hết lúa, hãy bán và ăn cơm để sang vụ mới. Ca vẫn giữ tiến độ qua vụ và khi mở lại phòng. V mở bảng, Esc đóng bảng, X bỏ ca chưa xong và mất tiến độ ca đó. Khi đủ chỉ tiêu, bấm V rồi Enter để nhận lương và có thể nhận ca mới. Bạn vẫn giữ gỗ và cá, lúa vẫn thuộc ruộng chung.

## Mục tiêu chung

WASD di chuyển, Shift chạy, Space nhảy, kéo chuột xoay camera, G đổi đồ họa, R về làng. Hai người có thể thay phiên nhau bấm E gần từng dấu vàng. Ruộng chỉ có 3 bó chung. Một người bán ở cối xay thì mỗi ví nhận 3 xu cơ bản. Quán có một phần cuối giá 3 xu. Người mua trước ăn cơm và mở vụ mới cho cả hai. Người còn lại có thể mua táo ở sạp.

F chặt cây, B mở túi, 1 bán gỗ và 2 mua táo ở sạp xanh, 3 ăn táo. Cây đã chặt mọc lại vào vụ mới. NPC đi lại theo cùng thời gian phòng.

## Nhà chung

Mỗi phòng xây một lần. Một người cần có đủ 6 gỗ trong túi. Bấm H để xem trước, A/D đổi đất, W/S đổi mái, Esc hủy. Enter xác nhận và trừ 6 gỗ của người xây. Nếu có người trên lô đất, hãy rời khỏi đó trước khi xây.

Sau khi xây, cả hai bấm H để về cửa nhà. Z cất 1 gỗ vào kho chung, X lấy 1 gỗ. Người chơi dùng liên kết khách cũng có quyền lấy gỗ. Giữ nguyên thư mục .studio khi nâng cấp.

## Nội thất và ngủ chung

Bấm H tới cửa rồi E vào nhà. WASD di chuyển, M đổi màu, L đổi chỗ bàn và giường, Esc ra sân. Cả hai cùng thấy thay đổi. Máy chủ lưu màu, bố trí và giờ. Khi vào lại phiên, bạn đứng ngoài nhà.

Đến cạnh giường và bấm E. Nếu có hai người online, cả hai cần đồng ý. Bấm E lần nữa hoặc rời giường để hủy chờ. Đổi bố trí cũng hủy chờ. Nếu người kia thoát, chờ 6 giây rồi hủy và bấm lại. Khi ngủ xong, đồng hồ chuyển sang 07:00 hôm sau, năng lượng đầy và độ đói tăng 12 điểm.

## Bữa cá chung

Kiểm tra chữ v1.2.1 trên màn hình vào làng. Mỗi người có thể nấu tại bàn có đèn trong nhà. Bấm H rồi E để vào nhà đã xây. Đi sát bàn, bấm K để dùng 1 cá và 1 gỗ trong túi nấu 2 phần. Bấm J để ăn 1 phần, giảm 30 điểm đói và hồi 20 năng lượng. Cả hai dùng chung đĩa trên bàn. Ăn hết mới nấu tiếp. Phần còn lại được lưu khi đóng phòng.

## Việc riêng của mỗi người

- Đứng sát bờ sông, tránh cầu. Bấm C thả câu. Khi thấy **Kéo ngay!**, bấm C lần nữa trong 2 giây. Bấm 4 tại sạp xanh để bán hết cá với giá 4 xu mỗi con.
- Đến gần Mai, bấm T rồi Y để nhận việc. Bấm F gần cây để lấy đủ 2 gỗ. Quay lại gặp Mai, bấm T rồi Y giao gỗ nhận 6 xu một lần cho mỗi người.
- Khi nâng cấp RC1, dừng phòng rồi giữ nguyên thư mục .studio và mở lại Choi-LAN.cmd. Mỗi chỗ bắt đầu với 0 cá và chưa nhận việc.

## Dữ liệu và giới hạn

Một phòng hai chỗ cho mỗi máy chủ. Ví và túi gắn với chỗ chủ hoặc khách, không gắn với tên. Tệp .studio/lan-4780.json lưu trên máy chủ, tách khỏi dữ liệu trình duyệt của bản đơn. Mỗi giao dịch có thay đổi được ghi ngay, vị trí được lưu định kỳ 5 giây. Năng lượng và lộ trình NPC không lưu qua khởi động lại. Không có tài khoản. Bạn mới dùng liên kết khách sẽ tiếp tục chỗ khách cũ. Chỉ chơi qua HTTP trên mạng riêng tin cậy, không công bố liên kết. Chế độ này không dành cho máy chủ Internet hoặc thi đấu.

## Thử nghiệm hai thiết bị còn lại

Mở liên kết khách từ một thiết bị khác. Kiểm tra mỗi người thấy đối phương đi lại. Gặt xen kẽ và bán lúa. Đến quán, bấm E gần như đồng thời. Cần có đúng một người mất 3 xu, cả hai sang cùng vụ và cùng thấy lúa mọc lại. Thoát, vào lại, xác nhận ví và túi vẫn khớp.
