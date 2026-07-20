export interface AssessmentResult {
  id: string
  student_name: string
  email?: string
  type?: string
  score: number | null
  total_questions?: number
  correct_answers?: number | null
  date?: string | null
  duration?: number
  status?: string
  job_name?: string
  organization_name?: string
  student_id?: string
  job_id?: string
  branch?: string
  semester?: string
  batch?: string
  is_campus_org?: boolean
  interview_name?: string
  interview_type?: string
  interview_id?: string | number
  shortlisted?: boolean
  address?: string
  gender?: string
  date_of_birth?: string | null
  phone?: string
  qualification?: string
}

export interface AssessmentStats {
  totalStudents: number
  totalInterviews: number
  totalBatches: number
  averageScore: number
  completionRate: number
  topPerformers: number
}

export const emptyStats: AssessmentStats = {
  totalStudents: 0,
  totalInterviews: 0,
  totalBatches: 0,
  averageScore: 0,
  completionRate: 0,
  topPerformers: 0,
}
