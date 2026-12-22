# Làng nhỏ · AI Game Studio

Bản thử nghiệm 0.1 gồm mô phỏng 10 cư dân bằng C# và bộ hồ sơ phân việc cho 8 vai trò AI. Mục tiêu đầu tiên là giữ cho cả làng có đủ thức ăn và tiền trong 30 ngày.

## Chạy trên Windows

Từ thư mục gốc trong PowerShell, chạy `.\test.ps1` để biên dịch và kiểm tra 720 giờ bằng trình biên dịch .NET Framework 64-bit. Không cần Unity cho bước này.

Để xem bảng cư dân, dùng Unity Hub mở thư mục **Game** với Unity 6. Mốc phiên bản khởi tạo là 6000.0.23f1. Mở một scene trống và bấm Play. VillagePanel tự tạo khi vào Play. Chọn **+1 giờ**, **+30 ngày** hoặc **Chạy**. Dữ liệu chỉ tồn tại trong phiên chơi.

## Điều phối studio

Chạy `.\studio.ps1` để xem bảng việc hoặc `.\studio.ps1 T01` để đọc nhiệm vụ đầu tiên. Script chỉ in hướng dẫn. Để thực hiện, mở kho trong Codex và giao việc, ví dụ “Thực hiện T01 theo AGENTS.md, ghi kế hoạch vào Docs và cập nhật bảng việc”.

- [Điều phối](Studio/Director.md)
- [Thiết kế](Studio/Design.md)
- [Kiến trúc](Studio/Architect.md)
- [Lập trình](Studio/Developer.md)
- [Mô phỏng](Studio/AI.md)
- [Đồ họa và UI](Studio/Art.md)
- [Kiểm thử](Studio/QA.md)
- [Tài liệu](Studio/Knowledge.md)

[Quy trình](AGENTS.md) · [Bảng việc](Studio/tasks.csv) · [Luật mô phỏng](Docs/Decisions.md)

Chưa có hệ thống tự chạy nhiều Agent, bản đồ 3D, điều khiển nhân vật, lưu game, LAN hay hội thoại LLM. Mốc tiếp theo đề xuất là giao dịch dùng chung cho NPC và người chơi.
