import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';

const TYPE_LABELS = {
  'gap-flag': '[GAP]',
  summary: '[SUMMARY]',
  protocol: '[PROTOCOL]',
  analysis: '[ANALYSIS]',
  report: '[REPORT]',
  standard: '',
  user: '',
  error: '[ERROR]',
};

const STRIP_RE = /^\[(GAP_FLAG|SUMMARY|PROTOCOL|ANALYSIS|REPORT)\]\s*/;

function stripPrefix(content) {
  return content.replace(STRIP_RE, '');
}

function stripMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`{3}[\s\S]*?`{3}/g, '[code block]')
    .replace(/`(.+?)`/g, '$1')
    .replace(/#{1,6}\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function exportToPDF(session) {
  if (!session) return;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();

  // ── Header ──
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, pageW, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Dipcoater Lab Notebook', pageW / 2, 11, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(session.name, pageW / 2, 19, { align: 'center' });

  doc.setFontSize(8);
  doc.setTextColor(200, 200, 230);
  doc.text(
    `Created: ${format(session.createdAt, 'PPp')}  |  Exported: ${format(Date.now(), 'PPp')}`,
    pageW / 2,
    25,
    { align: 'center' }
  );

  // ── Message table ──
  const rows = session.messages.map((msg) => {
    const time = format(msg.timestamp, 'HH:mm:ss');
    const speaker = msg.role === 'user' ? 'Researcher' : 'Lab Assistant';
    const content = stripMarkdown(stripPrefix(msg.content));
    const label = TYPE_LABELS[msg.type] || '';
    return [time, speaker, content, label];
  });

  doc.autoTable({
    startY: 32,
    head: [['Time', 'Speaker', 'Message', 'Type']],
    body: rows,
    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: 'linebreak',
      valign: 'top',
    },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: 255,
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 18, halign: 'center' },
      1: { cellWidth: 26, fontStyle: 'bold' },
      2: { cellWidth: 130 },
      3: { cellWidth: 16, halign: 'center' },
    },
    didParseCell: (data) => {
      if (data.column.index === 3 && data.section === 'body') {
        const label = data.cell.raw;
        if (label === '[GAP]') {
          data.cell.styles.textColor = [180, 83, 9];
          data.cell.styles.fontStyle = 'bold';
        } else if (label === '[SUMMARY]') {
          data.cell.styles.textColor = [4, 120, 87];
          data.cell.styles.fontStyle = 'bold';
        } else if (label === '[PROTOCOL]') {
          data.cell.styles.textColor = [109, 40, 217];
          data.cell.styles.fontStyle = 'bold';
        }
      }
      // Color gap-flag rows
      const rowData = data.row.raw;
      if (data.section === 'body' && rowData[3] === '[GAP]') {
        data.cell.styles.fillColor = [255, 251, 235];
      }
    },
    margin: { left: 10, right: 10 },
  });

  // ── Footer ──
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(160, 160, 160);
    doc.text(
      `Page ${i} of ${pageCount}  —  Dipcoater Lab Notebook`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 5,
      { align: 'center' }
    );
  }

  const filename = `${session.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.pdf`;
  doc.save(filename);
}
