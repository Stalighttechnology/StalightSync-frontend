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
    'Qualification (Graduation/Branch)',
    'Address',
    'Interview Name',
    'Assessment Type',
    'Batch',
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

  const rows = results.map((result) => [
    escapeCsv(result.student_name),
    escapeCsv(result.email),
    escapeCsv(result.phone),
    escapeCsv(result.gender),
    escapeCsv(formatCsvDate(result.date_of_birth as string | null | undefined)),
    escapeCsv(result.qualification || result.branch),
    escapeCsv(result.address),
    escapeCsv(result.interview_name),
    escapeCsv(result.type || result.interview_type),
    escapeCsv(result.batch),
    escapeCsv(result.score == null ? '—' : `${result.score}%`),
    escapeCsv(result.status),
    escapeCsv(formatCsvDate(result.date as string | null | undefined))
  ]);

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

  doc.text('Assessment Results Export', 14, 15);
  
  autoTable(doc, {
    startY: 20,
    head: head,
    body: body,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [109, 40, 217] }, // Violet color theme
  });

  doc.save(`assessment-results-${new Date().toISOString().split('T')[0]}.pdf`);
}
