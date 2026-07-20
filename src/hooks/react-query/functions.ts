import { authenticatedFetch } from "@/lib/api";

type interviewsType = {
  name: string;
  id: string;
  createdAt: string; // ISO string from API
  role: string;
  difficultyLevel: string;
  interviewType: string;
  isCompleted: boolean | null;
  completed_date?: string | null;
  score?: number | null;
  status?: string | null;
  interview_type?: string;
  difficulty_level?: string;
  feedBack?: string | null;
  totalScore?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  durationMinutes?: number | null;
  timeLimitPerQuestion?: number;
  autoSubmit?: boolean;
  allowLateEntry?: string;
  recurring?: string;
  candidateAccessTiming?: string;
  showCountdown?: boolean;
  companyName?: string | null;
  companyLogo?: string | null;
  feedbackDetail?: any;
  questions_count?: number;
  assignedByName?: string | null;
  assignedByRole?: string | null;
  assignedByEmail?: string | null;
  assignedByOrg?: string | null;
  submissions?: any;
  is_public?: boolean;
  proctoring_enabled?: boolean;
}[];

const normalizeScore = (value: any) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const normalizeInterview = (item: any) => ({
  id: String(item?.id ?? ''),
  name: item?.name ?? item?.title ?? 'Interview',
  createdAt: item?.createdAt ?? item?.created_at ?? item?.completed_date ?? new Date().toISOString(),
  role: item?.role ?? 'Candidate',
  difficultyLevel: item?.difficultyLevel ?? item?.difficulty_level ?? item?.difficulty ?? 'Medium',
  interviewType: item?.interviewType ?? item?.interview_type ?? 'Interview',
  createdBy:
    item?.createdBy && typeof item.createdBy === 'object'
      ? item.createdBy?.id ?? null
      : item?.createdBy ?? item?.user ?? null,
  isCompleted:
    typeof item?.isCompleted === 'boolean'
      ? item.isCompleted
      : typeof item?.is_completed === 'boolean'
        ? item.is_completed
        : null,
  feedBack: item?.status === 'not_attended' ? 'Not Attended' : (item?.feedBack ?? item?.feedback ?? null),
  totalScore: item?.score !== undefined && item?.score !== null ? item.score : normalizeScore(item?.totalScore ?? item?.total_score),
  assignedToCurrentUser:
    typeof item?.assignedToCurrentUser === 'boolean'
      ? item.assignedToCurrentUser
      : false,
  startDate: item?.startDate ?? item?.start_date ?? null,
  endDate: item?.endDate ?? item?.end_date ?? null,
  durationMinutes: item?.durationMinutes ?? item?.duration_minutes ?? null,
  timeLimitPerQuestion: item?.timeLimitPerQuestion ?? item?.time_limit_per_question ?? 0,
  autoSubmit: typeof item?.autoSubmit === 'boolean' ? item.autoSubmit : (typeof item?.auto_submit === 'boolean' ? item.auto_submit : true),
  allowLateEntry: item?.allowLateEntry ?? item?.allow_late_entry ?? 'allow',
  recurring: item?.recurring ?? 'none',
  candidateAccessTiming: item?.candidateAccessTiming ?? item?.candidate_access_timing ?? 'always',
  showCountdown: typeof item?.showCountdown === 'boolean' ? item.showCountdown : (typeof item?.show_countdown === 'boolean' ? item.show_countdown : true),
  companyName: item?.companyName ?? item?.company_name ?? null,
  companyLogo: item?.companyLogo ?? item?.company_logo ?? null,
  feedbackDetail: item?.feedbackDetail ?? item?.feedback_detail ?? null,
  questions_count: item?.questions_count ?? 0,
  assignedByName: item?.assignedByName ?? item?.assigned_by_name ?? null,
  assignedByRole: item?.assignedByRole ?? item?.assigned_by_role ?? null,
  assignedByEmail: item?.assignedByEmail ?? item?.assigned_by_email ?? null,
  assignedByOrg: item?.assignedByOrg ?? item?.assigned_by_org ?? null,
  submissions: item?.submissions ?? {},
  completed_date: item?.completed_date ?? item?.createdAt ?? item?.created_at ?? null,
  score: item?.score !== undefined && item?.score !== null ? item.score : normalizeScore(item?.totalScore ?? item?.total_score),
  status: item?.status ?? item?.assignmentStatus ?? item?.assignment_status ?? (item?.isCompleted ? 'completed' : 'pending'),
  interview_type: item?.interview_type ?? item?.interviewType ?? 'Interview',
  difficulty_level: item?.difficulty_level ?? item?.difficultyLevel ?? item?.difficulty ?? 'Medium',
  is_public: typeof item?.is_public === 'boolean' ? item.is_public : (typeof item?.isPublic === 'boolean' ? item.isPublic : false),
  proctoring_enabled: typeof item?.proctoring_enabled === 'boolean' ? item.proctoring_enabled : (typeof item?.proctoringEnabled === 'boolean' ? item.proctoringEnabled : false),
})

const fetchAllInterviews = async (query: string = ''): Promise<interviewsType> => {
  const candidates = [`/interview/getall/${query}`, `/interviews/${query}`]
  let lastStatus: number | null = null

  for (const endpoint of candidates) {
    const res = await authenticatedFetch(endpoint)
    lastStatus = res.status
    if (!res.ok) {
      continue
    }

    const data = await res.json()
    const items = Array.isArray(data) ? data : data?.interviews
    if (Array.isArray(items)) {
      return items.map(normalizeInterview).sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
    }
  }

  throw new Error(`Unable to load interviews (last status: ${lastStatus ?? 'unknown'})`)
}

export const FetchMockInterviews = async () => {
  // Attend Interview should show only active assigned rounds
  return fetchAllInterviews('?active=true')
};

export const FetchInterviewHistory = async () => {
  const normalized = await fetchAllInterviews('?history=true')
  return normalized.filter(
    (x) => x.isCompleted === true || typeof x.totalScore === 'number' || Boolean(x.feedBack) || x.status === 'completed' || x.status === 'not_attended'
  );
};
