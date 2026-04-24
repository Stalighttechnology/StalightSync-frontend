import DashboardTab from '@/features/dashboard/components/DashboardTab'
import CompleteProfileTab from '@/features/dashboard/components/CompleteProfileTab'
import MockInterviewTab from '@/features/dashboard/components/MockInterviewTab'
import InterviewHistory from '@/features/dashboard/components/InterviewHistory'
import LearnPracticeTab from '@/features/dashboard/components/LearnPracticeTab'
import StudentJobs from '@/pages/student/Jobs'
import StudentMyApplications from '@/pages/student/MyApplications'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

const StudentDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const allowedTabs = useMemo(
  () => new Set([
    'dashboard',
    'attend_interview',
    'learn_practice',
    'interview_history',
    'jobs',
    'applications',
    'complete_profile'
  ]),
  []
)

  const activeTab = useMemo(() => {
    const requestedTab = searchParams.get('tab') || 'dashboard'
    return allowedTabs.has(requestedTab) ? requestedTab : 'dashboard'
  }, [allowedTabs, searchParams])

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value }, { replace: true })
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="max-h-screen w-full">
      <TabsContent value="dashboard">
        <DashboardTab />
      </TabsContent>
      <TabsContent value="attend_interview">
        <MockInterviewTab />
      </TabsContent>
      <TabsContent value="learn_practice">
        <LearnPracticeTab />
      </TabsContent>
      <TabsContent value="interview_history">
        <InterviewHistory />
      </TabsContent>
      <TabsContent value="jobs">
        <StudentJobs />
      </TabsContent>

      <TabsContent value="applications">
        <StudentMyApplications />
      </TabsContent>
      <TabsContent value="complete_profile">
        <CompleteProfileTab />
      </TabsContent>
    </Tabs>
  )
}

export default StudentDashboard
