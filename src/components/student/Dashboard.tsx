import DashboardTab from '@/components/student/dashboard/DashboardTab'
import CompleteProfileTab from '@/components/student/dashboard/CompleteProfileTab'
import MockInterviewTab from '@/components/student/dashboard/MockInterviewTab'
import InterviewHistory from '@/components/student/dashboard/InterviewHistory'
import LearnPracticeTab from '@/components/student/dashboard/LearnPracticeTab'
import StudentJobs from '@/components/student/Jobs'
import StudentMyApplications from '@/components/student/MyApplications'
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
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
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

