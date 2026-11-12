// tools/generate_srs_sdd.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const doc = require('./doc_helpers');
const part1 = require('./srs_data/part1_srs');
const part2 = require('./srs_data/part2_usecase');
const part3 = require('./srs_data/part3_architecture');
const part4 = require('./srs_data/part4_database');
const part5 = require('./srs_data/part5_skeleton');

console.log('=== ECOHABIT: GENERATING COMPREHENSIVE SRS & SDD (MILESTONE 2) ===');

// -------------------------------------------------------------
// 1. GENERATE MARKDOWN DOCUMENT
// -------------------------------------------------------------
function generateMarkdown() {
  let md = '';

  // Cover & Metadata
  md += `# ${part1.header.university}\n`;
  md += `## ${part1.header.faculty}\n\n`;
  md += `### BÁO CÁO KỸ THUẬT: ${part1.header.title}\n`;
  md += `#### ĐỀ TÀI: ${part1.header.subtitle}\n\n`;
  md += `> **Sinh viên thực hiện:** ${part1.header.student} (MSSV: ${part1.header.studentId} – Lớp: ${part1.header.class})  \n`;
  md += `> **Cán bộ hướng dẫn:** ${part1.header.advisor}  \n`;
  md += `> **Thời gian thực hiện:** ${part1.header.date}  \n\n`;
  md += `---\n\n`;

  // Lời nói đầu
  md += `## LỜI NÓI ĐẦU & MỤC ĐÍCH TÀI LIỆU\n\n`;
  md += `> [!NOTE]\n> ${part1.intro.purpose}\n\n`;
  md += `${part1.intro.scope}\n\n`;
  md += `---\n\n`;

  // PHẦN 1: SRS
  md += `## PHẦN 1: KHẢO SÁT VÀ ĐẶC TẢ YÊU CẦU HỆ THỐNG (SYSTEM REQUIREMENTS SPECIFICATION - SRS)\n\n`;
  md += `### ${part1.legalContext.title}\n\n`;
  md += `> [!IMPORTANT]\n> Căn cứ Điều 75 & 79 Luật Bảo vệ Môi trường 2020 (có hiệu lực từ ngày 01/01/2025), phân loại chất thải rắn sinh hoạt tại nguồn là bắt buộc và tính giá dịch vụ dựa trên khối lượng rác phát sinh.\n\n`;
  md += `${part1.legalContext.content}\n\n`;

  md += `### 1.2. Phân tích Tác nhân & Hồ sơ Người dùng (User Personas)\n\n`;
  part1.personas.forEach(p => {
    md += `#### ${p.role}: ${p.name}\n`;
    md += `- **Nhu cầu cốt lõi:** ${p.needs}\n`;
    md += `- **Khó khăn / Rào cản:** ${p.frustrations}\n`;
    md += `- **Vai trò trong hệ sinh thái EcoHabit:** ${p.ecoHabitRole}\n\n`;
  });

  md += `### 1.3. Bảng Đặc tả 25 Yêu cầu Chức năng (Functional Requirements)\n\n`;
  md += `| Mã FR | Tên chức năng | Phân hệ | Mức ưu tiên | Mô tả chi tiết |\n`;
  md += `|:---:|:---|:---|:---:|:---|\n`;
  part1.functionalRequirements.forEach(fr => {
    md += `| **${fr.id}** | ${fr.name} | ${fr.module} | \`${fr.priority}\` | ${fr.desc} |\n`;
  });
  md += `\n`;

  md += `### 1.4. Bảng Đặc tả 10 Yêu cầu Phi Chức năng (Non-Functional Requirements)\n\n`;
  md += `| Mã NFR | Hạng mục | Chỉ số đo lường (Metric) | Mô tả chi tiết yêu cầu kỹ thuật |\n`;
  md += `|:---:|:---|:---:|:---|\n`;
  part1.nonFunctionalRequirements.forEach(nfr => {
    md += `| **${nfr.id}** | ${nfr.category} | \`${nfr.metric}\` | ${nfr.desc} |\n`;
  });
  md += `\n`;

  md += `### 1.5. Bảng Đặc tả 8 Quy tắc Nghiệp vụ Cốt lõi (Business Rules & Anti-Fraud)\n\n`;
  md += `| Mã BR | Tên quy tắc nghiệp vụ | Điều kiện kích hoạt | Hành động xử lý của hệ thống |\n`;
  md += `|:---:|:---|:---|:---|\n`;
  part1.businessRules.forEach(br => {
    md += `| **${br.id}** | ${br.name} | ${br.condition} | ${br.action} |\n`;
  });
  md += `\n---\n\n`;

  // PHẦN 2: USE CASE MODELING
  md += `## PHẦN 2: THIẾT KẾ MÔ HÌNH USE CASE (USE CASE MODELING)\n\n`;
  md += `### 2.1. Phân rã 5 Phân hệ Chức năng Hệ thống\n\n`;
  md += `${part2.overview}\n\n`;
  part2.subsystems.forEach(sub => {
    md += `#### ${sub.name}\n`;
    sub.usecases.forEach(u => md += `- ${u}\n`);
    md += `\n`;
  });

  md += `### 2.2. Toàn bộ các Biểu đồ Use Case Hệ thống (UML Use Case Diagrams)\n\n`;
  part2.useCaseDiagrams.forEach((ucd, idx) => {
    md += `#### 2.2.${idx + 1}. ${ucd.title}\n\n`;
    md += `*${ucd.caption}*\n\n`;
    md += `\`\`\`mermaid\n${ucd.mermaid}\n\`\`\`\n\n`;
    md += `\`\`\`text\n${ucd.ascii}\n\`\`\`\n\n`;
  });

  md += `### 2.3. Ma trận Phân quyền Tác nhân - Use Case (Actor-Permission Matrix)\n\n`;
  md += `| ${part2.permissionMatrix.headers.join(' | ')} |\n`;
  md += `|${part2.permissionMatrix.headers.map(() => ':---').join('|')}|\n`;
  part2.permissionMatrix.rows.forEach(r => {
    md += `| ${r.join(' | ')} |\n`;
  });
  md += `\n`;

  md += `### 2.4. Đặc tả Chi tiết 8 Use Case Cốt lõi (Detailed Use Case Specifications)\n\n`;
  part2.detailedUseCases.forEach(uc => {
    md += `#### ${uc.id}: ${uc.name}\n\n`;
    md += `- **Tác nhân tham gia (Actors):** ${uc.actor}\n`;
    md += `- **Tiền điều kiện (Pre-conditions):** ${uc.preconditions}\n`;
    md += `- **Hậu điều kiện (Post-conditions):** ${uc.postconditions}\n\n`;
    md += `**Luồng sự kiện chính (Main Flow):**\n`;
    uc.mainFlow.forEach(s => md += `${s}\n`);
    md += `\n**Luồng sự kiện rẽ nhánh (Alternative Flow):**\n`;
    uc.alternativeFlow.forEach(s => md += `- ${s}\n`);
    md += `\n**Luồng ngoại lệ & Xử lý lỗi (Exceptions):**\n`;
    uc.exceptions.forEach(s => md += `- ${s}\n`);
    md += `\n`;
  });

  md += `### 2.5. Toàn bộ các Sơ đồ Hoạt động Chi tiết (Detailed Activity Diagrams)\n\n`;
  part2.activityDiagrams.forEach((act, idx) => {
    md += `#### 2.5.${idx + 1}. ${act.title}\n\n`;
    md += `*${act.caption}*\n\n`;
    md += `\`\`\`mermaid\n${act.mermaid}\n\`\`\`\n\n`;
    md += `\`\`\`text\n${act.ascii}\n\`\`\`\n\n`;
  });
  md += `---\n\n`;

  // PHẦN 3: KIẾN TRÚC CLIENT-SERVER
  md += `## PHẦN 3: THIẾT KẾ KIẾN TRÚC CLIENT-SERVER (CLIENT-SERVER ARCHITECTURAL DESIGN)\n\n`;
  md += `### 3.1. Mô hình Kiến trúc 4 Tầng Hướng Dịch vụ (4-Tier Architecture)\n\n`;
  md += `${part3.architectureOverview}\n\n`;
  md += `*${part3.architectureDiagram.caption}*\n\n`;
  md += `\`\`\`mermaid\n${part3.architectureDiagram.mermaid}\n\`\`\`\n\n`;
  md += `\`\`\`text\n${part3.architectureDiagram.ascii}\n\`\`\`\n\n`;

  part3.tiers.forEach(tier => {
    md += `#### ${tier.name}\n`;
    tier.components.forEach(c => md += `- ${c}\n`);
    md += `\n`;
  });

  md += `### 3.2. Chuẩn Thiết kế RESTful API & Đặc tả API Contracts\n\n`;
  md += `> [!TIP]\n> Hệ thống chuẩn hóa định dạng phản hồi JSON Envelope đồng nhất cho 100% các API:\n\n`;
  md += `\`\`\`json\n{\n  "success": true,\n  "statusCode": 200,\n  "data": { ... },\n  "message": "Thao tác thành công",\n  "timestamp": "2026-10-31T20:00:00.000Z"\n}\n\`\`\`\n\n`;
  md += `| ${part3.apiSpecifications.headers.join(' | ')} |\n`;
  md += `|:---:|:---|:---:|:---:|:---|\n`;
  part3.apiSpecifications.rows.forEach(r => {
    md += `| \`${r[0]}\` | \`${r[1]}\` | ${r[2]} | \`${r[3]}\` | ${r[4]} |\n`;
  });
  md += `\n`;

  md += `### 3.3. Toàn bộ các Sơ đồ Tuần tự Chi tiết (Detailed Sequence Diagrams)\n\n`;
  part3.sequenceDiagrams.forEach((seq, idx) => {
    md += `#### 3.3.${idx + 1}. ${seq.id}: ${seq.title}\n\n`;
    md += `*${seq.caption}*\n\n`;
    md += `*${seq.description}*\n\n`;
    md += `\`\`\`mermaid\n${seq.mermaid}\n\`\`\`\n\n`;
    md += `\`\`\`text\n${seq.ascii}\n\`\`\`\n\n`;
  });

  md += `### 3.4. Chiến lược Bảo mật & Tối ưu Hiệu năng Toàn diện\n\n`;
  part3.securityAndPerformance.forEach(item => {
    md += `#### ${item.area}\n`;
    md += `${item.detail}\n\n`;
  });
  md += `---\n\n`;

  // PHẦN 4: CƠ SỞ DỮ LIỆU
  md += `## PHẦN 4: THIẾT KẾ CƠ SỞ DỮ LIỆU QUAN HỆ (ERD & DATA DICTIONARY)\n\n`;
  md += `### 4.1. Sơ đồ Quan hệ Thực thể Toàn diện (Comprehensive ERD)\n\n`;
  md += `${part4.erdOverview}\n\n`;
  md += `*${part4.erdDiagram.caption}*\n\n`;
  md += `\`\`\`mermaid\n${part4.erdDiagram.mermaid}\n\`\`\`\n\n`;
  md += `\`\`\`text\n${part4.erdDiagram.ascii}\n\`\`\`\n\n`;

  md += `### 4.2. Từ điển Dữ liệu Chi tiết (Detailed Data Dictionary - 25 Bảng Thực thể)\n\n`;
  part4.tables.forEach((t, idx) => {
    md += `#### Bảng ${idx + 1}: \`${t.name}\`\n`;
    md += `*${t.description}*\n\n`;
    md += `| Tên cột | Kiểu dữ liệu | Ràng buộc | Diễn giải ý nghĩa nghiệp vụ |\n`;
    md += `|:---|:---|:---:|:---|\n`;
    t.columns.forEach(c => {
      md += `| \`${c[0]}\` | \`${c[1]}\` | ${c[2]} | ${c[3]} |\n`;
    });
    md += `\n`;
  });

  md += `### 4.3. Thiết kế Lưu trữ Bán cấu trúc JSONB trong PostgreSQL\n\n`;
  md += `${part4.jsonbStrategy}\n\n`;
  md += `---\n\n`;

  // PHẦN 5: SKELETON
  md += `## PHẦN 5: THIẾT KẾ VÀ DỰNG SKELETON DỰ ÁN (PROJECT SCAFFOLDING)\n\n`;
  md += `### 5.1. Cấu trúc Cây Thư mục Toàn dự án (Monorepo Workspace)\n\n`;
  md += `${part5.scaffoldingOverview}\n\n`;

  md += `#### 1. Cấu trúc Phân hệ Core Backend (\`backend/\` - NestJS v10)\n\n`;
  md += `\`\`\`text\n${part5.directoryStructures.backend}\n\`\`\`\n\n`;

  md += `#### 2. Cấu trúc Phân hệ AI Inference Microservice (\`ai-service/\` - FastAPI)\n\n`;
  md += `\`\`\`text\n${part5.directoryStructures.aiService}\n\`\`\`\n\n`;

  md += `#### 3. Cấu trúc Phân hệ Mobile App (\`mobile/\` - React Native Expo)\n\n`;
  md += `\`\`\`text\n${part5.directoryStructures.mobile}\n\`\`\`\n\n`;

  md += `#### 4. Cấu trúc Phân hệ Web Admin (\`web/\` - React 18 + Vite)\n\n`;
  md += `\`\`\`text\n${part5.directoryStructures.web}\n\`\`\`\n\n`;

  md += `### 5.2. Nguyên lý Module hóa và Dependency Injection trong Core Backend\n\n`;
  md += `${part5.dependencyInjection}\n\n`;

  md += `### 5.3. Cấu hình Môi trường & Đặc tả Biến Môi trường (.env Specifications)\n\n`;
  md += `| ${part5.envSpecifications.headers.join(' | ')} |\n`;
  md += `|:---:|:---|:---|:---|\n`;
  part5.envSpecifications.rows.forEach(r => {
    md += `| **${r[0]}** | \`${r[1]}\` | ${r[2]} | \`${r[3]}\` |\n`;
  });
  md += `\n`;

  md += `### 5.4. Kịch bản Khởi chạy, Kiểm thử và Xác minh Hệ thống (Runbook)\n\n`;
  md += `${part5.startupGuide}\n\n`;
  md += `---\n\n`;

  // KẾT LUẬN
  md += `## KẾT LUẬN VÀ KẾ HOẠCH BƯỚC TIẾP THEO (MILESTONE 3)\n\n`;
  md += `${part5.conclusion}\n\n`;

  const mdPath = path.resolve('document/102220199_Cao Vu Thu Nga_Tai Lieu Khao Sat Yeu Cau Va Thiet Ke He Thong.md');
  fs.writeFileSync(mdPath, md, 'utf8');
  console.log(`[MD] Successfully written to: ${mdPath} (${Buffer.byteLength(md, 'utf8')} bytes)`);
}

