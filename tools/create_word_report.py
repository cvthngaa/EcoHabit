import docx
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml

doc = docx.Document()

# Set page margins
sections = doc.sections
for section in sections:
    section.top_margin = Cm(1.8)
    section.bottom_margin = Cm(1.8)
    section.left_margin = Cm(2.0)
    section.right_margin = Cm(1.5)

# Set base style font
style = doc.styles['Normal']
font = style.font
font.name = 'Times New Roman'
font.size = Pt(11)
font.color.rgb = RGBColor(0, 0, 0)

def set_cell_border(cell, **kwargs):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = parse_xml(r'''
        <w:tcBorders xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
            <w:top w:val="{top}" w:sz="4" w:space="0" w:color="000000"/>
            <w:left w:val="{left}" w:sz="4" w:space="0" w:color="000000"/>
            <w:bottom w:val="{bottom}" w:sz="4" w:space="0" w:color="000000"/>
            <w:right w:val="{right}" w:sz="4" w:space="0" w:color="000000"/>
        </w:tcBorders>
    '''.format(
        top=kwargs.get('top', 'single'),
        left=kwargs.get('left', 'single'),
        bottom=kwargs.get('bottom', 'single'),
        right=kwargs.get('right', 'single')
    ))
    tcPr.append(tcBorders)

def set_cell_shading(cell, color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" w:fill="{color}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'''
        <w:tcMar xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
            <w:top w:w="{top}" w:type="dxa"/>
            <w:bottom w:w="{bottom}" w:type="dxa"/>
            <w:left w:w="{left}" w:type="dxa"/>
            <w:right w:w="{right}" w:type="dxa"/>
        </w:tcMar>
    ''')
    tcPr.append(tcMar)

# 1. Header Table (Institutions & National Motto)
header_table = doc.add_table(rows=1, cols=2)
header_table.alignment = WD_TABLE_ALIGNMENT.CENTER
header_table.autofit = False

cell_left = header_table.cell(0, 0)
cell_right = header_table.cell(0, 1)
cell_left.width = Cm(8.0)
cell_right.width = Cm(9.5)

p_left = cell_left.paragraphs[0]
p_left.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_left.paragraph_format.line_spacing = 1.15
p_left.paragraph_format.space_after = Pt(0)
r = p_left.add_run('ĐẠI HỌC ĐÀ NẴNG\n')
r.font.name = 'Times New Roman'
r.font.size = Pt(10)
r = p_left.add_run('TRƯỜNG ĐẠI HỌC BÁCH KHOA\n')
r.font.name = 'Times New Roman'
r.font.size = Pt(10.5)
r.bold = True
r = p_left.add_run('KHOA CÔNG NGHỆ THÔNG TIN\n')
r.font.name = 'Times New Roman'
r.font.size = Pt(10.5)
r.bold = True
r = p_left.add_run('***')
r.font.name = 'Times New Roman'
r.font.size = Pt(10)

p_right = cell_right.paragraphs[0]
p_right.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_right.paragraph_format.line_spacing = 1.15
p_right.paragraph_format.space_after = Pt(0)
r = p_right.add_run('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\n')
r.font.name = 'Times New Roman'
r.font.size = Pt(10.5)
r.bold = True
r = p_right.add_run('Độc lập - Tự do - Hạnh phúc\n')
r.font.name = 'Times New Roman'
r.font.size = Pt(10.5)
r.bold = True
r = p_right.add_run('***')
r.font.name = 'Times New Roman'
r.font.size = Pt(10)

# Spacer
p_sp = doc.add_paragraph()
p_sp.paragraph_format.space_before = Pt(6)
p_sp.paragraph_format.space_after = Pt(2)

# Title
p_title = doc.add_paragraph()
p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_title.paragraph_format.space_after = Pt(2)
r_title = p_title.add_run('PHIẾU KIỂM SOÁT TIẾN ĐỘ LÀM ĐỒ ÁN TỐT NGHIỆP')
r_title.bold = True
r_title.font.name = 'Times New Roman'
r_title.font.size = Pt(13)

p_sub = doc.add_paragraph()
p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_sub.paragraph_format.space_after = Pt(8)
r_sub = p_sub.add_run('(Phiếu dành cho người hướng dẫn/sinh viên)')
r_sub.italic = True
r_sub.font.name = 'Times New Roman'
r_sub.font.size = Pt(11)

