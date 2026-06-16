import { AssessmentResult } from './assessment-types';
import { formatDate } from './assessment-helpers';

export const buildCsv = (results: AssessmentResult[], role: 'company' | 'admin' | 'batch_admin', isCampusOrg?: boolean) => {
  let headers: string[] = []
  let rowMapper: (result: AssessmentResult) => any[] = () => []

  if (role === 'company') {
    headers = ['Student Name', 'Job Name', 'Organization Name', 'Score %']
    rowMapper = (result) => [
      result.student_name,
      result.job_name || '--',
      result.organization_name || '--',
      result.score == null ? '--' : result.score,
    ]
  } else {
    if (isCampusOrg) {
      headers = ['Student Name', 'Branch', 'Semester', 'Interview Name', 'Interview Type', 'Score %']
      rowMapper = (result) => [
        result.student_name,
        result.branch || '--',
        result.semester || '--',
        result.interview_name || '--',
        result.type || '--',
        result.score == null ? '--' : result.score,
      ]
    } else {
      headers = ['Student Name', 'Batch', 'Interview Name', 'Interview Type', 'Score %']
      rowMapper = (result) => [
        result.student_name,
        result.batch || '--',
        result.interview_name || '--',
        result.type || '--',
        result.score == null ? '--' : result.score,
      ]
    }

  }

  const rows = results.map(rowMapper)

  return [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    .join('\n')
}

export const exportAssessmentCSV = (results: AssessmentResult[], role: 'company' | 'admin' | 'batch_admin', isCampusOrg?: boolean) => {
  const csv = buildCsv(results, role, isCampusOrg)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `assessment-results-${new Date().toISOString().split('T')[0]}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
