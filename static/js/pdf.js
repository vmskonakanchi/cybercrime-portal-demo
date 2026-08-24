import { renderComplaintText } from './draft.js';

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 54;
const FONT_SIZE = 11;
const LINE_HEIGHT = 16;
const MAX_CHARS = 88;

function sanitizeAscii(text) {
  return text.replace(/[^\x20-\x7E\n]/g, '?');
}

function escapePdfText(text) {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLines(text) {
  const wrapped = [];
  for (const line of text.split('\n')) {
    if (line.length === 0) {
      wrapped.push('');
      continue;
    }
    let rest = line;
    while (rest.length > MAX_CHARS) {
      let cut = rest.lastIndexOf(' ', MAX_CHARS);
      if (cut <= 0) cut = MAX_CHARS;
      wrapped.push(rest.slice(0, cut));
      rest = rest.slice(cut).replace(/^ +/, '');
    }
    if (rest) wrapped.push(rest);
  }
  return wrapped;
}

function paginate(lines) {
  const pages = [];
  let current = [];
  let y = PAGE_HEIGHT - MARGIN;

  for (const line of lines) {
    if (y < MARGIN) {
      pages.push(current);
      current = [];
      y = PAGE_HEIGHT - MARGIN;
    }
    current.push({ text: line, y: Math.round(y) });
    y -= LINE_HEIGHT;
  }
  pages.push(current);
  return pages;
}

function contentStream(page) {
  const parts = ['BT', '/F1 11 Tf'];
  for (const { text, y } of page) {
    parts.push(`1 0 0 1 ${MARGIN} ${y} Tm`, `(${escapePdfText(text)}) Tj`);
  }
  parts.push('ET');
  return parts.join('\n');
}

export function buildComplaintPdfString(draft) {
  const text = sanitizeAscii(renderComplaintText(draft));
  const pages = paginate(wrapLines(text));
  const fontId = 3;
  const pageIds = [];
  const contentIds = [];

  let id = 4;
  for (let i = 0; i < pages.length; i += 1) pageIds.push(id++);
  for (let i = 0; i < pages.length; i += 1) contentIds.push(id++);

  const bodies = [];
  const push = (objectId, body) => bodies.push({ id: objectId, body });

  const kids = pageIds.map((pageId) => `${pageId} 0 R`).join(' ');
  push(1, '<< /Type /Catalog /Pages 2 0 R >>');
  push(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  push(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');

  pages.forEach((page, index) => {
    const body = [
      '<< /Type /Page /Parent 2 0 R',
      '/MediaBox [0 0 612 792]',
      `/Resources << /Font << /F1 ${fontId} 0 R >> >>`,
      `/Contents ${contentIds[index]} 0 R`,
      '>>',
    ].join(' ');
    push(pageIds[index], body);
  });

  contentIds.forEach((objectId, index) => {
    const stream = contentStream(pages[index]);
    push(objectId, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  });

  let out = '%PDF-1.4\n';
  const offsets = [];
  for (const object of bodies) {
    offsets[object.id] = out.length;
    out += `${object.id} 0 obj\n${object.body}\nendobj\n`;
  }

  const xrefOffset = out.length;
  out += `xref\n0 ${bodies.length + 1}\n`;
  out += '0000000000 65535 f \n';
  for (let i = 1; i <= bodies.length; i += 1) {
    out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  out += `trailer\n<< /Size ${bodies.length + 1} /Root 1 0 R >>\n`;
  out += `startxref\n${xrefOffset}\n%%EOF\n`;

  return out;
}

export function buildComplaintPdf(draft) {
  return new Blob([buildComplaintPdfString(draft)], { type: 'application/pdf' });
}
