"use client";

import React, { Fragment, Suspense, useEffect, useMemo, useState } from "react";
import {
  Activity, Briefcase, CheckCircle2, Code, GraduationCap,
  Search, TrendingUp, Trophy, Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Pie, PieChart, Cell, ResponsiveContainer, Legend,
  Tooltip as RechartsTooltip, Radar, RadarChart, PolarGrid,
  PolarAngleAxis, RadarChart as RadarChartType
} from "recharts";
import { apiFetch, getCurrentUser } from "@/lib/api";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import Loader from "@/components/ui/loader";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

type DashboardHeaderProps = {
  completedInterViews: number;
  totalInterViews: number;
  userName?: string;
  completionPercentage?: number;
};

type LeaderboardUser = {
  id: string;
  name: string | null;
  image: string | null;
  totalScore: number;
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS: HEADER
// ─────────────────────────────────────────────────────────────────────────────

const DashboardHeader = ({ completedInterViews, totalInterViews, userName, completionPercentage = 0 }: DashboardHeaderProps) => {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="space-y-1 text-center md:text-left">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {userName || "Student"}!</h1>
          <p className="text-gray-500">Here's what's happening with your interview preparation today.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 md:gap-12">
          <div className="flex flex-col items-center">
            <span className="text-4xl font-bold text-[#6C3EF4]">{totalInterViews.toString().padStart(2, '0')}</span>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Interviews</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-4xl font-bold text-emerald-500">{completedInterViews.toString().padStart(2, '0')}</span>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Completed</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-100" />
                <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent"
                  strokeDasharray={175.9}
                  strokeDashoffset={175.9 - (175.9 * completionPercentage) / 100}
                  className="text-[#6C3EF4] transition-all duration-1000"
                />
              </svg>
              <span className="absolute text-sm font-bold">{completionPercentage}%</span>
            </div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Success</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS: CHARTS
// ─────────────────────────────────────────────────────────────────────────────

function ProgressChart({ completed, inProgress }: { completed: number, inProgress: number }) {
  const data = [
    { name: "Completed", value: completed, color: "#10b981" },
    { name: "In Progress", value: inProgress, color: "#6366f1" },
  ];

  if (completed === 0 && inProgress === 0) {
    data.push({ name: "No Data", value: 1, color: "#f3f4f6" });
  }

  return (
    <Card className="rounded-2xl border-gray-200 shadow-sm overflow-hidden h-full">
      <CardHeader className="border-b border-gray-50 pb-4"><CardTitle className="text-lg">Interview Status</CardTitle></CardHeader>
      <CardContent className="p-6 h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none" cornerRadius={6}>
              {data.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
            </Pie>
            <RechartsTooltip />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function SkillsRadar({ chartData }: { chartData: any[] }) {
  const mockData = [
    { type: "Problem Solving", value: 65 },
    { type: "System Design", value: 45 },
    { type: "Communication", value: 80 },
    { type: "Technical", value: 60 },
    { type: "Behavioral", value: 75 },
  ];

  const displayData = chartData.length > 0 ? chartData : mockData;

  return (
    <Card className="rounded-2xl border-gray-200 shadow-sm overflow-hidden h-full">
      <CardHeader className="border-b border-gray-50 pb-4 flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Skills Analysis</CardTitle>
        {chartData.length === 0 && <Badge variant="secondary" className="text-[10px] uppercase">Demo Data</Badge>}
      </CardHeader>
      <CardContent className="p-6 h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={displayData}>
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis dataKey="type" tick={{ fill: '#6b7280', fontSize: 11 }} />
            <Radar name="Score" dataKey="value" stroke="#6C3EF4" fill="#6C3EF4" fillOpacity={0.4} />
            <RechartsTooltip />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS: LEADERBOARD
// ─────────────────────────────────────────────────────────────────────────────

function Leaderboard() {
  const [data, setData] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
    apiFetch('/leaderboard/')
      .then(res => res.json())
      .then(json => {
        const students = (json || [])
          .filter((u: any) => (u.role || '').toLowerCase() === 'student')
          .sort((a: any, b: any) => ((b.total_score || 0) / (b.interview_count || 1)) - ((a.total_score || 0) / (a.interview_count || 1)))
          .slice(0, 3)
          .map((u: any) => ({
            id: String(u.id),
            name: u.name || u.first_name || u.username || 'Student',
            image: u.image,
            totalScore: Math.round((u.total_score || 0) / (u.interview_count || 1))
          }));
        setData(students);
      })
      .catch(console.error);
  }, []);

  return (
    <Card className="rounded-2xl border-gray-200 shadow-sm overflow-hidden h-full">
      <CardHeader className="border-b border-gray-50 pb-4"><CardTitle className="text-lg">Top Performers</CardTitle></CardHeader>
      <CardContent className="p-6 space-y-4">
        {data.length > 0 ? data.map((user, i) => (
          <div key={user.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center font-bold text-gray-400">
              {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}
            </div>
            <div className="flex-1">
              <p className="font-bold text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">Average Score: {user.totalScore}%</p>
            </div>
            <div className="text-[#6C3EF4] font-black">{user.totalScore}%</div>
          </div>
        )) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 py-10">
            <Trophy className="w-12 h-12 mb-2 opacity-20" />
            <p className="text-sm">No leaderboard data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN DASHBOARD PAGE
// ─────────────────────────────────────────────────────────────────────────────

const Dashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quote, setQuote] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await apiFetch('/dashboard/');
        if (res.ok) {
          const payload = await res.json();
          setData(payload);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();

    // Motivational quote
    const quotes = [
      "Success is not final, failure is not fatal: it is the courage to continue that counts.",
      "Your limitation—it's only your imagination.",
      "Push yourself, because no one else is going to do it for you.",
      "Great things never come from comfort zones."
    ];
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader /></div>;

  const feedbacks = Array.isArray(data?.feedback) ? data.feedback : [];
  const parsedFeedback = feedbacks.map((f: any) => {
    try { return JSON.parse(f.feedback); } catch { return null; }
  }).filter(Boolean);

  const completed = parsedFeedback.filter((f: any) => f.status === "completed").length;
  const total = data?.interviews?.length || 0;
  const inProgress = total - completed;

  const avgScore = parsedFeedback.length > 0
    ? Math.round(parsedFeedback.reduce((s: number, f: any) => s + (f.score || 0), 0) / parsedFeedback.length)
    : 0;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-8 p-4 md:p-8 bg-white min-h-screen rounded-xl">
      <DashboardHeader
        userName={data?.user?.name}
        completedInterViews={completed}
        totalInterViews={total}
        completionPercentage={avgScore}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <ProgressChart completed={completed} inProgress={inProgress} />
        <SkillsRadar chartData={[]} />
        <Leaderboard />
      </div>

      <Card className="bg-gradient-to-r from-[#6C3EF4] to-[#5A32D6] text-white rounded-2xl border-none shadow-xl p-8 overflow-hidden relative">
        <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10">
          <Sparkles className="w-64 h-64" />
        </div>
        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center shrink-0">
            <TrendingUp className="w-8 h-8 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold mb-1">Today's Motivation</h3>
            <p className="text-indigo-100 italic">"{quote}"</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="rounded-2xl border-gray-200 shadow-sm p-8 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">Practice Coding</h3>
            <p className="text-gray-500 text-sm">Challenge yourself with algorithm and logic problems.</p>
          </div>
          <Button variant="outline" className="border-[#6C3EF4] text-[#6C3EF4] hover:bg-indigo-50 px-6 rounded-xl">Go to Practice</Button>
        </Card>
        <Card className="rounded-2xl border-gray-200 shadow-sm p-8 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">Recent Applications</h3>
            <p className="text-gray-500 text-sm">Check the status of your job applications.</p>
          </div>
          <Button variant="outline" className="border-[#6C3EF4] text-[#6C3EF4] hover:bg-indigo-50 px-6 rounded-xl">View Apps</Button>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