# Student Info Table
info_table = doc.add_table(rows=3, cols=2)
info_table.alignment = WD_TABLE_ALIGNMENT.CENTER
info_table.autofit = False

col_w1, col_w2 = Cm(11.5), Cm(6.0)
for row in info_table.rows:
    row.cells[0].width = col_w1
    row.cells[1].width = col_w2

# Row 0: Student name & SV ID
p0_0 = info_table.cell(0, 0).paragraphs[0]
p0_0.paragraph_format.space_after = Pt(2)
p0_0.paragraph_format.line_spacing = 1.15
r = p0_0.add_run('Họ tên sinh viên: ')
r.font.name = 'Times New Roman'; r.font.size = Pt(11)
r = p0_0.add_run('Cao Vũ Thu Nga')
r.font.name = 'Times New Roman'; r.font.size = Pt(11); r.bold = True

p0_1 = info_table.cell(0, 1).paragraphs[0]
p0_1.paragraph_format.space_after = Pt(2)
p0_1.paragraph_format.line_spacing = 1.15
r = p0_1.add_run('Số thẻ SV : ')
r.font.name = 'Times New Roman'; r.font.size = Pt(11)
r = p0_1.add_run('102220199')
r.font.name = 'Times New Roman'; r.font.size = Pt(11); r.bold = True

# Row 1: Thesis title
p1_0 = info_table.cell(1, 0).paragraphs[0]
p1_0.paragraph_format.space_after = Pt(2)
p1_0.paragraph_format.line_spacing = 1.15
r = p1_0.add_run('Tên đề tài ĐATN: ')
r.font.name = 'Times New Roman'; r.font.size = Pt(11)
r = p1_0.add_run('Xây dựng ứng dụng AI phân loại rác và khuyến khích bảo vệ môi trường')
r.font.name = 'Times New Roman'; r.font.size = Pt(11); r.bold = True
info_table.cell(1, 0).merge(info_table.cell(1, 1))

# Row 2: Supervisor & Department
p2_0 = info_table.cell(2, 0).paragraphs[0]
p2_0.paragraph_format.space_after = Pt(6)
p2_0.paragraph_format.line_spacing = 1.15
r = p2_0.add_run('Họ tên người HD: ')
r.font.name = 'Times New Roman'; r.font.size = Pt(11)
r = p2_0.add_run('ThS. Mai Văn Hà')
r.font.name = 'Times New Roman'; r.font.size = Pt(11); r.bold = True

p2_1 = info_table.cell(2, 1).paragraphs[0]
p2_1.paragraph_format.space_after = Pt(6)
p2_1.paragraph_format.line_spacing = 1.15
r = p2_1.add_run('Đơn vị: ')
r.font.name = 'Times New Roman'; r.font.size = Pt(11)
r = p2_1.add_run('Khoa Công nghệ Thông tin')
r.font.name = 'Times New Roman'; r.font.size = Pt(11); r.bold = True

# Progress Table: 17 rows (2 header rows + 15 week rows) x 5 columns
table = doc.add_table(rows=17, cols=5)
table.alignment = WD_TABLE_ALIGNMENT.CENTER
table.autofit = False

col_widths = [Cm(1.1), Cm(2.9), Cm(5.6), Cm(5.6), Cm(2.3)]

for row in table.rows:
    for i, w in enumerate(col_widths):
        row.cells[i].width = w

# Merge Row 0 Col 2 and Col 3 for 'Khối lượng'
table.cell(0, 2).merge(table.cell(0, 3))

# Merge vertical columns 0, 1, 4
table.cell(0, 0).merge(table.cell(1, 0))
table.cell(0, 1).merge(table.cell(1, 1))
table.cell(0, 4).merge(table.cell(1, 4))

def setup_header_cell(cell, text, bold=True):
    cell.text = text
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.05
    for r in p.runs:
        r.font.name = 'Times New Roman'
        r.font.size = Pt(10)
        r.bold = bold
    set_cell_shading(cell, 'F2F2F2')
    set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
    set_cell_border(cell)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

setup_header_cell(table.cell(0, 0), 'Tuần')
setup_header_cell(table.cell(0, 1), 'Ngày')
setup_header_cell(table.cell(0, 2), 'Khối lượng')
setup_header_cell(table.cell(0, 4), 'GVHD\nký tên')
setup_header_cell(table.cell(1, 2), 'đã thực hiện (%)')
setup_header_cell(table.cell(1, 3), 'tiếp tục thực hiện (%)')

