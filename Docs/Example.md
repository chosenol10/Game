# Mẫu bàn giao thật · Chờ chủ dự án duyệt

Đặc tả nút mua bữa cho Nam khi game tạm dừng. Mỗi nhấn hợp lệ mua đúng một phần 3 xu, hai nhấn đủ tiền và hàng mua hai phần. Hết hàng ưu tiên trước thiếu xu. Không đổi giờ hay NPC khác. Kiểm tra quỹ, kho, tổng bữa, độ đói và bảo toàn tiền.

Đây là bản thiết kế. Chưa triển khai nút mua bữa trong game.

## Director

Design

**Phạm vi:** Đặc tả nút “Mua bữa (3 xu)” cho Nam khi game tạm dừng. Mỗi lần nhấn xử lý độc lập, sử dụng trạng thái mới nhất.

**Đầu ra:** Quy tắc giao dịch, thông báo phản hồi và bộ tình huống nghiệm thu.

**Tiêu chí chấp nhận:**
- Kho bằng 0 → báo “Hết hàng”, kể cả khi Nam thiếu xu.
- Kho còn hàng nhưng Nam có dưới 3 xu → báo “Không đủ xu”.
- Giao dịch thất bại không thay đổi dữ liệu mô phỏng.
- Mỗi lần mua thành công, Nam mất 3 xu, quỹ tăng 3 xu, kho giảm 1 phần, tổng bữa tăng 1, độ đói giảm 50 nhưng không thấp hơn 0.
- Hai lần nhấn khi Nam có ít nhất 6 xu và kho còn ít nhất 2 phần → mua đúng 2 phần, quỹ tăng 6 xu, độ đói giảm tối đa 100.
- Sau mỗi lần nhấn, tổng tiền vẫn là 600 xu, kho bằng 20 cộng tổng ca trừ tổng bữa. Giờ, số ca, độ mệt và các NPC khác giữ nguyên.

**Để sau:** Mua khi game đang chạy, chọn cư dân khác, LAN và hoạt ảnh.

## A02 · Đặc tả mua bữa

**Luật giao dịch**

Nút “Mua bữa (3 xu)” chỉ khả dụng khi game tạm dừng. Mỗi lần nhấn xử lý độc lập trên trạng thái mới nhất, kể cả khi Nam đã no.

Thứ tự xử lý:

1. Kho bằng 0 → báo “Hết hàng”.
2. Nam dưới 3 xu → báo “Không đủ xu”.
3. Thành công → báo “Đã mua 1 phần”, trừ Nam 3 xu, cộng quỹ 3 xu, giảm kho 1, tăng tổng bữa 1, độ đói bằng `max(0, đói - 50)`.

Thất bại giữ nguyên toàn bộ dữ liệu mô phỏng.

**Ví dụ nghiệm thu**

| Trạng thái | Xu Nam | Kho | Quỹ | Bữa | Đói |
|---|---:|---:|---:|---:|---:|
| Ban đầu giả lập | 10 | 20 | 500 | 0 | 80 |
| Nhấn lần 1 | 7 | 19 | 503 | 1 | 30 |
| Nhấn lần 2 | 4 | 18 | 506 | 2 | 0 |

**Cách thử**

- Thử kho 0 và Nam 2 xu, xác nhận ưu tiên hết hàng.
- Thử kho 1 và Nam 2 xu, xác nhận thiếu xu.
- Sau mỗi nhấn, kiểm tra tổng tiền 600 xu, kho = 20 + ca − bữa. Giờ, ca, độ mệt và NPC khác bất biến.

**Tệp đề xuất:** `Docs/Decisions.md`, `Docs/MealPurchase.md`.

**Kiểm thử:** Chưa chạy.

**Rủi ro:** Giao diện phát trùng lệnh. Bàn giao Director điều phối Core, UI và QA.

## QA

PASS

**Đánh giá A07 · Kiểm thử**

Đặc tả đáp ứng đầy đủ tiêu chí Director. Không có lỗi chặn.

**Ca thử nghiệm thu**

Game tạm dừng, NPC Nam, giờ 0. Mỗi ca sử dụng dữ liệu ban đầu bảo đảm các bất biến kinh tế.

| Xu | Kho | Đói | Số nhấn | Kết quả mong đợi |
|---:|---:|---:|---:|---|
| 10 | 20 | 80 | 1 | Còn 7 xu, 19 phần, đói 30 |
| 10 | 20 | 80 | 2 | Còn 4 xu, 18 phần, đói 0 |
| 2 | 0 | 80 | 1 | Hết hàng |
| 2 | 1 | 80 | 1 | Không đủ xu |
| 3 | 1 | 20 | 1 | Còn 0 xu, 0 phần, đói 0 |

**Điều kiện đạt**

- Mỗi giao dịch thành công tăng quỹ 3 xu và tổng bữa 1.
- Thất bại giữ nguyên toàn bộ dữ liệu.
- Sau mỗi nhấn, tổng tiền 600 xu, kho = 20 + ca − bữa.
- Giờ, số ca, độ mệt và NPC khác không đổi.

**Gợi ý mở rộng:** Thử nhấn hai lần khi chỉ còn một phần để kiểm tra trạng thái mới nhất.

**Tệp:** Không sửa.
**Kiểm tra:** Đạt rà soát đặc tả, chưa chạy test.
**Rủi ro:** Giao diện phát trùng lệnh.
