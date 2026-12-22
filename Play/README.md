# Mùa lúa chín · 0.4

Mở **index.html** trong trình duyệt máy tính có WebGL. Không cần máy chủ, npm hay kết nối mạng. Bản này dùng luật mặc định của làng.

1. Đi bằng WASD, giữ Shift để chạy, Space để nhảy. Kéo chuột hoặc dùng phím trái phải để xoay. Cuộn để thay đổi khoảng cách.
2. Từ đường làng đi thẳng đến ngang ruộng rồi rẽ trái. Đến gần từng dấu vàng và bấm E để gặt. Ba bó làm độ đói tăng từ 55 lên 79.
3. Qua cổng ruộng phía cối xay, bán bằng E để nhận 6 xu. Đi đến quán mái đỏ và bấm E ăn cơm. Vụ mới bắt đầu, bạn còn 13 xu và độ đói 29 theo luật mặc định.
4. R đưa nhân vật về đường làng và giữ tiến độ. Tải lại trang bắt đầu lại từ đầu.

Để đóng gói một tệp ngoại tuyến có luật bữa ăn đã duyệt trong Studio, chạy **.\Play\build.ps1** từ thư mục gốc bằng PowerShell rồi mở **build/LangNho.html**. Chạy lại sau khi đổi luật. Tệp này dùng hai biểu thức Price và Relief từ MealRule.cs tại thời điểm đóng gói. Lượt chơi độc lập với mô phỏng NPC của Unity và dữ liệu Dashboard.

Kiểm thử bằng **node Tests/village3d.cjs**. Bài thử chạy cảnh và lệnh bàn phím với phần vẽ được thay thế, không kiểm tra GPU. Mô hình dựng bằng hình học trong game.js. Three.js 0.160.0 có giấy phép MIT trong vendor/LICENSE.
