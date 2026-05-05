"use client";

import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  LayoutDashboard, Mic, GraduationCap, History, 
  Briefcase, FileCheck, UserCircle 
} from "lucide-react";

// Import consolidated components
import Dashboard from "./Dashboard";
import AttendInterview from "./AttendInterview";
import LearnPractice from "./LearnPractice";
import InterviewHistory from "./InterviewHistory";
import Jobs from "./Jobs";
import Applications from "./Applications";
import Profile from "./Profile";

const StudentDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const allowedTabs = useMemo(() => new Set([
    'dashboard',
    'attend_interview',
    'learn_practice',
    'interview_history',
    'jobs',
    'applications',
    'profile'
  ]), []);

  const activeTab = useMemo(() => {
    const requestedTab = searchParams.get('tab') || 'dashboard';
    return allowedTabs.has(requestedTab) ? requestedTab : 'dashboard';
  }, [allowedTabs, searchParams]);

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value }, { replace: true });
  };

  return (
    <div className="w-full min-h-screen bg-[#F9FAFB] dark:bg-gray-950 pb-10">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-6">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-6">
          
          {/* Main Navigation Tabs */}
          <div className="flex justify-center md:justify-start overflow-x-auto pb-2 scrollbar-hide">
            <TabsList className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-1.5 h-auto rounded-2xl shadow-sm inline-flex">
              <TabsTrigger 
                value="dashboard" 
                className="rounded-xl px-4 py-2.5 data-[state=active]:bg-[#6C3EF4] data-[state=active]:text-white flex items-center gap-2 transition-all"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">Dashboard</span>
              </TabsTrigger>
              
              <TabsTrigger 
                value="attend_interview" 
                className="rounded-xl px-4 py-2.5 data-[state=active]:bg-[#6C3EF4] data-[state=active]:text-white flex items-center gap-2 transition-all"
              >
                <Mic className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">Attend Interview</span>
              </TabsTrigger>

              <TabsTrigger 
                value="learn_practice" 
                className="rounded-xl px-4 py-2.5 data-[state=active]:bg-[#6C3EF4] data-[state=active]:text-white flex items-center gap-2 transition-all"
              >
                <GraduationCap className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">Learn & Practice</span>
              </TabsTrigger>

              <TabsTrigger 
                value="interview_history" 
                className="rounded-xl px-4 py-2.5 data-[state=active]:bg-[#6C3EF4] data-[state=active]:text-white flex items-center gap-2 transition-all"
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">Interview History</span>
              </TabsTrigger>

              <TabsTrigger 
                value="jobs" 
                className="rounded-xl px-4 py-2.5 data-[state=active]:bg-[#6C3EF4] data-[state=active]:text-white flex items-center gap-2 transition-all"
              >
                <Briefcase className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">Jobs</span>
              </TabsTrigger>

              <TabsTrigger 
                value="applications" 
                className="rounded-xl px-4 py-2.5 data-[state=active]:bg-[#6C3EF4] data-[state=active]:text-white flex items-center gap-2 transition-all"
              >
                <FileCheck className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">Applications</span>
              </TabsTrigger>

              <TabsTrigger 
                value="profile" 
                className="rounded-xl px-4 py-2.5 data-[state=active]:bg-[#6C3EF4] data-[state=active]:text-white flex items-center gap-2 transition-all"
              >
                <UserCircle className="w-4 h-4" />
                <span className="hidden sm:inline font-semibold">Profile</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab Content */}
          <div className="animate-in fade-in duration-500">
            <TabsContent value="dashboard" className="m-0 outline-none">
              <Dashboard />
            </TabsContent>
            
            <TabsContent value="attend_interview" className="m-0 outline-none">
              <AttendInterview />
            </TabsContent>

            <TabsContent value="learn_practice" className="m-0 outline-none">
              <LearnPractice />
            </TabsContent>

            <TabsContent value="interview_history" className="m-0 outline-none">
              <InterviewHistory />
            </TabsContent>

            <TabsContent value="jobs" className="m-0 outline-none">
              <Jobs />
            </TabsContent>

            <TabsContent value="applications" className="m-0 outline-none">
              <Applications />
            </TabsContent>

            <TabsContent value="profile" className="m-0 outline-none">
              <Profile />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default StudentDashboard;
