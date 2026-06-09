"use client";

import React, { Suspense, useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar, AreaChart, CartesianGrid, XAxis, YAxis, Area } from "recharts";
import { apiFetch, getCurrentUser, fetchCurrentUserProblemSubmissions } from "@/lib/api";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import Loader from "@/components/ui/loader";
import Streak from '@/components/student/Streak'
import { Clock, AlertCircle, TrendingUp, CheckCircle, Quote } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface DashboardHeaderProps {
  completedInterViews: number;
  totalInterViews: number;
  userName?: string;
  completionPercentage?: number;
}

type LeaderboardUser = {
  id: string;
  name: string | null;
  image: string | null;
  totalScore: number;
};

// ─────────────────────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

const DashboardTabHeader = (props: DashboardHeaderProps) => {
    const completionPercentage = props.completionPercentage ?? 0;
    
    return (
      <div className='flex gap-6 flex-col items-center lg:items-start px-4 lg:px-0 w-full'>
        <div className='flex w-full items-center lg:flex-row flex-col gap-6 lg:items-start justify-between mt-6'>
            <div className="flex justify-between items-center flex-col sm:flex-row gap-2">
                <div className="flex z-10 gap-3 w-full flex-row sm:flex-col justify-between items-center sm:items-start">
                    <h1 className='text-gray-900 dark:text-white font-bold text-xl'>Interview Progress</h1>
                    <div className="relative z-10 self-end w-[160px] sm:w-[200px] bg-[#E5E7EB] dark:bg-[#4a4f5a] rounded-full overflow-hidden">
                        <div
                            className="absolute top-0 left-0 h-full overflow-hidden transition-all duration-700 ease-out"
                            style={{ width: `${completionPercentage}%` }}
                        >
                            <div className="w-full h-full bg-gradient-to-r from-[#9333ea] to-[#9147e0] relative">
                                <div className="absolute inset-0 bg-[repeating-linear-gradient(
                                    45deg,
                                    rgba(255,255,255,0.15) 0px,
                                    rgba(255,255,255,0.15) 6px,
                                    transparent 6px,
                                    transparent 12px
                                )] animate-stripes"></div>
                            </div>
                        </div>
                        <div className="relative text-xl p-3 pl-5 text-white font-semibold drop-shadow-md">
                            {completionPercentage}%
                        </div>
                    </div>
                </div>
            </div>

            <div className='flex flex-wrap items-center justify-center sm:justify-end z-10 gap-4 sm:gap-6 md:gap-8'>
                <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/40 dark:bg-gray-800/40 border border-white/30 dark:border-gray-700 backdrop-blur-md shadow-md min-w-[120px]">
                    <span className='text-4xl md:text-5xl lg:text-6xl text-gray-900 dark:text-white font-bold'>{props.totalInterViews === 0 ? "00" : props.totalInterViews}</span>
                    <h2 className='text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 font-medium'>Interviews</h2>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/40 dark:bg-gray-800/40 border border-white/30 dark:border-gray-700 backdrop-blur-md shadow-md min-w-[120px]">
                    <span className='text-4xl md:text-5xl lg:text-6xl text-gray-900 dark:text-white font-bold'>{props.completedInterViews === 0 ? "00" : props.completedInterViews}</span>
                    <h2 className='text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 font-medium'>Completed</h2>
                </div>
            </div>
        </div>
      </div>
    )
}

