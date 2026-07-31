import { AssessmentResult } from './assessment-types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const formatCsvDate = (val: string | null | undefined): string => {
  if (!val) return '';
  // Handle raw date strings like "2005-06-15" or ISO timestamps
  const d = new Date(val);
  if (isNaN(d.getTime())) return val;
  const day = String(d.getDate()).padStart(2, '0');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

export const exportAssessmentCSV = (results: AssessmentResult[]) => {
  const headers = [
    'Student Name',
    'Email Address',
    'Phone Number (Mobile)',
    'Gender',
    'Date of Birth',
    'Qualification / Branch',
    'Address',
    'Interview Name',
    'Score %',
    'Status',
    'Attempt Date'
  ];

  const escapeCsv = (val: string | number | null | undefined) => {
    if (val == null) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = results.map((result) => {
    const qualBranch = [result.qualification, result.branch].filter(Boolean).join(' / ');
    return [
      escapeCsv(result.student_name),
      escapeCsv(result.email),
      escapeCsv(result.phone),
      escapeCsv(result.gender),
      escapeCsv(formatCsvDate(result.date_of_birth as string | null | undefined)),
      escapeCsv(qualBranch),
      escapeCsv(result.address),
      escapeCsv(result.interview_name),
      escapeCsv(result.score == null ? '—' : `${result.score}%`),
      escapeCsv(result.status),
      escapeCsv(formatCsvDate(result.date as string | null | undefined))
    ];
  });

  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `assessment-results-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportAssessmentPDF = (results: AssessmentResult[], role: 'company' | 'admin' | 'batch_admin', isCampusOrg?: boolean) => {
  const doc = new jsPDF();
  
  let head: string[][] = [];
  let body: any[][] = [];

  if (role === 'company') {
    head = [['Student Name', 'Job Name', 'Organization Name', 'Score %']];
    body = results.map((result) => [
      result.student_name || 'Not Available',
      result.job_name || '—',
      result.organization_name || '—',
      result.score == null ? '—' : `${result.score}%`,
    ]);
  } else {
    if (isCampusOrg) {
      head = [['Student Name', 'Branch', 'Semester', 'Interview Name', 'Interview Type', 'Score %']];
      body = results.map((result) => [
        result.student_name || 'Not Available',
        result.branch || '—',
        result.semester || '—',
        result.interview_name || '—',
        result.type || '—',
        result.score == null ? '—' : `${result.score}%`,
      ]);
    } else {
      head = [['Student Name', 'Batch', 'Interview Name', 'Interview Type', 'Score %']];
      body = results.map((result) => [
        result.student_name || 'Not Available',
        result.batch || '—',
        result.interview_name || '—',
        result.type || '—',
        result.score == null ? '—' : `${result.score}%`,
      ]);
    }
  }

  // 1. Top Decorative Brand Bar
  doc.setFillColor(109, 40, 217); // Starlight Purple brand color
  doc.rect(0, 0, 210, 6, 'F');

  // 2. Left Logo Icon Block
  doc.setFillColor(109, 40, 217);
  doc.roundedRect(14, 14, 10, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text("SS", 17, 20.5);

  // 3. Organization Header Title
  doc.setTextColor(30, 41, 59); // Slate 800
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(isCampusOrg ? "CAMPUS ORGANIZATION PORTAL" : "STARLIGHTSYNC ADMIN PORTAL", 28, 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text("Enterprise Grade Placement & Assessment Platform", 28, 23);

  // 4. Right Metadata Block
  const reportId = `REP-${Math.floor(100000 + Math.random() * 900000)}`;
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`REPORT ID: ${reportId}`, 196, 18, { align: 'right' });
  doc.text(`GENERATED: ${dateStr}`, 196, 22, { align: 'right' });

  // 5. Divider Line
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.setLineWidth(0.5);
  doc.line(14, 27, 196, 27);

  // 6. Report Title & Description
  doc.setTextColor(15, 23, 42); // Slate 900
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("ASSESSMENT RESULTS PERFORMANCE REPORT", 14, 35);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105); // Slate 600
  doc.text(`Scope: All candidates across active postings (${results.length} total entries analyzed)`, 14, 39);

  // 7. Calculate Summary Stats
  const total = results.length;
  const validScores = results.filter(r => r.score != null);
  const avg = validScores.length > 0
    ? (validScores.reduce((sum, r) => sum + (r.score ?? 0), 0) / validScores.length).toFixed(1)
    : '0.0';
  const max = validScores.length > 0
    ? Math.max(...validScores.map(r => r.score ?? 0))
    : 0;
  const completed = validScores.length;
  const completionPercent = total > 0
    ? ((completed / total) * 100).toFixed(0)
    : '0';

  // 8. Render KPI Cards side by side
  // Total Width = 182mm. 4 cards = 42.5mm width each, with 4mm gap in between.
  const drawCard = (x: number, y: number, w: number, h: number, label: string, val: string, themeColor: number[]) => {
    // Card background
    doc.setFillColor(248, 250, 252); // Slate 50
    doc.roundedRect(x, y, w, h, 2, 2, 'F');
    // Card border
    doc.setDrawColor(226, 232, 240); // Slate 200
    doc.setLineWidth(0.25);
    doc.roundedRect(x, y, w, h, 2, 2, 'D');
    // Color accent strip on left
    doc.setFillColor(themeColor[0], themeColor[1], themeColor[2]);
    doc.rect(x, y, 1.5, h, 'F');

    // Label
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text(label.toUpperCase(), x + 4, y + 5);

    // Value
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42); // Slate 900
    doc.text(val, x + 4, y + 11);
  };

  drawCard(14, 44, 42.5, 15, "Total Candidates", String(total), [109, 40, 217]);
  drawCard(60.5, 44, 42.5, 15, "Average Score", `${avg}%`, [59, 130, 246]);
  drawCard(107, 44, 42.5, 15, "Highest Score", `${max}%`, [16, 185, 129]);
  drawCard(153.5, 44, 42.5, 15, "Completion Rate", `${completionPercent}%`, [245, 158, 11]);

  // 9. Render autotable with matching premium styling
  autoTable(doc, {
    startY: 64,
    head: head,
    body: body,
    theme: 'striped',
    styles: {
      fontSize: 8.5,
      font: 'helvetica',
      cellPadding: 2.5,
      textColor: [51, 65, 85], // Slate 700
      lineColor: [241, 245, 249], // Slate 100
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [109, 40, 217], // Violet 700 brand theme
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // Slate 50
    },
    didDrawPage: (data) => {
      // Draw bottom line and confidential note on every page
      const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
      
      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.5);
      doc.line(14, pageHeight - 12, 196, pageHeight - 12);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184); // Slate 400
      doc.text("CONFIDENTIAL - STARLIGHTSYNC ANALYTICS REPORT", 14, pageHeight - 7);
      doc.text(`Page ${data.pageNumber}`, 196, pageHeight - 7, { align: 'right' });
    }
  });

  doc.save(`assessment-results-${new Date().toISOString().split('T')[0]}.pdf`);
}
