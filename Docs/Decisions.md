# Quyết định ban đầu

- Bản 0.1 thử vòng lặp sinh hoạt trước khi dựng bản đồ. Một Tick bằng một giờ. Mỗi cư dân chọn ăn, nghỉ, làm ruộng hoặc rảnh theo điểm nhu cầu. Chưa dùng LLM.
- Một ca tạo một phần ăn, quỹ trả 3 xu. Một bữa giá 3 xu. Khi kho đạt ngưỡng StockLimit trong Game/Assets/Core/Balance.cs (ban đầu 40 phần), chỉ người có dưới 6 xu được nhận ca để tránh mất nguồn thu. Mốc này là ngưỡng giảm sản xuất, kho có thể vượt mốc này.
- Tổng tiền là 600 xu. Kho ban đầu có 20 phần. Mỗi giờ kiểm tra kho bằng 20 cộng số ca trừ số bữa.
- Dự kiến dùng lệnh chung cho người chơi và NPC. Khi có LAN, host sẽ xác nhận lệnh. Bản hiện tại chỉ chạy cục bộ.
