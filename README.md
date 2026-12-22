# Làng nhỏ · Studio 0.2

**[Lộ trình và nghiệm thu](Docs/Plan.md) · [Ví dụ bàn giao AI](Docs/Example.md) · [Luật game](Docs/Decisions.md)**

## Dùng ngay trên Windows

Cần Node.js 22 trở lên và .NET Framework 4.x 64-bit. Không cần npm install hoặc Unity để dùng Studio. Mở **Studio.cmd**, giữ cửa sổ lệnh và truy cập [Bàn điều phối](http://127.0.0.1:4731/). Hoặc chạy `node Studio/server.mjs` từ thư mục gốc. Dừng bằng Ctrl+C khi hàng đợi trống.

1. **Thử cân bằng kho**. Nhập 50, chọn **Chạy thử cục bộ**. Studio biên dịch hai bản C# tách biệt và so sánh 720 giờ. Mở từng dòng trong sổ bàn giao để đọc bằng chứng. Từ chối để giữ nguyên. Áp dụng sẽ ghi ngay vào Game/Assets/Core/Balance.cs trên máy. Muốn hoàn tác, thử lại giá trị cũ và duyệt. Khởi động lại Play trong Unity để dùng cấu hình mới.
2. **Giao thiết kế cho AI**. Cần Codex CLI đã đăng nhập, chạy được `codex login status`. Gửi mục tiêu và điều kiện đạt. Mỗi phiếu dùng 3–5 lượt Codex qua tài khoản của bạn. Director chọn một trong sáu phòng theo yêu cầu. Phòng này viết đặc tả, QA có thể trả lại một lần. Duyệt lưu vào `.studio/<id>/approved.md`. Chưa tự sinh hoặc hợp nhất mã tính năng.
3. **Kiểm tra tiến độ**. Xem phiếu đang chạy, từng lần bàn giao, phiếu bị chặn và tổng số đã duyệt. Phiếu bị chặn có thể điền lại rồi sửa. Nếu mã lõi đã đổi, từ chối phiếu cũ và thử lại. [Bảng T01–T08](Studio/tasks.csv) theo dõi dự án riêng, cập nhật thủ công bằng bằng chứng theo [quy trình](AGENTS.md).

Lịch sử, tệp trung gian và kết quả nằm trong .studio cục bộ, không đồng bộ Git. Chạy một máy chủ cho mỗi bản sao dự án. Hàng đợi chạy tuần tự khi máy chủ mở. Khởi động lại chuyển việc dang dở sang bị chặn để tránh tự tiêu thêm lượt. Mỗi lượt Codex giới hạn 4 phút. Dữ liệu gửi cho Codex gồm yêu cầu, hồ sơ phòng ban, luật, mã mô phỏng và bàn giao trước trong phiếu. Không nhập bí mật. Luồng cục bộ không gọi AI.

## Kiểm thử và chơi thử

- PowerShell tại thư mục gốc, chạy `.\test.ps1` rồi `node Tests/studio.mjs`. Bài sau dùng bản sao trong build, cổng 4749, mô phỏng câu trả lời AI và chạy C# thật.
- Unity Hub → mở **Game** với Unity 6 (mốc 6000.0.23f1) → scene trống → Play. VillagePanel tự tạo, chọn **+1 giờ**, **+30 ngày** hoặc **Chạy**. Chưa xác minh giao diện Unity trên máy này. Dữ liệu làng chỉ tồn tại trong phiên Play.
- `.\studio.ps1 T01` xem hồ sơ và việc theo mã. `Studio.cmd` mở hệ thống điều phối.
