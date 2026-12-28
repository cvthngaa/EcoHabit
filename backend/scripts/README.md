# EcoHabit Backend Scripts & Seeds

Thư mục này chứa các scripts bảo trì, nạp dữ liệu mẫu (seeding) và tiện ích quản trị database cho EcoHabit Backend.

## Danh sách scripts và Lệnh chạy tương ứng

| Script | Lệnh qua npm | Mô tả |
| :--- | :--- | :--- |
| **`seed-demo.js`** | `npm run seed` | Xóa và tạo mới toàn bộ dữ liệu mẫu (Users, Partners, Locations, Dropoffs, Rewards, Quiz). |
| **`add-demo-data.js`** | `npm run seed:add` | Bổ sung thêm dữ liệu giao dịch mẫu (không xóa dữ liệu cũ). |
| **`approve-all.js`** | `npm run seed:approve-all` | Duyệt hàng loạt tất cả các yêu cầu đang ở trạng thái `PENDING` (nộp rác, đổi quà, địa điểm, partner, quiz). |
| **`clear-quiz.ts`** | `npm run quiz:clear` | Xóa trắng dữ liệu bộ câu hỏi quiz và lịch sử làm bài hàng ngày. |

## File dữ liệu SQL
* **`seed-demo-data.sql`**: Tệp SQL dump chứa dữ liệu demo ban đầu.
