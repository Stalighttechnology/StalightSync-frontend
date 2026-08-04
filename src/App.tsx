import type { ReactElement } from 'react'
import { Navigate, Route, Routes, Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import Login from '@/components/auth/Login'
import Signup from '@/components/auth/Signup'
import ForgotPassword from '@/components/auth/ForgotPassword'
import VerifyOTP from '@/components/auth/VerifyOTP'
import ResetPassword from '@/components/auth/ResetPassword'
import ProtectedRoute from './routes/ProtectedRoute'
import StudentDashboard from '@/components/student/Dashboard'
import CompleteProfile from '@/components/student/CompleteProfile'
import Home from '@/components/common/Home'
import { StudentLayout, AdminLayout, BatchAdminLayout, CompanyLayout } from '@/components/common/Layouts'
import LearnPractice from '@/components/student/LearnPractice'
import AttendInterview from '@/components/student/AttendInterview'
import InterviewHistory from '@/components/student/InterviewHistory'
import CodingPractice from '@/components/student/CodingPractice'
import TopicPractice from '@/components/student/TopicPractice'
import SqlPractice from '@/components/student/SqlPractice'
import SqlSection from '@/components/student/SqlSection'
import SqlSectionProblem from '@/components/student/SqlSectionProblem'
import CodingProblem from '@/components/student/CodingProblem'
import SqlProblem from '@/components/student/SqlProblem'
import MockInterviewReport from '@/components/student/Report'
import MockInterview from '@/components/student/MockInterview'
import Interview from '@/components/student/Interview'
import InterviewCoding from '@/components/student/InterviewCoding'
import InterviewAptitude from '@/components/student/InterviewAptitude'
import InterviewGemini from '@/components/student/InterviewGemini'
import LiveVoiceInterview from '@/components/student/LiveVoiceInterview'
import PublicInterviewLanding from '@/components/student/PublicInterviewLanding'
import InterviewCompleted from '@/components/student/InterviewCompleted'
import AdminDashboard from '@/components/admin/Dashboard'
import AdminAssignInterview from '@/components/admin/AssignInterview'
import AdminBatchManagement from '@/components/admin/BatchManagement'
import BatchAdminDashboard from '@/components/batch-admin/Dashboard'
import AdminManageInterviews from '@/components/admin/ManageInterviews'
import AdminManageUsers from '@/components/admin/ManageUsers'
import AdminProfile from '@/components/admin/Profile'
import BatchAdminAssignInterview from '@/components/batch-admin/AssignInterview'
import AdminAssessmentResults from '@/components/admin/AdminAssessmentResults'
import BatchAdminAssessmentResults from '@/components/batch-admin/BatchAdminAssessmentResults'
import CompanyAssessmentResults from '@/components/company/CompanyAssessmentResults'
import BatchAdminCreateInterview from '@/components/batch-admin/CreateInterview'
import BatchAdminManageInterviews from '@/components/batch-admin/ManageInterviews'
import BatchAdminManageStudents from '@/components/batch-admin/ManageStudents'
import BatchAdminProfile from '@/components/admin/Profile'
import CompanyRequest from "@/components/common/CompanyRequest";
import CompanyDashboard from "@/components/company/Profile";
import CompanyCandidates from "@/components/company/Candidates";
import OnboardingRequests from "@/components/admin/OnboardingRequests";
import AdminJobsDashboard from "@/components/admin/AdminJobsDashboard";
import AdminAnnouncementManagement from "@/components/admin/AdminAnnouncementManagement";
import AssignBatchesToJobs from "@/components/admin/AssignBatchesToJobs";
import CompanyRequests from "@/components/admin/OnboardingRequests";
import AssignCompanyCandidates from "@/components/admin/AssignBatchesToJobs";
import StudentCompanies from "@/components/student/StudentCompanies";
import CompanyApplicationsPage from "@/components/company/Applications";
import CompanyInterviews from "@/components/company/Interviews";
import CompanyProcess from "@/components/admin/CompanyProcess";
import CompanyJobs from "@/components/company/Jobs";
import CompanyJobApplications from "@/components/company/JobApplications";
import CompanyOrganizations from "@/components/company/Organizations";
import CompanyAssignInterview from "@/components/company/CompanyAssignInterview";
import StudentJobs from "@/components/student/Jobs";
import StudentMyApplications from "@/components/student/MyApplications";
import AdminJobs from "@/components/admin/AdminJobsDashboard";
import AdminApplications from "@/components/admin/AdminApplications";
import AdminPipeline from "@/components/admin/AdminPipeline";
import BatchAdminRecruitment from "@/components/batch-admin/BatchAdminRecruitment";
import { useWebSocketNotifications } from '@/hooks/useWebSocketNotifications';

function App(): ReactElement {
  useWebSocketNotifications();

  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/company-request" element={<CompanyRequest />} />
        <Route path="/company-onboarding" element={<CompanyRequest />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/assess/public/:interviewId" element={<PublicInterviewLanding />} />
        <Route
          element={
            <ProtectedRoute allowedRole="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/attend-interview" element={<AttendInterview />} />
          <Route path="/interview-history" element={<InterviewHistory />} />
          <Route path="/profile" element={<CompleteProfile />} />
          <Route path="/learn-practice" element={<LearnPractice />} />
          <Route path="/learn-practice/coding" element={<CodingPractice />} />
          <Route path="/learn-practice/sql" element={<SqlPractice />} />
          <Route path="/learn-practice/sql/:section" element={<SqlSection />} />
          <Route path="/learn-practice/sql/:section/problem" element={<SqlSectionProblem />} />
          <Route path="/learn-practice/:topic" element={<TopicPractice />} />
          <Route path="/learn-practice/mock-interview" element={<MockInterview />} />
          <Route path="/coding-problem/:topic/:id" element={<CodingProblem />} />
          <Route path="/sql-problem/:topic/:id" element={<SqlProblem />} />
          <Route path="/learn-practice/mock-interview/report/:id" element={<MockInterviewReport />} />
          <Route path="/student/companies" element={<StudentCompanies />} />
          <Route path="/student/jobs" element={<StudentJobs />} />
          <Route path="/student/my-applications" element={<StudentMyApplications />} />
        </Route>

        {/* Full-screen Interview Routes (Outside StudentLayout to hide sidebar) */}
        <Route
          element={
            <ProtectedRoute allowedRole="student">
              <div className="bg-[#F8FAFC] dark:bg-gray-950 min-h-screen">
                <Outlet />
              </div>
            </ProtectedRoute>
          }
        >
          <Route path="/interview/:id" element={<Interview />} />
          <Route path="/interview/:id/coding" element={<InterviewCoding />} />
          <Route path="/interview/:id/aptitude" element={<InterviewAptitude />} />
          <Route path="/interview/:id/gemini" element={<InterviewGemini />} />
          <Route path="/interview/:id/live-voice" element={<LiveVoiceInterview />} />
          <Route path="/interview/completed" element={<InterviewCompleted />} />
        </Route>
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="manage-users" element={<AdminManageUsers />} />
          <Route path="batch-management" element={<AdminBatchManagement />} />
          <Route path="create-interview" element={<BatchAdminCreateInterview />} />
          <Route path="assign-interview" element={<BatchAdminAssignInterview />} />
          <Route path="manage-interviews" element={<BatchAdminManageInterviews />} />
          <Route path="onboarding-requests" element={<OnboardingRequests />} />
          <Route path="jobs-dashboard" element={<AdminJobsDashboard />} />
          <Route path="assign-batches" element={<AssignBatchesToJobs />} />
          <Route path="announcements" element={<AdminAnnouncementManagement />} />
          <Route path="organizations" element={<CompanyOrganizations />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="company-requests" element={<CompanyRequests />} />
          <Route path="assign-candidates" element={<AssignCompanyCandidates />} />
          <Route path="company-process" element={<CompanyProcess />} />
          <Route path="assessment-results" element={<AdminAssessmentResults />} />
        </Route>
        <Route
          path="/batch-admin"
          element={
            <ProtectedRoute allowedRole="batch_admin">
              <BatchAdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<BatchAdminDashboard />} />
          <Route path="dashboard" element={<BatchAdminDashboard />} />
          <Route path="create-interview" element={<BatchAdminCreateInterview />} />
          <Route path="assign-interview" element={<BatchAdminAssignInterview />} />
          <Route path="manage-interviews" element={<BatchAdminManageInterviews />} />
          <Route path="manage-students" element={<BatchAdminManageStudents />} />
          <Route path="assessment-results" element={<BatchAdminAssessmentResults />} />
          <Route path="profile" element={<BatchAdminProfile />} />
          <Route path="recruitment" element={<BatchAdminRecruitment />} />
          <Route path="announcements" element={<AdminAnnouncementManagement />} />
        </Route>
        <Route
          path="/company"
          element={
            <ProtectedRoute allowedRole="company">
              <CompanyLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="jobs" replace />} />
          <Route path="dashboard" element={<CompanyDashboard />} />
          <Route path="candidates" element={<CompanyCandidates />} />
          <Route path="jobs" element={<CompanyJobs />} />
          <Route path="jobs/:jobId/pipeline" element={<CompanyJobApplications />} />
          <Route path="job-applications" element={<CompanyJobApplications />} />
          <Route path="applications" element={<CompanyApplicationsPage />} />
          <Route path="interviews" element={<CompanyInterviews />} />
          <Route path="organizations" element={<CompanyOrganizations />} />
          <Route path="create-interview" element={<BatchAdminCreateInterview />} />
          <Route path="assign-interview" element={<CompanyAssignInterview />} />
          <Route path="manage-interviews" element={<BatchAdminManageInterviews />} />
          <Route path="assessment-results" element={<CompanyAssessmentResults />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  )
}

export default App;
