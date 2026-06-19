import { AssessmentResult } from './assessment-types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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