// -------------------------------------------------------------
// 2. GENERATE OPENXML DOCX DOCUMENT
// -------------------------------------------------------------
function generateDocx() {
  let xml = '';

  // Cover Page
  xml += doc.p(part1.header.university, { align: 'center', bold: true, size: 14, before: 200, after: 60 });
  xml += doc.p(part1.header.faculty, { align: 'center', bold: true, size: 14, before: 60, after: 400 });
  
  xml += doc.p('BÁO CÁO KỸ THUẬT', { align: 'center', bold: true, size: 16, color: '1F497D', before: 600, after: 120 });
  xml += doc.p(part1.header.title, { align: 'center', bold: true, size: 18, color: '1F497D', before: 120, after: 200 });
  xml += doc.p(part1.header.subtitle, { align: 'center', bold: true, italic: true, size: 15, color: '2E74B5', before: 120, after: 600 });

  xml += doc.callout('THÔNG TIN ĐỒ ÁN TỐT NGHIỆP', 
    `• Sinh viên thực hiện: ${part1.header.student} (MSSV: ${part1.header.studentId} – Lớp: ${part1.header.class})\n` +
    `• Cán bộ hướng dẫn: ${part1.header.advisor}\n` +
    `• Giai đoạn thực hiện: Milestone 2 (19/10 – 31/10/2026)\n` +
    `• Đơn vị: Khoa Công nghệ Thông tin – Trường Đại học Bách Khoa, Đại học Đà Nẵng`
  );

  xml += doc.p(part1.header.date, { align: 'center', italic: true, size: 13, before: 800, after: 200 });
  xml += doc.pageBreak();

  // Lời nói đầu
  xml += doc.h1('LỜI NÓI ĐẦU & MỤC ĐÍCH TÀI LIỆU');
  xml += doc.p(part1.intro.purpose);
  xml += doc.p(part1.intro.scope);

  // PHẦN 1: SRS
  xml += doc.h1('PHẦN 1: KHẢO SÁT VÀ ĐẶC TẢ YÊU CẦU HỆ THỐNG (SRS)', true);
  xml += doc.h2(part1.legalContext.title);
  xml += doc.alertBox('IMPORTANT', 'CĂN CỨ PHÁP LÝ BẮT BUỘC', 'Theo Điều 75 & 79 Luật Bảo vệ Môi trường 2020 (hiệu lực từ 01/01/2025), phân loại chất thải rắn sinh hoạt tại nguồn là bắt buộc và giá dịch vụ thu gom được tính dựa trên khối lượng/thể tích rác phát sinh.');
  xml += doc.p(part1.legalContext.content);

  xml += doc.h2('1.2. Phân tích Tác nhân & Hồ sơ Người dùng (User Personas)');
  part1.personas.forEach(p => {
    xml += doc.h3(`${p.role}: ${p.name}`);
    xml += doc.bullet(`Nhu cầu cốt lõi: ${p.needs}`);
    xml += doc.bullet(`Khó khăn / Rào cản: ${p.frustrations}`);
    xml += doc.bullet(`Vai trò trong EcoHabit: ${p.ecoHabitRole}`);
  });

  xml += doc.h2('1.3. Bảng Đặc tả 25 Yêu cầu Chức năng (Functional Requirements)');
  xml += doc.table(
    ['Mã FR', 'Tên chức năng', 'Phân hệ', 'Ưu tiên', 'Mô tả chi tiết yêu cầu'],
    part1.functionalRequirements.map(fr => [fr.id, fr.name, fr.module, fr.priority, fr.desc]),
    [1000, 2200, 1400, 1200, 3400]
  );

  xml += doc.h2('1.4. Bảng Đặc tả 10 Yêu cầu Phi Chức năng (Non-Functional Requirements)');
  xml += doc.table(
    ['Mã NFR', 'Hạng mục', 'Chỉ số đo lường (Metric)', 'Mô tả chi tiết kỹ thuật'],
    part1.nonFunctionalRequirements.map(nfr => [nfr.id, nfr.category, nfr.metric, nfr.desc]),
    [1100, 2000, 2200, 3900]
  );

  xml += doc.h2('1.5. Bảng Đặc tả 8 Quy tắc Nghiệp vụ Cốt lõi (Business Rules & Anti-Fraud)');
  xml += doc.table(
    ['Mã BR', 'Tên quy tắc', 'Điều kiện kích hoạt', 'Hành động xử lý của hệ thống'],
    part1.businessRules.map(br => [br.id, br.name, br.condition, br.action]),
    [1000, 2200, 2600, 3400]
  );

  // PHẦN 2: USE CASE
  xml += doc.h1('PHẦN 2: THIẾT KẾ MÔ HÌNH USE CASE (USE CASE MODELING)', true);
  xml += doc.h2('2.1. Phân rã 5 Phân hệ Chức năng Hệ thống');
  xml += doc.p(part2.overview);
  part2.subsystems.forEach(sub => {
    xml += doc.h3(sub.name);
    sub.usecases.forEach(u => xml += doc.bullet(u));
  });

  xml += doc.h2('2.2. Toàn bộ các Biểu đồ Use Case Hệ thống (UML Use Case Diagrams)');
  part2.useCaseDiagrams.forEach(ucd => {
    xml += doc.h3(ucd.title);
    xml += doc.diagramBox(ucd.title, ucd.ascii, ucd.caption);
  });

  xml += doc.h2('2.3. Ma trận Phân quyền Tác nhân - Use Case (Actor-Permission Matrix)');
  xml += doc.table(
    part2.permissionMatrix.headers,
    part2.permissionMatrix.rows,
    [1000, 2400, 1800, 1300, 1300, 1400]
  );

  xml += doc.h2('2.4. Đặc tả Chi tiết 8 Use Case Cốt lõi (Detailed Use Case Specifications)');
  part2.detailedUseCases.forEach(uc => {
    xml += doc.h3(`${uc.id}: ${uc.name}`);
    xml += doc.bullet(`Tác nhân tham gia: ${uc.actor}`);
    xml += doc.bullet(`Tiền điều kiện: ${uc.preconditions}`);
    xml += doc.bullet(`Hậu điều kiện: ${uc.postconditions}`);
    xml += doc.p('Luồng sự kiện chính (Main Flow):', { bold: true, before: 80, after: 40 });
    uc.mainFlow.forEach(s => xml += doc.bullet(s, 1));
    xml += doc.p('Luồng sự kiện rẽ nhánh (Alternative Flow):', { bold: true, before: 80, after: 40 });
    uc.alternativeFlow.forEach(s => xml += doc.bullet(s, 1));
    xml += doc.p('Luồng ngoại lệ & Xử lý sự cố (Exceptions):', { bold: true, before: 80, after: 40 });
    uc.exceptions.forEach(s => xml += doc.bullet(s, 1));
  });

  xml += doc.h2('2.5. Toàn bộ các Sơ đồ Hoạt động Chi tiết (Detailed Activity Diagrams)');
  part2.activityDiagrams.forEach(act => {
    xml += doc.h3(act.title);
    xml += doc.diagramBox(act.title, act.ascii, act.caption);
  });

  // PHẦN 3: KIẾN TRÚC CLIENT-SERVER
  xml += doc.h1('PHẦN 3: THIẾT KẾ KIẾN TRÚC CLIENT-SERVER (SDD)', true);
  xml += doc.h2('3.1. Mô hình Kiến trúc 4 Tầng Hướng Dịch vụ (4-Tier Architecture)');
  xml += doc.p(part3.architectureOverview);
  xml += doc.diagramBox(part3.architectureDiagram.title, part3.architectureDiagram.ascii, part3.architectureDiagram.caption);

  part3.tiers.forEach(tier => {
    xml += doc.h3(tier.name);
    tier.components.forEach(c => xml += doc.bullet(c));
  });

  xml += doc.h2('3.2. Chuẩn Thiết kế RESTful API & Đặc tả API Contracts');
  xml += doc.callout('Quy chuẩn Phản hồi JSON Envelope Đồng nhất',
    `{\n  "success": true,\n  "statusCode": 200,\n  "data": { ... },\n  "message": "Thao tác thành công",\n  "timestamp": "2026-10-31T20:00:00.000Z"\n}`
  );
  xml += doc.table(
    part3.apiSpecifications.headers,
    part3.apiSpecifications.rows,
    [1000, 3200, 1500, 1100, 2400]
  );

  xml += doc.h2('3.3. Toàn bộ các Sơ đồ Tuần tự Chi tiết (Detailed Sequence Diagrams)');
  part3.sequenceDiagrams.forEach(seq => {
    xml += doc.h3(`${seq.id}: ${seq.title}`);
    xml += doc.p(seq.description, { italic: true });
    xml += doc.diagramBox(seq.title, seq.ascii, seq.caption);
  });

  xml += doc.h2('3.4. Chiến lược Bảo mật & Tối ưu Hiệu năng Toàn diện');
  part3.securityAndPerformance.forEach(item => {
    xml += doc.h3(item.area);
    xml += doc.p(item.detail);
  });

  // PHẦN 4: CƠ SỞ DỮ LIỆU
  xml += doc.h1('PHẦN 4: THIẾT KẾ CƠ SỞ DỮ LIỆU QUAN HỆ (ERD & DATA DICTIONARY)', true);
  xml += doc.h2('4.1. Sơ đồ Quan hệ Thực thể Toàn diện (Comprehensive ERD)');
  xml += doc.p(part4.erdOverview);
  xml += doc.diagramBox(part4.erdDiagram.title, part4.erdDiagram.ascii, part4.erdDiagram.caption);

  xml += doc.h2('4.2. Từ điển Dữ liệu Chi tiết (Detailed Data Dictionary - 25 Bảng)');
  part4.tables.forEach((t, idx) => {
    xml += doc.h3(`Bảng ${idx + 1}: ${t.name}`);
    xml += doc.p(t.description, { italic: true });
    xml += doc.table(
      ['Tên cột', 'Kiểu dữ liệu', 'Ràng buộc', 'Diễn giải ý nghĩa'],
      t.columns,
      [2200, 1800, 1800, 3400]
    );
  });

  xml += doc.h2('4.3. Thiết kế Lưu trữ Bán cấu trúc JSONB trong PostgreSQL');
  xml += doc.p(part4.jsonbStrategy);

  // PHẦN 5: SKELETON
  xml += doc.h1('PHẦN 5: THIẾT KẾ VÀ DỰNG SKELETON DỰ ÁN', true);
  xml += doc.h2('5.1. Cấu trúc Cây Thư mục Toàn dự án (Monorepo Workspace)');
  xml += doc.p(part5.scaffoldingOverview);

  xml += doc.h3('1. Cấu trúc Phân hệ Core Backend (backend/ - NestJS v10)');
  xml += doc.codeBlock(part5.directoryStructures.backend);

  xml += doc.h3('2. Cấu trúc Phân hệ AI Microservice (ai-service/ - FastAPI)');
  xml += doc.codeBlock(part5.directoryStructures.aiService);

  xml += doc.h3('3. Cấu trúc Phân hệ Mobile App (mobile/ - React Native Expo)');
  xml += doc.codeBlock(part5.directoryStructures.mobile);

  xml += doc.h3('4. Cấu trúc Phân hệ Web Admin (web/ - React 18 + Vite)');
  xml += doc.codeBlock(part5.directoryStructures.web);

  xml += doc.h2('5.2. Nguyên lý Module hóa và Dependency Injection trong Core Backend');
  xml += doc.p(part5.dependencyInjection);

  xml += doc.h2('5.3. Cấu hình Môi trường & Đặc tả Biến Môi trường (.env Specifications)');
  xml += doc.table(
    part5.envSpecifications.headers,
    part5.envSpecifications.rows,
    [1400, 2600, 2800, 2400]
  );

  xml += doc.h2('5.4. Kịch bản Khởi chạy, Kiểm thử và Xác minh Hệ thống (Runbook)');
  xml += doc.p(part5.startupGuide);

  // KẾT LUẬN
  xml += doc.h1('KẾT LUẬN VÀ KẾ HOẠCH BƯỚC TIẾP THEO (MILESTONE 3)', true);
  xml += doc.p(part5.conclusion);

  // Ensure template is extracted
  const tempTemplateDir = path.resolve('tools/temp_template');
  if (!fs.existsSync(tempTemplateDir)) {
    const baseDocx = path.resolve('document/102220199_Cao Vu Thu Nga_Bao Cao Do An Tot Nghiep_Giai Doan 1.docx');
    console.log(`[TEMPLATE] Extracting base styles from: ${baseDocx}`);
    execSync(`powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${baseDocx.replace(/\\/g, '/')}', '${tempTemplateDir.replace(/\\/g, '/')}')"`);
  }

  // Read prefix and suffix from temp_template/word/document.xml
  const templateDocPath = path.resolve('tools/temp_template/word/document.xml');
  const templateXml = fs.readFileSync(templateDocPath, 'utf8');

  const bodyStartMatch = templateXml.match(/([\s\S]*?<w:body>)/);
  if (!bodyStartMatch) throw new Error('Could not find <w:body> in template document.xml');
  const bodyPrefix = bodyStartMatch[1];

  const sectPrMatch = templateXml.match(/(<w:sectPr[\s\S]*?<\/w:sectPr>\s*<\/w:body>\s*<\/w:document>)/);
  if (!sectPrMatch) throw new Error('Could not find <w:sectPr> in template document.xml');
  const bodySuffix = sectPrMatch[1];

  const fullDocumentXml = bodyPrefix + xml + bodySuffix;

  // Prepare temp_srs directory
  const tempSrsDir = path.resolve('tools/temp_srs');
  if (fs.existsSync(tempSrsDir)) {
    fs.rmSync(tempSrsDir, { recursive: true, force: true });
  }

  // Copy template files to temp_srs
  fs.cpSync(tempTemplateDir, tempSrsDir, { recursive: true });

  // Overwrite document.xml
  const targetDocXmlPath = path.join(tempSrsDir, 'word/document.xml');
  fs.writeFileSync(targetDocXmlPath, fullDocumentXml, 'utf8');
  console.log(`[XML] Replaced word/document.xml in temp_srs (${Buffer.byteLength(fullDocumentXml, 'utf8')} bytes)`);

  // Package docx using zip_docx.ps1
  const destZipPath = path.resolve('document/102220199_Cao Vu Thu Nga_Tai Lieu Khao Sat Yeu Cau Va Thiet Ke He Thong.docx');
  const cmd = `powershell -ExecutionPolicy Bypass -File tools/zip_docx.ps1 -SourceDir "${tempSrsDir}" -DestZip "${destZipPath}"`;
  console.log(`[ZIP] Running packaging script: ${cmd}`);
  const output = execSync(cmd, { encoding: 'utf8' });
  console.log(output);

  const stats = fs.statSync(destZipPath);
  console.log(`[DOCX] Successfully generated: ${destZipPath} (${stats.size} bytes)`);

  // Clean up temp directories
  fs.rmSync(tempSrsDir, { recursive: true, force: true });
  fs.rmSync(tempTemplateDir, { recursive: true, force: true });
  console.log(`[CLEANUP] Removed temporary directories: ${tempSrsDir}, ${tempTemplateDir}`);
}

// RUN GENERATION
generateMarkdown();
generateDocx();

console.log('=== ALL DELIVERABLES GENERATED & FORMATTED SUCCESSFULLY ===');
