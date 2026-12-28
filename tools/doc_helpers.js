function escapeXml(unsafe) {
  if (unsafe === undefined || unsafe === null) return '';
  return unsafe.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function p(text, opts = {}) {
  const jc = opts.align || 'both';
  const before = opts.before !== undefined ? opts.before : 80;
  const after = opts.after !== undefined ? opts.after : 80;
  const line = opts.line || 320;
  const firstLine = opts.indent !== undefined ? opts.indent : 426;
  const bold = opts.bold ? '<w:b/>' : '';
  const italic = opts.italic ? '<w:i/>' : '';
  const sz = opts.size ? opts.size * 2 : 26; // 13pt default
  const color = opts.color ? `<w:color w:val="${opts.color}"/>` : '';

  return `<w:p>
    <w:pPr>
      <w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/>
      ${firstLine > 0 ? `<w:ind w:firstLine="${firstLine}"/>` : ''}
      <w:jc w:val="${jc}"/>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        ${bold}${italic}${color}
        <w:sz w:val="${sz}"/>
      </w:rPr>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        ${bold}${italic}${color}
        <w:sz w:val="${sz}"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function h1(text, pageBreakBefore = false) {
  const pb = pageBreakBefore ? '<w:r><w:br w:type="page"/></w:r>' : '';
  return `<w:p>
    <w:pPr>
      <w:pStyle w:val="Heading1"/>
      <w:spacing w:before="360" w:after="160"/>
      <w:jc w:val="left"/>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="32"/>
        <w:color w:val="1F497D"/>
      </w:rPr>
    </w:pPr>
    ${pb}
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="32"/>
        <w:color w:val="1F497D"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function h2(text) {
  return `<w:p>
    <w:pPr>
      <w:pStyle w:val="Heading2"/>
      <w:spacing w:before="240" w:after="120"/>
      <w:jc w:val="left"/>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="28"/>
        <w:color w:val="2E74B5"/>
      </w:rPr>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="28"/>
        <w:color w:val="2E74B5"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function h3(text) {
  return `<w:p>
    <w:pPr>
      <w:pStyle w:val="Heading3"/>
      <w:spacing w:before="180" w:after="80"/>
      <w:jc w:val="left"/>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="26"/>
        <w:color w:val="1F497D"/>
      </w:rPr>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:b/>
        <w:sz w:val="26"/>
        <w:color w:val="1F497D"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function bullet(text, level = 0) {
  const left = 360 + level * 360;
  return `<w:p>
    <w:pPr>
      <w:spacing w:before="40" w:after="40" w:line="300" w:lineRule="auto"/>
      <w:ind w:left="${left}" w:hanging="240"/>
      <w:jc w:val="both"/>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="26"/>
      </w:rPr>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="26"/>
        <w:color w:val="1F497D"/>
      </w:rPr>
      <w:t>• </w:t>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="26"/>
      </w:rPr>
      <w:t xml:space="preserve">${escapeXml(text)}</w:t>
    </w:r>
  </w:p>`;
}

function formatCellText(text) {
  if (text === undefined || text === null) return '';
  const escaped = escapeXml(text);
  return escaped.split('\n').join('</w:t><w:br/><w:t xml:space="preserve">');
}

function table(headers, rows, colWidths = []) {
  const totalWidth = 9200; // dxa width for standard margins
  const defaultColWidth = Math.floor(totalWidth / headers.length);
  const widths = colWidths.length === headers.length ? colWidths : headers.map(() => defaultColWidth);

  let xml = `<w:tbl>
    <w:tblPr>
      <w:tblW w:w="${totalWidth}" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="8" w:space="0" w:color="1F497D"/>
        <w:left w:val="single" w:sz="6" w:space="0" w:color="A6B9D0"/>
        <w:bottom w:val="single" w:sz="8" w:space="0" w:color="1F497D"/>
        <w:right w:val="single" w:sz="6" w:space="0" w:color="A6B9D0"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="D3DFEE"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="D3DFEE"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="120" w:type="dxa"/>
        <w:left w:w="160" w:type="dxa"/>
        <w:bottom w:w="120" w:type="dxa"/>
        <w:right w:w="160" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tblGrid>
      ${widths.map(w => `<w:gridCol w:w="${w}"/>`).join('')}
    </w:tblGrid>`;

  // Header Row
  xml += `<w:tr>
    <w:trPr><w:tblHeader/></w:trPr>
    ${headers.map((h, i) => `
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="${widths[i]}" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="1F497D"/>
          <w:vAlign w:val="center"/>
        </w:tcPr>
        <w:p>
          <w:pPr><w:jc w:val="center"/><w:spacing w:before="60" w:after="60"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:b/>
              <w:color w:val="FFFFFF"/>
              <w:sz w:val="24"/>
            </w:rPr>
            <w:t xml:space="preserve">${formatCellText(h)}</w:t>
          </w:r>
        </w:p>
      </w:tc>
    `).join('')}
  </w:tr>`;

  // Data Rows
  rows.forEach((row, rowIndex) => {
    const bg = rowIndex % 2 === 1 ? 'F4F7FA' : 'FFFFFF';
    xml += `<w:tr>
      ${row.map((cell, i) => `
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="${widths[i]}" w:type="dxa"/>
            <w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>
            <w:vAlign w:val="center"/>
          </w:tcPr>
          <w:p>
            <w:pPr>
              <w:spacing w:before="40" w:after="40" w:line="260" w:lineRule="auto"/>
              <w:jc w:val="${i === 0 && row.length > 3 ? 'center' : 'left'}"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
                <w:sz w:val="23"/>
              </w:rPr>
              <w:t xml:space="preserve">${formatCellText(cell)}</w:t>
            </w:r>
          </w:p>
        </w:tc>
      `).join('')}
    </w:tr>`;
  });

  xml += `</w:tbl><w:p><w:pPr><w:spacing w:before="60" w:after="120"/></w:pPr></w:p>`;
  return xml;
}

function codeBlock(code) {
  const lines = code.split('\n');
  return `<w:tbl>
    <w:tblPr>
      <w:tblW w:w="9200" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="D0D7DE"/>
        <w:left w:val="single" w:sz="12" w:space="0" w:color="1F497D"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D0D7DE"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="D0D7DE"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="120" w:type="dxa"/>
        <w:left w:w="160" w:type="dxa"/>
        <w:bottom w:w="120" w:type="dxa"/>
        <w:right w:w="160" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tr>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="9200" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="F6F8FA"/>
        </w:tcPr>
        ${lines.map(line => `
          <w:p>
            <w:pPr>
              <w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/>
              <w:jc w:val="left"/>
            </w:pPr>
            <w:r>
              <w:rPr>
                <w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>
                <w:sz w:val="20"/>
                <w:color w:val="24292F"/>
              </w:rPr>
              <w:t xml:space="preserve">${escapeXml(line)}</w:t>
            </w:r>
          </w:p>
        `).join('')}
      </w:tc>
    </w:tr>
  </w:tbl><w:p><w:pPr><w:spacing w:before="40" w:after="80"/></w:pPr></w:p>`;
}

function callout(title, text) {
  return `<w:tbl>
    <w:tblPr>
      <w:tblW w:w="9200" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="none"/>
        <w:left w:val="single" w:sz="24" w:space="0" w:color="1F497D"/>
        <w:bottom w:val="none"/>
        <w:right w:val="none"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="120" w:type="dxa"/>
        <w:left w:w="200" w:type="dxa"/>
        <w:bottom w:w="120" w:type="dxa"/>
        <w:right w:w="160" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tr>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="9200" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="EDF2F8"/>
        </w:tcPr>
        <w:p>
          <w:pPr><w:spacing w:before="60" w:after="40"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:b/>
              <w:color w:val="1F497D"/>
              <w:sz w:val="26"/>
            </w:rPr>
            <w:t xml:space="preserve">${escapeXml(title)}</w:t>
          </w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:before="40" w:after="60"/><w:jc w:val="both"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:i/>
              <w:sz w:val="24"/>
            </w:rPr>
            <w:t xml:space="preserve">${escapeXml(text)}</w:t>
          </w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl><w:p><w:pPr><w:spacing w:before="40" w:after="80"/></w:pPr></w:p>`;
}

function diagramBox(title, diagramText, figureCaption) {
  const lines = diagramText.split('\n');
  let xml = `<w:tbl>
    <w:tblPr>
      <w:tblW w:w="9200" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="12" w:space="0" w:color="1F497D"/>
        <w:left w:val="single" w:sz="12" w:space="0" w:color="1F497D"/>
        <w:bottom w:val="single" w:sz="12" w:space="0" w:color="1F497D"/>
        <w:right w:val="single" w:sz="12" w:space="0" w:color="1F497D"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="120" w:type="dxa"/>
        <w:left w:w="160" w:type="dxa"/>
        <w:bottom w:w="120" w:type="dxa"/>
        <w:right w:w="160" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>`;

  if (title) {
    xml += `<w:tr>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="9200" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="1F497D"/>
        </w:tcPr>
        <w:p>
          <w:pPr><w:spacing w:before="60" w:after="60"/><w:jc w:val="center"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:b/>
              <w:color w:val="FFFFFF"/>
              <w:sz w:val="24"/>
            </w:rPr>
            <w:t xml:space="preserve">${escapeXml(title)}</w:t>
          </w:r>
        </w:p>
      </w:tc>
    </w:tr>`;
  }

  xml += `<w:tr>
    <w:tc>
      <w:tcPr>
        <w:tcW w:w="9200" w:type="dxa"/>
        <w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>
      </w:tcPr>`;

  lines.forEach(line => {
    xml += `<w:p>
      <w:pPr>
        <w:spacing w:before="8" w:after="8" w:line="190" w:lineRule="exact"/>
        <w:jc w:val="left"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>
          <w:sz w:val="16"/>
          <w:color w:val="1E293B"/>
        </w:rPr>
        <w:t xml:space="preserve">${escapeXml(line)}</w:t>
      </w:r>
    </w:p>`;
  });

  xml += `</w:tc></w:tr></w:tbl>`;

  if (figureCaption) {
    xml += `<w:p>
      <w:pPr><w:spacing w:before="60" w:after="140"/><w:jc w:val="center"/></w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
          <w:i/>
          <w:sz w:val="22"/>
          <w:color w:val="475569"/>
        </w:rPr>
        <w:t xml:space="preserve">${escapeXml(figureCaption)}</w:t>
      </w:r>
    </w:p>`;
  } else {
    xml += `<w:p><w:pPr><w:spacing w:before="40" w:after="100"/></w:pPr></w:p>`;
  }

  return xml;
}

function alertBox(type, title, text) {
  const configs = {
    NOTE: { color: '2E74B5', bg: 'EDF4FA', icon: '[GHI CHÚ]' },
    TIP: { color: '107C41', bg: 'EBF6ED', icon: '[MẸO THỰC THI]' },
    IMPORTANT: { color: 'D83B01', bg: 'FDF3EB', icon: '[QUAN TRỌNG]' },
    WARNING: { color: 'A80000', bg: 'FDF0F0', icon: '[LƯU Ý CẢNH BÁO]' }
  };
  const conf = configs[type] || configs.NOTE;

  return `<w:tbl>
    <w:tblPr>
      <w:tblW w:w="9200" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="none"/>
        <w:left w:val="single" w:sz="28" w:space="0" w:color="${conf.color}"/>
        <w:bottom w:val="none"/>
        <w:right w:val="none"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="120" w:type="dxa"/>
        <w:left w:w="200" w:type="dxa"/>
        <w:bottom w:w="120" w:type="dxa"/>
        <w:right w:w="160" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
    <w:tr>
      <w:tc>
        <w:tcPr>
          <w:tcW w:w="9200" w:type="dxa"/>
          <w:shd w:val="clear" w:color="auto" w:fill="${conf.bg}"/>
        </w:tcPr>
        <w:p>
          <w:pPr><w:spacing w:before="60" w:after="40"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:b/>
              <w:color w:val="${conf.color}"/>
              <w:sz w:val="25"/>
            </w:rPr>
            <w:t xml:space="preserve">${escapeXml(conf.icon + ' ' + title)}</w:t>
          </w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:before="40" w:after="60"/><w:jc w:val="both"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:sz w:val="23"/>
            </w:rPr>
            <w:t xml:space="preserve">${escapeXml(text)}</w:t>
          </w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl><w:p><w:pPr><w:spacing w:before="40" w:after="80"/></w:pPr></w:p>`;
}

function pageBreak() {
  return `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
}

module.exports = {
  p, h1, h2, h3, bullet, table, callout, pageBreak, escapeXml, codeBlock, diagramBox, alertBox
};