week_data = {
    1: {
        'date': '28/09/2026 –\n17/10/2026',
        'done': [
            ('Backend: ', True), ('Khảo sát kiến trúc NestJS, nghiên cứu CSDL PostgreSQL và Redis cache', False),
            ('\nAI: ', True), ('Khảo sát mô hình YOLO, chuẩn bị và thu thập dữ liệu rác thực tế ban đầu', False),
            ('\nMobile: ', True), ('Khảo sát luồng nghiệp vụ ứng dụng, phác thảo các màn hình chính', False),
            ('\nWeb: ', True), ('Xác định hướng phát triển dashboard Admin và Partner', False),
        ],
        'next': [
            ('Backend: ', True), ('Thiết kế CSDL, phân chia module cốt lõi (auth, user, upload, AI)', False),
            ('\nAI: ', True), ('Chuẩn hóa dataset 9 nhãn rác, chuẩn bị môi trường huấn luyện', False),
            ('\nMobile: ', True), ('Dựng khung điều hướng, thiết kế luồng đăng nhập và màn hình chính', False),
            ('\nWeb: ', True), ('Lập kế hoạch thiết kế giao diện dashboard Admin và Partner', False),
        ]
    },
    2: {
        'date': '19/10/2026 –\n31/10/2026',
        'done': [
            ('Backend: ', True), ('Khởi tạo project NestJS, thiết kế CSDL PostgreSQL (21 bảng), dựng skeleton API', False),
            ('\nAI: ', True), ('Tiền xử lý dữ liệu, làm sạch và gán nhãn 9 lớp rác trên Roboflow', False),
            ('\nMobile: ', True), ('Khởi tạo project Expo, xây dựng luồng đăng nhập, đăng ký, xác thực OTP', False),
            ('\nWeb: ', True), ('Khởi tạo project React + Vite, xác định luồng quản trị và quét QR partner', False),
        ],
        'next': [
            ('Backend: ', True), ('Xây dựng module auth, kết nối AI service và xử lý upload ảnh Cloudinary', False),
            ('\nAI: ', True), ('Huấn luyện mô hình YOLOv8s baseline, tối ưu hyperparameter', False),
            ('\nMobile: ', True), ('Xây dựng giao diện quét rác AI, bản đồ điểm thu gom và ví điểm', False),
            ('\nWeb: ', True), ('Triển khai giao diện cho partner và admin', False),
        ]
    },
    3: {
        'date': '01/11/2026 –\n22/11/2026',
        'done': [
            ('Backend: ', True), ('Hoàn thiện module auth (JWT, OTP Redis), upload Cloudinary, lưu trữ JSONB kết quả phân loại', False),
            ('\nAI: ', True), ('Huấn luyện mô hình YOLOv8s, xây dựng FastAPI service (/predict, /predict-url)', False),
            ('\nMobile: ', True), ('Hoàn thiện giao diện quét rác AI, hiển thị bounding box, map, rewards, quiz', False),
            ('\nWeb: ', True), ('Bắt đầu dựng layout dashboard cho Admin và Partner', False),
        ],
        'next': [
            ('Backend: ', True), ('Tích hợp toàn diện luồng phân loại rác cơ bản Mobile – Backend – AI Service', False),
            ('\nAI: ', True), ('Tối ưu độ trễ nhận diện rác qua URL dưới 2.0 giây', False),
            ('\nMobile: ', True), ('Đồng bộ API phân loại rác thời gian thực và hoàn thiện giao diện demo M1', False),
            ('\nWeb: ', True), ('Chuẩn bị phát triển sâu module quét QR và hậu kiểm AI cho Đợt 2', False),
        ]
    },
    4: {
        'date': '23/11/2026 –\n28/11/2026',
        'duyet': 'Duyệt lần 1: Đánh giá khối lượng hoàn thành _____ % :\nĐược tiếp tục làm ĐATN   □     Không tiếp tục thực hiện ĐATN   □'
    },
    8: {
        'date': '',
        'duyet': 'Duyệt lần 2: Đánh giá khối lượng hoàn thành _____ % :\nĐược tiếp tục làm ĐATN   □     Không tiếp tục thực hiện ĐATN   □'
    },
    12: {
        'date': '',
        'duyet': 'Duyệt lần 3: Đánh giá khối lượng hoàn thành _____ % :\nĐược tiếp tục làm ĐATN   □     Không tiếp tục thực hiện ĐATN   □'
    }
}

