// tools/srs_data/part1_srs.js
// Phần 1: Khảo sát và Đặc tả Yêu cầu Hệ thống (SRS)

module.exports = {
  header: {
    university: 'TRƯỜNG ĐẠI HỌC BÁCH KHOA – ĐẠI HỌC ĐÀ NẴNG',
    faculty: 'KHOA CÔNG NGHỆ THÔNG TIN',
    title: 'TÀI LIỆU KHẢO SÁT YÊU CẦU VÀ THIẾT KẾ KỸ THUẬT HỆ THỐNG',
    subtitle: 'HỆ THỐNG ECOHABIT: ỨNG DỤNG AI PHÂN LOẠI RÁC VÀ KHUYẾN KHÍCH BẢO VỆ MÔI TRƯỜNG',
    student: 'Cao Vũ Thu Nga',
    studentId: '102220199',
    class: '22T_DT4',
    advisor: 'ThS. Mai Văn Hà',
    date: 'Tháng 10/2026 – Đà Nẵng',
  },

  intro: {
    purpose: `Tài liệu Khảo sát Yêu cầu và Thiết kế Kỹ thuật Hệ thống (Software Requirements Specification & Technical System Design Document) được xây dựng nhằm cung cấp bức tranh toàn diện và chi tiết nhất về mặt nghiệp vụ, chức năng, phi chức năng cũng như kiến trúc công nghệ của Đồ án Tốt nghiệp EcoHabit. Tài liệu này đóng vai trò kim chỉ nam kỹ thuật cho toàn bộ chu kỳ phát triển hệ thống, từ giai đoạn khảo sát, thiết kế mô hình hóa UML, thiết kế cơ sở dữ liệu quan hệ, thiết kế kiến trúc Client-Server đa tầng đến việc hiện thực hóa khung dự án (Skeleton) đáp ứng chuẩn mực công nghiệp và yêu cầu học thuật của Trường Đại học Bách Khoa – Đại học Đà Nẵng.`,
    scope: `Phạm vi của tài liệu bao trùm toàn bộ 4 phân hệ hợp thành hệ sinh thái EcoHabit:
1. Phân hệ Ứng dụng Di động (Mobile App): Xây dựng trên React Native Expo SDK 52, NativeWind (TailwindCSS), dành cho Người dùng cá nhân (Citizen) và Đối tác thu gom (Dropoff Partner).
2. Phân hệ Web Quản trị (Admin Web Dashboard): Xây dựng trên React 18, Vite, TailwindCSS, dành cho Quản trị viên hệ thống (Admin) và Doanh nghiệp đối tác (Partner Portal).
3. Phân hệ Máy chủ Trung tâm (Core Backend API): Xây dựng trên nền tảng NestJS v10 modular architecture, TypeORM, kết nối cơ sở dữ liệu quan hệ PostgreSQL, bộ nhớ đệm Redis, tích hợp dịch vụ Cloudinary CDN.
4. Phân hệ Thị giác Máy tính AI (AI Inference Microservice): Xây dựng trên nền tảng FastAPI, PyTorch và mô hình Ultralytics YOLOv8s nhận diện đa vật thể rác thải thời gian thực.`
  },

  legalContext: {
    title: '1.1. Khảo sát Hiện trạng & Căn cứ Pháp lý Quản lý Chất thải Rắn Sinh hoạt',
    content: `Theo số liệu thống kê của Bộ Tài nguyên và Môi trường, mỗi ngày Việt Nam phát sinh hơn 65.000 tấn chất thải rắn sinh hoạt (CTRSH), trong đó khu vực đô thị chiếm khoảng 50%. Tỷ lệ rác thải được xử lý bằng phương pháp chôn lấp hợp vệ sinh và tái chế còn ở mức thấp (dưới 30%), phần lớn vẫn chôn lấp thô sơ hoặc lộ thiên, gây ô nhiễm nghiêm trọng nguồn nước ngầm, đất đai và phát thải khí nhà kính (metan CH4).

Về mặt pháp lý, Luật Bảo vệ Môi trường năm 2020 (Luật số 72/2020/QH14) đánh dấu bước ngoặt mang tính lịch sử tại Điều 75 và Điều 79, có hiệu lực bắt buộc thực thi từ ngày 01/01/2025:
1. Phân loại bắt buộc tại nguồn thành 3 nhóm lớn:
   - Nhóm 1: Chất thải rắn có khả năng tái sử dụng, tái chế (Giấy, kim loại, nhựa, thủy tinh, cao su, vải dệt).
   - Nhóm 2: Chất thải thực phẩm (Rác hữu cơ, thức ăn thừa, phụ phẩm nông nghiệp dễ phân hủy).
   - Nhóm 3: Chất thải rắn sinh hoạt khác (Bao gồm chất thải nguy hại phát sinh từ hộ gia đình như pin, ắc quy, bóng đèn huỳnh quang, thiết bị điện tử hỏng; và rác vô cơ không thể tái chế).
2. Chuyển đổi căn bản cơ chế tính phí thu gom rác: Từ hình thức cào bằng theo đầu người/hộ gia đình sang nguyên tắc kinh tế thị trường "Người gây ô nhiễm phải trả tiền" (tính giá dịch vụ thu gom, vận chuyển và xử lý dựa trên khối lượng hoặc thể tích chất thải thực tế phát sinh).

Khảo sát thực tế hành vi người dân cho thấy rào cản lớn nhất không phải là ý thức mà là "thiếu công cụ hỗ trợ nhận diện trực quan" và "thiếu cơ chế khuyến khích duy trì thói quen dài hạn". Nhiều loại rác có cấu tạo phức tạp (ví dụ hộp sữa giấy tráng nhôm, chai nhựa dính dầu mỡ, đồ chơi điện tử) khiến người dân bối rối không biết bỏ vào thùng rác nào. Hệ thống EcoHabit ra đời giải quyết trực diện bài toán này bằng công nghệ AI nhận diện tức thời qua camera và hệ thống điểm thưởng Gamification đổi voucher giá trị.`
  },

  personas: [
    {
      role: 'Citizen User (Người dân đô thị)',
      name: 'Nguyễn Văn An (28 tuổi, Nhân viên văn phòng tại Hải Châu, Đà Nẵng)',
      needs: 'Muốn phân loại rác nhanh chóng tại gia đình và văn phòng; không nhớ hết các quy định phân loại phức tạp; muốn tích lũy điểm thưởng từ hành vi sống xanh để đổi mã giảm giá cà phê, siêu thị.',
      frustrations: 'Không biết chính xác loại rác thuộc nhóm nào; thấy phân loại rác tốn công sức mà không được ghi nhận lợi ích cụ thể; ngại đi tìm điểm thu gom pin cũ hoặc rác điện tử vì không biết địa chỉ gần nhất.',
      ecoHabitRole: 'Tác nhân chính sử dụng ứng dụng di động để quét rác bằng AI, theo dõi chuỗi xanh (Streak), làm quiz tương tác và đổi quà tặng.'
    },
    {
      role: 'Dropoff Partner (Đại lý / Điểm thu gom đối tác)',
      name: 'Trần Thị Mai (45 tuổi, Chủ cơ sở thu gom phế liệu & rác tái chế đối tác)',
      needs: 'Cần công cụ xác thực nhanh các lượt người dân mang rác tái chế đến nộp; ghi nhận chính xác khối lượng (kg) hoặc số lượng theo từng loại rác; cấp điểm thưởng công bằng và minh bạch.',
      frustrations: 'Sợ người dân gian lận hoặc yêu cầu cộng điểm khống; thủ tục ghi sổ sách tay rườm rà, dễ thất thoát; khó quảng bá cơ sở thu gom đến cộng đồng xung quanh.',
      ecoHabitRole: 'Sử dụng chức năng Partner Scanner trên ứng dụng di động/web để quét mã QR giao dịch của người dùng, nhập trọng lượng rác thực tế và xác nhận hoàn tất giao dịch nộp rác.'
    },
    {
      role: 'System Administrator (Quản trị viên hệ thống)',
      name: 'Lê Hoàng Nam (32 tuổi, Kỹ sư vận hành nền tảng Môi trường EcoHabit)',
      needs: 'Giám sát toàn bộ hoạt động hệ sinh thái; kiểm soát độ chính xác của mô hình AI; duyệt các phản hồi khiếu nại sai nhãn của người dùng để thu thập dataset tái huấn luyện (Active Learning); quản lý kho voucher quà tặng và cấu hình quy tắc điểm.',
      frustrations: 'Thiếu dữ liệu thực tế ngoài đời thực để tinh chỉnh mô hình YOLOv8s; nguy cơ người dùng gian lận điểm thưởng qua ảnh chụp màn hình hoặc spam scan; việc thay đổi cơ chế điểm thưởng đòi hỏi sửa code nếu không có rules engine động.',
      ecoHabitRole: 'Sử dụng Web Admin Dashboard để quản lý danh mục, kiểm duyệt nhãn AI, theo dõi báo cáo phân tích rác thải, xử lý cờ gian lận (Fraud Flags) và tra soát nhật ký hệ thống (Audit Logs).'
    }
  ],

  // 25 Functional Requirements
  functionalRequirements: [
    { id: 'FR-01', name: 'Đăng ký & Đăng nhập đa phương thức', module: 'Auth', priority: 'Must-Have', desc: 'Cho phép người dùng đăng ký, đăng nhập an toàn bằng Email/Mật khẩu với chuẩn hóa JWT (Access Token & Refresh Token) và cơ chế mã hóa mật khẩu bcrypt.' },
    { id: 'FR-02', name: 'Quản lý Hồ sơ Cá nhân & Avatar', module: 'Users', priority: 'Must-Have', desc: 'Cho phép người dùng cập nhật thông tin cá nhân (họ tên, ngày sinh, số điện thoại), tải ảnh đại diện lên Cloudinary CDN và xem số dư điểm tích lũy.' },
    { id: 'FR-03', name: 'Chụp ảnh & Tải ảnh rác thải', module: 'AI & Mobile', priority: 'Must-Have', desc: 'Hỗ trợ chụp ảnh trực tiếp từ camera điện thoại với khung ngắm chuẩn hoặc chọn ảnh có sẵn từ thư viện ảnh thiết bị.' },
    { id: 'FR-04', name: 'Nhận diện phân loại rác bằng AI', module: 'AI Service', priority: 'Must-Have', desc: 'Gửi ảnh tới AI Microservice sử dụng YOLOv8s để nhận diện đa vật thể, trả về bounding boxes, nhãn dự đoán, độ tin cậy và nhóm rác trong thời gian < 1.5 giây.' },
    { id: 'FR-05', name: 'Hiển thị Hướng dẫn phân loại chi tiết', module: 'AI & Mobile', priority: 'Must-Have', desc: 'Hiển thị nhãn rác tiếng Việt, phân loại theo 3 nhóm Luật BVMT 2020, gợi ý loại thùng rác tương ứng (BIN / COLLECTION_POINT / CENTER) và chỉ dẫn xử lý an toàn.' },
    { id: 'FR-06', name: 'Gửi Phản hồi Sai nhãn AI (Feedback)', module: 'AI Feedback', priority: 'Must-Have', desc: 'Cho phép người dùng báo cáo khi AI dự đoán sai, chọn nhãn đúng và nhập ghi chú để đóng góp cho quy trình Active Learning cải thiện mô hình.' },
    { id: 'FR-07', name: 'Lưu trữ Lịch sử Phân loại rác', module: 'AI & History', priority: 'Must-Have', desc: 'Lưu vết toàn bộ các lượt phân loại của người dùng kèm ảnh gốc Cloudinary, kết quả JSON, tọa độ GPS (nếu có), số điểm nhận được và trạng thái kiểm duyệt.' },
    { id: 'FR-08', name: 'Cơ chế Tích lũy Điểm thưởng tự động', module: 'Points Engine', priority: 'Must-Have', desc: 'Tự động tính toán và cộng điểm thưởng vào tài khoản người dùng ngay sau lượt phân loại rác hợp lệ dựa trên cấu hình bảng quy tắc điểm hiện hành.' },
    { id: 'FR-09', name: 'Hệ thống Chuỗi Ngày Xanh (Daily Streak)', module: 'Gamification', priority: 'Should-Have', desc: 'Theo dõi chuỗi ngày liên tục người dùng có hành động phân loại rác hoặc học kiến thức xanh; thưởng thêm điểm bonus khi đạt các mốc 7 ngày, 14 ngày, 30 ngày.' },
    { id: 'FR-10', name: 'Cơ chế Kiểm soát Chống Gian lận (Anti-Fraud)', module: 'Fraud Control', priority: 'Must-Have', desc: 'Giới hạn số lượt scan hợp lệ tối đa trong ngày (mặc định 20 lượt), khoảng cách giữa 2 lần scan liên tiếp tối thiểu 10 giây; tự động gắn cờ Fraud Flag khi phát hiện bất thường.' },
    { id: 'FR-11', name: 'Tra cứu Bản đồ Điểm thu gom rác', module: 'Locations', priority: 'Must-Have', desc: 'Hiển thị danh sách và vị trí trực quan trên bản đồ tương tác các điểm thu gom rác tái chế, thùng rác phân loại và trạm thu gom rác nguy hại/pin cũ xung quanh người dùng.' },
    { id: 'FR-12', name: 'Lọc Điểm thu gom theo Loại rác & Bán kính', module: 'Locations', priority: 'Should-Have', desc: 'Cho phép người dùng lọc trạm theo danh mục rác tiếp nhận (pin, nhựa, giấy, rác điện tử) và sắp xếp theo khoảng cách địa lý gần nhất.' },
    { id: 'FR-13', name: 'Khởi tạo Mã QR Nộp rác tại Trạm', module: 'Dropoff', priority: 'Must-Have', desc: 'Người dùng chọn điểm thu gom và tạo mã QR động chứa thông tin giao dịch nộp rác có thời hạn hiệu lực (TTL) để đối tác quét xác nhận.' },
    { id: 'FR-14', name: 'Đối tác Quét QR & Ghi nhận Trọng lượng rác', module: 'Dropoff Partner', priority: 'Must-Have', desc: 'Ứng dụng phía Đối tác quét mã QR của người dùng, nhập loại rác tiếp nhận thực tế, khối lượng (kg) và xác nhận để kích hoạt cộng điểm tương ứng theo biểu giá.' },
    { id: 'FR-15', name: 'Danh mục Quà tặng & Voucher Đổi thưởng', module: 'Rewards', priority: 'Must-Have', desc: 'Hiển thị danh mục các phần quà, mã giảm giá ăn uống, voucher cây xanh, sản phẩm tái chế kèm thông tin điểm quy đổi, số lượng tồn kho và điều kiện sử dụng.' },
    { id: 'FR-16', name: 'Đổi điểm lấy Voucher an toàn đa luồng', module: 'Rewards', priority: 'Must-Have', desc: 'Cho phép người dùng dùng điểm tích lũy đổi voucher quà tặng với cơ chế khóa hàng bi quan (Pessimistic Locking) trong giao dịch CSDL, chống âm kho khi đổi đồng thời.' },
    { id: 'FR-17', name: 'Quản lý Ví Voucher của tôi & Sử dụng mã', module: 'Rewards', priority: 'Must-Have', desc: 'Lưu trữ các voucher đã đổi, hiển thị mã code bí mật hoặc mã vạch barcode/QR để người dùng xuất trình khi sử dụng tại các cửa hàng liên kết đối tác.' },
    { id: 'FR-18', name: 'Bảng Xếp hạng Cư dân Xanh (Leaderboard)', module: 'Leaderboard', priority: 'Should-Have', desc: 'Hiển thị bảng vinh danh top người dùng tích lũy điểm cao nhất theo Tuần, Tháng và Toàn thời gian; hỗ trợ caching Redis nâng cao hiệu năng truy vấn.' },
    { id: 'FR-19', name: 'Hệ thống Danh hiệu Môi trường (Badges)', module: 'Badges', priority: 'Should-Have', desc: 'Tự động mở khóa các danh hiệu môi trường (Người Mới Bắt Đầu, Tái Chế Gia, Dũng Sĩ Diệt Nhựa, Bậc Thầy Sống Xanh) khi người dùng đạt các ngưỡng mốc hành động.' },
    { id: 'FR-20', name: 'Trắc nghiệm Kiến thức Môi trường (Daily Quiz)', module: 'Quiz & GenAI', priority: 'Should-Have', desc: 'Cung cấp bộ câu hỏi trắc nghiệm ngắn hàng ngày về phân loại rác và bảo vệ môi trường tạo bởi GenAI Google Gemini, thưởng điểm khi người dùng trả lời chính xác.' },
    { id: 'FR-21', name: 'Dashboard Quản trị Thống kê Tổng thể', module: 'Admin Dashboard', priority: 'Must-Have', desc: 'Biểu đồ trực quan trên Web Admin thể hiện số lượt phân loại rác theo ngày, tỷ lệ phân bố các nhóm rác, số điểm thưởng phát hành, tỷ lệ phản hồi chính xác của AI.' },
    { id: 'FR-22', name: 'Kiểm duyệt Phản hồi AI & Xuất Dataset Retrain', module: 'Admin AI Feedback', priority: 'Must-Have', desc: 'Giao diện cho Quản trị viên duyệt khiếu nại sai nhãn của người dùng, xác nhận nhãn chuẩn và bounding box chính xác để xuất tập dữ liệu phục vụ Active Learning.' },
    { id: 'FR-23', name: 'Quản lý Động Quy tắc Điểm thưởng (Point Rules)', module: 'Admin Points', priority: 'Must-Have', desc: 'CRUD cấu hình các quy tắc cộng/trừ điểm cho từng hành động (Scan rác, Quiz, Checkin nộp rác, Thưởng streak) mà không cần can thiệp mã nguồn.' },
    { id: 'FR-24', name: 'Quản lý Kho Quà tặng & Doanh nghiệp Đối tác', module: 'Admin Rewards', priority: 'Must-Have', desc: 'Quản trị viên và Đối tác quản lý danh mục quà tặng, cập nhật hình ảnh, số lượng tồn kho, thời hạn chương trình và phương thức nhận quà tại điểm.' },
    { id: 'FR-25', name: 'Truy vết Nhật ký Kiểm toán Hệ thống (Audit Logs)', module: 'Audit Log', priority: 'Must-Have', desc: 'Ghi nhận toàn bộ thao tác nhạy cảm của Quản trị viên (khóa tài khoản, điều chỉnh điểm, duyệt đối tác, xóa quà) kèm timestamp, IP và metadata phục vụ an toàn thông tin.' }
  ],

  // 10 Non-Functional Requirements
  nonFunctionalRequirements: [
    { id: 'NFR-01', category: 'Hiệu năng (AI Latency)', metric: '< 1200ms (CPU) / < 80ms (GPU)', desc: 'Thời gian xử lý một yêu cầu suy luận ảnh của AI Microservice từ khi nhận payload đến khi trả về kết quả JSON bounding boxes phải dưới 1.2 giây trên CPU tiêu chuẩn.' },
    { id: 'NFR-02', category: 'Hiệu năng (Backend Throughput)', metric: 'p95 < 200ms tại 100 RPS', desc: '95% các yêu cầu HTTP REST API thông thường (không bao gồm AI inference) phải phản hồi dưới 200ms trong điều kiện tải 100 yêu cầu/giây.' },
    { id: 'NFR-03', category: 'Độ tin cậy & Sẵn sàng', metric: 'Uptime >= 99.5%', desc: 'Hệ thống vận hành liên tục 24/7; kiến trúc microservice phân tách giúp phân hệ Core Backend vẫn hoạt động bình thường ngay cả khi dịch vụ AI tạm ngắt kết nối.' },
    { id: 'NFR-04', category: 'Bảo mật Xác thực & Mật khẩu', metric: 'JWT + bcrypt (salt=10)', desc: 'Xác thực chuẩn stateless JWT; Access Token có thời hạn ngắn (15 phút), Refresh Token có thời hạn 7 ngày lưu trữ an toàn; 100% mật khẩu được băm bằng thuật toán bcrypt.' },
    { id: 'NFR-05', category: 'Bảo mật Mạng & Dữ liệu truyền', metric: 'HTTPS / TLS 1.3 & CORS', desc: 'Mọi luồng dữ liệu truyền giữa Mobile/Web và Backend bắt buộc mã hóa qua HTTPS/TLS 1.3; cấu hình Helmet chống tấn công XSS, Clickjacking và phân định CORS nghiêm ngặt.' },
    { id: 'NFR-06', category: 'Toàn vẹn Dữ liệu Đa luồng', metric: 'PostgreSQL ACID & Pessimistic Lock', desc: 'Bảo đảm tuyệt đối tính toàn vẹn số dư điểm người dùng và số lượng tồn kho quà tặng; sử dụng khóa bi quan SELECT FOR UPDATE ngăn chặn hoàn toàn hiện tượng Race Condition.' },
    { id: 'NFR-07', category: 'Khả năng Mở rộng (Scalability)', metric: 'Stateless & Dockerized Container', desc: 'Các dịch vụ Backend NestJS và AI FastAPI được đóng gói độc lập dưới dạng Docker containers, dễ dàng mở rộng chiều ngang (Horizontal Scaling) khi lưu lượng tăng đột biến.' },
    { id: 'NFR-08', category: 'Trải nghiệm Người dùng Di động', metric: '60 FPS, Tương thích iOS & Android', desc: 'Giao diện di động mượt mà, hỗ trợ chuẩn hình ảnh tối ưu, xử lý phản hồi rung (Haptic feedback), giao diện tương thích đồng thời trên hệ điều hành iOS và Android.' },
    { id: 'NFR-09', category: 'Khả năng Chịu lỗi Mạng (Resilience)', metric: 'Fallback Caching & Retry Policy', desc: 'Ứng dụng di động lưu đệm dữ liệu tĩnh (danh mục rác, quy tắc điểm); các API gọi ngoài (như Cloudinary, Gemini) có cơ chế retry và fallback dữ liệu mẫu khi rớt mạng.' },
    { id: 'NFR-10', category: 'Bảo mật Quyền riêng tư & GPS', metric: 'Bảo mật vị trí & Dữ liệu nhạy cảm', desc: 'Tọa độ GPS của người dùng chỉ được sử dụng cho mục đích tìm kiếm trạm thu gom và kiểm tra vị trí nộp rác, tuyệt đối không chia sẻ cho bên thứ ba.' }
  ],

  // 8 Business Rules
  businessRules: [
    {
      id: 'BR-01',
      name: 'Quy chuẩn Phân nhóm Rác Luật BVMT 2020',
      condition: 'Mọi vật thể rác thải được nhận diện bởi mô hình AI hoặc nhập thủ công',
      action: 'Bắt buộc quy về 1 trong 3 nhóm chính: 1. Rác tái chế (RECYCLABLE: giấy, nhựa, kim loại, thủy tinh, cao su, vải), 2. Rác hữu cơ (ORGANIC: thức ăn thừa, phụ phẩm nông nghiệp), 3. Rác khác (OTHER: rác vô cơ không tái chế và rác nguy hại hộ gia đình).'
    },
    {
      id: 'BR-02',
      name: 'Quy tắc Tích điểm Phân loại AI',
      condition: 'Người dùng chụp ảnh rác và AI nhận diện thành công với độ tin cậy confidence >= 0.40',
      action: 'Hệ thống tự động cộng điểm theo cấu hình: Rác tái chế được cộng 10 điểm, Rác hữu cơ được cộng 5 điểm, Rác sinh hoạt khác được cộng 2 điểm; ghi nhận vào bảng point_transactions.'
    },
    {
      id: 'BR-03',
      name: 'Quy tắc Kiểm soát Chống Gian lận (Anti-Fraud)',
      condition: 'Người dùng thực hiện quét ảnh phân loại rác liên tục trong ngày',
      action: 'Giới hạn tối đa 20 lượt scan hợp lệ được cộng điểm mỗi ngày. Khoảng cách thời gian tối thiểu giữa 2 lần scan liên tiếp của cùng 1 user là 10 giây. Nếu vượt quá, hệ thống vẫn nhận diện rác nhưng không cộng điểm và ghi cờ cảnh báo SPAM_SCAN.'
    },
    {
      id: 'BR-04',
      name: 'Quy tắc Duy trì Chuỗi Ngày Xanh (Streak)',
      condition: 'Người dùng thực hiện ít nhất 01 lượt scan phân loại rác hoặc hoàn thành Daily Quiz trong ngày',
      action: 'Tăng streak thêm 1 đơn vị. Nếu cách ngày mà không có hoạt động, chuỗi streak tự động reset về 1. Khi đạt mốc 7 ngày liên tục, thưởng thêm 50 điểm bonus; mốc 30 ngày thưởng 200 điểm bonus.'
    },
    {
      id: 'BR-05',
      name: 'Quy tắc Xác thực Nộp rác tại Trạm Đối tác',
      condition: 'Người dùng mang rác tái chế đến điểm thu gom đối tác đã đăng ký',
      action: 'Người dùng xuất trình mã QR nộp rác (hạn sử dụng 15 phút). Chỉ tài khoản có Role PARTNER gắn với điểm thu gom mới quét được QR, nhập khối lượng kg thực tế và xác nhận. Tỷ lệ cộng điểm chuẩn: 1kg giấy = 20 điểm, 1kg kim loại = 50 điểm, 1kg nhựa = 30 điểm.'
    },
    {
      id: 'BR-06',
      name: 'Quy tắc Đổi Quà & Hoàn Điểm',
      condition: 'Người dùng có số dư điểm khả dụng >= điểm yêu cầu của phần quà (points_cost)',
      action: 'Hệ thống trừ điểm ngay lập tức, phát sinh bản ghi redemption kèm mã voucher duy nhất có thời hạn 30 ngày. Điểm đã đổi không được hoàn trả ngoại trừ trường hợp lỗi kỹ thuật được Quản trị viên phê duyệt.'
    },
    {
      id: 'BR-07',
      name: 'Quy tắc Khóa Tồn kho Quà tặng (Stock Locking)',
      condition: 'Nhiều người dùng cùng thao tác đổi 1 phần quà có số lượng tồn kho giới hạn',
      action: 'Thực hiện khóa dòng bi quan (SELECT FOR UPDATE) trên bản ghi quà tặng. Nếu stock > 0, giảm stock đi 1 và xác nhận giao dịch. Nếu stock = 0, hủy giao dịch và thông báo quà tặng đã hết hàng.'
    },
    {
      id: 'BR-08',
      name: 'Quy trình Vòng lặp Học Chủ động (Active Learning Loop)',
      condition: 'Người dùng gửi phản hồi khiếu nại kết quả AI dự đoán chưa chính xác',
      action: 'Bản ghi phản hồi được đưa vào hàng đợi kiểm duyệt của Admin. Khi Admin xác nhận nhãn chuẩn và bounding box, mẫu ảnh được tự động gắn nhãn và chuyển vào kho dữ liệu Retraining để phục vụ phiên bản huấn luyện tiếp theo của mô hình.'
    }
  ]
};

