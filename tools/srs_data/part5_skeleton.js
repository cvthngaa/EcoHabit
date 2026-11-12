// tools/srs_data/part5_skeleton.js
// Phần 5: Thiết kế và Dựng Skeleton Dự án (Project Scaffolding & Skeleton Implementation)

module.exports = {
  scaffoldingOverview: `Khung dự án (Skeleton) của EcoHabit được thiết kế và dựng hoàn chỉnh theo cấu trúc Monorepo phân tán, tập trung mã nguồn của 4 phân hệ độc lập vào cùng một kho lưu trữ duy nhất. Thiết kế này giúp đồng bộ hóa các định nghĩa DTO, hợp đồng API, cấu hình Docker và quy trình CI/CD giữa các nền tảng công nghệ khác nhau (Node.js/TypeScript, Python, React Native và React Web).

Hệ thống đã hoàn thành dựng skeleton chuẩn mực cho cả 4 phân hệ:
1. backend/ - Máy chủ API Gateway NestJS v10
2. ai-service/ - Dịch vụ Trí tuệ Nhân tạo FastAPI & PyTorch
3. mobile/ - Ứng dụng Di động React Native Expo SDK 52
4. web/ - Ứng dụng Web Quản trị React 18 + Vite`,

  directoryStructures: {
    backend: `backend/
├── src/
│   ├── app.controller.ts
│   ├── app.module.ts                   # Root Module đăng ký 17 modules chức năng
│   ├── app.service.ts
│   ├── main.ts                         # Entry point: CORS, Helmet, ValidationPipe, Swagger
│   ├── common/                         # Tầng dùng chung toàn hệ thống
│   │   ├── database/                   # BaseEntity (UUID, createdAt, updatedAt)
│   │   ├── decorators/                 # @Roles, @CurrentUser, @Public
│   │   ├── filters/                    # AllExceptionsFilter chuẩn hóa mã lỗi
│   │   ├── guards/                     # JwtAuthGuard, RolesGuard, ThrottlerGuard
│   │   ├── interceptors/               # TransformInterceptor chuẩn hóa response envelope
│   │   └── pipes/                      # Custom parse UUID pipes, image validation
│   ├── config/                         # Cấu hình biến môi trường typeorm, jwt, redis
│   └── modules/                        # 17 Modules nghiệp vụ khép kín
│       ├── admin/                      # Quản trị hệ thống, duyệt đối tác, thống kê
│       ├── ai/                         # Tích hợp AI Microservice, lưu trash_classifications
│       ├── audit/                      # AdminAuditLog ghi nhận thao tác nhạy cảm
│       ├── auth/                       # Đăng ký, đăng nhập JWT, bcrypt, Google OAuth
│       ├── badges/                     # Quản lý huy hiệu danh dự môi trường
│       ├── dashboard/                  # Tổng hợp số liệu KPI thời gian thực
│       ├── fraud/                      # Anti-Fraud engine, cờ cảnh báo gian lận
│       ├── health/                     # Health check endpoint /health
│       ├── leaderboard/                # Bảng xếp hạng tuần/tháng/toàn thời gian
│       ├── locations/                  # Trạm thu gom, tọa độ GPS, dropoff transactions
│       ├── partner/                    # Đăng ký hồ sơ đối tác doanh nghiệp
│       ├── points/                     # Sổ cái giao dịch điểm, point rules engine
│       ├── quiz/                       # Bộ câu hỏi trắc nghiệm môi trường
│       ├── rewards/                    # Kho quà tặng, voucher, đổi quà khóa bi quan
│       ├── uploads/                    # Tải file lên Cloudinary Media CDN
│       └── users/                      # Quản lý hồ sơ người dùng, phân quyền
├── test/                               # E2E test suites
├── .env.example
├── Dockerfile
├── package.json
└── tsconfig.json`,

    aiService: `ai-service/
├── app/
│   ├── main.py                         # FastAPI App: CORS, YOLO model load, /predict endpoints
│   ├── core/                           # Cấu hình ngưỡng tin cậy, đường dẫn weights
│   └── services/                       # Xử lý ảnh OpenCV, lọc NMS, mapping nhãn
├── weights/
│   └── best1.pt                        # Trọng số mô hình YOLOv8s đã huấn luyện (mAP@50 81.38%)
├── requirements.txt                    # FastAPI, uvicorn, ultralytics, torch, pillow, opencv
├── train.py                            # Kịch bản huấn luyện mô hình YOLOv8s từ dataset
├── Dockerfile
└── README.md`,

    mobile: `mobile/
├── assets/                             # Icons, hình ảnh minh họa thùng rác, badges
├── src/
│   ├── components/                     # Nút bấm, Card rác, Hộp quà, Thanh tiến trình streak
│   ├── context/                        # AuthContext, ThemeContext (Dark/Light mode)
│   ├── navigation/                     # AppNavigator, TabNavigator, AuthStackNavigator
│   ├── screens/                        # Các màn hình chính
│   │   ├── auth/                       # Đăng nhập, Đăng ký, Quên mật khẩu
│   │   ├── home/                       # Trang chủ, Mẹo xanh hàng ngày, Thống kê cá nhân
│   │   ├── camera/                     # Màn hình chụp ảnh, quét rác AI, kết quả nhận diện
│   │   ├── map/                        # Bản đồ trạm thu gom rác tái chế, dẫn đường
│   │   ├── rewards/                    # Đổi điểm lấy voucher, Ví voucher của tôi
│   │   ├── leaderboard/                # Bảng vinh danh cư dân xanh, Huy hiệu
│   │   ├── quiz/                       # Làm trắc nghiệm môi trường nhận điểm
│   │   └── partner/                    # Chế độ Partner Scanner quét mã QR nộp rác
│   ├── services/                       # Axios client, Auth API, AI API, Dropoff API
│   ├── store/                          # Zustand / Redux state management
│   ├── theme/                          # Bảng màu Eco-green, kiểu chữ typography
│   └── types/                          # TypeScript interfaces & DTOs
├── app.json                            # Cấu hình Expo SDK 52, Permissions (Camera, GPS)
├── App.tsx
├── package.json
└── tailwind.config.cjs                 # NativeWind styling configuration`,

    web: `web/
├── src/
│   ├── app/                            # Cấu hình App routes, Provider wrappers
│   ├── assets/                         # SVG icons, logo EcoHabit Admin
│   ├── features/                       # Kiến trúc Feature-based
│   │   ├── admin/                      # Dashboard KPI, Quản lý User, Duyệt Feedback AI
│   │   ├── auth/                       # Đăng nhập Quản trị viên
│   │   └── partner/                    # Cổng thông tin Đối tác, quản lý trạm & quà
│   ├── shared/                         # UI components dùng chung (Table, Modal, Button)
│   ├── App.tsx
│   ├── index.css                       # Tailwind CSS directives
│   └── main.tsx
├── index.html
├── package.json
├── vite.config.ts                      # Vite build tool configuration
└── tailwind.config.js`
  },

  dependencyInjection: `Nguyên lý Module hóa và Dependency Injection trong Core Backend NestJS:
Hệ thống Backend được thiết kế triệt để tuân thủ các nguyên lý SOLID và Dependency Injection (DI) của NestJS:
1. Tính đóng gói (Encapsulation): Mỗi module chịu trách nhiệm toàn diện cho một nghiệp vụ cụ thể. Ví dụ, PointsModule chỉ quản lý logic cộng/trừ điểm và quy tắc điểm; khi AiModule cần cộng điểm sau khi scan rác, nó sẽ Inject PointsService thông qua Interface chứ không trực tiếp can thiệp vào bảng dữ liệu điểm.
2. Quản lý vòng đời dịch vụ (Lifecycle Management): Các Service được cấu hình Singleton Scope theo mặc định, giúp tái sử dụng kết nối CSDL và Redis pool hiệu quả.
3. Độc lập kiểm thử (Testability): Nhờ Dependency Injection, việc viết Unit Test cho các Service trở nên cực kỳ thuận tiện thông qua cơ chế Mocking các Provider phụ thuộc (ví dụ mock CloudinaryService hoặc HttpService khi test AiService).`,

  envSpecifications: {
    headers: ['Phân hệ', 'Tên biến môi trường', 'Ý nghĩa & Mục đích', 'Giá trị mẫu'],
    rows: [
      ['Backend', 'PORT', 'Cổng lắng nghe của API Gateway', '3000'],
      ['Backend', 'DB_HOST', 'Địa chỉ máy chủ PostgreSQL', 'localhost / postgres'],
      ['Backend', 'DB_PORT', 'Cổng kết nối PostgreSQL', '5432'],
      ['Backend', 'DB_USERNAME', 'Tên người dùng CSDL', 'postgres'],
      ['Backend', 'DB_PASSWORD', 'Mật khẩu CSDL PostgreSQL', 'postgres123'],
      ['Backend', 'DB_NAME', 'Tên cơ sở dữ liệu', 'ecohabit_db'],
      ['Backend', 'JWT_SECRET', 'Khóa bí mật ký Access Token', 'super_secret_jwt_key_2026'],
      ['Backend', 'JWT_EXPIRES_IN', 'Thời hạn hiệu lực Access Token', '15m'],
      ['Backend', 'JWT_REFRESH_SECRET', 'Khóa ký Refresh Token', 'super_refresh_jwt_key_2026'],
      ['Backend', 'JWT_REFRESH_EXPIRES_IN', 'Thời hạn Refresh Token', '7d'],
      ['Backend', 'AI_SERVICE_URL', 'Địa chỉ nội bộ kết nối AI Service', 'http://localhost:8000'],
      ['Backend', 'CLOUDINARY_CLOUD_NAME', 'Tên tài khoản Cloudinary CDN', 'ecohabit-cloud'],
      ['Backend', 'CLOUDINARY_API_KEY', 'Khóa API Cloudinary', '123456789012345'],
      ['Backend', 'CLOUDINARY_API_SECRET', 'Khóa bí mật Cloudinary', 'abcdefghijklmnopqrstuvwxyz'],
      ['Backend', 'REDIS_HOST', 'Địa chỉ máy chủ Redis Cache', 'localhost / redis'],
      ['Backend', 'REDIS_PORT', 'Cổng kết nối Redis', '6379'],
      ['AI Service', 'PORT', 'Cổng lắng nghe của FastAPI', '8000'],
      ['AI Service', 'MODEL_PATH', 'Đường dẫn nạp file trọng số YOLOv8s', 'weights/best1.pt'],
      ['AI Service', 'CONFIDENCE_THRESHOLD', 'Ngưỡng tin cậy tối thiểu nhận diện', '0.45'],
      ['Mobile', 'EXPO_PUBLIC_API_URL', 'URL máy chủ Backend phục vụ Mobile', 'https://api.ecohabit.vn / http://10.0.2.2:3000'],
      ['Web', 'VITE_API_URL', 'URL máy chủ Backend phục vụ Web Admin', 'https://api.ecohabit.vn / http://localhost:3000']
    ]
  },

  startupGuide: `Kịch bản Khởi chạy, Kiểm thử và Xác minh Hệ thống (Runbook):

1. Khởi động Cơ sở Dữ liệu & Dịch vụ Nền tảng (PostgreSQL & Redis):
   Docker Compose cho phép khởi động toàn bộ hạ tầng cơ sở dữ liệu trong 1 lệnh duy nhất:
   $ docker-compose up -d postgres redis

2. Khởi chạy AI Inference Microservice (FastAPI):
   $ cd ai-service
   $ python -m venv venv
   $ .\\venv\\Scripts\\activate   # Trên Windows
   $ pip install -r requirements.txt
   $ uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   Kiểm tra trạng thái sẵn sàng:
   $ curl http://localhost:8000/health
   -> Trả về: {"status": "healthy"}

3. Khởi chạy Core Backend API (NestJS):
   $ cd backend
   $ npm install
   $ npm run start:dev
   Kiểm tra sức khỏe Backend:
   $ curl http://localhost:3000/health
   -> Trả về: {"status": "ok", "info": {"database": {"status": "up"}}}

4. Khởi chạy Web Admin Dashboard (React Vite):
   $ cd web
   $ npm install
   $ npm run dev
   -> Truy cập bảng quản trị tại: http://localhost:5173

5. Khởi chạy Ứng dụng Di động (React Native Expo):
   $ cd mobile
   $ npm install
   $ npx expo start
   -> Quét mã QR bằng ứng dụng Expo Go trên điện thoại iOS / Android để trải nghiệm.`,

  conclusion: `KẾT LUẬN VÀ KẾ HOẠCH BƯỚC TIẾP THEO (MILESTONE 3)

Tài liệu Khảo sát Yêu cầu và Thiết kế Kỹ thuật Hệ thống (SRS & SDD) đã hoàn thành toàn diện các mục tiêu đề ra cho Giai đoạn Milestone 2 (19/10 – 31/10/2026) của Đồ án Tốt nghiệp:
1. Khảo sát toàn diện bối cảnh pháp lý Luật BVMT 2020, xây dựng đầy đủ 25 Yêu cầu Chức năng (FR), 10 Yêu cầu Phi Chức năng (NFR) và 8 Quy tắc Nghiệp vụ cốt lõi (BR).
2. Thiết kế chi tiết mô hình Use Case toàn hệ thống và phân rã 5 phân hệ, đặc tả chuẩn IEEE cho 8 Use Case nghiệp vụ nòng cốt kèm ma trận phân quyền tác nhân.
3. Thiết kế Kiến trúc Client-Server 4 tầng hướng dịch vụ, quy chuẩn hóa RESTful API, biểu diễn trực quan 4 Sequence Diagrams cho các luồng nghiệp vụ nhạy cảm và cơ chế bảo mật khóa bi quan chống Race Condition.
4. Thiết kế CSDL quan hệ chuẩn 3NF với 25 bảng thực thể, từ điển dữ liệu chi tiết và chiến lược lưu trữ lai bán cấu trúc PostgreSQL JSONB.
5. Dựng hoàn chỉnh bộ khung mã nguồn (Skeleton) cho cả 4 phân hệ (backend, ai-service, mobile, web) với cấu hình biến môi trường và kịch bản khởi chạy chuẩn mực.

Kế hoạch Thực hiện Giai đoạn Tiếp theo (Milestone 3: 01/11 – 15/11/2026):
- Hiện thực hóa hoàn chỉnh 100% các REST API endpoints trong Core Backend (NestJS).
- Hoàn thiện giao diện ứng dụng di động: Tích hợp Camera quét rác thời gian thực, tương tác bản đồ Leaflet/OpenStreetMap, quản lý ví voucher quà tặng.
- Hoàn thiện Web Admin Dashboard: Thống kê trực quan với biểu đồ Chart.js, giao diện kiểm duyệt phản hồi Active Learning và quản lý quy tắc điểm động.
- Tiến hành kiểm thử hộp trắng (Unit Testing với Jest), kiểm thử tích hợp (Integration Testing) và kiểm thử hiệu năng tải (Load Testing).`
};

