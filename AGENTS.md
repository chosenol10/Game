# Quy trình studio

Đọc README.md, Docs/Decisions.md và Studio/tasks.csv trước khi sửa. Chọn hồ sơ Studio tương ứng với owner của nhiệm vụ. Nếu chưa được giao mã việc, xác định vai trò theo yêu cầu hiện tại.

Director chia việc và theo dõi phụ thuộc. Mỗi việc có một người phụ trách. Tránh sửa đồng thời cùng tệp. Luồng trạng thái backlog → ready → doing → review → done. Ghi bằng chứng kiểm thử trước khi chuyển sang done. Việc bị chặn phải ghi lý do.

Giữ Game/Assets/Core độc lập với UnityEngine. Chạy test.ps1 khi sửa logic. Với thay đổi giao diện, báo rõ đã thử trong Unity hay chưa. Không đưa khóa API vào client hoặc kho Git.
