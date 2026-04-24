import type { ReactElement } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import ProtectedRoute from './routes/ProtectedRoute'
import StudentDashboard from './pages/student/Dashboard'
import Profile from './pages/student/Profile'
import Home from './pages/public/Home'
import StudentLayout from './layouts/StudentLayout'
import AdminLayout from './layouts/AdminLayout'
import BatchAdminLayout from './layouts/BatchAdminLayout'
import LearnPractice from './pages/student/learn-practice/LearnPractice'
import CodingPractice from './pages/student/coding/CodingPractice'
import TopicPractice from './pages/student/learn-practice/TopicPractice'
import SqlPractice from './pages/student/sql/SqlPractice'
import SqlSection from './pages/student/sql/SqlSection'
import SqlSectionProblem from './pages/student/sql/SqlSectionProblem'
import CodingProblem from './pages/student/coding/CodingProblem'
import SqlProblem from './pages/student/sql/SqlProblem'
import MockInterviewReport from './pages/student/mock-interview/Report'
import MockInterview from './pages/student/mock-interview/MockInterview'
import Interview from './pages/student/Interview'
import InterviewCoding from './pages/student/InterviewCoding'
import InterviewAptitude from './pages/student/InterviewAptitude'
import InterviewGemini from './pages/student/InterviewGemini'
import AdminDashboard from './pages/admin/Dashboard'
import AdminAssignInterview from './pages/admin/AssignInterview'
import AdminBatchManagement from './pages/admin/BatchManagement'
import BatchAdminDashboard from './pages/batch-admin/Dashboard'
import AdminManageInterviews from './pages/admin/ManageInterviews'
import AdminManageUsers from './pages/admin/ManageUsers'
import AdminProfile from './pages/admin/Profile'
import BatchAdminAssignInterview from './pages/batch-admin/AssignInterview'
import BatchAdminAssessmentResults from './pages/batch-admin/AssessmentResults'
import BatchAdminCreateInterview from './pages/batch-admin/CreateInterview'
import BatchAdminManageInterviews from './pages/batch-admin/ManageInterviews'
import BatchAdminManageStudents from './pages/batch-admin/ManageStudents'
import BatchAdminProfile from './pages/batch-admin/Profile'
import CompanyLayout from "@/layouts/CompanyLayout";
import CompanyRequest from "@/pages/public/CompanyRequest";
import CompanyDashboard from "@/pages/company/Profile";
import CompanyCandidates from "@/pages/company/Candidates";
import OnboardingRequests from "@/pages/admin/OnboardingRequests";
import AdminJobsDashboard from "@/pages/admin/AdminJobsDashboard";
import AssignBatchesToJobs from "@/pages/admin/AssignBatchesToJobs";
import CompanyRequests from "@/pages/admin/OnboardingRequests";
import AssignCompanyCandidates from "@/pages/admin/AssignBatchesToJobs";
import StudentCompanies       from "@/pages/student/StudentCompanies";
import CompanyApplicationsPage from "@/pages/company/Applications";
import CompanyInterviews       from "@/pages/company/Interviews";
import CompanyProcess          from "@/pages/admin/CompanyProcess";
import CompanyJobs from "@/pages/company/Jobs";
import CompanyJobApplications from "@/pages/company/JobApplications";
import StudentJobs from "@/pages/student/Jobs";
import StudentMyApplications from "@/pages/student/MyApplications";
import AdminJobs from "@/pages/admin/AdminJobsDashboard";
import AdminApplications from "@/pages/admin/AdminApplications";
import AdminPipeline from "@/pages/admin/AdminPipeline";
import BatchAdminRecruitment from "@/pages/batch-admin/BatchAdminRecruitment";
 
function App(): ReactElement {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/company-request" element={<CompanyRequest />} />
        <Route path="/company-onboarding" element={<CompanyRequest />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          element={
            <ProtectedRoute allowedRole="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/learn-practice" element={<LearnPractice />} />
          <Route path="/learn-practice/coding" element={<CodingPractice />} />
          <Route path="/learn-practice/sql" element={<SqlPractice />} />
          <Route path="/learn-practice/sql/:section" element={<SqlSection />} />
          <Route path="/learn-practice/sql/:section/problem" element={<SqlSectionProblem />} />
          <Route path="/learn-practice/:topic" element={<TopicPractice />} />
          <Route path="/learn-practice/mock-interview" element={<MockInterview />} />
          <Route path="/interview/:id" element={<Interview />} />
          <Route path="/interview/:id/coding" element={<InterviewCoding />} />
          <Route path="/interview/:id/aptitude" element={<InterviewAptitude />} />
          <Route path="/interview/:id/gemini" element={<InterviewGemini />} />
          <Route path="/coding-problem/:topic/:id" element={<CodingProblem />} />
          <Route path="/sql-problem/:topic/:id" element={<SqlProblem />} />
          <Route path="/learn-practice/mock-interview/report/:id" element={<MockInterviewReport />} />
          <Route path="/student/companies" element={<StudentCompanies />} />
          <Route path="/student/applications" element={<StudentMyApplications />} />
          <Route path="/student/jobs" element={<StudentJobs />} />
          <Route path="/student/my-applications" element={<StudentMyApplications />} />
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
          <Route path="manage-interviews" element={<AdminManageInterviews />} />
          <Route path="onboarding-requests" element={<OnboardingRequests />} />
          <Route path="jobs-dashboard"      element={<AdminJobsDashboard />} />
          <Route path="assign-batches"      element={<AssignBatchesToJobs />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="company-requests" element={<CompanyRequests />} />
          <Route path="assign-candidates" element={<AssignCompanyCandidates />} />
          <Route path="company-process" element={<CompanyProcess />} />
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
  <Route path="job-applications" element={<CompanyJobApplications />} />  
  <Route path="applications" element={<CompanyApplicationsPage />} />
  <Route path="interviews" element={<CompanyInterviews />} />
</Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  )
}

export default App
