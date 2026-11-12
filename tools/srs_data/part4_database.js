// tools/srs_data/part4_database.js
// Phần 4: Thiết kế Cơ sở Dữ liệu Quan hệ (ERD & Data Dictionary)

module.exports = {
  erdOverview: `Cơ sở dữ liệu của hệ sinh thái EcoHabit được thiết kế trên hệ quản trị CSDL quan hệ PostgreSQL v15 tuân thủ chuẩn hóa dạng 3 (3NF) nhằm đảm bảo tính toàn vẹn dữ liệu, triệt tiêu dư thừa và tối ưu hóa hiệu năng truy vấn giao dịch. Hệ thống bao gồm 25 bảng thực thể, ánh xạ trực tiếp từ các thực thể TypeORM trong mã nguồn Backend NestJS, phục vụ đầy đủ 5 phân hệ chức năng:
1. Phân hệ Người dùng & Đối tác: users, partner_profiles, partner_role_types.
2. Phân hệ Phân loại Rác AI & Phản hồi: trash_classifications, ai_feedbacks.
3. Phân hệ Điểm thưởng & Đổi quà: point_rules, point_transactions, rewards, reward_pickup_options, redemptions.
4. Phân hệ Điểm thu gom & Nộp rác: locations, collection_location_profiles, accepted_waste_types, location_capabilities, dropoff_transactions.
5. Phân hệ Gamification, Trắc nghiệm & An ninh: daily_quiz_sets, daily_quiz_set_questions, quiz_questions, quiz_options, quiz_attempts, quiz_attempt_answers, badges, user_badges, fraud_flags, admin_audit_logs.`,

  erdDiagram: {
    title: 'Sơ đồ Thực thể - Liên kết (Entity-Relationship Diagram - ERD)',
    caption: 'Hình 4.1: Sơ đồ quan hệ thực thể toàn diện 25 bảng của cơ sở dữ liệu EcoHabit',
    mermaid: `erDiagram
    users ||--o{ trash_classifications : "thực hiện"
    trash_classifications ||--o{ ai_feedbacks : "bị khiếu nại"
    users ||--o{ point_transactions : "sở hữu biến động điểm"
    point_rules ||--o{ point_transactions : "áp dụng quy tắc"
    users ||--o{ redemptions : "đổi điểm"
    rewards ||--o{ redemptions : "phát hành"
    rewards ||--o{ reward_pickup_options : "có tùy chọn nhận"
    users ||--o| partner_profiles : "gắn với hồ sơ đối tác"
    partner_profiles ||--o{ locations : "quản lý"
    locations ||--o{ accepted_waste_types : "tiếp nhận"
    locations ||--o{ dropoff_transactions : "ghi nhận nộp rác"
    users ||--o{ dropoff_transactions : "mang rác đến nộp"
    users ||--o{ user_badges : "đạt được"
    badges ||--o{ user_badges : "trao thưởng"
    users ||--o{ quiz_attempts : "làm bài"
    quiz_attempts ||--o{ quiz_attempt_answers : "chứa câu trả lời"
    quiz_questions ||--o{ quiz_options : "có đáp án"
    daily_quiz_sets ||--o{ daily_quiz_set_questions : "chứa"
    users ||--o{ fraud_flags : "bị gắn cờ"
    users ||--o{ admin_audit_logs : "bị tác động"`,
    ascii: `+========================================================================================+
|             SƠ ĐỒ QUAN HỆ THỰC THỂ CƠ SỞ DỮ LIỆU ECOHABIT (ERD OVERVIEW)                |
+========================================================================================+

    +-------------------+           +-----------------------+           +------------------+
    |       users       | 1-------* | trash_classifications | 1-------* |   ai_feedbacks   |
    | (PK: id, email)   |           | (PK: id, FK: user_id) |           | (PK: id, FKs)    |
    +-------------------+           +-----------------------+           +------------------+
      |       |       |
      | 1     | 1     | 1
      |       |       +---------------------------------------------+
      |       |                                                     |
      v *     v *                                                   v *
    +--------------------+       +-------------------+       +----------------------+
    | point_transactions |       |    redemptions    | *---1 |       rewards        |
    | (PK: id, points)   |       | (PK: id, voucher) |       | (PK: id, stock, cost)|
    +--------------------+       +-------------------+       +----------------------+
              ^                                                         | 1
              | áp dụng quy tắc                                         |
              | 1                                                       v *
    +--------------------+                                   +----------------------+
    |    point_rules     |                                   | reward_pickup_options|
    +--------------------+                                   +----------------------+
      | 1
      |
      v 1
    +--------------------+ 1-------* +--------------------+ 1-------* +--------------------+
    |  partner_profiles  |           |     locations      |           | accepted_waste_types|
    +--------------------+           +--------------------+           +--------------------+
                                               | 1
                                               |
                                               v *
    +--------------------+           +--------------------+
    |    user_badges     | *-------1 |dropoff_transactions|
    | (PK: id, awarded)  |           | (PK: id, kg, điểm) |
    +--------------------+           +--------------------+
      * |
        | 1
    +--------------------+           +--------------------+ 1-------* +--------------------+
    |       badges       |           |   quiz_attempts    |           |quiz_attempt_answers|
    +--------------------+           +--------------------+           +--------------------+
                                               ^ 1
                                               |
                                     +--------------------+ 1-------* +--------------------+
                                     |   quiz_questions   |           |    quiz_options    |
                                     +--------------------+           +--------------------+`
  },

  tables: [
    {
      name: 'users',
      description: 'Lưu trữ thông tin tài khoản người dùng, vai trò phân quyền và số dư điểm tích lũy.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh người dùng (UUID v4)'],
        ['email', 'VARCHAR(255)', 'UNIQUE, NOT NULL', 'Địa chỉ email duy nhất dùng để đăng nhập'],
        ['password_hash', 'VARCHAR(255)', 'NOT NULL', 'Mật khẩu đã được băm an toàn bằng thuật toán bcrypt'],
        ['full_name', 'VARCHAR(100)', 'NOT NULL', 'Họ và tên đầy đủ của người dùng'],
        ['avatar_url', 'TEXT', 'NULL', 'Đường dẫn ảnh đại diện lưu trữ trên Cloudinary CDN'],
        ['date_of_birth', 'DATE', 'NULL', 'Ngày tháng năm sinh của người dùng'],
        ['role', 'ENUM', 'DEFAULT "USER"', 'Vai trò người dùng: USER, PARTNER, ADMIN'],
        ['status', 'ENUM', 'DEFAULT "ACTIVE"', 'Trạng thái tài khoản: ACTIVE, INACTIVE, LOCKED'],
        ['points_balance', 'INT', 'DEFAULT 0', 'Số dư điểm thưởng hiện tại khả dụng để đổi quà'],
        ['locked_reason', 'TEXT', 'NULL', 'Lý do tài khoản bị khóa (nếu vi phạm gian lận)'],
        ['locked_at', 'TIMESTAMP', 'NULL', 'Thời điểm tài khoản bị khóa'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm tạo tài khoản'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật thông tin gần nhất']
      ]
    },
    {
      name: 'trash_classifications',
      description: 'Lưu trữ lịch sử các lần chụp ảnh phân loại rác bằng mô hình AI YOLOv8s.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh lượt phân loại'],
        ['user_id', 'UUID', 'FK (users.id), NOT NULL', 'Người dùng thực hiện chụp ảnh phân loại rác'],
        ['image_url', 'TEXT', 'NOT NULL', 'Đường dẫn ảnh gốc chụp rác lưu trên Cloudinary'],
        ['predicted_label', 'VARCHAR(100)', 'NOT NULL', 'Tên nhãn do mô hình AI dự đoán (battery, plastic...)'],
        ['predicted_waste_type', 'ENUM', 'NULL', 'Nhóm rác: RECYCLABLE, ORGANIC, OTHER, HAZARDOUS'],
        ['confidence', 'FLOAT8', 'NULL', 'Độ tin cậy của mô hình (từ 0.0 đến 1.0)'],
        ['suggested_bin', 'ENUM', 'NULL', 'Gợi ý thùng rác: BIN, COLLECTION_POINT, CENTER'],
        ['status', 'ENUM', 'DEFAULT "SUCCESS"', 'Trạng thái phân loại: SUCCESS, FAILED, UNDER_REVIEW'],
        ['model_name', 'VARCHAR(100)', 'DEFAULT "YOLOv8"', 'Tên kiến trúc mô hình học sâu sử dụng'],
        ['model_version', 'VARCHAR(50)', 'DEFAULT "best1"', 'Phiên bản trọng số mô hình đã huấn luyện'],
        ['result_json', 'JSONB', 'NULL', 'Toàn bộ danh sách vật thể, bounding boxes dạng thô'],
        ['reviewed_by_id', 'UUID', 'FK (users.id), NULL', 'Quản trị viên đã kiểm duyệt nhãn này'],
        ['reviewed_at', 'TIMESTAMP', 'NULL', 'Thời điểm Quản trị viên duyệt kết quả'],
        ['review_note', 'TEXT', 'NULL', 'Ghi chú đánh giá của Quản trị viên'],
        ['corrected_label', 'VARCHAR(100)', 'NULL', 'Nhãn chính xác sau khi được Quản trị viên hiệu chỉnh'],
        ['corrected_waste_type', 'ENUM', 'NULL', 'Nhóm rác chuẩn xác sau khi hiệu chỉnh'],
        ['corrected_bin', 'ENUM', 'NULL', 'Gợi ý thùng rác chuẩn sau khi hiệu chỉnh'],
        ['corrected_bounding_box', 'JSONB', 'NULL', 'Tọa độ hộp bao chuẩn sau khi căn chỉnh thủ công'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm thực hiện scan rác'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật bản ghi']
      ]
    },
    {
      name: 'ai_feedbacks',
      description: 'Ghi nhận phản hồi khiếu nại của người dùng khi AI nhận diện chưa chính xác (Active Learning).',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh phản hồi khiếu nại'],
        ['classification_id', 'UUID', 'FK (trash_classifications.id), NOT NULL', 'Lượt phân loại bị người dùng khiếu nại'],
        ['user_id', 'UUID', 'FK (users.id), NOT NULL', 'Người dùng gửi phản hồi'],
        ['suggested_label', 'VARCHAR(100)', 'NOT NULL', 'Nhãn đúng theo quan sát thực tế của người dùng'],
        ['user_notes', 'TEXT', 'NULL', 'Ghi chú mô tả thêm về đặc điểm của vật thể rác'],
        ['status', 'ENUM', 'DEFAULT "PENDING"', 'Trạng thái duyệt: PENDING, APPROVED, REJECTED'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm gửi phản hồi'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm xử lý phản hồi']
      ]
    },
    {
      name: 'point_rules',
      description: 'Lưu cấu hình động các quy tắc tính điểm thưởng cho các hành động xanh trong hệ thống.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh quy tắc điểm'],
        ['code', 'VARCHAR(50)', 'UNIQUE, NOT NULL', 'Mã duy nhất của quy tắc (ví dụ: SCAN_RECYCLABLE)'],
        ['name', 'VARCHAR(100)', 'NOT NULL', 'Tên mô tả ngắn gọn quy tắc'],
        ['description', 'TEXT', 'NULL', 'Mô tả chi tiết điều kiện kích hoạt cộng điểm'],
        ['event_type', 'ENUM', 'NOT NULL', 'Loại sự kiện: SCAN_TRASH, QUIZ_CORRECT, DROPOFF, STREAK'],
        ['points', 'INT', 'NOT NULL', 'Số điểm thưởng được cộng (hoặc trừ nếu giá trị âm)'],
        ['is_active', 'BOOLEAN', 'DEFAULT TRUE', 'Cờ bật/tắt kích hoạt quy tắc điểm'],
        ['created_by', 'UUID', 'FK (users.id), NULL', 'Quản trị viên thiết lập quy tắc'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm tạo quy tắc'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'point_transactions',
      description: 'Lưu trữ chi tiết toàn bộ lịch sử biến động số dư điểm thưởng của người dùng (Sổ cái điểm).',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính giao dịch điểm'],
        ['user_id', 'UUID', 'FK (users.id), NOT NULL', 'Người dùng sở hữu giao dịch biến động điểm'],
        ['type', 'ENUM', 'NOT NULL', 'Loại biến động: EARNED (Cộng điểm), SPENT (Đổi quà)'],
        ['points', 'INT', 'NOT NULL', 'Số điểm biến động (+10, -300...)'],
        ['balance_after', 'INT', 'NOT NULL', 'Số dư điểm của người dùng ngay sau giao dịch'],
        ['reason_code', 'VARCHAR(50)', 'NULL', 'Mã lý do phát sinh (SCAN_SUCCESS, REDEMPTION...)'],
        ['source_type', 'ENUM', 'NULL', 'Nguồn gốc: CLASSIFICATION, QUIZ, DROPOFF, REWARD'],
        ['source_id', 'VARCHAR(255)', 'NULL', 'ID của thực thể gốc liên kết giao dịch này'],
        ['note', 'TEXT', 'NULL', 'Ghi chú mô tả thêm'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm phát sinh giao dịch']
      ]
    },
    {
      name: 'rewards',
      description: 'Lưu trữ thông tin danh mục quà tặng, mã voucher và số lượng tồn kho.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh phần quà'],
        ['name', 'TEXT', 'NOT NULL', 'Tên phần quà hoặc mã giảm giá (voucher)'],
        ['description', 'TEXT', 'NULL', 'Mô tả chi tiết và điều kiện áp dụng quà tặng'],
        ['thumbnail_url', 'TEXT', 'NULL', 'Hình ảnh minh họa quà tặng trên Cloudinary'],
        ['points_cost', 'INT', 'NOT NULL', 'Số điểm thưởng cần tích lũy để đổi quà'],
        ['stock', 'INT', 'DEFAULT 0', 'Số lượng quà tặng còn lại trong kho'],
        ['status', 'ENUM', 'DEFAULT "ACTIVE"', 'Trạng thái quà: ACTIVE, INACTIVE, OUT_OF_STOCK'],
        ['partner_profile_id', 'UUID', 'FK (partner_profiles.id), NULL', 'Doanh nghiệp đối tác tài trợ phần quà'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm đăng tải phần quà'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'redemptions',
      description: 'Lưu lịch sử người dùng đổi điểm lấy quà tặng và thông tin mã voucher phát hành.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh lượt đổi quà'],
        ['user_id', 'UUID', 'FK (users.id), NOT NULL', 'Người dùng thực hiện đổi quà'],
        ['reward_id', 'UUID', 'FK (rewards.id), NOT NULL', 'Phần quà người dùng đã đổi'],
        ['points_spent', 'INT', 'NOT NULL', 'Số điểm thực tế đã bị trừ trong giao dịch'],
        ['status', 'ENUM', 'DEFAULT "ISSUED"', 'Trạng thái voucher: ISSUED, USED, EXPIRED, CANCELLED'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm đổi quà thành công'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật trạng thái']
      ]
    },
    {
      name: 'reward_pickup_options',
      description: 'Lưu các địa điểm và phương thức nhận quà thực tế dành cho phần quà vật lý.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh tùy chọn nhận quà'],
        ['reward_id', 'UUID', 'FK (rewards.id), NOT NULL', 'Phần quà áp dụng tùy chọn này'],
        ['location_id', 'UUID', 'FK (locations.id), NULL', 'Địa điểm nhận quà trực tiếp'],
        ['pickup_instruction', 'TEXT', 'NULL', 'Hướng dẫn chi tiết cách thức nhận quà'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm tạo'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'locations',
      description: 'Lưu trữ thông tin tọa độ địa lý các điểm thu gom rác tái chế, thùng rác thông minh.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh địa điểm'],
        ['name', 'TEXT', 'NOT NULL', 'Tên gọi của điểm thu gom rác'],
        ['address', 'TEXT', 'NOT NULL', 'Địa chỉ chi tiết (số nhà, đường, quận, thành phố)'],
        ['contact_phone', 'VARCHAR(20)', 'NULL', 'Số điện thoại liên hệ của trạm thu gom'],
        ['latitude', 'FLOAT8', 'NOT NULL', 'Vĩ độ địa lý (GPS Latitude)'],
        ['longitude', 'FLOAT8', 'NOT NULL', 'Kinh độ địa lý (GPS Longitude)'],
        ['status', 'ENUM', 'DEFAULT "ACTIVE"', 'Trạng thái hoạt động: ACTIVE, INACTIVE, TEMPORARY_CLOSED'],
        ['avatar_url', 'TEXT', 'NULL', 'Ảnh chụp thực tế của trạm thu gom'],
        ['created_by', 'UUID', 'FK (users.id), NULL', 'Người tạo bản ghi địa điểm này'],
        ['verified_by', 'UUID', 'FK (users.id), NULL', 'Quản trị viên xác thực tính chính xác của trạm'],
        ['partner_profile_id', 'UUID', 'FK (partner_profiles.id), NULL', 'Đơn vị đối tác quản lý trực tiếp điểm này'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm tạo điểm thu gom'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'accepted_waste_types',
      description: 'Lưu các danh mục loại rác tiếp nhận thu gom tại từng địa điểm cụ thể.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh danh mục tiếp nhận'],
        ['location_id', 'UUID', 'FK (locations.id), NOT NULL', 'Điểm thu gom áp dụng danh mục'],
        ['waste_type', 'VARCHAR(100)', 'NOT NULL', 'Tên loại rác tiếp nhận (PIN, NHỰA, GIẤY, KIM LOẠI)'],
        ['unit_rate_points', 'INT', 'DEFAULT 10', 'Số điểm thưởng quy đổi trên mỗi kg rác tiếp nhận'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm tạo bản ghi'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'dropoff_transactions',
      description: 'Lưu các giao dịch người dân đem rác tái chế nộp trực tiếp tại trạm đối tác.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính định danh giao dịch nộp rác'],
        ['user_id', 'UUID', 'FK (users.id), NOT NULL', 'Người dân mang rác đến nộp'],
        ['location_id', 'UUID', 'FK (locations.id), NOT NULL', 'Điểm thu gom tiếp nhận rác'],
        ['accepted_waste_type_id', 'UUID', 'FK (accepted_waste_types.id), NULL', 'Loại rác nộp'],
        ['verified_by', 'UUID', 'FK (users.id), NULL', 'Nhân viên đối tác xác nhận cân rác'],
        ['quantity_value', 'FLOAT8', 'NOT NULL', 'Khối lượng thực tế đo được (kg)'],
        ['quantity_unit', 'TEXT', 'DEFAULT "KG"', 'Đơn vị đo lường (KG, CÁI)'],
        ['user_latitude', 'FLOAT8', 'NULL', 'Tọa độ GPS người dùng lúc tạo mã nộp rác'],
        ['user_longitude', 'FLOAT8', 'NULL', 'Kinh độ GPS người dùng lúc tạo mã'],
        ['distance_km', 'FLOAT8', 'NULL', 'Khoảng cách giữa vị trí user và trạm nộp rác (km)'],
        ['points_awarded', 'INT', 'NOT NULL', 'Tổng số điểm thưởng được cấp cho giao dịch'],
        ['status', 'ENUM', 'DEFAULT "CONFIRMED"', 'Trạng thái: PENDING, CONFIRMED, REJECTED'],
        ['rejection_reason', 'TEXT', 'NULL', 'Lý do từ chối tiếp nhận (nếu có)'],
        ['confirmed_at', 'TIMESTAMP', 'NULL', 'Thời điểm đối tác xác nhận cân rác thành công'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm khởi tạo phiên nộp rác'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'partner_profiles',
      description: 'Lưu thông tin hồ sơ doanh nghiệp và tổ chức đối tác thu gom / tài trợ quà.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính hồ sơ đối tác'],
        ['user_id', 'UUID', 'FK (users.id), UNIQUE, NOT NULL', 'Tài khoản người dùng đại diện đối tác'],
        ['organization_name', 'TEXT', 'NOT NULL', 'Tên doanh nghiệp, tổ chức hoặc hợp tác xã'],
        ['organization_type', 'TEXT', 'NULL', 'Loại hình: DOANH NGHIỆP, CƠ SỞ THU GOM, TRƯỜNG HỌC'],
        ['contact_name', 'TEXT', 'NULL', 'Tên người liên hệ đại diện'],
        ['contact_phone', 'TEXT', 'NULL', 'Số điện thoại đại diện'],
        ['contact_email', 'TEXT', 'NULL', 'Email liên hệ chính thức'],
        ['tax_code', 'TEXT', 'NULL', 'Mã số thuế doanh nghiệp'],
        ['business_license_url', 'TEXT', 'NULL', 'Đường dẫn ảnh giấy phép đăng ký kinh doanh'],
        ['address', 'TEXT', 'NULL', 'Địa chỉ trụ sở chính'],
        ['approval_status', 'ENUM', 'DEFAULT "PENDING"', 'Trạng thái duyệt: PENDING, APPROVED, REJECTED'],
        ['auto_confirm_checkin', 'BOOLEAN', 'DEFAULT FALSE', 'Cờ cho phép tự động duyệt nộp rác'],
        ['approved_by', 'UUID', 'NULL', 'ID của Admin phê duyệt hồ sơ đối tác'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm đăng ký hồ sơ đối tác'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'badges',
      description: 'Lưu trữ thông tin danh mục huy hiệu danh dự môi trường.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính huy hiệu'],
        ['code', 'VARCHAR(100)', 'UNIQUE, NOT NULL', 'Mã định danh huy hiệu (ví dụ: RECYCLER_MASTER)'],
        ['name', 'VARCHAR(200)', 'NOT NULL', 'Tên huy hiệu (Hiệp Sĩ Sống Xanh, Dũng Sĩ Diệt Nhựa)'],
        ['description', 'TEXT', 'NOT NULL', 'Mô tả tiêu chuẩn và ý nghĩa của huy hiệu'],
        ['icon', 'VARCHAR(255)', 'NULL', 'Tên icon hoặc đường dẫn ảnh huy hiệu'],
        ['condition_type', 'ENUM', 'NOT NULL', 'Loại điều kiện: TOTAL_SCANS, STREAK_DAYS, TOTAL_POINTS'],
        ['threshold', 'INT', 'DEFAULT 1', 'Ngưỡng giá trị hành động cần đạt để mở khóa'],
        ['is_active', 'BOOLEAN', 'DEFAULT TRUE', 'Cờ kích hoạt huy hiệu'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm tạo'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật']
      ]
    },
    {
      name: 'user_badges',
      description: 'Bảng nối lưu các huy hiệu mà từng người dùng đã chinh phục thành công.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính bản ghi nhận huy hiệu'],
        ['user_id', 'UUID', 'FK (users.id), NOT NULL', 'Người dùng được trao tặng huy hiệu'],
        ['badge_id', 'UUID', 'FK (badges.id), NOT NULL', 'Huy hiệu tương ứng được trao'],
        ['awarded_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm người dùng đạt được huy hiệu']
      ]
    },
    {
      name: 'fraud_flags',
      description: 'Lưu trữ các cờ cảnh báo nghi vấn gian lận phát hiện bởi hệ thống Anti-Fraud.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính cờ gian lận'],
        ['user_id', 'UUID', 'FK (users.id), NULL', 'Người dùng có hành vi bị nghi vấn gian lận'],
        ['source_type', 'ENUM', 'NOT NULL', 'Nguồn nghi vấn: CLASSIFICATION, DROPOFF, QUIZ'],
        ['source_id', 'VARCHAR(255)', 'NULL', 'ID bản ghi phát sinh nghi vấn'],
        ['flag_code', 'VARCHAR(100)', 'NOT NULL', 'Mã cảnh báo (SPAM_SCAN, CHECKIN_TOO_FAR)'],
        ['description', 'TEXT', 'NOT NULL', 'Mô tả chi tiết hành vi và dấu hiệu bất thường'],
        ['severity', 'ENUM', 'NOT NULL', 'Mức độ nghiêm trọng: LOW, MEDIUM, HIGH, CRITICAL'],
        ['status', 'ENUM', 'DEFAULT "OPEN"', 'Trạng thái xử lý cờ: OPEN, INVESTIGATING, RESOLVED, DISMISSED'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm hệ thống gắn cờ'],
        ['updated_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm cập nhật trạng thái']
      ]
    },
    {
      name: 'admin_audit_logs',
      description: 'Lưu vết lịch sử toàn bộ các thao tác nhạy cảm của Quản trị viên trên Web Admin.',
      columns: [
        ['id', 'UUID', 'PK', 'Khóa chính nhật ký kiểm toán'],
        ['admin_id', 'UUID', 'NOT NULL', 'ID của Quản trị viên thực hiện thao tác'],
        ['admin_email', 'VARCHAR(255)', 'NOT NULL', 'Email của Quản trị viên'],
        ['target_user_id', 'UUID', 'NULL', 'ID của người dùng bị tác động (nếu có)'],
        ['action', 'ENUM', 'NOT NULL', 'Hành động kiểm toán: LOCK_USER, ADJUST_POINTS, REVIEW_FEEDBACK...'],
        ['metadata', 'JSONB', 'NULL', 'Chi tiết thay đổi dữ liệu trước và sau thao tác'],
        ['created_at', 'TIMESTAMP', 'DEFAULT NOW()', 'Thời điểm thực thi thao tác']
      ]
    }
  ],

  jsonbStrategy: `Chiến lược Thiết kế Lưu trữ Bán cấu trúc JSONB trong PostgreSQL:
Hệ thống EcoHabit áp dụng mô hình lưu trữ Lai (Hybrid Relational & Semi-structured Storage). Các trường dữ liệu tài chính, người dùng và quan hệ nghiệp vụ được mô hình hóa nghiêm ngặt dạng bảng quan hệ chuẩn 3NF. Đồng thời, cột result_json trong bảng trash_classifications và metadata trong admin_audit_logs được cấu hình kiểu dữ liệu JSONB của PostgreSQL.

Lý do lựa chọn JSONB:
1. Độ linh hoạt cao đối với kết quả suy luận AI: Một ảnh rác thải ngoài đời thực có thể chứa đồng thời nhiều vật thể (ví dụ: vừa có chai nhựa, vừa có vỏ lon nhôm và bọc nilon). Mỗi vật thể đi kèm bounding box [x_min, y_min, x_max, y_max], nhãn và điểm tin cậy riêng biệt. Việc lưu trữ dưới dạng JSONB cho phép cấu trúc dữ liệu mở rộng tự nhiên mà không cần tạo thêm các bảng phụ phức tạp.
2. Hiệu năng truy vấn vượt trội với GIN Index: PostgreSQL phân tích cú pháp JSONB thành cấu trúc nhị phân đã biên dịch, hỗ trợ tạo chỉ mục GIN (Generalized Inverted Index). Điều này cho phép Backend truy vấn nhanh các lượt phân loại theo nhãn rác hoặc độ tin cậy nằm sâu bên trong JSON với toán tử @> và ?| mà vẫn đạt tốc độ tương đương cột quan hệ thông thường.
3. Bảo toàn nguyên vẹn dữ liệu thô phục vụ Active Learning: Giúp lưu trữ toàn bộ phản hồi từ AI Microservice nguyên bản để các kỹ sư AI sau này có thể phân tích độ lệch phân phối (Data Drift) và trích xuất dữ liệu huấn luyện mà không làm thất thoát bất kỳ trường thông tin nào.`
};

