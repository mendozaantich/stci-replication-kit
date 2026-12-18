// Shared builder for the STCI article (ES/EN) in APA 7 format (professional paper). Patch r, 2026-12-06.
// Content lives in umtp_stci_article_content_<lang>_v13.js. The previous builder (umtp_stci_article_lib.js) stays
// unchanged for the Stage 2 compendium.
// APA 7 choices applied here: Arial 11 pt; 1-inch margins; double spacing in body, notes and references; left
// alignment justified for body text (author's choice, 2026-12-12); references stay left-aligned; first-line indent 0.5 in; level-1 headings centered bold, level-2 flush left bold;
// tables and figures with the number in bold and the title in italics ABOVE, and the note ('Nota.'/'Note.') BELOW;
// tables with horizontal rules only; references with a 0.5-in hanging indent; running head in capitals (flush left)
// and page number (flush right) in the page header; title page with title, author, affiliation and author note.
// House style (author rule D21, 2026-12-07): typography and colours of *When Problems Collide* v1.7 on every UMTP document —
// body Calibri 11 pt black (author's choice 2026-12-12); headings Calibri bold, left-aligned, blue #4F81BD (level 1, 16 pt; level 2, 14 pt);
// title Calibri 24 pt and subtitle 18 pt #345A8A; contents headings Calibri 16 pt #365F91; accent rules #2E74B5.
// Single spacing with 10 pt after paragraphs and no first-line indent (D21, 2026-12-08). APA mechanics kept: citations,
// references (hanging indent), table/figure labels and notes.
// Declared deviations (kept for a technical report): numbered headings (needed for cross-references), contents and
// lists of tables and figures, 'Lectura' reading boxes, and source lines ('Fuente:') below some paragraphs.
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, ImageRun, Header, Footer, PageNumber, LevelFormat, PageBreak, TabStopType
} = require('docx');

const FIG = path.join(__dirname, 'fig');
const W = 9360;                       // text width, twips (6.5 in)
const INK = '000000', MUTE = '333333', ACC = '2E74B5';
const BODY = 'Calibri', HEAD = 'Calibri';   // body Calibri 11 pt (author, 2026-12-12; was Cambria 12 as in WPC v1.7); headings as in WPC v1.7
const C_H = '4F81BD', C_TITLE = '345A8A', C_TOC = '365F91';
const SZ = 22;                        // 11 pt
const DBL = 240;                      // single spacing, as in When Problems Collide v1.7 (D21; replaces APA double spacing)
const PAR = 200;                      // 10 pt after each paragraph (measured in WPC v1.7: no first-line indent)
const IND = 720;                      // 0.5 in

