import { AssessmentResult } from './assessment-types';

export const formatDate = (value: string | null | undefined) => {
  if (!value) return 'N/A'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return 'N/A'
  return parsed.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  })
}

export const normalizeResult = (item: any): AssessmentResult => {
  const rawScore = item?.score
  const score = rawScore == null || rawScore === '' ? null : Number(rawScore)

  let type = item?.type ?? item?.interview_type ?? 'Unknown';
  const interviewName = item?.interview_name ?? '';
  
  if (type.toLowerCase() === 'coding + aptitude' || type.toLowerCase() === 'coding+aptitude') {
    type = 'Voice Interview';
  }
  if (interviewName.toLowerCase() === 'codeshuffle' && type.toLowerCase() === 'coding') {
    type = 'Voice Interview';
  }

  return {
    id: String(item?.id ?? ''),
    student_name: item?.student_name ?? item?.studentName ?? 'Unknown Student',
    email: item?.email ?? item?.studentEmail ?? 'No email',
    type: type,
    score: Number.isFinite(score as number) ? (score as number) : null,
    total_questions: Number(item?.total_questions ?? item?.totalQuestions ?? 0) || 0,
    correct_answers: item?.correct_answers ?? null,
    date: item?.date ?? item?.completedAt ?? null,
    duration: Number(item?.duration ?? 0) || 0,
    status: item?.status ?? 'Completed',
    job_name: item?.job_name,
    organization_name: item?.organization_name,
    student_id: item?.student_id,
    job_id: item?.job_id,
    branch: item?.branch,
    semester: item?.semester,
    batch: item?.batch,
    is_campus_org: item?.is_campus_org,
    interview_name: item?.interview_name,
    interview_type: item?.interview_type,
    interview_id: item?.interview_id,
    shortlisted: !!item?.shortlisted,
    address: item?.address,
    gender: item?.gender,
    date_of_birth: item?.date_of_birth ?? item?.dateOfBirth,
    phone: item?.phone,
    qualification: item?.qualification,
  }
}

export const getScoreColor = (percentage: number) => {
  if (percentage >= 80) return 'text-green-600 dark:text-green-400'
  if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400'
  return 'text-red-600 dark:text-red-400'
}