function InterviewProgressChart({ completedInterviews, inProgressInterviews }: { 
    completedInterviews: number, 
    inProgressInterviews: number 
}) {
    const hasData = completedInterviews > 0 || inProgressInterviews > 0;
    const data = hasData ? [
        { name: "Completed", value: completedInterviews, color: "#10b981" },
        { name: "In Progress", value: inProgressInterviews, color: "#a855f7" },
    ] : [
        { name: "No Interviews", value: 1, color: "#e2e8f0" }
    ];

    return (
        <Card className="flex flex-col flex-1 h-[390px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <CardHeader className="pb-2 border-b border-gray-100 dark:border-gray-800/50">
                <CardTitle className="text-base font-bold text-gray-800 dark:text-gray-100">
                    Interview Progress Summary
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 relative">
                <div className="w-full h-[285px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="45%"
                                innerRadius={65}
                                outerRadius={85}
                                paddingAngle={hasData ? 5 : 0}
                                dataKey="value"
                                stroke="none"
                                cornerRadius={6}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            {hasData && <RechartsTooltip 
                                cursor={{fill: 'transparent'}}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />}
                            <Legend 
                                verticalAlign="bottom" 
                                height={36}
                                iconType="circle"
                                formatter={(value) => <span className="text-sm font-medium text-gray-600 dark:text-gray-300 ml-1">{value}</span>}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}

const MOCK_DATA = [
    { type: "Problem Solving", value: 65 },
    { type: "System Design", value: 45 },
    { type: "Communication", value: 80 },
    { type: "Technical", value: 60 },
    { type: "Behavioral", value: 75 },
    { type: "Time Mgt", value: 50 },
]

function SkillsPerformanceChart({ 
  problemSubmissions = [], 
  feedBack = [], 
  interviews = [] 
}: { 
  problemSubmissions?: any[]; 
  feedBack?: any[]; 
  interviews?: any[]; 
}) {
  const timeSeries = useMemo(() => {
    const days = 14;
    const now = new Date();
    const seriesDates: string[] = [];
    
    // Generate dates for the last 14 days
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      seriesDates.push(d.toISOString().slice(0, 10));
    }
    
    return seriesDates.map(dateStr => {
      // Filter submissions up to this date
      const subsUpToDate = problemSubmissions.filter(s => {
        const sDate = s.submitted_at || s.created_at;
        if (!sDate) return false;
        const sDateStr = new Date(sDate).toISOString().slice(0, 10);
        return sDateStr <= dateStr;
      });
      
      // Filter feedbacks up to this date
      const feedbacksUpToDate = feedBack.filter(f => {
        if (!f.created_at) return false;
        const fDateStr = new Date(f.created_at).toISOString().slice(0, 10);
        return fDateStr <= dateStr;
      });

      // --- Coding ---
      const codingSubs = subsUpToDate.filter(s => {
        const type = s.problemType || '';
        const id = s.problem_id || '';
        return type.toLowerCase() === 'coding' || id.toLowerCase().includes('coding');
      });
      const codingPassedIds = new Set(
        codingSubs
          .filter(s => ['passed', 'accepted', 'correct', 'success'].includes(String(s.status).toLowerCase()))
          .map(s => s.problem_id)
      );
      const codingAttemptedIds = new Set(codingSubs.map(s => s.problem_id));
      const codingPassed = codingPassedIds.size;
      const codingAttempted = codingAttemptedIds.size;
      const codingGrowth = Math.min(100, (codingPassed * 4) + ((codingAttempted - codingPassed) * 1));

      // --- SQL ---
      const sqlSubs = subsUpToDate.filter(s => {
        const type = s.problemType || '';
        const id = s.problem_id || '';
        return type.toLowerCase() === 'sql' || id.toLowerCase().includes('sql');
      });
      const sqlPassedIds = new Set(
        sqlSubs
          .filter(s => ['passed', 'accepted', 'correct', 'success'].includes(String(s.status).toLowerCase()))
          .map(s => s.problem_id)
      );
      const sqlAttemptedIds = new Set(sqlSubs.map(s => s.problem_id));
      const sqlPassed = sqlPassedIds.size;
      const sqlAttempted = sqlAttemptedIds.size;
      const sqlGrowth = Math.min(100, (sqlPassed * 4) + ((sqlAttempted - sqlPassed) * 1));

      // --- Speech / Mock Interviews ---
      const speechSubs = subsUpToDate.filter(s => {
        const type = s.problemType || '';
        const id = s.problem_id || '';
        return type.toLowerCase() === 'speech' || id.toLowerCase().includes('speech') || id.toLowerCase().includes('mock') || id.toLowerCase().includes('interview');
      });
      const speechPassedIds = new Set(
        speechSubs
          .filter(s => ['passed', 'accepted', 'correct', 'success'].includes(String(s.status).toLowerCase()))
          .map(s => s.problem_id)
      );
      const speechAttemptedIds = new Set(speechSubs.map(s => s.problem_id));
      const speechPassed = speechPassedIds.size;
      const speechAttempted = speechAttemptedIds.size;

      const parsedFeedbacks = feedbacksUpToDate.map(f => {
        try {
          return JSON.parse(f.feedback);
        } catch (e) {
          return {};
        }
      });
      const completedFeedbacks = parsedFeedbacks.filter(f => f.status === 'completed' || f.is_completed === true);
      const completedCount = completedFeedbacks.length;
      
      let speechGrowth = 0;
      if (completedCount > 0) {
        const totalScore = completedFeedbacks.reduce((sum, f) => {
          if (f.percentage !== undefined && f.percentage !== null) {
            return sum + Number(f.percentage);
          }
          if (f.score !== undefined && f.score !== null) {
            const val = Number(f.score);
            return sum + (val <= 10 ? val * 10 : val);
          }
          return sum;
        }, 0);
        const avgScore = totalScore / completedCount;
        speechGrowth = Math.min(100, Math.round(avgScore + (speechPassed * 2)));
      } else {
        speechGrowth = Math.min(100, (speechPassed * 5) + ((speechAttempted - speechPassed) * 1));
      }

      return {
        date: dateStr,
        coding: Number(codingGrowth.toFixed(1)),
        sql: Number(sqlGrowth.toFixed(1)),
        speech: Number(speechGrowth.toFixed(1))
      };
    });
  }, [problemSubmissions, feedBack, interviews]);

  return (
    <Card className="flex flex-col flex-1 h-[390px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative">
      <CardHeader className="pb-2 border-b border-gray-100 dark:border-gray-800/50">
        <CardTitle className="text-base font-bold text-gray-800 dark:text-gray-100">Skill Growth Velocity</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-3 overflow-visible">
        <div className="w-full h-[285px]">
          <ResponsiveContainer width="100%" height={285}>
            {timeSeries ? (
              <AreaChart data={timeSeries} margin={{ top: 10, right: 15, left: -20, bottom: 25 }}>
                <defs>
                  <linearGradient id="colorCoding" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9333ea" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSQL" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSpeech" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(139,92,246,0.1)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} dy={5} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickFormatter={(val) => `${val}%`} domain={[0, 100]} />
                <RechartsTooltip 
                  formatter={(value: any) => [`${value}%`]}
                  contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: '6px' }} 
                />
                <Legend verticalAlign="bottom" height={32} wrapperStyle={{ paddingTop: '10px' }} />
                <Area type="monotone" dataKey="coding" name="Coding Practice" stroke="#9333ea" strokeWidth={2} fillOpacity={1} fill="url(#colorCoding)" />
                <Area type="monotone" dataKey="sql" name="SQL Practice" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorSQL)" />
                <Area type="monotone" dataKey="speech" name="Mock Interviews" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#colorSpeech)" />
              </AreaChart>
            ) : (
              <div className="text-sm text-gray-500">Loading...</div>
            )}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function LeaderBoard({ leaderboard }: { leaderboard?: any[] }) {
  const [visibleIndex, setVisibleIndex] = useState(-1);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
    const delays = [300, 600, 900];
    delays.forEach((delay, i) => {
      setTimeout(() => {
        setVisibleIndex(i);
      }, delay);
    });
    fetchLeaderboardData();
  }, []);

  const fetchLeaderboardData = async () => {
    try {
      const response = await apiFetch('/leaderboard/');
      const data = await response.json();
      // Backend now returns sorted data with total_score as already-calculated percentage
      const students = (data || [])
        .filter((u: any) => (u.role || '').toLowerCase() === 'student');

      setLeaderboardData(
        students.slice(0, 3).map((u: any) => {
          return {
            id: String(u.id ?? ''),
            name: u.name ?? u.first_name ?? u.username ?? null,
            image: u.profile_picture_url ?? u.image ?? null,
            totalScore: u.total_score // Use score directly (already a percentage 0-100)
          };
        })
      );
    } catch (error) {
      console.error('Error fetching leaderboard data:', error);
      setLeaderboardData([]);
    }
  };

  const items = leaderboardData.map((user, index) => {
    let imagepath = '';
    let bg = '#e7e9fb';
    let z = 'z-0';
    let offset = '';
    
    switch (index) {
      case 0: imagepath = 'gold-medal.png'; bg = '#1d243c'; z = 'z-30'; break;
      case 1: imagepath = 'silver-medal.png'; bg = '#5a5f7a'; z = 'z-20'; offset = ''; break;
      case 2: imagepath = 'bronze-medal.png'; bg = '#898da5'; z = 'z-10'; offset = ''; break;
    }

    return {
      id: user.id,
      label: user.name || 'Anonymous',
      score: user.totalScore,
      image: user.image,
      bg,
      z,
      offset,
      imagepath
    };
  });

  return (
    <Card className="flex z-10 flex-col h-[390px] rounded-3xl select-none border border-white/30 dark:border-gray-700 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md shadow-xl lg:col-span-2 xl:col-span-1">
        <CardHeader className="items-center pb-0">
          <CardTitle className="text-gray-900 dark:text-white">Leader Boards</CardTitle>
        </CardHeader>
        <CardContent className="items-center flex justify-center flex-col px-4 sm:px-6 md:px-8 w-full gap-2.5 mt-2">
          {items.length > 0 ? (
            items.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className={`relative ${item.z} w-full max-w-sm mx-auto px-4 py-3 flex items-center justify-between rounded-2xl text-white text-sm md:text-base lg:text-lg transition-all duration-500 ease-out transform
                  ${visibleIndex >= index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
                `}
                style={{ backgroundColor: item.bg }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full overflow-hidden flex-shrink-0 border border-white/20">
                    {item.image ? (
                      <img src={item.image} alt={item.label} className="w-full h-full object-cover" />
                    ) : (
                      <div className="bg-white/20 rounded-full w-full h-full flex items-center justify-center text-xs font-bold">?</div>
                    )}
                  </div>
                  <span className="truncate font-semibold tracking-wide">{item.label}</span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-bold">{item.score}%</span>
                  <img src={`/${item.imagepath}`} className='w-8 h-8 md:w-12 md:h-12 object-contain' alt="medal" />
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400">No data available</div>
          )}
        </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PLACEMENT STATUS COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

interface PlacementStatusProps {
  status?: 'applied' | 'Placement Status' | 'offer_received' | 'rejected' | 'not_applied';
  companyName?: string;
  position?: string;
  appliedDate?: string;
  userName?: string;
}

const PlacementStatus = ({
  status = 'not_applied',
  companyName = 'Your Target Company',
  position = 'Software Engineer',
  appliedDate = new Date().toLocaleDateString(),
}: PlacementStatusProps) => {
  const [showCodeReview, setShowCodeReview] = useState(false);
  const [submittedCode, setSubmittedCode] = useState('');

  const getStatusConfig = (stat: string) => {
    switch (stat) {
      case 'applied':
        return {
          icon: Clock,
          color: 'bg-blue-100',
          textColor: 'text-blue-700',
          bgColor: 'bg-blue-50',
          label: 'Application Submitted',
          message: 'Your application is being reviewed',
        };
      case 'Placement Status':
        return {
          icon: AlertCircle,
          color: 'bg-yellow-100',
          textColor: 'text-yellow-700',
          bgColor: 'bg-yellow-50',
          label: 'Placement Status',
          message: 'Waiting for recruiter feedback',
        };
      case 'offer_received':
        return {
          icon: CheckCircle,
          color: 'bg-green-100',
          textColor: 'text-green-700',
          bgColor: 'bg-green-50',
          label: 'Offer Received! 🎉',
          message: 'Congratulations! You received an offer',
        };
      case 'rejected':
        return {
          icon: AlertCircle,
          color: 'bg-red-100',
          textColor: 'text-red-700',
          bgColor: 'bg-red-50',
          label: 'Application Status',
          message: 'Keep practicing and apply again!',
        };
      default:
        return {
          icon: TrendingUp,
          color: 'bg-gray-100',
          textColor: 'text-gray-700',
          bgColor: 'bg-gray-50',
          label: 'Ready to Apply',
          message: 'Complete your preparation and apply to companies',
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className="w-full">
      <div className={`rounded-2xl p-6 border border-gray-200 dark:border-gray-700 ${config.bgColor} dark:bg-gray-800/60 shadow-sm`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">
            <div className={`p-3 rounded-full ${config.color} dark:bg-gray-700`}>
              <Icon className={`w-6 h-6 ${config.textColor} dark:text-gray-300`} />
            </div>
            <div className="flex-1">
              <h3 className={`font-semibold text-lg ${config.textColor} dark:text-white`}>
                {config.label}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{config.message}</p>
              {status !== 'not_applied' && (
                <div className="mt-3 space-y-1">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Position:</span> {position} at {companyName}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Applied:</span> {appliedDate}
                  </p>
                </div>
              )}
            </div>
          </div>
          {status === 'offer_received' && (
            <div className="text-4xl animate-bounce">✨</div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {status !== 'not_applied' && (
            <>
              <button
                onClick={() => setShowCodeReview(!showCodeReview)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {showCodeReview ? 'Hide' : 'Review'} Submitted Code
              </button>
              <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors">
                View Interview Feedback
              </button>
            </>
          )}
          {status === 'offer_received' && (
            <button className="px-4 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors">
              Accept Offer
            </button>
          )}
          {status === 'not_applied' && (
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors">
              Start Interview Now
            </button>
          )}
        </div>
      </div>

      {showCodeReview && status !== 'not_applied' && (
        <div className="mt-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm p-6">
          <div className="mb-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Previously Submitted Code</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              Review your submitted code and make improvements if needed
            </p>
          </div>

          <div className="bg-slate-950 rounded-lg p-4 mb-4 min-h-56 font-mono text-sm">
            <pre className="text-slate-100 overflow-x-auto">
{`// Your submitted code
function solution(arr) {
  // Write your solution here
  return arr.map(x => x * 2);
}

// Test cases passed: 8/10
console.log(solution([1, 2, 3])); // [2, 4, 6]`}
            </pre>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
            <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Feedback from Interviewer:</h5>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
              <li>✓ Good logic and approach</li>
              <li>→ Could optimize time complexity from O(n²) to O(n)</li>
              <li>→ Add more edge case handling</li>
            </ul>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Submit Improved Code:
            </label>
            <textarea
              value={submittedCode}
              onChange={(e) => setSubmittedCode(e.target.value)}
              placeholder="Paste your improved code here..."
              className="w-full h-40 p-3 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex gap-3">
            <button className="px-4 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors">
              Submit Improved Code
            </button>
            <button
              onClick={() => setShowCodeReview(false)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
          </div>

          {submittedCode && (
            <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">Successfully Completed!</p>
                <p className="text-sm text-green-800 dark:text-green-200">Your code has been saved and submitted for review.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// AI-GENERATED CONTENT FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

async function generateMotivationalQuote() {
  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Generate a short, inspiring motivational quote about perseverance, success, or personal growth. Format: "Quote text" - Author Name`
    });
    return text.trim();
  } catch (error) {
    return '"Success is not final, failure is not fatal: It is the courage to continue that counts." - Winston Churchill';
  }
}

async function generateSkillTips(weakSkills: string[]) {
  if (weakSkills.length === 0) return null;
  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Generate 2-3 specific, actionable tips for improving these interview skills: ${weakSkills.join(', ')}. Return ONLY a valid JSON array of strings.`
    });
    let cleanText = text.trim();
    const jsonMatch = cleanText.match(/\[[\s\S]*\]/);
    if (jsonMatch) cleanText = jsonMatch[0];
    const parsed = JSON.parse(cleanText);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : null;
  } catch (error) {
    return ['Practice explains your thought process out loud', 'Use the STAR method for behavioral questions'];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────

const Dashboard = () => {
  const [Data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [motivationalQuote, setMotivationalQuote] = useState<string>("");
  const [skillTips, setSkillTips] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser?.id) {
          setData(null);
          setLoading(false);
          return;
        }

        const res = await apiFetch('/dashboard/');
        if (res.ok) {
          const bundle = await res.json();
          setData({
            user: { ...currentUser, ...bundle.user, name: bundle.user?.name || currentUser?.name || 'User' },
            interviews: bundle.interviews || [],
            feedBack: bundle.feedback || [],
            problemSubmissions: bundle.problem_submissions || [],
            stats: bundle.user_stats || {},
            leaderboard: bundle.leaderboard || [],
          });
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (Data) {
      generateMotivationalQuote().then(setMotivationalQuote);
      const weakSkills = getWeakestSkills();
      if (weakSkills.length > 0) {
        generateSkillTips(weakSkills).then(tips => setSkillTips(tips || []));
      }
    }
  }, [Data]);

  // Typewriter component for animated quote (hides caret when finished)
  const Typewriter: React.FC<{ text: string; speed?: number }> = ({ text, speed = 28 }) => {
    const [pos, setPos] = useState(0)
    useEffect(() => {
      setPos(0)
      if (!text) return
      const id = setInterval(() => {
        setPos(p => {
          if (p >= text.length) { clearInterval(id); return p }
          return p + 1
        })
      }, speed)
      return () => clearInterval(id)
    }, [text, speed])
    const finished = pos >= (text?.length || 0)
    return (
      <div className="text-base md:text-lg font-medium text-gray-800 dark:text-gray-100 leading-snug flex items-center gap-3">
        <div className="flex-1"><span>{text.slice(0, pos)}</span></div>
        {!finished && (
          <span className="inline-block ml-1 text-indigo-600 dark:text-indigo-300 animate-type-caret">&nbsp;</span>
        )}
      </div>
    )
  }

  const getWeakestSkills = () => {
    if (!Data?.feedBack) return [];
    const parsed = Data.feedBack.map((f: any) => {
      try { return JSON.parse(f.feedback); } catch { return {}; }
    });
    return parsed
      .map((f: any, i: number) => ({ type: `Interview ${i + 1}`, value: f.score || 0 }))
      .filter((s: any) => s.value < 50)
      .sort((a: any, b: any) => a.value - b.value)
      .map((s: any) => s.type)
      .slice(0, 3);
  };

  const calculateStreakData = () => {
    if (!Data?.problemSubmissions) return { currentStreak: 0, longestStreak: 0, submissionCounts: {} };
    const dates = Data.problemSubmissions
      .map((s: any) => new Date(s.submitted_at || s.created_at))
      .filter((d: Date) => !isNaN(d.getTime()));

    const counts: { [key: string]: number } = {};
    dates.forEach((d: Date) => {
      const s = d.toISOString().split('T')[0];
      counts[s] = (counts[s] || 0) + 1;
    });

    const uniqueDays = Object.keys(counts).sort();
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0,0,0,0);
    let check = new Date(today);

    for (let i = uniqueDays.length - 1; i >= 0; i--) {
        const d = new Date(uniqueDays[i]);
        d.setHours(0,0,0,0);
        if (d.getTime() === check.getTime()) {
            currentStreak++;
            check.setDate(check.getDate() - 1);
        } else if (d < check) break;
    }

    return { currentStreak, longestStreak: uniqueDays.length > 0 ? uniqueDays.length : 0, submissionCounts: counts };
  };

  if (loading) return <Loader />;

  const parsedFeedback = Data?.feedBack?.map((f: any) => {
    try { return JSON.parse(f.feedback); } catch { return {}; }
  }) || [];
  
  const totalInterViews = Data?.interviews?.length || 0;
  const completedInterViews = parsedFeedback.filter((f: any) => f.status === "completed").length;
  const inProgressInterViews = totalInterViews - completedInterViews;
  const completionPercentage = parsedFeedback.length > 0 ? Math.round(parsedFeedback.reduce((sum: number, f: any) => sum + (f.score || 0), 0) / parsedFeedback.length) : 0;
  const weakestSkills = getWeakestSkills();

  return (
    <>
      <Suspense fallback={<Loader />}>
        <div className='w-full flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto'>
          <DashboardTabHeader 
            completedInterViews={completedInterViews} 
            totalInterViews={totalInterViews} 
            userName={Data?.user?.name ?? ''}
            completionPercentage={completionPercentage}
          />

          <div className='grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6'>
            <InterviewProgressChart 
              completedInterviews={completedInterViews}
              inProgressInterviews={inProgressInterViews} 
            />
            <SkillsPerformanceChart 
              problemSubmissions={Data?.problemSubmissions || []}
              feedBack={Data?.feedBack || []}
              interviews={Data?.interviews || []}
            />
            <LeaderBoard leaderboard={Data?.leaderboard} />
          </div>

          {/* Redesigned Premium Daily Inspiration Section (Ultra-Compact Horizontal Banner with Animations) */}
          <Card className="relative overflow-hidden bg-gradient-to-r from-indigo-50/80 via-purple-50/60 to-pink-50/40 dark:from-slate-900/95 dark:via-purple-950/20 dark:to-slate-900/95 py-3.5 px-6 rounded-2xl border border-indigo-100/60 dark:border-indigo-950/30 shadow-sm min-h-[72px] flex items-center group transition-all duration-300 hover:scale-[1.005] hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-900/60">
            {/* Native Inline SVG Mountain & Flag Vector Illustration */}
            <svg viewBox="0 0 200 120" className="absolute right-0 bottom-0 h-full w-auto opacity-35 dark:opacity-15 pointer-events-none z-0">
              <defs>
                <linearGradient id="sun-glow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="mountain-fill" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.05" />
                </linearGradient>
                <linearGradient id="flag-fill" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9333ea" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
              {/* Sun/Glow */}
              <circle cx="120" cy="60" r="30" fill="url(#sun-glow)" className="animate-sun" />
              
              {/* Stylized Birds */}
              <path d="M35 50 Q38 47 41 50 Q44 47 47 50" stroke="rgba(99, 102, 241, 0.35)" strokeWidth="0.8" fill="none" className="animate-birds" />
              
              {/* Mountain Peak */}
              <path d="M80 120 L120 45 L160 120 Z" fill="url(#mountain-fill)" />
              
              {/* Flagpole & Flag */}
              <line x1="120" y1="45" x2="120" y2="25" stroke="#9333ea" strokeWidth="1" />
              <path d="M120 25 L132 29 L120 33 Z" fill="url(#flag-fill)" className="animate-flag" />
            </svg>

            {/* Gradient Mask to ensure text legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-indigo-50/10 dark:to-transparent pointer-events-none z-0"></div>
            
            <div className="relative flex items-center justify-between gap-4 w-full z-10">
              <div className="flex items-center gap-4 min-w-0 flex-1">
                {/* Compact Quote Icon badge */}
                <div className="flex-shrink-0 p-2 rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-8deg]">
                  <Quote className="w-4 h-4" />
                </div>
                
                {/* Content all inline */}
                <div className="flex flex-col md:flex-row md:items-center gap-1.5 md:gap-3 min-w-0">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-100/50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-200/10 self-start md:self-auto">
                    Daily Inspiration
                  </span>
                  <div className="text-xs md:text-sm lg:text-base font-medium font-serif italic text-slate-800 dark:text-slate-100 leading-normal">
                    <Typewriter text={motivationalQuote || '"Success is not final, failure is not fatal: It is the courage to continue that counts." - Winston Churchill'} />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-6">
            <Streak days={365} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Skills Tips */}
              {weakestSkills.length > 0 && (
                  <Card className="p-6 rounded-2xl bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/30">
                      <h3 className="font-bold text-emerald-800 dark:text-emerald-400 mb-4">Personalized Tips</h3>
                      <ul className="space-y-3">
                          {skillTips.map((tip, i) => (
                              <li key={i} className="flex gap-3 text-sm text-emerald-900 dark:text-emerald-300">
                                  <span className="shrink-0 w-5 h-5 bg-emerald-100 dark:bg-emerald-800 rounded-full flex items-center justify-center text-[10px] font-bold">
                                      {i + 1}
                                  </span>
                                  {tip}
                              </li>
                          ))}
                      </ul>
                  </Card>
              )}

                {/* Placement Status removed per request */}
          </div>
        </div>
      </Suspense>
      <style>{`
        @keyframes stripes {
          from { background-position: 40px 0; }
          to { background-position: 0 0; }
        }
        .animate-stripes {
          animation: stripes 1s linear infinite;
          background-size: 40px 40px;
        }
        @keyframes blink {
          0% { opacity: 1 }
          50% { opacity: 0 }
          100% { opacity: 1 }
        }
        .animate-type-caret {
          border-right: 2px solid rgba(99,102,241,0.9);
          width: 8px;
          animation: blink 1s step-end infinite;
        }
        @keyframes flagWave {
          0% { transform: rotate(0deg); }
          50% { transform: rotate(-5deg) skewX(3deg); }
          100% { transform: rotate(0deg); }
        }
        .animate-flag {
          animation: flagWave 3.5s ease-in-out infinite;
          transform-origin: 120px 25px;
        }
        @keyframes sunPulse {
          0% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(1.06); }
          100% { opacity: 0.35; transform: scale(1); }
        }
        .animate-sun {
          animation: sunPulse 7s ease-in-out infinite;
          transform-origin: 120px 60px;
        }
        @keyframes birdFloat {
          0% { transform: translate(0, 0); }
          50% { transform: translate(4px, -3px); }
          100% { transform: translate(0, 0); }
        }
        .animate-birds {
          animation: birdFloat 9s ease-in-out infinite;
        }
      `}</style>
    </>
  )
}

export default Dashboard;
