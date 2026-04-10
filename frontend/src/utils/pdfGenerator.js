import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const FEDE_COLORS = {
  primary: [108, 92, 231],
  secondary: [0, 206, 201],
  danger: [255, 107, 107],
  success: [0, 184, 148],
  warning: [253, 203, 110],
  dark: [10, 10, 26],
  text: [234, 234, 255],
  muted: [153, 153, 204],
};

const addHeader = (doc, title) => {
  // Header background
  doc.setFillColor(...FEDE_COLORS.dark);
  doc.rect(0, 0, 210, 35, 'F');

  // Logo text
  doc.setTextColor(...FEDE_COLORS.primary);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('FEDE', 15, 20);

  // Subtitle
  doc.setTextColor(...FEDE_COLORS.muted);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Fake Evidence Detection Engine', 15, 27);

  // Title
  doc.setTextColor(...FEDE_COLORS.text);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 105, 22, { align: 'center' });

  // Timestamp
  doc.setTextColor(...FEDE_COLORS.muted);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleString()}`, 195, 27, { align: 'right' });

  // Divider
  doc.setDrawColor(...FEDE_COLORS.primary);
  doc.setLineWidth(0.5);
  doc.line(15, 33, 195, 33);

  return 40; // Y position after header
};

const addFooter = (doc, pageNum) => {
  const y = 285;
  doc.setDrawColor(...FEDE_COLORS.primary);
  doc.setLineWidth(0.3);
  doc.line(15, y, 195, y);

  doc.setTextColor(...FEDE_COLORS.muted);
  doc.setFontSize(7);
  doc.text('FEDE — Fake Evidence Detection Engine | fede.app', 15, y + 5);
  doc.text(`Page ${pageNum}`, 195, y + 5, { align: 'right' });
};

export const generateAnalysisPDF = (analysis) => {
  const doc = new jsPDF();

  let y = addHeader(doc, 'Analysis Report');

  // Verdict
  const verdictColor = analysis.verdict === 'FAKE' ? FEDE_COLORS.danger :
    analysis.verdict === 'REAL' ? FEDE_COLORS.success : FEDE_COLORS.warning;

  doc.setFillColor(...verdictColor);
  doc.roundedRect(15, y, 180, 25, 3, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(analysis.verdict, 105, y + 12, { align: 'center' });
  doc.setFontSize(12);
  doc.text(`Confidence: ${analysis.confidence}%`, 105, y + 20, { align: 'center' });
  y += 35;

  // Reasoning
  doc.setTextColor(...FEDE_COLORS.primary);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('AI Analysis', 15, y);
  y += 7;

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const reasoningLines = doc.splitTextToSize(analysis.reasoning || 'No reasoning provided.', 170);
  doc.text(reasoningLines, 15, y);
  y += reasoningLines.length * 4.5 + 10;

  // Input content
  if (analysis.input_content) {
    doc.setTextColor(...FEDE_COLORS.primary);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Analyzed Content', 15, y);
    y += 7;

    doc.setTextColor(60, 60, 60);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const contentLines = doc.splitTextToSize(analysis.input_content, 170);
    doc.text(contentLines.slice(0, 10), 15, y);
    y += Math.min(contentLines.length, 10) * 4.5 + 10;
  }

  addFooter(doc, 1);
  return doc;
};

export const generateSourcesPDF = (analysis) => {
  const doc = new jsPDF();

  let y = addHeader(doc, 'Sources Report');
  let page = 1;

  const sources = analysis.sources || [];

  sources.forEach((source, i) => {
    if (y > 250) {
      addFooter(doc, page);
      doc.addPage();
      page++;
      y = addHeader(doc, 'Sources Report (continued)');
    }

    doc.setFillColor(26, 26, 62);
    doc.roundedRect(15, y, 180, 22, 2, 2, 'F');

    doc.setTextColor(...FEDE_COLORS.primary);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`${i + 1}. ${source.source_name || source.name || 'Unknown Source'}`, 20, y + 7);

    doc.setTextColor(...FEDE_COLORS.secondary);
    doc.setFontSize(7);
    doc.text(source.source_url || source.url || '', 20, y + 13);

    doc.setTextColor(100, 100, 120);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    const snippet = (source.content_snippet || source.snippet || '').substring(0, 120);
    doc.text(snippet + '...', 20, y + 19);

    y += 28;
  });

  if (sources.length === 0) {
    doc.setTextColor(...FEDE_COLORS.muted);
    doc.setFontSize(11);
    doc.text('No sources were found for this analysis.', 105, y + 20, { align: 'center' });
  }

  addFooter(doc, page);
  return doc;
};

export const generateFullPDF = (analysis) => {
  const analysisPdf = generateAnalysisPDF(analysis);
  const sourcesPdf = generateSourcesPDF(analysis);

  // For simplicity, we generate analysis PDF with sources appended
  const doc = generateAnalysisPDF(analysis);
  const sources = analysis.sources || [];

  if (sources.length > 0) {
    doc.addPage();
    let y = addHeader(doc, 'Sources');

    sources.forEach((source, i) => {
      if (y > 250) {
        addFooter(doc, doc.getNumberOfPages());
        doc.addPage();
        y = addHeader(doc, 'Sources (continued)');
      }

      doc.setTextColor(...FEDE_COLORS.primary);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text(`${i + 1}. ${source.source_name || source.name || 'Unknown'}`, 15, y);

      doc.setTextColor(...FEDE_COLORS.secondary);
      doc.setFontSize(7);
      doc.text(source.source_url || source.url || '', 15, y + 5);

      doc.setTextColor(100, 100, 120);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      const snippet = (source.content_snippet || source.snippet || '').substring(0, 150);
      const lines = doc.splitTextToSize(snippet, 170);
      doc.text(lines, 15, y + 10);

      y += 10 + lines.length * 4 + 8;
    });

    addFooter(doc, doc.getNumberOfPages());
  }

  return doc;
};

export const downloadPDF = (doc, filename) => {
  doc.save(`FEDE_${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const captureElementAsPDF = async (elementId, filename) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const canvas = await html2canvas(element, {
    backgroundColor: '#0A0A1A',
    scale: 2,
  });

  const imgData = canvas.toDataURL('image/png');
  const doc = new jsPDF('p', 'mm', 'a4');
  const imgWidth = 190;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  addHeader(doc, 'Report');
  doc.addImage(imgData, 'PNG', 10, 40, imgWidth, imgHeight);
  addFooter(doc, 1);

  doc.save(`FEDE_${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
};