function runs(text, base = {}) {
  // '\\*' in content is a literal asterisk (e.g. s* in formulas); it never opens or closes italics
  text = String(text).replace(/\\\*/g, '');
  const lit = s => s.replace(//g, '*');
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(new TextRun({ text: lit(text.slice(last, m.index)), ...base }));
    const t = m[0];
    if (t.startsWith('**')) out.push(new TextRun({ text: lit(t.slice(2, -2)), bold: true, ...base }));
    else out.push(new TextRun({ text: lit(t.slice(1, -1)), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: lit(text.slice(last)), ...base }));
  return out;
}

const FORCE = new Set((process.env.FORCE_BREAKS || '').split(/\u241e|,(?=(?:Table|Tabla|Figure|Figura) )/).filter(Boolean));   // captions to start on a new page (orphans.py)
function makeHelpers(L) {
  const H = {};
  let pendingNote = '';                // descriptive part of a figure caption, printed in the figure note
  const noteLabel = L.lang === 'es' ? 'Nota' : 'Note';
  H.P = (t, o = {}) => new Paragraph({ children: runs(t), spacing: { before: 0, after: PAR, line: DBL }, alignment: AlignmentType.JUSTIFIED, ...o });
  H.H1 = (t, o = {}) => new Paragraph({ heading: HeadingLevel.HEADING_1, alignment: AlignmentType.LEFT, keepNext: true, keepLines: true, children: [new TextRun(t)], spacing: { before: 360, after: 120, line: DBL }, ...(FORCE.has(t) || /^(Anexo|Annex) /.test(t) ? { pageBreakBefore: true } : {}), ...o });
  const _H1 = H.H1; H.H1 = (t, o) => { const p = _H1(t, o); if (/^(Anexo|Annex) /.test(t)) p._annex = true; return p; };
  H.H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, keepLines: true, children: [new TextRun(t)], spacing: { before: 240, after: 80, line: DBL }, ...(FORCE.has(t) ? { pageBreakBefore: true } : {}) });
  H.SRC = t => new Paragraph({ children: runs(L.source + ': ' + t, { size: 17, color: MUTE }), spacing: { before: 0, after: 120, line: DBL }, alignment: AlignmentType.JUSTIFIED });
  H.BUL = items => items.map(t => new Paragraph({ numbering: { reference: 'bul', level: 0 }, children: runs(t), spacing: { before: 0, after: 80, line: DBL }, alignment: AlignmentType.JUSTIFIED }));
  H.NUM = (items, ref) => items.map(t => new Paragraph({ numbering: { reference: ref, level: 0 }, children: runs(t), spacing: { before: 0, after: 80, line: DBL }, alignment: AlignmentType.JUSTIFIED }));
  const rule = { style: BorderStyle.SINGLE, size: 8, color: INK };
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  H.TABLE = (headers, rows, widths, opt = {}) => {
    const sum = widths.reduce((a, b) => a + b, 0);
    const ws = widths.map(w => Math.round(w * W / sum));
    ws[ws.length - 1] += W - ws.reduce((a, b) => a + b, 0);
    const fz = Math.max(opt.size || 18, 16);           // never below 8 pt
    // height estimate (twips): avg glyph width ~ size*5 twips; line height ~ size*11.5 twips; cell margins 80
    const lines = (t, i) => String(t).split('\n').reduce((n, ln) => n + Math.max(1, Math.ceil(ln.replace(/\*/g, '').length * fz * 5.2 / (ws[i] - 160))), 0);
    const rowH = r => Math.max(...r.map((c, i) => lines(c, i))) * fz * 12.5 + 80;
    const est = rowH(headers) + rows.reduce((a, r) => a + rowH(r), 0);
    const keep = est <= 11000;                          // fits on one page with its caption: keep it together (author's rule, 2026-12-12)
    const cell = (t, i, head, last) => new TableCell({
      borders: { left: none, right: none, top: head ? rule : none, bottom: head || last ? rule : none },
      width: { size: ws[i], type: WidthType.DXA },
      margins: { top: 40, bottom: 40, left: 80, right: 80 },
      children: String(t).split('\n').map(line => new Paragraph({ keepNext: keep || last, children: runs(line, { size: fz }),
        alignment: head ? AlignmentType.CENTER : ((opt.num && opt.num.includes(i)) ? AlignmentType.RIGHT : AlignmentType.LEFT) }))
    });
    const tbl = new Table({
      width: { size: W, type: WidthType.DXA }, columnWidths: ws,
      borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
      rows: [new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((h, i) => cell(h, i, true, false)) }),
        ...rows.map((r, k) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, k === rows.length - 1)) }))]
    });
    if (!keep) tbl._long = true;                      // taller than a page: build() starts it on a new page
    return tbl;
  };
  const split = c => {                // '**Tabla 1.** Title. Rest' -> ['Tabla 1', 'Title', 'Rest']
    const m = c.match(/^\*\*((?:Tabla|Table|Figura|Figure) [A-Z]?\d+)\.\*\*\s*(.*)$/s);
    if (!m) return [null, c, ''];
    const body = m[2];
    const k = body.search(/\.\s(?=[A-ZÁÉÍÓÚÑ¿(«"“])/);
    return k < 0 ? [m[1], body.replace(/\.$/, ''), ''] : [m[1], body.slice(0, k), body.slice(k + 2)];
  };
  H.TCAP = t => {
    const [num, title] = split(t);
    const mk = pb => new Paragraph({ keepNext: true, pageBreakBefore: pb, children: runs(`**${num}**`), spacing: { before: 240, after: 0, line: DBL } });
    const capNum = mk(FORCE.has(num));
    capNum._cap = true; capNum._mk = mk;
    return [capNum,
      new Paragraph({ keepNext: true, children: runs(title, { italics: true }), spacing: { before: 0, after: 0, line: DBL } })];
  };
  H.FIGURE = (name, widthIn, caption, maxH = 620) => {
    const [num, title, rest] = split(caption);
    pendingNote = rest;
    const file = path.join(FIG, `${name}_${L.lang}.png`);
    const png = fs.readFileSync(file);
    const wpx = png.readUInt32BE(16), hpx = png.readUInt32BE(20);
    let w = Math.round(widthIn * 96), h = Math.round(w * hpx / wpx);
    if (h > maxH) { w = Math.round(w * maxH / h); h = maxH; }   // caption + image + note must fit one page (patch bu: per-figure cap)
    const plain = caption.replace(/\\\*/g, '').replace(/\*/g, '').replace(//g, '*');
    return [new Paragraph({ keepNext: true, pageBreakBefore: FORCE.has(num), children: runs(`**${num}**`), spacing: { before: 240, after: 0, line: DBL } }),
      new Paragraph({ keepNext: true, children: runs(title, { italics: true }), spacing: { before: 0, after: 0, line: DBL } }),
      new Paragraph({ keepNext: true, alignment: AlignmentType.CENTER, spacing: { before: 60, after: 60 }, children: [new ImageRun({ type: 'png', data: png, transformation: { width: w, height: h }, altText: { title: plain.slice(0, 60), description: plain, name } })] })];
  };
  H.READ = (a, b, c) => {
    const cell = new TableCell({
      borders: { top: { style: BorderStyle.SINGLE, size: 4, color: ACC }, bottom: { style: BorderStyle.SINGLE, size: 4, color: ACC }, left: { style: BorderStyle.SINGLE, size: 18, color: ACC }, right: none },
      width: { size: W, type: WidthType.DXA }, shading: { fill: 'EEF5FB', type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 160, right: 120 },
      children: [
        new Paragraph({ children: [new TextRun({ text: L.reading, bold: true, size: 20, color: ACC })], spacing: { after: 40 } }),
        new Paragraph({ children: runs(`**${L.q1}** ` + a, { size: 20 }), spacing: { after: 30 } }),
        new Paragraph({ children: runs(`**${L.q2}** ` + b, { size: 20 }), spacing: { after: 30 } }),
        new Paragraph({ children: runs(`**${L.q3}** ` + c, { size: 20 }) })
      ]
    });
    return [new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W], rows: [new TableRow({ cantSplit: true, children: [cell] })] }), new Paragraph({ spacing: { after: 120 }, children: [] })];
  };
  // APA author note on the title page (no frame): bold centered heading, then indented, double-spaced paragraphs
  H.BOX = (title, lines) => [
    new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 240, after: 0, line: DBL }, children: [new TextRun({ text: title, bold: true, font: HEAD, size: 28, color: C_H })] }),
    ...lines.map(l => new Paragraph({ children: runs(l), spacing: { before: 0, after: PAR, line: DBL }, alignment: AlignmentType.JUSTIFIED }))];
  H.REFS = refs => refs.map(r => new Paragraph({ children: runs(r), spacing: { before: 0, after: 120, line: DBL }, indent: { left: IND, hanging: IND }, alignment: AlignmentType.LEFT }));
  H.PB = () => new Paragraph({ children: [new PageBreak()] });
  // APA title page: bold centered title three to four lines down, then author, affiliation and series/version lines
  H.COVER = c => [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 3400, after: 120, line: 360 }, children: [new TextRun({ text: c.title, bold: true, font: HEAD, size: 48, color: C_TITLE })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0, line: 360 }, children: [new TextRun({ text: c.subtitle, bold: true, font: HEAD, size: 36, color: C_TITLE })] }),
    new Paragraph({ spacing: { before: 0, after: 0, line: DBL }, children: [] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: DBL }, children: [new TextRun({ text: 'Jorge R. Mendoza A.' })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: DBL }, children: String(c.affil).split('\n').map((t, i) => new TextRun({ text: t, break: i ? 1 : 0 })) }), // patch by: DOI on its own line
    new Paragraph({ spacing: { before: 0, after: 0, line: DBL }, children: [] }),
    ...(c.alt ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: DBL }, children: [new TextRun({ text: c.alt, italics: true, size: 20, color: MUTE })] })] : []),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: DBL }, children: [new TextRun({ text: c.series, size: 20 })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: DBL }, children: [new TextRun({ text: c.version, size: 20 })] }),
    ...(c.notice ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 480, after: 0, line: DBL }, indent: { left: 720, right: 720 }, children: runs(c.notice, { size: 18, color: MUTE }) })] : [])];
  H.IDXHEAD = t => new Paragraph({ spacing: { before: 60, after: 140 }, children: [new TextRun({ text: t, font: HEAD, size: 32, color: C_TOC })] });
  H.SMALL = t => new Paragraph({ children: runs(t, { size: 20, color: MUTE }), spacing: { before: 0, after: 120, line: 276 }, alignment: AlignmentType.JUSTIFIED });
  // table/figure/equation note with its legend: '*Nota.* [figure description] Leyenda: a = ...; b = ....'
  H.LEG = items => {
    const lead = pendingNote ? pendingNote.replace(/\s*$/, '') + ' ' : '';
    pendingNote = '';
    return new Paragraph({ keepLines: true, keepNext: true, spacing: { before: 60, after: 120, line: DBL }, alignment: AlignmentType.JUSTIFIED,
      children: runs(`*${noteLabel}.* ` + lead + `${L.legend || 'Legend'}: ` + items.map(([a, b]) => `${a} = ${b}`).join('; ') + '.', { size: 18 }) });
  };
  // figure note without a legend (documents that have not adopted D18 yet): '*Nota.* [figure description]'
  H.NOTE = () => {
    if (!pendingNote) return [];
    const t = pendingNote; pendingNote = '';
    return [new Paragraph({ keepLines: true, keepNext: true, spacing: { before: 60, after: 120, line: DBL }, alignment: AlignmentType.JUSTIFIED, children: runs(`*${noteLabel}.* ` + t, { size: 18 }) })];
  };
  return H;
}