for w in range(1, 16):
    r_idx = w + 1
    row_cells = table.rows[r_idx].cells
    
    # Week number
    c0 = row_cells[0]
    c0.text = str(w)
    p = c0.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    r = p.runs[0]
    r.font.name = 'Times New Roman'; r.font.size = Pt(10); r.bold = True
    c0.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    set_cell_border(c0)
    set_cell_margins(c0, top=60, bottom=60, left=40, right=40)
    
    # Check if Duyệt row
    if w in [4, 8, 12]:
        info = week_data[w]
        c1 = row_cells[1]
        c1.text = info.get('date', '')
        p1 = c1.paragraphs[0]
        p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p1.paragraph_format.space_before = Pt(2)
        p1.paragraph_format.space_after = Pt(2)
        p1.paragraph_format.line_spacing = 1.05
        if p1.runs:
            p1.runs[0].font.name = 'Times New Roman'
            p1.runs[0].font.size = Pt(9.5)
            p1.runs[0].bold = True
        c1.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_border(c1)
        set_cell_margins(c1, top=60, bottom=60, left=40, right=40)
        
        # Merge col 2 and 3
        c2 = row_cells[2]
        c3 = row_cells[3]
        merged_cell = c2.merge(c3)
        merged_cell.text = info['duyet']
        pm = merged_cell.paragraphs[0]
        pm.alignment = WD_ALIGN_PARAGRAPH.LEFT
        pm.paragraph_format.space_before = Pt(4)
        pm.paragraph_format.space_after = Pt(4)
        pm.paragraph_format.line_spacing = 1.15
        for run in pm.runs:
            run.font.name = 'Times New Roman'
            run.font.size = Pt(10)
            run.italic = True
        merged_cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_shading(merged_cell, 'FAFAFA')
        set_cell_border(merged_cell)
        set_cell_margins(merged_cell, top=60, bottom=60, left=80, right=80)
        
        c4 = row_cells[4]
        c4.text = ''
        set_cell_border(c4)
        set_cell_margins(c4, top=60, bottom=60, left=40, right=40)
    elif w in week_data:
        info = week_data[w]
        c1 = row_cells[1]
        c1.text = info['date']
        p1 = c1.paragraphs[0]
        p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p1.paragraph_format.space_before = Pt(2)
        p1.paragraph_format.space_after = Pt(2)
        p1.paragraph_format.line_spacing = 1.05
        if p1.runs:
            p1.runs[0].font.name = 'Times New Roman'
            p1.runs[0].font.size = Pt(9.5)
            p1.runs[0].bold = True
        c1.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_border(c1)
        set_cell_margins(c1, top=60, bottom=60, left=40, right=40)
        
        # Done
        c2 = row_cells[2]
        c2.text = ''
        p2 = c2.paragraphs[0]
        p2.paragraph_format.space_before = Pt(2)
        p2.paragraph_format.space_after = Pt(2)
        p2.paragraph_format.line_spacing = 1.05
        for seg_text, is_bold in info['done']:
            run = p2.add_run(seg_text)
            run.font.name = 'Times New Roman'
            run.font.size = Pt(9.0)
            run.bold = is_bold
        c2.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_border(c2)
        set_cell_margins(c2, top=60, bottom=60, left=60, right=60)
        
        # Next
        c3 = row_cells[3]
        c3.text = ''
        p3 = c3.paragraphs[0]
        p3.paragraph_format.space_before = Pt(2)
        p3.paragraph_format.space_after = Pt(2)
        p3.paragraph_format.line_spacing = 1.05
        for seg_text, is_bold in info['next']:
            run = p3.add_run(seg_text)
            run.font.name = 'Times New Roman'
            run.font.size = Pt(9.0)
            run.bold = is_bold
        c3.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_border(c3)
        set_cell_margins(c3, top=60, bottom=60, left=60, right=60)
        
        c4 = row_cells[4]
        c4.text = ''
        set_cell_border(c4)
        set_cell_margins(c4, top=60, bottom=60, left=40, right=40)
    else:
        # Empty week
        for i in range(1, 5):
            cell = row_cells[i]
            cell.text = ''
            set_cell_border(cell)
            set_cell_margins(cell, top=60, bottom=60, left=40, right=40)

# Save document
output_path = 'document/102220199_Cao_Vu_Thu_Nga_Phieu_Kiem_Soat_Tien_Do_DATN.docx'
doc.save(output_path)
print('Document successfully created at:', output_path)
