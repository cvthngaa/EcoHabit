// tools/srs_data/part3_architecture.js
// Phần 3: Thiết kế Kiến trúc Client-Server (Client-Server Architectural Design) & Sơ đồ Tuần tự Chi tiết (Sequence Diagrams)

module.exports = {
  architectureOverview: `Hệ thống EcoHabit được thiết kế theo mô hình Kiến trúc 4 tầng hướng dịch vụ phân tán (4-Tier Microservice-oriented Architecture). Kiến trúc này tách biệt triệt để tầng hiển thị giao diện người dùng, tầng xử lý nghiệp vụ trung tâm, tầng suy luận trí tuệ nhân tạo chuyên sâu và tầng lưu trữ dữ liệu bền vững.

Lợi ích cốt lõi của kiến trúc phân tầng:
1. Phân tách trách nhiệm (Separation of Concerns): Core Backend tập trung xử lý logic nghiệp vụ, giao dịch tài chính/điểm thưởng ACID, trong khi AI Microservice chuyên biệt hóa cho việc nạp tensor, chạy mạng nơ-ron tích chập và suy luận đồ họa nặng.
2. Khả năng mở rộng độc lập (Independent Scalability): Phân hệ AI suy luận đòi hỏi tài nguyên tính toán cao (GPU/CPU) có thể nhân bản thêm nhiều replica đằng sau bộ cân bằng tải (Load Balancer) mà không ảnh hưởng tới Core Backend API.
3. Độ tin cậy và Khả năng chịu lỗi cục bộ (Fault Isolation): Sự cố tạm thời hoặc độ trễ phát sinh bên phía AI Inference không làm sập máy chủ quản lý người dùng, giao dịch đổi điểm hay bản đồ điểm thu gom.`,

  architectureDiagram: {
    title: 'Sơ đồ Kiến trúc 4 Tầng Hệ thống EcoHabit',
    caption: 'Hình 3.1: Mô hình kiến trúc 4 tầng hướng dịch vụ phân tán của nền tảng EcoHabit',
    mermaid: `flowchart TB
  subgraph TIER1["TẦNG 1: PRESENTATION TIER (CLIENT APPS)"]
    M["Mobile App (React Native Expo SDK 52 / NativeWind)"]
    W["Web Admin & Partner Portal (React 18 / Vite / Tailwind)"]
  end

  subgraph TIER2["TẦNG 2: CORE BACKEND TIER (NESTJS API GATEWAY)"]
    GW["NestJS API Gateway & HTTP Dispatcher (:3000)"]
    subgraph MODULES["17 Core Business Modules"]
      M_AUTH["AuthModule (JWT/bcrypt)"]
      M_AI["AiModule (Inference Proxy)"]
      M_PTS["PointsModule (Rules Engine)"]
      M_REW["RewardsModule (Pessimistic Lock)"]
      M_LOC["Locations & DropoffModule"]
      M_QUIZ["QuizModule (GenAI)"]
      M_ADM["Admin & AuditModule"]
    end
    GW --> MODULES
  end

  subgraph TIER3["TẦNG 3: AI INFERENCE MICROSERVICE (FASTAPI)"]
    FA["FastAPI App (:8000)"]
    YOLO["Ultralytics YOLOv8s Model (best1.pt)"]
    CV["OpenCV & Pillow Preprocessing Pipeline"]
    FA --> CV --> YOLO
  end

  subgraph TIER4["TẦNG 4: PERSISTENCE & CLOUD SERVICES"]
    DB[("PostgreSQL 15 (25 Relational Tables & JSONB)")]
    REDIS[("Redis 7 (Session, Cache & Anti-Replay)")]
    CDN["Cloudinary Media CDN (Secure Image Storage)"]
    MAP["OpenStreetMap / Nominatim Geocoding API"]
  end

  M & W -->|HTTPS / REST API / JSON| GW
  M_AI -->|HTTP POST /predict multipart| FA
  MODULES -->|TypeORM Connection Pool| DB
  MODULES -->|ioredis Connection| REDIS
  MODULES -->|REST SDK| CDN
  M_LOC -->|Geo Search| MAP`,
    ascii: `+========================================================================================+
|                    KIẾN TRÚC 4 TẦNG HỆ THỐNG ECOHABIT (4-TIER ARCHITECTURE)            |
+========================================================================================+

 [ TẦNG 1: PRESENTATION TIER ]
   +-------------------------------------------+  +-------------------------------------+
   | Mobile App (React Native Expo SDK 52)     |  | Web Admin Dashboard (React 18/Vite) |
   | - Dành cho Citizen User & Partner Scanner |  | - Dành cho Admin & Partner Portal   |
   +-------------------------------------------+  +-------------------------------------+
                         |                                           |
                         +---------------------+---------------------+
                                               | HTTPS / TLS 1.3 / REST API / JSON
                                               v
 [ TẦNG 2: CORE BACKEND TIER - NESTJS V10 API GATEWAY (:3000) ]
   +------------------------------------------------------------------------------------+
   | Global Pipes (class-validator) | Guards (JWT, Roles) | Throttler | Interceptors    |
   +------------------------------------------------------------------------------------+
   | 17 Nghiệp vụ Modules:                                                              |
   | [Auth]  [Users]  [Ai]  [Points]  [Rewards]  [Locations]  [Dropoff]  [Quiz]  [Badges]   |
   | [Leaderboard]  [Partners]  [Fraud]  [Audit]  [Dashboard]  [Uploads]  [Health]          |
   +------------------------------------------------------------------------------------+
          |                              |                          |
          | HTTP POST /predict           | TypeORM Pool             | ioredis (6379)
          v                              v                          v
 [ TẦNG 3: AI SERVICE ]        [ TẦNG 4: DATA & CLOUD SERVICES ]
   +-----------------------+     +-----------------------+  +---------------------------+
   | FastAPI Microservice  |     | PostgreSQL 15 RDBMS   |  | Redis In-Memory Cache     |
   | - Python 3.11 (:8000) |     | - 25 Bảng thực thể 3NF|  | - Session, Rate limiting  |
   | - Ultralytics YOLOv8s |     | - Cột JSONB kết quả   |  | - Khóa Anti-Replay QR     |
   | - best1.pt (mAP 81.4%)|     +-----------------------+  +---------------------------+
   +-----------------------+                 |                          |
                                             v                          v
                                 +-----------------------+  +---------------------------+
                                 | Cloudinary Media CDN  |  | OpenStreetMap / Nominatim |
                                 | - Lưu trữ ảnh rác     |  | - Bản đồ trạm thu gom GPS |
                                 +-----------------------+  +---------------------------+`
  },

  tiers: [
    {
      name: 'Tầng 1: Presentation Tier (Client Layer)',
      components: [
        'Mobile Application: Xây dựng bằng React Native Expo SDK 52, TypeScript, NativeWind (TailwindCSS), React Navigation. Chạy đồng thời trên nền tảng Android (8.0+) và iOS (13+). Phục vụ cho Người dân cá nhân (Citizen) và Nhân viên điểm thu gom (Partner Scanner).',
        'Web Admin & Partner Portal: Xây dựng bằng React 18, Vite, TypeScript, TailwindCSS, React Query và Chart.js. Cung cấp bảng điều khiển quản trị toàn diện cho Ban quản trị hệ thống và đối tác doanh nghiệp.'
      ]
    },
    {
      name: 'Tầng 2: Core Backend Tier (API Gateway & Business Logic)',
      components: [
        'NestJS Framework v10: Đóng vai trò API Gateway tiếp nhận toàn bộ các yêu cầu từ Client, thực hiện định tuyến, xác thực bảo mật, điều phối nghiệp vụ và giao tiếp nội bộ với AI Microservice.',
        'Architecture Components: Gồm 17 Modules nghiệp vụ khép kín (Auth, Users, Ai, Points, Rewards, Locations, Dropoffs, Quiz, Badges, Leaderboard, Partners, Fraud, Audit, Dashboard...).',
        'Cross-cutting Concerns: Global Validation Pipe (class-validator, DTO), JwtAuthGuard, RolesGuard, Rate Limiting Throttler, Interceptors chuẩn hóa dữ liệu đầu ra và Filters bắt lỗi toàn cục.'
      ]
    },
    {
      name: 'Tầng 3: AI Inference Microservice Tier (Deep Learning Engine)',
      components: [
        'FastAPI Python Framework: Microservice hiệu năng cao viết bằng Python 3.11, xử lý bất đồng bộ (Asynchronous I/O), cung cấp các endpoint suy luận chuyên trách (/predict, /predict-url, /health).',
        'Model Engine: Sử dụng framework PyTorch và thư viện Ultralytics YOLOv8s. Trọng số mô hình best1.pt đã được huấn luyện qua 50 epochs trên tập dữ liệu rác thực tế (đạt mAP@50 81.38%).',
        'Image Processing Pipeline: Tiền xử lý ảnh qua OpenCV và Pillow, chuẩn hóa kích thước đầu vào 640x640, lọc ngưỡng tin cậy tối ưu (confidence threshold = 0.45) và xuất tọa độ Bounding Box chuẩn hóa dạng [x_min, y_min, x_max, y_max].'
      ]
    },
    {
      name: 'Tầng 4: Persistence & Cloud Services Tier (Data & External Services)',
      components: [
        'PostgreSQL Database v15: Hệ quản trị cơ sở dữ liệu quan hệ mạnh mẽ, đảm bảo tính toàn vẹn giao dịch ACID, lưu trữ cấu trúc 25 bảng thực thể và hỗ trợ trường dữ liệu JSONB bán cấu trúc cho metadata AI.',
        'Redis In-Memory Cache: Lưu đệm phiên làm việc (Session cache), cấu hình quy tắc điểm, bảng xếp hạng (Leaderboard sorted sets) và giới hạn tần suất truy cập (Rate limiting counters).',
        'Cloudinary Media CDN: Dịch vụ đám mây lưu trữ, tối ưu hóa và phân phối ảnh rác thải, ảnh đại diện và banner quà tặng qua đường truyền CDN bảo mật cao.',
        'External Map Services: Tích hợp OpenStreetMap và Nominatim Geocoding API phục vụ hiển thị bản đồ trạm rác và dẫn đường tối ưu.'
      ]
    }
  ],

  apiSpecifications: {
    headers: ['Method', 'Endpoint', 'Phân hệ', 'Quyền (Auth)', 'Mô tả tóm tắt'],
    rows: [
      ['POST', '/api/v1/auth/register', 'Auth', 'Public', 'Đăng ký tài khoản người dùng mới'],
      ['POST', '/api/v1/auth/login', 'Auth', 'Public', 'Đăng nhập lấy Access Token & Refresh Token'],
      ['POST', '/api/v1/auth/refresh', 'Auth', 'Public', 'Làm mới Access Token từ Refresh Token'],
      ['GET', '/api/v1/users/me', 'Users', 'USER', 'Lấy thông tin hồ sơ và số dư điểm người dùng'],
      ['PATCH', '/api/v1/users/profile', 'Users', 'USER', 'Cập nhật thông tin cá nhân và avatar'],
      ['POST', '/api/v1/trash-classifications/predict', 'AI', 'USER', 'Tải ảnh rác lên để AI nhận diện & cộng điểm'],
      ['GET', '/api/v1/trash-classifications/history', 'AI', 'USER', 'Xem lịch sử các lần phân loại rác cá nhân'],
      ['POST', '/api/v1/ai-feedbacks', 'AI Feedback', 'USER', 'Gửi phản hồi khiếu nại kết quả AI nhận diện sai'],
      ['GET', '/api/v1/points/balance', 'Points', 'USER', 'Tra cứu số dư điểm và lịch sử giao dịch điểm'],
      ['GET', '/api/v1/rewards', 'Rewards', 'Public', 'Lấy danh mục quà tặng và voucher đổi thưởng'],
      ['POST', '/api/v1/rewards/:id/redeem', 'Rewards', 'USER', 'Đổi điểm lấy mã voucher (khóa bi quan tồn kho)'],
      ['GET', '/api/v1/rewards/my-redemptions', 'Rewards', 'USER', 'Xem danh sách voucher đã đổi trong ví'],
      ['GET', '/api/v1/locations/nearby', 'Locations', 'Public', 'Tìm kiếm điểm thu gom rác xung quanh theo tọa độ GPS'],
      ['POST', '/api/v1/dropoff/create-session', 'Dropoff', 'USER', 'Tạo mã QR phiên nộp rác tại điểm thu gom'],
      ['POST', '/api/v1/dropoff/confirm', 'Dropoff', 'PARTNER', 'Đối tác quét QR, nhập khối lượng rác & xác nhận'],
      ['GET', '/api/v1/quiz/daily', 'Quiz', 'USER', 'Lấy bộ câu hỏi trắc nghiệm môi trường trong ngày'],
      ['POST', '/api/v1/quiz/submit', 'Quiz', 'USER', 'Nộp bài làm trắc nghiệm và nhận điểm thưởng'],
      ['GET', '/api/v1/leaderboard', 'Leaderboard', 'USER', 'Xem bảng xếp hạng cư dân xanh theo tuần/tháng'],
      ['GET', '/api/v1/badges/my-badges', 'Badges', 'USER', 'Xem danh sách danh hiệu môi trường đã đạt được'],
      ['GET', '/api/v1/admin/dashboard/stats', 'Admin', 'ADMIN', 'Thống kê tổng quan lượt quét, điểm, rác thu gom'],
      ['GET', '/api/v1/admin/ai-feedbacks', 'Admin', 'ADMIN', 'Lấy danh sách phản hồi sai nhãn AI chờ duyệt'],
      ['PATCH', '/api/v1/admin/ai-feedbacks/:id/review', 'Admin', 'ADMIN', 'Duyệt phản hồi, gắn nhãn chuẩn & lưu dataset'],
      ['GET/POST/PUT', '/api/v1/admin/point-rules', 'Admin', 'ADMIN', 'Quản lý động các quy tắc cộng điểm thưởng'],
      ['GET', '/api/v1/admin/audit-logs', 'Admin', 'ADMIN', 'Tra cứu nhật ký thao tác kiểm toán của hệ thống']
    ]
  },

  // 6 Detailed Sequence Diagrams
  sequenceDiagrams: [
    {
      id: 'Seq-01',
      title: 'Luồng Phân loại Rác Thông minh bằng AI qua Camera Di động',
      caption: 'Hình 3.2: Sơ đồ tuần tự quy trình Quét ảnh rác AI và Tích điểm',
      description: 'Mô tả quá trình từ khi người dùng chụp ảnh rác trên điện thoại, hệ thống lưu trữ ảnh lên Cloudinary CDN, gọi AI Microservice suy luận, lưu trữ CSDL PostgreSQL và trả về kết quả hướng dẫn phân loại cùng điểm thưởng.',
      mermaid: `sequenceDiagram
  autonumber
  actor U as Citizen User
  participant M as Mobile App (Expo)
  participant B as NestJS Gateway (:3000)
  participant C as Cloudinary CDN
  participant AI as FastAPI YOLOv8s (:8000)
  participant DB as PostgreSQL 15
  participant P as Points Engine

  U->>M: Mở Camera, chụp ảnh vật thể rác
  M->>B: POST /api/v1/trash-classifications/predict (Multipart)
  activate B
  B->>C: Tải luồng ảnh lưu trữ CDN
  C-->>B: Trả về secure_url & public_id
  B->>AI: POST /predict (chuyển tiếp ảnh)
  activate AI
  AI->>AI: Nạp ảnh vào YOLOv8s (best1.pt), inference conf=0.45
  AI-->>B: Trả về JSON { detections: [label, conf, bbox, bin] }
  deactivate AI
  B->>DB: INSERT INTO trash_classifications (image_url, result_json)
  B->>P: Kiểm tra Anti-Fraud (<=20 scan/ngày) & Tính điểm
  activate P
  P->>DB: UPDATE users SET points_balance += 10
  P->>DB: INSERT INTO point_transactions (+10 điểm)
  P-->>B: Xác nhận cộng điểm thành công
  deactivate P
  B-->>M: HTTP 200 { success: true, detections, pointsAwarded: 10 }
  deactivate B
  M-->>U: Hiển thị Hộp Bounding Box, Hướng dẫn thùng rác & Pháo hoa điểm`,
      ascii: `[Citizen User]      [Mobile App]     [NestJS Gateway]    [Cloudinary]     [FastAPI YOLOv8]   [PostgreSQL DB]
      |                  |                  |                  |                  |                 |
  1.  |--- Chụp ảnh ---->|                  |                  |                  |                 |
  2.  |                  |--- POST /predict>|                  |                  |                 |
  3.  |                  |    (Multipart)   |--- Upload ảnh -->|                  |                 |
  4.  |                  |                  |<-- secure_url ---|                  |                 |
  5.  |                  |                  |--- POST /predict (chuyển tiếp) ---->|                 |
  6.  |                  |                  |                  |   (YOLOv8s       |                 |
      |                  |                  |                  |    conf=0.45)    |                 |
  7.  |                  |                  |<-- Bounding Boxes, Nhãn, Thùng rác -|                 |
  8.  |                  |                  |--- INSERT trash_classifications --------------------->|
  9.  |                  |                  |--- Anti-Fraud check: Lượt scan <= 20? --------------->|
  10. |                  |                  |--- UPDATE points_balance += 10 & point_transactions ->|
  11. |                  |<-- HTTP 200 OK --|                  |                  |                 |
      |                  |    (detections, +10đ)               |                  |                 |
  12. |<-- Hiển thị box -|                  |                  |                  |                 |
      |    & thùng rác   |                  |                  |                  |                 |`
    },
    {
      id: 'Seq-02',
      title: 'Luồng Báo lỗi Sai nhãn & Vòng lặp Học Chủ động (Active Learning)',
      caption: 'Hình 3.3: Sơ đồ tuần tự quy trình phản hồi khiếu nại và gán nhãn lại Active Learning',
      description: 'Mô tả quy trình thu thập dữ liệu biên từ người dùng thực tế khi AI nhận diện chưa chính xác, đưa qua kênh kiểm duyệt của Quản trị viên để làm giàu tập dữ liệu huấn luyện cho mô hình.',
      mermaid: `sequenceDiagram
  autonumber
  actor U as Citizen User
  participant M as Mobile App
  participant B as NestJS Core Backend
  participant DB as PostgreSQL 15
  actor A as System Admin
  participant W as Web Admin Dashboard

  U->>M: Thấy AI nhận diện sai, nhấn "Báo kết quả sai"
  M->>M: Chọn nhãn đúng trong 9 nhãn & nhập lý do
  M->>B: POST /api/v1/ai-feedbacks { classificationId, suggestedLabel }
  activate B
  B->>DB: INSERT INTO ai_feedbacks (status = PENDING)
  B->>DB: UPDATE users SET points_balance += 2 (thưởng khuyến khích)
  B-->>M: HTTP 201 { message: "Cảm ơn đóng góp của bạn", reward: 2 }
  deactivate B
  M-->>U: Hiển thị lời cảm ơn & tặng 2 điểm
  Note over A,W: Quản trị viên tra soát định kỳ
  A->>W: Mở danh sách "Phản hồi AI chờ duyệt"
  W->>B: GET /api/v1/admin/ai-feedbacks?status=PENDING
  B->>DB: SELECT * FROM ai_feedbacks JOIN trash_classifications
  DB-->>B: Danh sách phản hồi & ảnh gốc
  B-->>W: Trả về danh sách phản hồi kèm ảnh phóng to
  W-->>A: Hiển thị ảnh, nhãn AI đoán vs nhãn User đề xuất
  A->>W: Chọn "Chấp thuận", tinh chỉnh Bounding Box & Bấm Duyệt
  W->>B: PATCH /api/v1/admin/ai-feedbacks/:id/review { status: APPROVED, correctedLabel }
  activate B
  B->>DB: UPDATE ai_feedbacks SET status = APPROVED
  B->>DB: UPDATE trash_classifications SET corrected_label, corrected_bounding_box
  B->>DB: INSERT INTO admin_audit_logs (action = REVIEW_FEEDBACK)
  B-->>W: HTTP 200 OK { message: "Đã duyệt và gắn nhãn chuẩn" }
  deactivate B
  W-->>A: Thông báo thành công, mẫu ảnh sẵn sàng xuất Dataset YOLOv8`,
      ascii: `[Citizen User]      [Mobile App]     [NestJS Backend]    [PostgreSQL DB]   [Web Admin]     [System Admin]
      |                  |                  |                   |               |                 |
  1.  |-- Báo sai nhãn ->|                  |                   |               |                 |
  2.  |                  |-- POST feedback >|                   |               |                 |
  3.  |                  |                  |-- INSERT PENDING->|               |                 |
  4.  |                  |<-- Thưởng 2đ ----|                   |               |                 |
  5.  |<-- Lời cảm ơn ---|                  |                   |               |                 |
      |                  |                  |                   |               |                 |
  6.  |                  |                  |                   |               |<-- Mở duyệt ----|
  7.  |                  |                  |                   |<-- SELECT ----|    feedbacks    |
  8.  |                  |                  |<-- Trả về ảnh ----|               |                 |
  9.  |                  |                  |    và nhãn đề xuất                |-- Hiển thị so ->|
  10. |                  |                  |                   |               |   sánh nhãn     |
  11. |                  |                  |<-- PATCH review APPROVED ---------|-- Duyệt & sửa --|
  12. |                  |                  |-- UPDATE corrected_label -------->|   bounding box  |
  13. |                  |                  |-- INSERT admin_audit_logs ------->|                 |
  14. |                  |                  |-- Trả về 200 OK ----------------->|-- Báo xong ---->|`
    },
    {
      id: 'Seq-03',
      title: 'Luồng Nộp Rác Tái chế tại Trạm qua Xác thực QR Code Đối tác',
      caption: 'Hình 3.4: Sơ đồ tuần tự quy trình nộp rác trạm với cơ chế chống Replay Attack',
      description: 'Mô tả quy trình giao dịch nộp rác thực tế ngoài đời thực giữa người dân và đại lý thu gom rác tái chế đối tác nhằm đảm bảo tính minh bạch và chống gian lận cấp điểm.',
      mermaid: `sequenceDiagram
  autonumber
  actor U as Citizen User
  participant MU as Mobile User App
  participant B as NestJS Gateway
  participant R as Redis (Cache)
  actor P as Dropoff Partner
  participant MP as Partner App Scanner
  participant DB as PostgreSQL 15

  U->>MU: Đến trạm, chọn trạm & Bấm "Tạo mã QR nộp rác"
  MU->>B: POST /api/v1/dropoff/create-session { locationId }
  activate B
  B->>B: Sinh Dynamic QR Token (HMAC-SHA256, TTL 15m)
  B-->>MU: Trả về qrToken kèm thời hạn hiệu lực
  deactivate B
  MU-->>U: Hiển thị mã QR động trên màn hình
  U->>P: Xuất trình mã QR cho nhân viên đối tác
  P->>MP: Mở Partner Scanner quét mã QR
  MP->>B: POST /api/v1/dropoff/verify-qr { qrToken, locationId }
  activate B
  B->>R: GET used_qr:{token_hash}
  alt Token đã được sử dụng
    R-->>B: Trả về "1" (Used)
    B-->>MP: HTTP 400 "Mã QR này đã được sử dụng rồi"
  else Token hợp lệ & chưa sử dụng
    B->>R: SET used_qr:{token_hash} = "1" EX 300 (Khóa Anti-Replay)
    B-->>MP: HTTP 200 { valid: true, user: { name, id } }
  end
  deactivate B
  MP-->>P: Hiển thị thông tin người nộp rác
  P->>MP: Đặt rác lên cân, nhập loại rác (Giấy) & 5.0 kg
  P->>MP: Nhấn "Xác nhận nộp rác"
  MP->>B: POST /api/v1/dropoff/confirm { qrToken, wasteType, weight: 5.0 }
  activate B
  Note over B,DB: Mở Database Transaction
  B->>DB: INSERT INTO dropoff_transactions (weight=5.0, status=CONFIRMED)
  B->>DB: UPDATE users SET points_balance += 100 (5kg * 20đ)
  B->>DB: INSERT INTO point_transactions (+100đ, source=DROPOFF)
  B->>DB: COMMIT TRANSACTION
  B-->>MU: Push Notification: "Bạn vừa được cộng 100 điểm nộp rác!"
  B-->>MP: HTTP 200 { success: true, pointsAwarded: 100 }
  deactivate B
  MP-->>P: Báo xác nhận thành công, in biên lai
  MU-->>U: Màn hình người dân nhảy số điểm +100`,
      ascii: `[Citizen User]   [User App]     [NestJS Backend]    [Redis Cache]   [Partner Scanner]  [Partner Actor]  [PostgreSQL]
      |              |                  |                  |                |                 |              |
  1.  |-- Tạo QR --->|                  |                  |                |                 |              |
  2.  |              |-- POST session ->|                  |                |                 |              |
  3.  |              |<-- Dynamic QR ---|                  |                |                 |              |
  4.  |<-- Hiện QR --|    (TTL 15m)     |                  |                |                 |              |
  5.  |======= Xuất trình QR ==========>|==================================>|                 |              |
  6.  |              |                  |                  |                |<-- Quét QR -----|              |
  7.  |              |                  |<-- POST verify-qr ----------------|                 |              |
  8.  |              |                  |-- Kiểm tra Replay? >|             |                 |              |
  9.  |              |                  |-- SET used_qr 5m -->|             |                 |              |
  10. |              |                  |-- HTTP 200 Hợp lệ --------------->|-- Hiện User --->|              |
  11. |              |                  |                  |                |<-- Cân 5kg -----|              |
  12. |              |                  |<-- POST confirm (5kg Giấy) -------|    & bấm xác nhận              |
  13. |              |                  |-- BEGIN TX: INSERT dropoff_transactions ----------------------->|
  14. |              |                  |-- UPDATE points_balance += 100 -------------------------------->|
  15. |              |                  |-- COMMIT TX --------------------------------------------------->|
  16. |              |<-- Push Notify --|                  |                |                 |              |
  17. |              |    cộng 100 điểm |                  |                |-- Biên lai ---->|              |
  18. |<-- +100 điểm-|                  |                  |                |    thành công   |              |`
    },
    {
      id: 'Seq-04',
      title: 'Luồng Đổi Điểm Thưởng An toàn Concurrency (Pessimistic Locking)',
      caption: 'Hình 3.5: Sơ đồ tuần tự cơ chế khóa dòng bi quan SELECT FOR UPDATE chống Race Condition',
      description: 'Mô tả cơ chế kiểm soát đồng thời đa luồng trong cơ sở dữ liệu quan hệ PostgreSQL khi nhiều người dùng cùng lúc bấm đổi một phần quà có số lượng tồn kho giới hạn (chống Race Condition).',
      mermaid: `sequenceDiagram
  autonumber
  actor U1 as User 1 (Đổi quà)
  actor U2 as User 2 (Đổi quà đồng thời)
  participant B as NestJS RewardsService
  participant DB as PostgreSQL 15 QueryRunner

  par Luồng User 1
    U1->>B: POST /api/v1/rewards/:id/redeem
    B->>DB: BEGIN TRANSACTION (Tx 1)
    B->>DB: SELECT * FROM rewards WHERE id = :id FOR UPDATE
    Note over DB: Tx 1 GIÀNH KHÓA DÒNG (Row-Level Lock)
  and Luồng User 2
    U2->>B: POST /api/v1/rewards/:id/redeem
    B->>DB: BEGIN TRANSACTION (Tx 2)
    B->>DB: SELECT * FROM rewards WHERE id = :id FOR UPDATE
    Note over DB: Tx 2 BỊ CHẶN XẾP HÀNG (Chờ Tx 1 giải phóng khóa)
  end

  Note over B,DB: Xử lý Luồng 1
  B->>DB: Kiểm tra: stock = 1 (>0) & points >= 300 (ĐỦ ĐIỀU KIỆN)
  B->>DB: UPDATE rewards SET stock = 0 WHERE id = :id
  B->>DB: UPDATE users SET points_balance -= 300
  B->>DB: INSERT INTO redemptions (voucher_code = "HIGHLANDS-992")
  B->>DB: INSERT INTO point_transactions (-300đ, REDEMPTION)
  B->>DB: COMMIT TRANSACTION (Tx 1)
  Note over DB: GIẢI PHÓNG KHÓA DÒNG CHO TX 2
  B-->>U1: HTTP 200 { voucher: "HIGHLANDS-992", message: "Đổi quà thành công" }

  Note over B,DB: Xử lý Luồng 2 (Sau khi Tx 1 nhả khóa)
  DB-->>B: Trả về bản ghi: stock = 0 (Đã bị Tx 1 trừ hết)
  B->>DB: Kiểm tra: stock == 0 (HẾT HÀNG)
  B->>DB: ROLLBACK TRANSACTION (Tx 2)
  B-->>U2: HTTP 400 Bad Request { error: "Rất tiếc, phần quà này vừa hết lượt đổi" }`,
      ascii: `[User 1]         [User 2]           [NestJS RewardsService]            [PostgreSQL Database]
   |                |                          |                                 |
1. |-- Đổi quà ---->|                          |-- BEGIN TX 1 ------------------>|
   |   (quà còn 1)  |                          |-- SELECT * FOR UPDATE --------->|
   |                |                          |   (Tx 1 giữ khóa dòng)          |
2. |                |-- Đổi quà đồng thời ---->|-- BEGIN TX 2 ------------------>|
   |                |   (cùng quà stock=1)     |-- SELECT * FOR UPDATE --------->| (Tx 2 bị block xếp hàng
   |                |                          |                                 |  chờ Tx 1 nhả khóa)
3. |                |                          |-- Kiểm tra: stock=1 > 0: OK --->|
4. |                |                          |-- UPDATE stock = 0 ------------>|
5. |                |                          |-- UPDATE user1 points -= 300 -->|
6. |                |                          |-- INSERT redemptions (mã mới) ->|
7. |                |                          |-- COMMIT TX 1 ----------------->| (Tx 1 kết thúc,
   |                |                          |                                 |  nhả khóa cho Tx 2)
8. |<-- Thành công -|                          |                                 |
   |    nhận mã voucher                        |                                 |
9. |                |                          |<-- Trả về dữ liệu cho Tx 2 -----|
   |                |                          |    (bản ghi có stock = 0)       |
10.|                |                          |-- Kiểm tra: stock = 0: HẾT HÀNG |
11.|                |                          |-- ROLLBACK TX 2 --------------->|
12.|                |<-- Báo lỗi hết quà ------|                                 |
   |                |    (Bảo vệ toàn vẹn kho) |                                 |`
    },
    {
      id: 'Seq-05',
      title: 'Luồng Đăng ký & Đăng nhập An toàn với Token Rotation (Access/Refresh Token)',
      caption: 'Hình 3.6: Sơ đồ tuần tự quy trình xác thực đa phương thức và làm mới Token',
      description: 'Mô tả chi tiết luồng mã hóa mật khẩu bcrypt, phát sinh cặp JSON Web Token, lưu băm Refresh Token vào CSDL và quy trình cấp phát lại Access Token khi hết hạn.',
      mermaid: `sequenceDiagram
  autonumber
  actor U as User Client
  participant B as NestJS AuthService
  participant BC as bcrypt Library
  participant R as Redis Session Store
  participant DB as PostgreSQL 15

  U->>B: POST /api/v1/auth/login { email, password }
  activate B
  B->>DB: SELECT * FROM users WHERE email = :email
  DB-->>B: Trả về User Record (kèm password_hash)
  B->>BC: bcrypt.compare(password, user.password_hash)
  BC-->>B: Mật khẩu chính xác (true)
  B->>B: Sinh Access Token (JWT, TTL 15m, payload: id, role, email)
  B->>B: Sinh Refresh Token (Crypto random UUID, TTL 7d)
  B->>R: SET refresh_token:{token} = userId EX 604800 (7 ngày)
  B-->>U: HTTP 200 { accessToken, refreshToken, user }
  deactivate B

  Note over U,B: Sau 15 phút, Access Token hết hạn
  U->>B: GET /api/v1/users/me (Gửi Access Token đã hết hạn)
  B-->>U: HTTP 401 Unauthorized (TokenExpiredError)
  U->>B: POST /api/v1/auth/refresh { refreshToken }
  activate B
  B->>R: GET refresh_token:{refreshToken}
  alt Token không tồn tại hoặc đã thu hồi
    R-->>B: null
    B-->>U: HTTP 401 Unauthorized "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại"
  else Token hợp lệ
    R-->>B: Trả về userId
    B->>R: DEL refresh_token:{old_token} (Xóa token cũ - Rotation)
    B->>B: Sinh cặp Access Token mới (15m) & Refresh Token mới (7d)
    B->>R: SET refresh_token:{new_token} = userId EX 604800
    B-->>U: HTTP 200 { accessToken: newAccess, refreshToken: newRefresh }
  end
  deactivate B`,
      ascii: `[User Client]          [NestJS AuthService]         [bcrypt]          [Redis Store]       [PostgreSQL DB]
      |                         |                      |                   |                     |
  1.  |-- POST /login --------->|                      |                   |                     |
  2.  |   (email, password)     |-- SELECT user by email --------------------------------------->|
  3.  |                         |<-- Trả về password_hash ---------------------------------------|
  4.  |                         |-- compare(pwd, hash)->|                  |                     |
  5.  |                         |<-- Mật khẩu đúng -----|                  |                     |
  6.  |                         |-- Sinh Access Token (15m)                |                     |
  7.  |                         |-- Sinh Refresh Token (7d)                |                     |
  8.  |                         |-- Lưu refresh_token:{uuid} = userId ---->|                     |
  9.  |<-- HTTP 200 OK ---------|   (hạn 7 ngày trong Redis)               |                     |
      |    (Access + Refresh)   |                      |                   |                     |
      |                         |                      |                   |                     |
  10. |== Sau 15 phút, Access Token hết hạn ===========|===================|=====================|
  11. |-- Gọi API kèm Token --->|                      |                   |                     |
  12. |<-- 401 TokenExpired ----|                      |                   |                     |
  13. |-- POST /refresh ------->|                      |                   |                     |
  14. |   (gửi RefreshToken)    |-- Tra cứu token trong Redis ------------>|                     |
  15. |                         |<-- Hợp lệ: trả về userId ----------------|                     |
  16. |                         |-- Xóa Refresh Token cũ (Token Rotation)->|                     |
  17. |                         |-- Lưu Refresh Token mới ----------------->|                     |
  18. |<-- Trả về cặp Token mới |                      |                   |                     |`
    },
    {
      id: 'Seq-06',
      title: 'Luồng Làm Daily Quiz & Tự động Cập nhật Chuỗi Ngày Xanh (Streak)',
      caption: 'Hình 3.7: Sơ đồ tuần tự quy trình trắc nghiệm môi trường và tích lũy Streak',
      description: 'Mô tả quy trình tải câu hỏi trắc nghiệm xanh, nộp bài kiểm tra đáp án tự động, cộng điểm thưởng và duy trì chuỗi ngày liên tục của người dùng.',
      mermaid: `sequenceDiagram
  autonumber
  actor U as Citizen User
  participant M as Mobile App
  participant B as NestJS QuizService
  participant R as Redis Cache
  participant DB as PostgreSQL 15
  participant S as Streak Engine

  U->>M: Chọn mục "Daily Quiz" trên ứng dụng
  M->>B: GET /api/v1/quiz/daily
  activate B
  B->>DB: Lấy bộ câu hỏi của ngày hôm nay
  DB-->>B: Trả về 5 câu hỏi & các phương án lựa chọn
  B->>DB: Kiểm tra xem User đã nộp bài hôm nay chưa?
  DB-->>B: Chưa làm bài
  B-->>M: Trả về danh sách câu hỏi (ẩn cờ is_correct)
  deactivate B
  M-->>U: Hiển thị 5 câu hỏi trắc nghiệm sinh động
  U->>M: Người dùng chọn đáp án và bấm "Nộp bài"
  M->>B: POST /api/v1/quiz/submit { answers: [{questionId, optionId}] }
  activate B
  B->>DB: SELECT is_correct FROM quiz_options WHERE id IN (...)
  DB-->>B: Danh sách đáp án chuẩn
  B->>B: Chấm điểm: Đúng 4/5 câu (Đạt chuẩn >= 3/5)
  B->>DB: INSERT INTO quiz_attempts (score = 4, is_passed = true)
  B->>DB: UPDATE users SET points_balance += 15
  B->>DB: INSERT INTO point_transactions (+15đ, source=QUIZ)
  B->>S: Kích hoạt kiểm tra Chuỗi Ngày Xanh (Streak)
  activate S
  S->>DB: SELECT current_streak, last_active_date FROM users WHERE id = :id
  DB-->>S: streak = 6 ngày, last_active = hôm qua
  S->>DB: UPDATE users SET current_streak = 7 (Đạt mốc 7 ngày!)
  S->>DB: UPDATE users SET points_balance += 50 (Thưởng Bonus Streak 7 ngày)
  S->>DB: INSERT INTO point_transactions (+50đ, reason="STREAK_7_DAYS")
  S-->>B: Xác nhận Streak cập nhật lên 7 ngày & thưởng thêm 50đ
  deactivate S
  B-->>M: HTTP 200 { score: 4/5, passed: true, pointsEarned: 65, newStreak: 7 }
  deactivate B
  M-->>U: Hiển thị pháo hoa rực rỡ, huy hiệu mốc 7 ngày & cộng tổng 65 điểm`,
      ascii: `[Citizen User]      [Mobile App]     [NestJS QuizService]    [Streak Engine]    [PostgreSQL DB]
      |                  |                    |                     |                  |
  1.  |-- Mở Daily Quiz >|                    |                     |                  |
  2.  |                  |-- GET /daily ----->|                     |                  |
  3.  |                  |                    |-- Lấy 5 câu hỏi hôm nay -------------->|
  4.  |                  |<-- Danh sách câu --|                                        |
  5.  |<-- Làm bài ------|    hỏi trắc nghiệm |                     |                  |
  6.  |-- Nộp đáp án --->|                    |                     |                  |
  7.  |                  |-- POST /submit --->|                     |                  |
  8.  |                  |                    |-- Chấm điểm đối chiếu đáp án --------->|
  9.  |                  |                    |   (Đạt 4/5 câu đúng)                   |
  10. |                  |                    |-- INSERT quiz_attempts & +15 điểm ---->|
  11. |                  |                    |-- Kích hoạt Streak Engine ------------>|
  12. |                  |                    |                     |-- Kiểm tra ngày->|
  13. |                  |                    |                     |   gần nhất       |
  14. |                  |                    |                     |-- Tăng Streak 7->|
  15. |                  |                    |                     |-- Thưởng +50đ -->|
  16. |                  |                    |                     |   mốc 7 ngày     |
  17. |                  |<-- HTTP 200 OK ----|                     |                  |
  18. |<-- Pháo hoa & ---|    (Tổng +65 điểm, |                     |                  |
      |    Huy hiệu 7 ngày)   Streak = 7 ngày)|                     |                  |`
    }
  ],

  securityAndPerformance: [
    {
      area: 'Xác thực & Ủy quyền (Authentication & Authorization)',
      detail: 'Sử dụng mô hình Stateless Token với bộ đôi JWT Access Token (hạn 15 phút) và Refresh Token (hạn 7 ngày). Refresh Token được băm bằng SHA-256 lưu trong cơ sở dữ liệu để hỗ trợ thu hồi tức thì (Token Revocation). Phân quyền vai trò người dùng chặt chẽ qua hệ thống NestJS Guards (@Roles: USER, PARTNER, ADMIN).'
    },
    {
      area: 'Chống Tấn công Từ chối Dịch vụ & Brute-force',
      detail: 'Tích hợp @nestjs/throttler cấu hình Rate Limiting phân tầng: Endpoints công khai tối đa 60 req/phút; Endpoints AI suy luận tối đa 15 req/phút/user; Endpoints xác thực Auth tối đa 5 lần thử sai/15 phút trước khi tạm khóa IP.'
    },
    {
      area: 'Bảo vệ Tầng Giao vận & Ứng dụng Web',
      detail: 'Áp dụng bảo mật đa lớp với Helmet middleware thiết lập nghiêm ngặt HTTP Security Headers (Content-Security-Policy, X-Frame-Options: DENY chống Clickjacking, X-Content-Type-Options: nosniff). Phân quyền chia sẻ tài nguyên nguồn gốc chéo (CORS) chỉ cho phép domain ứng dụng di động và web admin truy cập.'
    },
    {
      area: 'Tối ưu hóa Truy vấn Cơ sở Dữ liệu & Caching',
      detail: 'Đánh chỉ mục B-Tree Index trên toàn bộ các khóa ngoại (user_id, reward_id, location_id, classification_id) và các cột tìm kiếm tần suất cao (email, code, status, created_at). Tích hợp Redis Cache lưu đệm danh mục quà tặng, danh sách trạm thu gom và cấu hình điểm thưởng giúp giảm 80% tải đọc cho CSDL PostgreSQL.'
    }
  ]
};