function build(L, C, outFile) {
  for (let i = C.length - 1; i >= 0; i--) {         // long tables: page break before their caption
    if (!C[i] || !C[i]._long) continue;
    for (let j = i - 1; j >= Math.max(0, i - 4); j--) if (C[j] && C[j]._cap) {
      const nearAnnex = C.slice(Math.max(0, j - 3), j).some(x => x && x._annex);
      if (!nearAnnex) C[j] = C[j]._mk(true);
      break;
    }
  }
  const numbering = { config: [
    { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: IND, hanging: 360 } } } }] },
    ...['num', 'num2', 'num3'].map(r => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: IND, hanging: 360 } } } }] }))
  ] };
  const doc = new Document({
    creator: 'Jorge R. Mendoza A.', lastModifiedBy: 'Jorge R. Mendoza A.', title: L.docTitle, description: L.docDesc,
    subject: L.docSubject || '', keywords: L.docKeywords || '',
    styles: {
      default: { document: { run: { font: BODY, size: SZ, color: INK, ...(L.langTag ? { language: { value: L.langTag } } : {}) } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 32, bold: true, font: HEAD, color: C_H }, paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 360, after: 120, line: DBL }, outlineLevel: 0, keepNext: true } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, bold: true, font: HEAD, color: C_H }, paragraph: { spacing: { before: 240, after: 80, line: DBL }, outlineLevel: 1, keepNext: true } },
      ]
    },
    numbering,
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440, header: 720 } } },
      ...(L.runningHead ? { headers: { default: new Header({ children: [new Paragraph({ tabStops: [{ type: TabStopType.RIGHT, position: W }],
        children: [new TextRun({ text: L.runningHead, size: SZ }), new TextRun({ text: '\t', size: SZ }), new TextRun({ children: [PageNumber.CURRENT], size: SZ })] })] }) } } : {}),
      ...(L.footerLegal ? { footers: { default: new Footer({ children: [
        new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: MUTE })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: L.footerLegal, size: 16, color: MUTE })] })] }) } } : {}),
      children: C
    }]
  });
  return Packer.toBuffer(doc).then(b => { fs.writeFileSync(outFile, b); console.log('written', outFile); });
}

module.exports = { makeHelpers, build };
