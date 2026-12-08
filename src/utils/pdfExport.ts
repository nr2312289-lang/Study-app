import { jsPDF } from 'jspdf';

interface PdfSection {
  heading: string;
  points: string[];
}

export function downloadStructuredPdf(params: {
  filename: string;
  title: string;
  subtitle: string;
  sections: PdfSection[];
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 56;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(109, 40, 217);
  doc.text('STUDYMATE AI — ACADEMIC RESOURCE', margin, y);
  y += 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(params.title, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 22 + 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(100, 116, 139);
  doc.text(params.subtitle, margin, y);
  y += 18;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  for (const section of params.sections) {
    ensureSpace(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(30, 41, 59);
    const headingLines = doc.splitTextToSize(section.heading, maxWidth);
    doc.text(headingLines, margin, y);
    y += headingLines.length * 16 + 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(51, 65, 85);

    for (const point of section.points) {
      const wrapped = doc.splitTextToSize(`• ${point}`, maxWidth - 10);
      ensureSpace(wrapped.length * 15 + 6);
      doc.text(wrapped, margin + 8, y);
      y += wrapped.length * 15 + 5;
    }
    y += 10;
  }

  const safeName = params.filename.replace(/[^a-z0-9-_]/gi, '_').toLowerCase();
  doc.save(`${safeName || 'studymate_resource'}.pdf`);
}

export function downloadTextNotePdf(params: {
  filename: string;
  title: string;
  meta: string;
  content: string;
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 56;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(109, 40, 217);
  doc.text('STUDYMATE AI — GENERATED STUDY NOTE', margin, y);
  y += 20;

  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(params.title, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 21 + 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(params.meta, margin, y);
  y += 16;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  const rawLines = params.content.split('\n');
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      y += 8;
      continue;
    }
    if (trimmed.startsWith('##')) {
      const heading = trimmed.replace(/^#+\s*/, '');
      const wrapped = doc.splitTextToSize(heading, maxWidth);
      ensureSpace(wrapped.length * 16 + 10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(30, 41, 59);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 16 + 4;
    } else {
      const clean = trimmed.replace(/\*\*/g, '').replace(/^[-*]\s+/, '• ');
      const wrapped = doc.splitTextToSize(clean, maxWidth);
      ensureSpace(wrapped.length * 14 + 4);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(51, 65, 85);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 14 + 4;
    }
  }

  const safeName = params.filename.replace(/[^a-z0-9-_]/gi, '_').toLowerCase();
  doc.save(`${safeName || 'studymate_note'}.pdf`);
}
