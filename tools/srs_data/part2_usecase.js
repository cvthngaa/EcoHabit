// tools/srs_data/part2_usecase.js
// Phần 2: Thiết kế Mô hình Use Case (Use Case Modeling) & Sơ đồ Hoạt động Chi tiết (Activity Diagrams)

module.exports = {
  overview: `Mô hình Use Case của hệ thống EcoHabit được thiết kế theo chuẩn UML 2.5 nhằm mô tả tương tác chức năng giữa các tác nhân bên ngoài (Actors) với các dịch vụ của hệ thống. Hệ thống phân định 3 nhóm tác nhân chính:
1. Citizen User (Người dùng cá nhân): Cư dân sử dụng ứng dụng di động để phân loại rác, tích điểm, làm trắc nghiệm xanh, tra cứu trạm thu gom và đổi quà.
2. Dropoff Partner (Đối tác thu gom): Đơn vị tiếp nhận rác tái chế, sử dụng ứng dụng di động/web để quét mã QR xác thực và ghi nhận khối lượng rác.
3. System Administrator (Quản trị viên hệ thống): Người vận hành toàn bộ nền tảng qua Web Admin Dashboard, kiểm duyệt dữ liệu AI, cấu hình quy tắc điểm, kiểm soát gian lận và theo dõi báo cáo.`,

  subsystems: [
    {
      name: 'Phân hệ 1: Xác thực & Quản lý Tài khoản (Auth & Profile)',
      usecases: [
        'UC-01: Đăng ký & Đăng nhập tài khoản (Email/Password, JWT)',
        'UC-02: Quản lý Hồ sơ cá nhân & Cập nhật Avatar Cloudinary',
        'UC-03: Đăng xuất & Thu hồi Refresh Token'
      ]
    },
    {
      name: 'Phân hệ 2: Phân loại Rác Thông minh bằng AI & Dữ liệu (AI & Feedback)',
      usecases: [
        'UC-04: Chụp ảnh & Nhận diện phân loại rác bằng mô hình YOLOv8s',
        'UC-05: Xem hướng dẫn phân loại và gợi ý thùng rác chuẩn theo Luật BVMT 2020',
        'UC-06: Gửi phản hồi khiếu nại sai nhãn AI (Feedback & Active Learning)',
        'UC-07: Tra cứu lịch sử phân loại rác cá nhân'
      ]
    },
    {
      name: 'Phân hệ 3: Điểm thưởng, Chuỗi Xanh & Đổi quà (Gamification & Rewards)',
      usecases: [
        'UC-08: Tích lũy điểm thưởng tự động từ hành vi xanh',
        'UC-09: Theo dõi Chuỗi ngày xanh (Daily Streak) & Nhận điểm bonus',
        'UC-10: Tham gia Trắc nghiệm Môi trường hàng ngày (Daily Quiz)',
        'UC-11: Tra cứu Danh mục Quà tặng & Đổi voucher an toàn đa luồng',
        'UC-12: Quản lý Ví Voucher & Xuất trình mã vạch sử dụng',
        'UC-13: Xem Bảng xếp hạng cư dân xanh & Danh hiệu (Badges)'
      ]
    },
    {
      name: 'Phân hệ 4: Điểm thu gom Rác & Giao dịch Nộp rác QR (Locations & Dropoff)',
      usecases: [
        'UC-14: Tra cứu bản đồ điểm thu gom rác tái chế & Lọc theo loại rác',
        'UC-15: Khởi tạo mã QR giao dịch nộp rác tái chế',
        'UC-16: Đối tác quét QR, nhập khối lượng rác và xác nhận nộp rác'
      ]
    },
    {
      name: 'Phân hệ 5: Quản trị Hệ thống, Kiểm duyệt AI & Báo cáo (Admin & Analytics)',
      usecases: [
        'UC-17: Kiểm duyệt phản hồi AI, gán nhãn chuẩn & Xuất tập dữ liệu Retrain',
        'UC-18: Cấu hình quy tắc điểm thưởng động (Point Rules Engine)',
        'UC-19: Quản lý kho quà tặng, duyệt đối tác, xử lý cờ gian lận & Tra cứu Audit Log'
      ]
    }
  ],

  // 6 Use Case Diagrams (1 Tổng thể + 5 Phân hệ)
  useCaseDiagrams: [
    {
      id: 'UCD-00',
      title: 'Biểu đồ Use Case Tổng quan Toàn Hệ thống EcoHabit',
      caption: 'Hình 2.1: Sơ đồ Use Case tổng thể toàn hệ thống kết nối 3 Tác nhân chính với 5 Phân hệ',
      mermaid: `flowchart LR
  subgraph ACTORS["TÁC NHÂN HỆ THỐNG"]
    U((Citizen User))
    P((Dropoff Partner))
    A((System Admin))
  end

  subgraph S1["Phân hệ 1: Xác thực & Hồ sơ"]
    UC01["UC-01: Đăng ký & Đăng nhập"]
    UC02["UC-02: Quản lý Hồ sơ & Avatar"]
  end

  subgraph S2["Phân hệ 2: Phân loại Rác AI"]
    UC04["UC-04: Quét rác bằng AI YOLOv8"]
    UC05["UC-05: Hướng dẫn bỏ rác chuẩn"]
    UC06["UC-06: Khiếu nại sai nhãn AI"]
  end

  subgraph S3["Phân hệ 3: Điểm thưởng & Đổi quà"]
    UC08["UC-08: Tích lũy điểm thưởng"]
    UC09["UC-09: Chuỗi ngày xanh Streak"]
    UC10["UC-10: Trắc nghiệm Quiz môi trường"]
    UC11["UC-11: Đổi voucher quà tặng"]
  end

  subgraph S4["Phân hệ 4: Trạm thu gom & Nộp rác QR"]
    UC14["UC-14: Bản đồ trạm thu gom rác"]
    UC15["UC-15: Tạo mã QR nộp rác"]
    UC16["UC-16: Quét QR & Xác nhận cân rác"]
  end

  subgraph S5["Phân hệ 5: Quản trị & Active Learning"]
    UC17["UC-17: Duyệt nhãn AI & Xuất Dataset"]
    UC18["UC-18: Cấu hình quy tắc điểm động"]
    UC19["UC-19: Xử lý gian lận & Audit Log"]
  end

  U --> UC01 & UC02 & UC04 & UC05 & UC06 & UC08 & UC09 & UC10 & UC11 & UC14 & UC15
  P --> UC01 & UC02 & UC14 & UC16
  A --> UC01 & UC02 & UC17 & UC18 & UC19`,
      ascii: `+========================================================================================+
|                       SƠ ĐỒ USE CASE TỔNG QUAN TOÀN HỆ THỐNG ECOHABIT                   |
+========================================================================================+

    [ CITIZEN USER ]               [ DROPOFF PARTNER ]             [ SYSTEM ADMIN ]
          |                                 |                             |
          +---------------------------------+-----------------------------+
          |                                 |                             |
          v                                 v                             v
  +---------------------------------------------------------------------------------+
  | PHÂN HỆ 1: XÁC THỰC & HỒ SƠ                                                     |
  |  - ( UC-01: Đăng ký & Đăng nhập JWT/Google )                                    |
  |  - ( UC-02: Quản lý hồ sơ cá nhân & Cập nhật Avatar Cloudinary )                |
  +---------------------------------------------------------------------------------+
          |                                 |                             |
          v                                 |                             |
  +-----------------------------------+     |                             |
  | PHÂN HỆ 2: PHÂN LOẠI RÁC AI       |     |                             |
  |  - ( UC-04: Quét ảnh rác YOLOv8s )|     |                             |
  |  - ( UC-05: Xem hướng dẫn bỏ rác )|     |                             |
  |  - ( UC-06: Khiếu nại sai nhãn )  |     |                             |
  +-----------------------------------+     |                             |
          |                                 |                             |
          v                                 |                             |
  +-----------------------------------+     |                             |
  | PHÂN HỆ 3: ĐIỂM THƯỞNG & ĐỔI QUÀ  |     |                             |
  |  - ( UC-08: Tích điểm tự động )   |     |                             |
  |  - ( UC-09: Chuỗi ngày xanh Streak|     |                             |
  |  - ( UC-10: Trắc nghiệm Daily Quiz|     |                             |
  |  - ( UC-11: Đổi điểm lấy voucher )|     |                             |
  +-----------------------------------+     |                             |
          |                                 |                             |
          +----------------->+<-------------+                             |
                             |                                            |
                             v                                            |
  +---------------------------------------------------+                   |
  | PHÂN HỆ 4: ĐIỂM THU GOM & NỘP RÁC QR              |                   |
  |  - ( UC-14: Tra cứu bản đồ & dẫn đường trạm rác ) |                   |
  |  - ( UC-15: Tạo mã QR nộp rác động - User )       |                   |
  |  - ( UC-16: Quét QR & Xác nhận cân rác - Partner )|                   |
  +---------------------------------------------------+                   |
                                                                          |
                                                                          v
  +---------------------------------------------------------------------------------+
  | PHÂN HỆ 5: QUẢN TRỊ HỆ THỐNG & ACTIVE LEARNING                                  |
  |  - ( UC-17: Kiểm duyệt phản hồi AI, gán nhãn chuẩn & Xuất Dataset Retrain )    |
  |  - ( UC-18: Cấu hình quy tắc điểm thưởng động - Point Rules Engine )            |
  |  - ( UC-19: Xử lý cờ gian lận Fraud Flags, duyệt đối tác & Tra cứu Audit Log )  |
  +---------------------------------------------------------------------------------+`
    },
    {
      id: 'UCD-01',
      title: 'Biểu đồ Use Case Phân hệ 1: Xác thực & Quản lý Tài khoản (Auth & Profile)',
      caption: 'Hình 2.2: Sơ đồ Use Case chi tiết Phân hệ Xác thực và Quản lý Tài khoản',
      mermaid: `flowchart TD
  User((Người dùng))
  Admin((Quản trị viên))
  GoogleAuth[Google OAuth2 Service]

  subgraph AUTH["PHÂN HỆ XÁC THỰC & HỒ SƠ"]
    UC1_1["( Đăng ký tài khoản Email/Password )"]
    UC1_2["( Đăng nhập hệ thống )"]
    UC1_3["( Đăng nhập qua Google OAuth2 )"]
    UC1_4["( Quản lý hồ sơ cá nhân )"]
    UC1_5["( Đổi mật khẩu qua OTP Email )"]
    UC1_6["( Làm mới Access Token - Refresh )"]
    UC1_7["( Đăng xuất & Thu hồi Token )"]
  end

  User --> UC1_1 & UC1_2 & UC1_3 & UC1_4 & UC1_5 & UC1_7
  Admin --> UC1_2 & UC1_7
  UC1_3 -.->|<<include>>| GoogleAuth
  UC1_2 -.->|<<include>>| UC1_6
  UC1_4 -.->|<<include>>| UC1_5`,
      ascii: `+---------------------------------------------------------------------------------------+
|          SƠ ĐỒ USE CASE PHÂN HỆ 1: XÁC THỰC & QUẢN LÝ TÀI KHOẢN (AUTH & PROFILE)       |
+---------------------------------------------------------------------------------------+

             [ CITIZEN USER / PARTNER / ADMIN ]
                            |
       +--------------------+---------------------+--------------------+
       |                    |                     |                    |
       v                    v                     v                    v
  +------------------+ +------------------+ +------------------+ +--------------------+
  | ( Đăng ký Email/ | | ( Đăng nhập hệ   | | ( Đăng nhập qua  | | ( Quản lý hồ sơ cá |
  |   Password )     | |   thống JWT )    | |   Google OAuth2 )| |   nhân & Avatar )  |
  +------------------+ +------------------+ +------------------+ +--------------------+
                                |                         |                    |
                                | <<include>>             | <<include>>        | <<extend>>
                                v                         v                    v
                       +------------------+      +-----------------+  +---------------+
                       | ( Làm mới Access |      | [ Google OAuth2 |  | ( Đổi MK qua  |
                       |   Token Refresh )|      |   Service API ] |  |   OTP Email ) |
                       +------------------+      +-----------------+  +---------------+
                                |
                                v
                       +------------------+
                       | ( Đăng xuất &    |
                       |   Hủy Session )  |
                       +------------------+`
    },
    {
      id: 'UCD-02',
      title: 'Biểu đồ Use Case Phân hệ 2: Phân loại Rác Thông minh bằng AI & Dữ liệu',
      caption: 'Hình 2.3: Sơ đồ Use Case chi tiết Phân hệ Phân loại rác AI và Vòng lặp phản hồi',
      mermaid: `flowchart TD
  User((Citizen User))
  Admin((System Admin))

  subgraph AI_SUBSYSTEM["PHÂN HỆ PHÂN LOẠI RÁC AI & PHẢN HỒI"]
    UC2_1["( Chụp ảnh rác qua Camera )"]
    UC2_2["( Chọn ảnh từ thư viện thiết bị )"]
    UC2_3["( Nhận diện rác bằng AI YOLOv8s )"]
    UC2_4["( Hiển thị nhãn, nhóm rác & hướng dẫn )"]
    UC2_5["( Báo kết quả sai nhãn - Feedback )"]
    UC2_6["( Tra cứu lịch sử phân loại cá nhân )"]
    UC2_7["( Kiểm duyệt nhãn & Xuất Dataset Retrain )"]
  end

  User --> UC2_1 & UC2_2 & UC2_6
  UC2_1 -.->|<<include>>| UC2_3
  UC2_2 -.->|<<include>>| UC2_3
  UC2_3 -.->|<<include>>| UC2_4
  UC2_4 -.->|<<extend>>| UC2_5
  Admin --> UC2_7
  UC2_5 -.->|<<trigger>>| UC2_7`,
      ascii: `+---------------------------------------------------------------------------------------+
|       SƠ ĐỒ USE CASE PHÂN HỆ 2: PHÂN LOẠI RÁC THÔNG MINH BẰNG AI & PHẢN HỒI           |
+---------------------------------------------------------------------------------------+

       [ CITIZEN USER ]                                           [ SYSTEM ADMIN ]
              |                                                          |
       +------+------+                                                   |
       |             |                                                   |
       v             v                                                   |
  +-----------+ +-----------+                                            |
  | (Chụp ảnh | | (Chọn ảnh |                                            |
  |   Camera) | |  thư viện)|                                            |
  +-----------+ +-----------+                                            |
       \\             /                                                    |
        \\           /                                                     |
         v         v                                                      |
    +----------------------------------+                                  |
    | ( Nhận diện rác bằng AI YOLOv8s )|                                  |
    +----------------------------------+                                  |
                     |                                                    |
                     v <<include>>                                        |
    +----------------------------------+                                  |
    | ( Hiển thị nhãn, nhóm rác chuẩn  |                                  |
    |   & Hướng dẫn xử lý an toàn )    |                                  |
    +----------------------------------+                                  |
                     |                                                    |
                     v <<extend>>                                         |
    +----------------------------------+       duyệt & gán nhãn chuẩn     v
    | ( Báo kết quả sai nhãn - AI Feed)| ---------------------------> +-----------------+
    +----------------------------------+                              | ( Kiểm duyệt    |
                     ^                                                |   nhãn & Xuất   |
                     | tra cứu                                        |   Dataset YOLO )|
    +----------------------------------+                              +-----------------+
    | ( Tra cứu lịch sử phân loại )    |
    +----------------------------------+`
    },
    {
      id: 'UCD-03',
      title: 'Biểu đồ Use Case Phân hệ 3: Gamification, Chuỗi Xanh, Quiz & Quà tặng',
      caption: 'Hình 2.4: Sơ đồ Use Case chi tiết Phân hệ Gamification, Trắc nghiệm xanh và Đổi quà',
      mermaid: `flowchart TD
  User((Citizen User))

  subgraph REWARDS_SUBSYSTEM["PHÂN HỆ GAMIFICATION & ĐỔI QUÀ"]
    UC3_1["( Tích lũy điểm thưởng tự động )"]
    UC3_2["( Theo dõi Chuỗi ngày xanh - Streak )"]
    UC3_3["( Làm trắc nghiệm môi trường - Daily Quiz )"]
    UC3_4["( Duyệt danh mục quà tặng & voucher )"]
    UC3_5["( Đổi điểm lấy voucher - Khóa bi quan )"]
    UC3_6["( Quản lý Ví voucher của tôi )"]
    UC3_7["( Xem Bảng xếp hạng & Huy hiệu Badges )"]
  end

  User --> UC3_2 & UC3_3 & UC3_4 & UC3_6 & UC3_7
  UC3_2 -.->|<<extend: mốc 7/30 ngày>>| UC3_1
  UC3_3 -.->|<<include: trả lời đúng>>| UC3_1
  UC3_4 -.->|<<include: đủ điểm & còn hàng>>| UC3_5
  UC3_5 -.->|<<include>>| UC3_6`,
      ascii: `+---------------------------------------------------------------------------------------+
|        SƠ ĐỒ USE CASE PHÂN HỆ 3: GAMIFICATION, CHUỖI XANH, QUIZ & QUÀ TẶNG             |
+---------------------------------------------------------------------------------------+

                                    [ CITIZEN USER ]
                                           |
         +-----------------+---------------+----------------+----------------+
         |                 |               |                |                |
         v                 v               v                v                v
  +--------------+  +--------------+  +------------+  +------------+  +--------------+
  | ( Theo dõi   |  | ( Làm bài    |  | ( Duyệt    |  | ( Quản lý  |  | ( Xem Bảng   |
  |   Chuỗi ngày |  |   Daily Quiz |  |   danh mục |  |   Ví voucher|  |   xếp hạng & |
  |   Streak )   |  |   môi trường)|  |   quà tặng)|  |   của tôi )|  |   Huy hiệu ) |
  +--------------+  +--------------+  +------------+  +------------+  +--------------+
         |                 |               |                ^
         | <<extend>>      | <<include>>   | <<include>>    |
         v                 v               v                |
  +--------------------------------+  +------------+        |
  | ( Tích lũy điểm thưởng tự động |  | ( Đổi điểm |        |
  |   vào tài khoản người dùng )   |  |   lấy mã   |--------+
  +--------------------------------+  |   voucher )|   phát sinh mã
                                      +------------+`
    },
    {
      id: 'UCD-04',
      title: 'Biểu đồ Use Case Phân hệ 4: Điểm thu gom Rác & Nộp rác qua QR',
      caption: 'Hình 2.5: Sơ đồ Use Case chi tiết Phân hệ Quản lý Điểm thu gom và Nộp rác QR',
      mermaid: `flowchart TD
  User((Citizen User))
  Partner((Dropoff Partner))

  subgraph DROPOFF_SUBSYSTEM["PHÂN HỆ TRẠM THU GOM & NỘP RÁC QR"]
    UC4_1["( Tra cứu bản đồ trạm rác xung quanh )"]
    UC4_2["( Lọc trạm theo danh mục rác tiếp nhận )"]
    UC4_3["( Dẫn đường đến điểm thu gom rác )"]
    UC4_4["( Tạo mã QR phiên nộp rác - TTL 15m )"]
    UC4_5["( Đối tác quét mã QR xác thực )"]
    UC4_6["( Đối tác nhập khối lượng rác thực tế kg )"]
    UC4_7["( Xác nhận hoàn tất & Cộng điểm tự động )"]
  end

  User --> UC4_1 & UC4_3 & UC4_4
  UC4_1 -.->|<<extend>>| UC4_2
  Partner --> UC4_5 & UC4_6
  UC4_4 -.->|xuất trình QR| UC4_5
  UC4_5 -.->|<<include>>| UC4_6
  UC4_6 -.->|<<include>>| UC4_7`,
      ascii: `+---------------------------------------------------------------------------------------+
|             SƠ ĐỒ USE CASE PHÂN HỆ 4: TRẠM THU GOM RÁC & NỘP RÁC QUA QR               |
+---------------------------------------------------------------------------------------+

       [ CITIZEN USER ]                                     [ DROPOFF PARTNER ]
              |                                                      |
       +------+-------------------+                                  |
       |                          |                                  |
       v                          v                                  v
  +----------------------+  +--------------------+             +--------------------+
  | ( Tra cứu bản đồ trạm|  | ( Tạo mã QR phiên  | xuất trình  | ( Quét mã QR phiên |
  |   thu gom rác &      |  |   nộp rác - TTL    | ----------> |   của người dùng   |
  |   Dẫn đường GPS )    |  |   15 phút )        |             |   Partner Scanner )|
  +----------------------+  +--------------------+             +--------------------+
       |                                                                 |
       v <<extend>>                                                      v <<include>>
  +----------------------+                                     +--------------------+
  | ( Lọc trạm theo loại |                                     | ( Nhập khối lượng  |
  |   rác: pin, giấy... )|                                     |   rác thực tế kg ) |
  +----------------------+                                     +--------------------+
                                                                         |
                                                                         v <<include>>
                                                               +--------------------+
                                                               | ( Xác nhận nộp rác |
                                                               |   & Cộng điểm CSDL)|
                                                               +--------------------+`
    },
    {
      id: 'UCD-05',
      title: 'Biểu đồ Use Case Phân hệ 5: Quản trị Hệ thống, Kiểm duyệt AI & Audit Logs',
      caption: 'Hình 2.6: Sơ đồ Use Case chi tiết Phân hệ Quản trị hệ thống và Điều hành',
      mermaid: `flowchart TD
  Admin((System Administrator))

  subgraph ADMIN_SUBSYSTEM["PHÂN HỆ QUẢN TRỊ & ĐIỀU HÀNH"]
    UC5_1["( Xem Dashboard thống kê KPI môi trường )"]
    UC5_2["( Quản lý người dùng: Khóa/Mở tài khoản )"]
    UC5_3["( Phê duyệt hồ sơ đối tác doanh nghiệp )"]
    UC5_4["( Kiểm duyệt nhãn AI & Gắn nhãn chuẩn )"]
    UC5_5["( Đóng gói & Xuất tập dữ liệu Retrain )"]
    UC5_6["( Cấu hình động quy tắc điểm thưởng )"]
    UC5_7["( Quản lý kho quà tặng & tồn kho voucher )"]
    UC5_8["( Xử lý cờ cảnh báo gian lận Fraud Flags )"]
    UC5_9["( Tra soát nhật ký kiểm toán Audit Logs )"]
  end

  Admin --> UC5_1 & UC5_2 & UC5_3 & UC5_4 & UC5_6 & UC5_7 & UC5_8 & UC5_9
  UC5_4 -.->|<<include>>| UC5_5`,
      ascii: `+---------------------------------------------------------------------------------------+
|        SƠ ĐỒ USE CASE PHÂN HỆ 5: QUẢN TRỊ HỆ THỐNG, KIỂM DUYỆT AI & AUDIT LOGS         |
+---------------------------------------------------------------------------------------+

                                  [ SYSTEM ADMINISTRATOR ]
                                             |
         +-----------------+-----------------+-----------------+----------------+
         |                 |                 |                 |                |
         v                 v                 v                 v                v
  +--------------+  +--------------+  +--------------+  +--------------+ +--------------+
  | ( Xem        |  | ( Quản lý    |  | ( Phê duyệt  |  | ( Kiểm duyệt | | ( Cấu hình   |
  |   Dashboard  |  |   tài khoản  |  |   hồ sơ đối  |  |   nhãn AI &  | |   động quy   |
  |   KPI tổng   |  |   người dùng |  |   tác doanh  |  |   hiệu chỉnh | |   tắc điểm   |
  |   thể )      |  |   Khóa/Mở )  |  |   nghiệp )   |  |   hộp bao )  | |   PointRules)|
  +--------------+  +--------------+  +--------------+  +--------------+ +--------------+
                                                               |
                                                               v <<include>>
                                                        +--------------+
                                                        | ( Xuất tập   |
                                                        |   Dataset    |
                                                        |   Retrain )  |
                                                        +--------------+
         +-----------------+-----------------+-----------------+
         |                 |                 |
         v                 v                 v
  +--------------+  +--------------+  +--------------+
  | ( Quản lý    |  | ( Xử lý cờ   |  | ( Tra cứu    |
  |   kho quà    |  |   gian lận   |  |   nhật ký    |
  |   tồn kho    |  |   FraudFlags |  |   kiểm toán  |
  |   voucher )  |  |   nghi vấn ) |  |   Audit Logs)|
  +--------------+  +--------------+  +--------------+`
    }
  ],

  // 6 Sơ đồ Hoạt động Chi tiết (Activity Diagrams)
  activityDiagrams: [
    {
      id: 'ACT-01',
      title: 'Sơ đồ Hoạt động: Quy trình Chụp ảnh & Phân loại Rác bằng AI qua Camera Di động',
      caption: 'Hình 2.7: Sơ đồ hoạt động chi tiết quy trình Quét rác bằng AI và Tích điểm',
      mermaid: `flowchart TD
  Start([Bắt đầu: Mở Camera]) --> Capture[Chụp ảnh vật thể rác hoặc chọn từ Thư viện]
  Capture --> Compress[Nén ảnh cục bộ & Tạo Multipart/form-data]
  Compress --> Send[Gửi POST /api/v1/trash-classifications/predict]
  Send --> AuthCheck{Hợp lệ JWT?}
  AuthCheck -- Không --> Return401[Trả về mã lỗi 401 Unauthorized] --> End([Kết thúc])
  AuthCheck -- Có --> UploadCDN[Upload ảnh lên Cloudinary Media CDN]
  UploadCDN --> CallAI[Chuyển tiếp ảnh đến FastAPI AI Microservice :8000]
  CallAI --> RunYOLO[Mô hình YOLOv8s chạy suy luận với conf >= 0.45]
  RunYOLO --> Detected{Phát hiện rác?}
  Detected -- Không --> ReturnEmpty[Trả về kết quả rỗng: Không nhận diện được] --> ShowEmpty[App báo: Vui lòng chụp rõ hơn] --> End
  Detected -- Có --> ExtractBBox[Trích xuất Bounding Boxes & Map sang 3 nhóm rác]
  ExtractBBox --> SaveDB[Lưu bản ghi vào trash_classifications kèm JSON kết quả]
  SaveDB --> AntiFraudCheck{Qua kiểm tra Anti-Fraud? <=20 scan/ngày & cách nhau >=10s}
  AntiFraudCheck -- Vi phạm --> LogFraud[Ghi cờ FraudFlag SPAM_SCAN] --> ReturnResultNoPoints[Trả về kết quả phân loại NHƯNG không cộng điểm]
  AntiFraudCheck -- Hợp lệ --> AwardPoints[Cộng điểm thưởng theo nhóm rác: Re=10đ, Or=5đ, Ot=2đ]
  AwardPoints --> UpdateBalance[Cập nhật points_balance & Tạo point_transactions]
  UpdateBalance --> ReturnResult[Trả về HTTP 200 kèm kết quả & số điểm thưởng]
  ReturnResultNoPoints --> ShowApp[App hiển thị Khung nhận diện Bounding Box, Thùng rác chuẩn]
  ReturnResult --> ShowApp
  ShowApp --> End`,
      ascii: `(●) BẮT ĐẦU: Người dùng mở Camera trên Mobile App
 |
 v
[ Chụp ảnh rác hoặc chọn ảnh từ thư viện thiết bị ]
 |
 v
[ Nén ảnh tối ưu kích thước & Gửi POST /api/v1/trash-classifications/predict ]
 |
 v
< Hợp lệ JWT Token? >
 |---[ Không ]---> [ Trả về 401 Unauthorized ] ---> (◉) KẾT THÚC
 |---[ Có ]
 v
[ Tải ảnh gốc lưu trữ an toàn trên Cloudinary CDN ]
 |
 v
[ Gọi nội bộ đến AI Microservice FastAPI: POST /predict ]
 |
 v
[ Nạp ảnh vào YOLOv8s best1.pt, suy luận đa vật thể với conf = 0.45 ]
 |
 v
< Có nhận diện được vật thể rác nào không? >
 |---[ Không ]---> [ Trả về mảng detections rỗng ] ---> [ Báo chụp lại góc khác ] ---> (◉)
 |---[ Có ]
 v
[ Trích xuất Bounding Boxes & Ánh xạ sang 3 nhóm rác Luật BVMT 2020 ]
 |
 v
[ Lưu bản ghi vào trash_classifications với trường result_json ]
 |
 v
< Kiểm tra Anti-Fraud: <= 20 lượt scan/ngày VÀ khoảng cách >= 10 giây? >
 |---[ Vi phạm ]---> [ Ghi nhận cờ FraudFlag SPAM_SCAN ]
 |                          |
 |                          v
 |                   [ KHÔNG cộng điểm thưởng ]
 |                          |
 |---[ Hợp lệ ]             v
 v                          |
[ Cộng điểm thưởng theo quy tắc: Tái chế +10đ, Hữu cơ +5đ, Khác +2đ ]
 |                          |
 v                          |
[ Cập nhật points_balance trong users & Tạo point_transactions ]
 |                          |
 +--------------------------+
 |
 v
[ Trả về HTTP 200: Khung Bounding Box, Tên rác tiếng Việt, Gợi ý thùng rác ]
 |
 v
(◉) KẾT THÚC: Người dùng xem kết quả và thực hiện bỏ rác đúng thùng quy định`
    },
    {
      id: 'ACT-02',
      title: 'Sơ đồ Hoạt động: Quy trình Báo lỗi Sai nhãn & Vòng lặp Học Chủ động (Active Learning)',
      caption: 'Hình 2.8: Sơ đồ hoạt động chi tiết quy trình thu thập và kiểm duyệt dữ liệu Active Learning',
      mermaid: `flowchart TD
  Start([Người dùng xem kết quả phân loại]) --> UserDetect{AI đoán đúng?}
  UserDetect -- Đúng --> KeepUsing[Tiếp tục sử dụng ứng dụng] --> End([Kết thúc])
  UserDetect -- Sai --> ClickFeedback[Nhấn nút 'Báo kết quả chưa đúng']
  ClickFeedback --> SelectLabel[Chọn nhãn đúng trong danh mục 9 loại & Nhập ghi chú]
  SelectLabel --> SubmitFeedback[Gửi POST /api/v1/ai-feedbacks]
  SubmitFeedback --> SavePending[Backend lưu ai_feedbacks với status = PENDING]
  SavePending --> ThankUser[Thông báo cảm ơn & Tặng 2 điểm khuyến khích]
  ThankUser --> AdminQueue[Đưa vào Hàng đợi kiểm duyệt trên Web Admin Dashboard]
  AdminQueue --> AdminOpen[Quản trị viên mở chi tiết phản hồi]
  AdminOpen --> InspectImage[Phóng to ảnh gốc, đối chiếu nhãn AI và nhãn User đề xuất]
  InspectImage --> AdminDecision{Quyết định của Quản trị viên?}
  AdminDecision -- Bác bỏ (Spam/Sai) --> RejectFeedback[Cập nhật status = REJECTED] --> End
  AdminDecision -- Chấp thuận --> ApproveFeedback[Cập nhật status = APPROVED]
  ApproveFeedback --> RefineBBox[Hiệu chỉnh lại tọa độ Bounding Box chuẩn xác]
  RefineBBox --> UpdateClassification[Cập nhật corrected_label & corrected_bin trong DB]
  UpdateClassification --> ExportDataset[Đánh dấu sẵn sàng xuất tập dữ liệu Retrain định dạng YOLOv8]
  ExportDataset --> RetrainPipeline[Nạp vào pipeline train.py cho phiên bản mô hình tiếp theo]
  RetrainPipeline --> End`,
      ascii: `(●) BẮT ĐẦU: Người dùng xem kết quả nhận diện trên Mobile App
 |
 v
< Kết quả AI nhận diện có chuẩn xác theo thực tế không? >
 |---[ Đúng ]---> [ Người dùng xem hướng dẫn và bỏ rác ] ---> (◉) KẾT THÚC
 |---[ Sai ]
 v
[ Người dùng bấm nút "Báo kết quả chưa đúng" ]
 |
 v
[ Chọn nhãn thực tế đúng trong danh mục 9 nhãn chuẩn & Nhập ghi chú lý do ]
 |
 v
[ Gửi POST /api/v1/ai-feedbacks kèm classification_id và suggested_label ]
 |
 v
[ Backend lưu bản ghi vào bảng ai_feedbacks với status = PENDING ]
 |
 v
[ Thưởng ngay 2 điểm khuyến khích đóng góp cộng đồng ]
 |
 v
[ Bản ghi hiển thị trong Hàng đợi kiểm duyệt trên Web Admin Dashboard ]
 |
 v
[ Quản trị viên mở xem ảnh gốc phóng to, đối chiếu nhãn AI và đề xuất ]
 |
 v
< Quyết định của Quản trị viên >
 |---[ Bác bỏ: Người dùng báo sai/Spam ]---> [ Đổi status = REJECTED ] ---> (◉)
 |---[ Chấp thuận: Nhãn đề xuất đúng ]
 v
[ Đổi status = APPROVED & Căn chỉnh lại tọa độ hộp bao Bounding Box ]
 |
 v
[ Cập nhật corrected_label, corrected_waste_type, corrected_bin trong DB ]
 |
 v
[ Ghi nhật ký AdminAuditLog lưu vết thao tác kiểm duyệt ]
 |
 v
[ Đánh dấu mẫu ảnh đủ chuẩn, xuất file .txt annotation định dạng YOLOv8 ]
 |
 v
[ Nạp vào kho dữ liệu Retraining Dataset phục vụ huấn luyện đợt tiếp theo ]
 |
 v
(◉) KẾT THÚC: Vòng lặp Active Learning hoàn tất`
    },
    {
      id: 'ACT-03',
      title: 'Sơ đồ Hoạt động: Quy trình Nộp Rác Tái chế tại Trạm qua Mã QR Đối tác',
      caption: 'Hình 2.9: Sơ đồ hoạt động chi tiết quy trình nộp rác tại điểm thu gom và chống Replay Attack',
      mermaid: `flowchart TD
  Start([Người dân mang rác đến điểm thu gom]) --> OpenApp[Người dân mở ứng dụng, chọn trạm hiện tại]
  OpenApp --> GenQR[Bấm 'Tạo mã QR nộp rác']
  GenQR --> BackendGen[Backend sinh mã QR Token duy nhất kèm TTL 15 phút]
  BackendGen --> ShowQR[Hiển thị mã QR động trên điện thoại người dân]
  ShowQR --> PartnerScan[Nhân viên đối tác dùng Partner Scanner quét mã QR]
  PartnerScan --> CheckReplay{Token đã từng dùng trong Redis?}
  CheckReplay -- Đã dùng --> RejectReplay[Báo lỗi: Mã QR đã được sử dụng trước đó] --> End([Kết thúc])
  CheckReplay -- Chưa dùng --> CheckExpire{Hết hạn 15 phút?}
  CheckExpire -- Hết hạn --> RejectExpire[Báo lỗi: Mã QR đã hết hạn, vui lòng tạo mới] --> End
  CheckExpire -- Hợp lệ --> SaveRedis[Lưu token vào Redis used_qr với TTL 5 phút để khóa]
  SaveRedis --> WeighTrash[Đối tác cân rác thực tế trên cân điện tử]
  WeighTrash --> InputWeight[Đối tác nhập loại rác: Giấy/Nhựa/Kim loại & Khối lượng kg]
  InputWeight --> ConfirmDropoff[Bấm 'Xác nhận tiếp nhận rác']
  ConfirmDropoff --> StartTx[Backend mở Database Transaction ACID]
  StartTx --> CalcPoints[Tính điểm thưởng = Khối lượng kg * Đơn giá điểm theo quy tắc]
  CalcPoints --> InsertDropoff[Lưu bản ghi dropoff_transactions status=CONFIRMED]
  InsertDropoff --> CreditPoints[Cộng điểm vào tài khoản người dân & Tạo point_transactions]
  CreditPoints --> CommitTx[Commit Database Transaction]
  CommitTx --> PushNotify[Gửi Push Notification thông báo thưởng điểm về máy người dân]
  PushNotify --> ShowSuccess[Cả hai máy hiển thị Biên lai giao dịch nộp rác thành công]
  ShowSuccess --> End`,
      ascii: `(●) BẮT ĐẦU: Người dân mang rác tái chế đến trạm thu gom của đối tác
 |
 v
[ Người dân mở app, chọn trạm thu gom tương ứng & Bấm "Tạo mã QR nộp rác" ]
 |
 v
[ Backend NestJS sinh mã Dynamic QR Token kèm hạn dùng 15 phút ]
 |
 v
[ Hiển thị mã QR động trên màn hình điện thoại người dân ]
 |
 v
[ Nhân viên đối tác mở chức năng Partner Scanner trên app quét mã QR ]
 |
 v
< Kiểm tra Anti-Replay: Token hash đã tồn tại trong Redis chưa? >
 |---[ Đã dùng ]---> [ Báo lỗi: Mã QR đã sử dụng ] ---> (◉) KẾT THÚC
 |---[ Chưa dùng ]
 v
< Kiểm tra thời hạn: Đã quá 15 phút chưa? >
 |---[ Quá hạn ]---> [ Báo lỗi: Mã QR đã hết hạn ] ---> (◉) KẾT THÚC
 |---[ Hợp lệ ]
 v
[ Lưu token hash vào Redis used_qr:token_hash để khóa chống dùng lại ]
 |
 v
[ Nhân viên đối tác cân rác thực tế (ví dụ: 4.5 kg Giấy carton) ]
 |
 v
[ Nhập loại rác và số kg cân được trên màn hình xác nhận ]
 |
 v
[ Nhấn nút "Xác nhận nộp rác" ]
 |
 v
[ Backend mở Database Transaction ]
 |
 v
[ Tính điểm: 4.5 kg * 20 điểm/kg = 90 điểm thưởng ]
 |
 v
[ INSERT dropoff_transactions (status = CONFIRMED, weight = 4.5) ]
 |
 v
[ UPDATE users SET points_balance = points_balance + 90 ]
 |
 v
[ INSERT point_transactions (type = EARNED, source = DROPOFF, +90đ) ]
 |
 v
[ Commit Database Transaction an toàn ]
 |
 v
[ Bắn Push Notification chúc mừng về điện thoại người dân ]
 |
 v
(◉) KẾT THÚC: Cả hai bên nhận biên lai giao dịch thành công`
    },
    {
      id: 'ACT-04',
      title: 'Sơ đồ Hoạt động: Quy trình Đổi Điểm lấy Voucher với Khóa Bi quan Concurrency-Safe',
      caption: 'Hình 2.10: Sơ đồ hoạt động chi tiết quy trình đổi voucher quà tặng an toàn đa luồng',
      mermaid: `flowchart TD
  Start([Người dùng chọn Voucher quà tặng]) --> ClickRedeem[Nhấn nút 'Đổi quà ngay']
  ClickRedeem --> SendRedeem[Gửi POST /api/v1/rewards/:id/redeem]
  SendRedeem --> BeginTx[Backend mở Database Transaction: queryRunner.startTransaction]
  BeginTx --> LockRow[Thực thi khóa dòng: SELECT * FROM rewards WHERE id = :id FOR UPDATE]
  LockRow --> WaitLock{Có luồng khác đang khóa?}
  WaitLock -- Có --> WaitQueue[Xếp hàng chờ giải phóng khóa dòng] --> LockAcquired[Giành được khóa dòng bi quan]
  WaitLock -- Không --> LockAcquired
  LockAcquired --> CheckStock{Số lượng tồn kho stock > 0?}
  CheckStock -- Không (Hết hàng) --> RollbackStock[Rollback Transaction] --> Return400Out[Báo lỗi: Quà tặng đã hết lượt đổi] --> End([Kết thúc])
  CheckStock -- Còn hàng --> CheckBalance{Số dư điểm của User >= points_cost?}
  CheckBalance -- Không đủ --> RollbackPoints[Rollback Transaction] --> Return400Pts[Báo lỗi: Số dư điểm không đủ để đổi] --> End
  CheckBalance -- Đủ điểm --> DecrStock[UPDATE rewards SET stock = stock - 1]
  DecrStock --> DecrUserPts[UPDATE users SET points_balance = points_balance - cost]
  DecrUserPts --> GenCode[Sinh chuỗi mã bí mật Voucher ngẫu nhiên an toàn]
  GenCode --> InsertRedemption[INSERT INTO redemptions status=ISSUED, expires_at=+30d]
  InsertRedemption --> InsertTx[INSERT INTO point_transactions type=REDEMPTION, points=-cost]
  InsertTx --> CommitTx[Commit Transaction & Giải phóng khóa dòng]
  CommitTx --> SendPayload[Trả về HTTP 200 kèm chi tiết mã Voucher phát hành]
  SendPayload --> ShowSuccess[App hiển thị pháo hoa & Lưu vào Ví voucher của tôi]
  ShowSuccess --> End`,
      ascii: `(●) BẮT ĐẦU: Người dùng duyệt Danh mục quà tặng trên Mobile App
 |
 v
[ Chọn voucher giảm giá và nhấn nút "Đổi quà ngay" ]
 |
 v
[ Gửi POST /api/v1/rewards/:id/redeem kèm JWT Token ]
 |
 v
[ Backend NestJS mở Database Transaction: queryRunner.startTransaction() ]
 |
 v
[ Thực thi truy vấn khóa dòng bi quan: SELECT * FROM rewards WHERE id = :id FOR UPDATE ]
 |
 v
< Có luồng giao dịch đồng thời khác đang giữ khóa không? >
 |---[ Có ]---> [ Xếp hàng chờ khóa dòng được giải phóng (Chống Race Condition) ]
 |                     |
 |                     v
 +---------------------+
 |
 v
[ Giành được khóa dòng độc quyền ]
 |
 v
< Kiểm tra tồn kho: stock > 0? >
 |---[ Hết kho (stock = 0) ]---> [ Rollback Transaction ]
 |                                      |
 |                                      v
 |                               [ Trả về lỗi 400: Quà tặng vừa hết lượt ] ---> (◉)
 |---[ Còn hàng ]
 v
< Kiểm tra số dư điểm: user.points_balance >= reward.points_cost? >
 |---[ Không đủ điểm ]----------> [ Rollback Transaction ]
 |                                      |
 |                                      v
 |                               [ Trả về lỗi 400: Điểm tích lũy không đủ ] ---> (◉)
 |---[ Đủ điểm ]
 v
[ Thực hiện các cập nhật nguyên tử (Atomic Updates): ]
 |  1. UPDATE rewards SET stock = stock - 1 WHERE id = :id
 |  2. UPDATE users SET points_balance = points_balance - cost WHERE id = :userId
 |  3. Sinh mã voucher ngẫu nhiên duy nhất (12 ký tự chữ số)
 |  4. INSERT INTO redemptions (user_id, reward_id, voucher_code, expires_at)
 |  5. INSERT INTO point_transactions (type = REDEMPTION, points = -cost)
 v
[ Commit Database Transaction & Tự động giải phóng khóa dòng ]
 |
 v
[ Trả về HTTP 200 OK kèm mã voucher và mã vạch hiển thị ]
 |
 v
(◉) KẾT THÚC: Ứng dụng hiển thị hiệu ứng đổi quà thành công và lưu vào ví`
    },
    {
      id: 'ACT-05',
      title: 'Sơ đồ Hoạt động: Quy trình Tham gia Trắc nghiệm Môi trường (Daily Quiz)',
      caption: 'Hình 2.11: Sơ đồ hoạt động chi tiết quy trình làm Quiz môi trường và nhận điểm',
      mermaid: `flowchart TD
  Start([Người dùng mở tab Quiz trên ứng dụng]) --> ReqQuiz[Gửi GET /api/v1/quiz/daily]
  ReqQuiz --> CheckCache{Bộ câu hỏi hôm nay đã có trong DB?}
  CheckCache -- Chưa có --> GenAI[Gọi Google Gemini GenAI sinh 5 câu hỏi phân loại rác]
  GenAI --> SaveQuizSet[Lưu DailyQuizSet và QuizQuestions vào PostgreSQL]
  CheckCache -- Đã có --> LoadQuizSet[Tải bộ câu hỏi từ PostgreSQL]
  SaveQuizSet --> LoadQuizSet
  LoadQuizSet --> CheckAttempt{User hôm nay đã làm quiz chưa?}
  CheckAttempt -- Đã làm rồi --> ShowPrevious[Hiển thị kết quả đã làm & thông báo: Quay lại vào ngày mai] --> End([Kết thúc])
  CheckAttempt -- Chưa làm --> StartQuiz[Hiển thị giao diện làm bài với đồng hồ bấm giờ]
  StartQuiz --> AnswerQuestions[Người dùng lần lượt chọn đáp án cho từng câu]
  AnswerQuestions --> SubmitQuiz[Nhấn 'Nộp bài': Gửi POST /api/v1/quiz/submit]
  SubmitQuiz --> GradeQuiz[Backend chấm điểm tự động đối chiếu quiz_options.is_correct]
  GradeQuiz --> SaveAttempt[Lưu bản ghi quiz_attempts & chi tiết đáp án quiz_attempt_answers]
  SaveAttempt --> CheckPass{Trả lời đúng >= 3/5 câu?}
  CheckPass -- Không đạt --> ShowResultFail[Báo kết quả & Hiển thị giải thích kiến thức xanh] --> End
  CheckPass -- Đạt chuẩn --> AwardQuizPoints[Cộng 15 điểm thưởng vào tài khoản người dùng]
  AwardQuizPoints --> UpdateStreak[Tự động kích hoạt điểm danh và tăng Streak ngày xanh]
  UpdateStreak --> ShowResultSuccess[Hiển thị kết quả xuất sắc, điểm thưởng và kiến thức giải thích]
  ShowResultSuccess --> End`,
      ascii: `(●) BẮT ĐẦU: Người dùng truy cập mục Daily Quiz trên Mobile App
 |
 v
[ Gửi GET /api/v1/quiz/daily ]
 |
 v
< Bộ câu hỏi của ngày hôm nay đã tồn tại trong hệ thống chưa? >
 |---[ Chưa có ]---> [ Gọi Gemini GenAI sinh tự động bộ 5 câu hỏi kiến thức xanh ]
 |                          |
 |                          v
 |                   [ Lưu vào daily_quiz_sets & quiz_questions trong CSDL ]
 |                          |
 |---[ Đã có ]<-------------+
 v
< Người dùng hôm nay đã nộp bài quiz này chưa? >
 |---[ Đã làm ]---> [ Hiển thị điểm số đã đạt & Nhắc quay lại vào ngày mai ] ---> (◉)
 |---[ Chưa làm ]
 v
[ Hiển thị giao diện câu hỏi trắc nghiệm tương tác ]
 |
 v
[ Người dùng chọn đáp án và bấm "Nộp bài" ]
 |
 v
[ Backend chấm điểm tự động đối chiếu với quiz_options.is_correct ]
 |
 v
[ Lưu bản ghi kết quả vào quiz_attempts & quiz_attempt_answers ]
 |
 v
< Người dùng trả lời đúng ít nhất 3 trên 5 câu không? >
 |---[ Không đạt ]---> [ Hiển thị giải thích cặn kẽ kiến thức môi trường ] ---> (◉)
 |---[ Đạt chuẩn ]
 v
[ Tự động cộng 15 điểm thưởng vào points_balance của tài khoản ]
 |
 v
[ Tự động tăng chuỗi ngày xanh Streak thêm 1 ngày ]
 |
 v
(◉) KẾT THÚC: Người dùng nhận điểm thưởng và nâng cao kiến thức phân loại rác`
    },
    {
      id: 'ACT-06',
      title: 'Sơ đồ Hoạt động: Quy trình Kiểm soát Chống Gian lận (Anti-Fraud Engine)',
      caption: 'Hình 2.12: Sơ đồ hoạt động chi tiết của công cụ kiểm soát và gắn cờ gian lận',
      mermaid: `flowchart TD
  Start([Phát sinh hành động của User: Scan rác / Nộp rác / Đổi quà]) --> CheckActionType{Loại hành động?}
  CheckActionType -- Scan rác AI --> CheckDailyLimit{Tổng scan hôm nay > 20 lượt?}
  CheckDailyLimit -- Vượt giới hạn --> FlagSpamDay[Ghi FraudFlag: SPAM_SCAN_DAILY, severity=LOW, Không cộng điểm] --> End([Kết thúc kiểm tra])
  CheckDailyLimit -- Trong hạn --> CheckCooldown{Khoảng cách 2 lần scan < 10 giây?}
  CheckCooldown -- Quá nhanh --> FlagSpamRapid[Ghi FraudFlag: SPAM_SCAN_RAPID, severity=MEDIUM, Không cộng điểm] --> End
  CheckCooldown -- Bình thường --> ActionValid[Hành động hợp lệ: Cho phép cộng điểm] --> End

  CheckActionType -- Nộp rác tại trạm --> CheckGPSDistance{Khoảng cách GPS User & Trạm > 2.0 km?}
  CheckGPSDistance -- Quá xa --> FlagGeoFraud[Ghi FraudFlag: DROPOFF_LOCATION_MISMATCH, severity=HIGH] --> BlockDropoff[Từ chối giao dịch nộp rác] --> End
  CheckGPSDistance -- Hợp lệ --> CheckWeightSpike{Khối lượng rác > 50 kg / lần?}
  CheckWeightSpike -- Bất thường --> FlagWeight[Ghi FraudFlag: UNUSUAL_DROPOFF_WEIGHT, severity=HIGH, Cần Admin duyệt] --> End
  CheckWeightSpike -- Bình thường --> ActionValid

  CheckActionType -- Đổi quà tặng --> CheckMultiAccount{1 Thiết bị đổi quá 3 tài khoản trong ngày?}
  CheckMultiAccount -- Đa tài khoản --> FlagMulti[Ghi FraudFlag: SUSPICIOUS_DEVICE_SHARING, severity=CRITICAL] --> LockAccount[Tạm khóa chức năng đổi quà & Báo Admin] --> End
  CheckMultiAccount -- Hợp lệ --> ActionValid`,
      ascii: `(●) BẮT ĐẦU: Phát sinh hành động từ phía Người dùng
 |
 v
< Phân loại sự kiện nghiệp vụ đang thực hiện >
 |
 +---> [ Sự kiện: Quét ảnh rác AI ]
 |        |
 |        v
 |     < Số lượt scan rác hợp lệ hôm nay đã vượt quá 20 lượt? >
 |        |---[ Có ]---> [ Gắn FraudFlag: SPAM_SCAN_DAILY (Mức LOW) ]
 |        |                     |
 |        |                     v
 |        |              [ Vẫn trả kết quả AI nhưng KHÔNG cộng điểm ] ---> (◉)
 |        |---[ Chưa ]
 |        v
 |     < Khoảng cách thời gian với lần scan gần nhất < 10 giây? >
 |        |---[ Quá nhanh ]---> [ Gắn FraudFlag: SPAM_SCAN_RAPID (Mức MEDIUM) ]
 |        |                            |
 |        |                            v
 |        |                     [ Chặn cộng điểm thưởng ] ---> (◉)
 |        |---[ Bình thường ]
 |        v
 |     [ Hợp lệ: Kích hoạt cộng điểm thưởng ] ---> (◉)
 |
 +---> [ Sự kiện: Nộp rác tái chế tại trạm ]
 |        |
 |        v
 |     < Khoảng cách tọa độ GPS của User so với tọa độ Trạm > 2.0 km? >
 |        |---[ Quá xa ]---> [ Gắn FraudFlag: DROPOFF_LOCATION_MISMATCH (Mức HIGH) ]
 |        |                         |
 |        |                         v
 |        |                  [ Từ chối giao dịch nộp rác ] ---> (◉)
 |        |---[ Đúng vị trí ]
 |        v
 |     < Khối lượng rác khai báo vượt ngưỡng bất thường (> 50 kg/lần)? >
 |        |---[ Bất thường ]---> [ Gắn FraudFlag: UNUSUAL_DROPOFF_WEIGHT ]
 |        |                             |
 |        |                             v
 |        |                      [ Tạm giữ điểm thưởng để Quản trị viên tra soát ]
 |        |---[ Hợp lệ ]
 |        v
 |     [ Hoàn tất giao dịch nộp rác ] ---> (◉)
 |
 +---> [ Sự kiện: Đổi quà tặng Voucher ]
          |
          v
       < Phát hiện cùng thiết bị đăng nhập đổi quà trên nhiều tài khoản? >
          |---[ Có dấu hiệu Farm điểm ]---> [ Gắn FraudFlag: SUSPICIOUS_DEVICE (Mức CRITICAL) ]
          |                                       |
          |                                       v
          |                                [ Tạm khóa tài khoản & Báo động Admin ] ---> (◉)
          |---[ Bình thường ]
          v
       [ Cho phép thực thi giao dịch đổi quà ] ---> (◉)`
    }
  ],

  // Bảng phân quyền Actor - Use Case
  permissionMatrix: {
    headers: ['Mã UC', 'Tên Use Case', 'Phân hệ', 'Citizen User', 'Dropoff Partner', 'System Admin'],
    rows: [
      ['UC-01', 'Đăng ký & Đăng nhập', 'Auth', 'X', 'X', 'X'],
      ['UC-02', 'Cập nhật Hồ sơ cá nhân', 'Auth', 'X', 'X', 'X'],
      ['UC-03', 'Đăng xuất & Thu hồi Token', 'Auth', 'X', 'X', 'X'],
      ['UC-04', 'Chụp ảnh & Nhận diện rác AI', 'AI Classification', 'X', '-', '-'],
      ['UC-05', 'Xem hướng dẫn bỏ rác chuẩn', 'AI Classification', 'X', 'X', '-'],
      ['UC-06', 'Gửi phản hồi sai nhãn AI', 'AI Feedback', 'X', '-', '-'],
      ['UC-07', 'Tra cứu lịch sử phân loại', 'AI Classification', 'X', '-', 'X (Tất cả)'],
      ['UC-08', 'Tích lũy điểm thưởng tự động', 'Gamification', 'X', '-', '-'],
      ['UC-09', 'Theo dõi Streak & Điểm danh', 'Gamification', 'X', '-', '-'],
      ['UC-10', 'Tham gia Quiz môi trường', 'Quiz', 'X', '-', '-'],
      ['UC-11', 'Đổi điểm lấy Voucher quà tặng', 'Rewards', 'X', '-', '-'],
      ['UC-12', 'Quản lý Ví Voucher cá nhân', 'Rewards', 'X', '-', '-'],
      ['UC-13', 'Xem Bảng xếp hạng & Huy hiệu', 'Gamification', 'X', 'X', '-'],
      ['UC-14', 'Tra cứu Bản đồ trạm rác', 'Locations', 'X', 'X', '-'],
      ['UC-15', 'Tạo mã QR nộp rác tái chế', 'Dropoff', 'X', '-', '-'],
      ['UC-16', 'Quét QR & Xác nhận nộp rác', 'Dropoff Partner', '-', 'X', '-'],
      ['UC-17', 'Kiểm duyệt nhãn AI & Dataset', 'Admin AI', '-', '-', 'X'],
      ['UC-18', 'Cấu hình Quy tắc Điểm thưởng', 'Admin Points', '-', '-', 'X'],
      ['UC-19', 'Quản lý Quà, Gian lận & Audit', 'Admin Core', '-', 'X (Quà)', 'X']
    ]
  },

  // 8 Detailed Use Cases
  detailedUseCases: [
    {
      id: 'UC-01',
      name: 'Đăng ký & Xác thực Tài khoản Người dùng',
      actor: 'Citizen User, Dropoff Partner, System Admin',
      preconditions: 'Người dùng có kết nối Internet và ứng dụng EcoHabit (Mobile/Web).',
      postconditions: 'Tài khoản được tạo lập trong CSDL; phát sinh cặp JSON Web Token (Access Token 15m, Refresh Token 7d); phiên đăng nhập được kích hoạt.',
      mainFlow: [
        '1. Người dùng chọn Đăng ký hoặc Đăng nhập trên màn hình chính.',
        '2. Người dùng nhập Email, Mật khẩu (tối thiểu 8 ký tự gồm chữ, số và ký tự đặc biệt) và Họ tên.',
        '3. Ứng dụng gửi HTTP POST request chứa thông tin đăng nhập đến /api/v1/auth/login hoặc /register.',
        '4. Máy chủ NestJS kiểm tra hợp lệ DTO (class-validator), truy vấn CSDL PostgreSQL.',
        '5. Máy chủ băm mật khẩu bằng bcrypt hoặc kiểm tra mật khẩu đã lưu bằng bcrypt.compare().',
        '6. Máy chủ sinh Access Token (ký bằng JWT_SECRET, TTL 15m) và Refresh Token (TTL 7d).',
        '7. Máy chủ lưu băm Refresh Token vào CSDL và trả về payload phản hồi cho client.',
        '8. Client lưu Access Token vào bộ nhớ an toàn (SecureStore trên Mobile, HttpOnly Cookie/Storage trên Web) và điều hướng đến màn hình chính.'
      ],
      alternativeFlow: [
        '2a. Đăng nhập bằng Google OAuth: Người dùng chọn Đăng nhập Google, ứng dụng nhận ID Token từ Google SDK và gửi về backend xác thực, tự động tạo tài khoản nếu là lần đầu đăng nhập.'
      ],
      exceptions: [
        '3a. Email không đúng định dạng hoặc đã tồn tại: Hệ thống trả mã lỗi 400 Bad Request / 409 Conflict kèm thông báo rõ ràng.',
        '5a. Sai thông tin mật khẩu: Hệ thống trả mã lỗi 401 Unauthorized và ghi nhận số lần thất bại chống Brute-Force.'
      ]
    },
    {
      id: 'UC-02',
      name: 'Phân loại Rác qua Ảnh chụp bằng Trợ lý AI',
      actor: 'Citizen User',
      preconditions: 'Người dùng đã đăng nhập và ứng dụng được cấp quyền truy cập Camera/Thư viện ảnh.',
      postconditions: 'Vật thể rác trong ảnh được phát hiện; nhãn phân loại và nhóm rác hiển thị; bản ghi phân loại được lưu vào bảng trash_classifications; điểm thưởng được cộng nếu hợp lệ.',
      mainFlow: [
        '1. Người dùng mở màn hình Camera trên ứng dụng di động EcoHabit và chụp ảnh vật thể rác thải (hoặc tải từ thư viện).',
        '2. Ứng dụng nén ảnh tối ưu kích thước và gửi multipart/form-data đến endpoint POST /api/v1/trash-classifications/predict.',
        '3. NestJS Backend tiếp nhận luồng tải ảnh, đồng thời upload lưu trữ bản gốc lên Cloudinary CDN để lấy secure_url.',
        '4. NestJS Backend chuyển tiếp ảnh đến AI Microservice (FastAPI) qua endpoint nội bộ POST /predict.',
        '5. FastAPI chạy mô hình YOLOv8s (best1.pt), thực hiện suy luận đa vật thể và tính toán Bounding Boxes, Confidence scores.',
        '6. FastAPI ánh xạ nhãn tiếng Anh sang tiếng Việt, nhóm rác theo Luật BVMT 2020 và trả về kết quả JSON cho NestJS.',
        '7. NestJS lưu bản ghi vào bảng trash_classifications với trường result_json lưu toàn bộ metadata.',
        '8. NestJS kiểm tra quy tắc Business Rules (BR-02, BR-03): nếu hợp lệ và chưa vượt giới hạn 20 lượt/ngày, tự động cộng điểm và cập nhật points_balance của user.',
        '9. Ứng dụng di động hiển thị kết quả phân loại trực quan: Hộp nhận diện bounding box, tên loại rác, nhóm rác theo luật định, hướng dẫn xử lý và số điểm thưởng nhận được.'
      ],
      alternativeFlow: [
        '5a. Ảnh không chứa vật thể rác nào nhận diện được: AI trả về danh sách detections rỗng. Hệ thống hiển thị thông báo "Không nhận diện được vật thể, vui lòng chụp rõ hơn ở góc khác" và không cộng điểm.'
      ],
      exceptions: [
        '3a. Lỗi kết nối AI Service: Nếu microservice FastAPI quá tải hoặc không phản hồi trong 3 giây, NestJS kích hoạt fallback trả về mã 503 Service Unavailable kèm thông báo thân thiện cho người dùng.',
        '8a. Phát hiện gian lận spam ảnh: Nếu người dùng scan liên tiếp trong < 10 giây hoặc vượt 20 lượt/ngày, hệ thống vẫn hiển thị kết quả phân loại nhưng không cộng điểm và ghi cờ FraudFlag SPAM_SCAN.'
      ]
    },
    {
      id: 'UC-03',
      name: 'Gửi Phản hồi / Khiếu nại Nhãn Phân loại AI',
      actor: 'Citizen User',
      preconditions: 'Người dùng vừa thực hiện phân loại rác hoặc đang xem chi tiết một bản ghi trong Lịch sử phân loại.',
      postconditions: 'Bản ghi phản hồi được tạo trong bảng ai_feedbacks với trạng thái PENDING; bản ghi được đưa vào danh sách chờ duyệt của Quản trị viên phục vụ Active Learning.',
      mainFlow: [
        '1. Người dùng thấy AI nhận diện sai loại rác và nhấn nút "Báo kết quả chưa đúng" trên màn hình kết quả.',
        '2. Ứng dụng hiển thị danh mục 9 loại rác chuẩn kèm ô nhập ghi chú bổ sung.',
        '3. Người dùng chọn nhãn chính xác theo quan sát thực tế (ví dụ: thực tế là Chai nhựa nhưng AI nhận diện thành Thủy tinh) và nhập lý do.',
        '4. Người dùng nhấn nút "Gửi phản hồi".',
        '5. Ứng dụng gửi HTTP POST đến /api/v1/ai-feedbacks kèm classification_id, suggested_label và user_notes.',
        '6. Máy chủ NestJS kiểm tra quyền sở hữu bản ghi classification, tạo bản ghi mới trong ai_feedbacks với status = PENDING.',
        '7. Hệ thống gửi thông báo cảm ơn người dùng đã đóng góp dữ liệu cải thiện cộng đồng và tặng 2 điểm khuyến khích.'
      ],
      alternativeFlow: [
        '3a. Người dùng có thể đính kèm thêm ảnh chụp góc khác nếu có để làm rõ chi tiết vật thể rác.'
      ],
      exceptions: [
        '5a. classification_id không tồn tại hoặc đã được gửi phản hồi trước đó: Hệ thống thông báo bản ghi đã được ghi nhận khiếu nại.'
      ]
    },
    {
      id: 'UC-04',
      name: 'Tra cứu Điểm Thu gom Rác Tái chế & Dẫn đường',
      actor: 'Citizen User, Dropoff Partner',
      preconditions: 'Thiết bị bật dịch vụ định vị GPS (hoặc người dùng nhập địa chỉ thủ công).',
      postconditions: 'Danh sách và vị trí trực quan các điểm thu gom rác tái chế, thùng rác thông minh hiển thị trên bản đồ tương tác.',
      mainFlow: [
        '1. Người dùng chuyển sang tab "Bản đồ" trên ứng dụng di động.',
        '2. Ứng dụng lấy tọa độ GPS hiện tại (latitude, longitude) và gửi GET request đến /api/v1/locations/nearby kèm bán kính tìm kiếm (mặc định 5km).',
        '3. NestJS Backend tính toán khoảng cách địa lý (Haversine formula hoặc PostGIS), lọc các trạm đang hoạt động (status = ACTIVE) và trả về danh sách kèm metadata (loại rác tiếp nhận, thời gian mở cửa, điện thoại liên hệ).',
        '4. Ứng dụng vẽ các điểm Marker tương tác trên bản đồ OpenStreetMap/Google Maps kèm phân màu theo loại rác.',
        '5. Người dùng nhấn vào một Marker để xem thẻ chi tiết thông tin trạm.',
        '6. Người dùng nhấn nút "Dẫn đường", ứng dụng mở ứng dụng bản đồ mặc định của thiết bị để bắt đầu điều hướng đường đi tối ưu.'
      ],
      alternativeFlow: [
        '2a. Người dùng áp dụng bộ lọc theo loại rác: Chọn chỉ hiển thị trạm nhận Pin cũ và Rác điện tử nguy hại. Ứng dụng gửi tham số filter waste_type và vẽ lại bản đồ tương ứng.'
      ],
      exceptions: [
        '2b. Người dùng từ chối cấp quyền GPS: Ứng dụng hiển thị vị trí mặc định tại trung tâm thành phố Đà Nẵng và cho phép tìm kiếm theo ô nhập địa chỉ.'
      ]
    },
    {
      id: 'UC-05',
      name: 'Nộp Rác Tái chế tại Trạm qua Xác thực Mã QR',
      actor: 'Citizen User (Người nộp), Dropoff Partner (Người tiếp nhận)',
      preconditions: 'Người dùng có mặt tại điểm thu gom và có rác tái chế đã phân loại; Đối tác thu gom đã đăng nhập tài khoản Partner.',
      postconditions: 'Giao dịch nộp rác hoàn tất trong dropoff_transactions; khối lượng rác được ghi nhận; người dùng được cộng điểm thưởng theo tỷ lệ trọng lượng; đối tác được cập nhật chỉ số thu gom.',
      mainFlow: [
        '1. Người dùng chọn điểm thu gom hiện tại trên ứng dụng di động và nhấn nút "Tạo mã nộp rác".',
        '2. Ứng dụng gửi yêu cầu đến /api/v1/dropoff/create-session và nhận về mã QR động có thời hạn 15 phút chứa token ký số bí mật.',
        '3. Người dùng xuất trình mã QR trên màn hình điện thoại cho nhân viên đối tác thu gom.',
        '4. Đối tác mở ứng dụng EcoHabit ở chế độ Partner Scanner và quét mã QR của người dùng.',
        '5. Hệ thống xác thực mã QR hợp lệ, chưa hết hạn và đúng điểm thu gom đối tác.',
        '6. Đối tác nhập loại rác tiếp nhận (Giấy, Kim loại, Nhựa...) và trọng lượng thực tế đo được trên cân (ví dụ: 3.5 kg).',
        '7. Đối tác nhấn "Xác nhận tiếp nhận rác".',
        '8. Backend NestJS mở Database Transaction: Tạo bản ghi dropoff_transactions (status = CONFIRMED), tính số điểm thưởng = weight_kg * rate (ví dụ: 3.5kg * 20 = 70 điểm), cộng điểm vào tài khoản user và tạo bản ghi point_transactions.',
        '9. Backend gửi thông báo thông báo đẩy tức thì (Push Notification) đến điện thoại của người dùng thông báo nộp rác thành công và số điểm được cộng.',
        '10. Màn hình cả hai bên hiển thị thông báo hoàn tất giao dịch.'
      ],
      alternativeFlow: [
        '5a. Mã QR hết hạn: Đối tác nhận thông báo mã QR đã quá thời gian hiệu lực, yêu cầu người dùng nhấn tạo lại mã mới.'
      ],
      exceptions: [
        '8a. Lỗi mạng khi đang thực hiện transaction: Database Transaction tự động Rollback toàn bộ, bảo đảm không cộng điểm trùng hoặc ghi nhận sai lệch số liệu.'
      ]
    },
    {
      id: 'UC-06',
      name: 'Đổi Điểm Thưởng Lấy Mã Voucher Quà tặng',
      actor: 'Citizen User',
      preconditions: 'Người dùng đã đăng nhập và có số dư điểm tích lũy lớn hơn hoặc bằng giá trị quy đổi của phần quà.',
      postconditions: 'Điểm người dùng bị trừ chính xác; số lượng tồn kho voucher giảm đi 1; bản ghi redemption được tạo kèm mã voucher bí mật hiển thị trong Ví voucher.',
      mainFlow: [
        '1. Người dùng truy cập tab "Đổi quà" trên ứng dụng và duyệt danh mục quà tặng.',
        '2. Người dùng chọn một voucher (ví dụ: Mã giảm giá 30k Highlands Coffee, cần 300 điểm).',
        '3. Ứng dụng hiển thị màn hình xác nhận gồm: Tên voucher, điều kiện sử dụng, hạn dùng, điểm hiện có và điểm sau khi đổi.',
        '4. Người dùng nhấn nút "Xác nhận đổi quà".',
        '5. Ứng dụng gửi HTTP POST đến /api/v1/rewards/:id/redeem.',
        '6. Backend NestJS khởi tạo một Database Transaction cấp độ READ COMMITTED và thực hiện khóa dòng bi quan: SELECT * FROM rewards WHERE id = :id FOR UPDATE.',
        '7. Backend kiểm tra đồng thời: (a) Phần quà đang ACTIVE, (b) stock > 0, (c) user.points_balance >= reward.points_cost.',
        '8. Backend thực hiện các cập nhật nguyên tử (Atomic updates):',
        '   - Giảm stock quà: UPDATE rewards SET stock = stock - 1 WHERE id = :id.',
        '   - Trừ điểm người dùng: UPDATE users SET points_balance = points_balance - :cost WHERE id = :userId.',
        '   - Tạo bản ghi giao dịch điểm: INSERT INTO point_transactions (type = REDEMPTION, points = -cost...).',
        '   - Tạo bản ghi đổi thưởng: INSERT INTO redemptions (user_id, reward_id, voucher_code, expires_at...).',
        '9. Commit Database Transaction.',
        '10. Backend trả về payload thành công kèm chi tiết mã voucher vừa phát hành.',
        '11. Ứng dụng di động hiển thị pháo hoa chúc mừng và chuyển hướng người dùng đến "Ví voucher của tôi".'
      ],
      alternativeFlow: [
        '7a. Số lượng tồn kho vừa hết đúng tích tắc người dùng bấm đổi (stock = 0): Hệ thống tự động Rollback, trả về mã lỗi 400 Bad Request kèm thông báo "Phần quà này vừa hết lượt đổi, vui lòng chọn phần quà khác".'
      ],
      exceptions: [
        '7b. Số dư điểm người dùng không đủ: Trả về mã lỗi 400 kèm thông báo "Bạn không đủ điểm để đổi quà này".'
      ]
    },
    {
      id: 'UC-07',
      name: 'Kiểm duyệt Phản hồi Sai nhãn AI & Vòng lặp Active Learning',
      actor: 'System Administrator',
      preconditions: 'Quản trị viên đã đăng nhập vào Web Admin Dashboard với quyền ADMIN.',
      postconditions: 'Phản hồi được cập nhật trạng thái REVIEWED; dữ liệu ảnh kèm nhãn chuẩn được gắn tag phục vụ xuất tập dữ liệu Retrain mô hình YOLOv8s.',
      mainFlow: [
        '1. Quản trị viên truy cập mục "Quản lý Phản hồi AI" trên Web Admin Dashboard.',
        '2. Hệ thống hiển thị bảng danh sách các phản hồi từ người dùng đang chờ duyệt (status = PENDING) kèm ảnh thumbnail, nhãn AI dự đoán ban đầu, nhãn người dùng đề xuất và độ tin cậy.',
        '3. Quản trị viên nhấn vào một phản hồi để xem chi tiết ảnh phóng to và bounding box ban đầu.',
        '4. Quản trị viên đối chiếu với thực tế và quyết định: (a) Chấp thuận nhãn người dùng đề xuất, (b) Chọn một nhãn chuẩn khác, hoặc (c) Bác bỏ phản hồi nếu người dùng báo sai.',
        '5. Nếu chấp thuận, Quản trị viên có thể tinh chỉnh lại tọa độ Bounding Box trực quan trên ảnh nếu cần thiết.',
        '6. Quản trị viên nhấn "Xác nhận duyệt".',
        '7. Backend cập nhật bản ghi ai_feedbacks thành APPROVED/REJECTED, cập nhật corrected_label, corrected_bounding_box trong trash_classifications và lưu nhật ký AdminAuditLog.',
        '8. Mẫu dữ liệu đã duyệt được tự động thêm cờ is_verified = true để sẵn sàng xuất định dạng YOLO (images + text annotation .txt) cho đợt huấn luyện tiếp theo.'
      ],
      alternativeFlow: [
        '4a. Quản trị viên chọn tính năng "Xuất Dataset Active Learning": Hệ thống đóng gói toàn bộ các mẫu ảnh và nhãn đã duyệt thành file .zip cấu trúc chuẩn YOLOv8 để huấn luyện viên tải về nạp vào pipeline train.py.'
      ],
      exceptions: [
        '7a. Bản ghi phản hồi đã bị một Admin khác xử lý trước đó: Hệ thống hiển thị cảnh báo dữ liệu đã được cập nhật và làm mới màn hình.'
      ]
    },
    {
      id: 'UC-08',
      name: 'Cấu hình Động Quy tắc Điểm thưởng (Point Rules Engine)',
      actor: 'System Administrator',
      preconditions: 'Quản trị viên đã đăng nhập Web Admin Dashboard.',
      postconditions: 'Quy tắc điểm thưởng mới được kích hoạt hoặc cập nhật; các giao dịch phát sinh sau đó lập tức áp dụng hệ số điểm mới mà không cần khởi động lại máy chủ backend.',
      mainFlow: [
        '1. Quản trị viên truy cập mục "Cấu hình Điểm thưởng" trên Web Admin Dashboard.',
        '2. Hệ thống tải danh sách các quy tắc hiện hành từ bảng point_rules (ví dụ: SCAN_RECYCLABLE = 10, SCAN_ORGANIC = 5, QUIZ_CORRECT = 15, DAILY_STREAK_7 = 50).',
        '3. Quản trị viên nhấn "Chỉnh sửa" một quy tắc hoặc "Thêm quy tắc mới".',
        '4. Quản trị viên nhập thông tin: Mã quy tắc (code), Tên hiển thị, Loại sự kiện (event_type), Số điểm quy đổi (points), Trạng thái kích hoạt (is_active).',
        '5. Quản trị viên nhấn "Lưu thay đổi".',
        '6. Web Admin gửi HTTP PUT/POST đến /api/v1/points/rules.',
        '7. Backend NestJS kiểm tra hợp lệ DTO, cập nhật bản ghi trong PostgreSQL và xóa cache quy tắc điểm trên Redis.',
        '8. Backend ghi lại nhật ký AdminAuditLog phục vụ tra soát.',
        '9. Hệ thống hiển thị thông báo cập nhật quy tắc điểm thành công.'
      ],
      alternativeFlow: [
        '4a. Tạo chiến dịch môi trường đặc biệt (ví dụ: "Ngày Trái Đất x2 điểm rác nhựa"): Quản trị viên tạo quy tắc mới với điểm thưởng nhân đôi và đặt thời hạn kích hoạt.'
      ],
      exceptions: [
        '6a. Mã quy tắc bị trùng lặp: Backend trả về lỗi 409 Conflict yêu cầu chọn mã code khác.'
      ]
    }
  ]
};
