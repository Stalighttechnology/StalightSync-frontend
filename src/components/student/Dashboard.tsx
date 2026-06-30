"use client";

import React, { Suspense, useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar, AreaChart, CartesianGrid, XAxis, YAxis, Area } from "recharts";
import { apiFetch, getCurrentUser, fetchCurrentUserProblemSubmissions } from "@/lib/api";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import Loader from "@/components/ui/loader";
import Streak from '@/components/student/Streak'
import { Clock, AlertCircle, TrendingUp, CheckCircle, Quote, RotateCw, Mountain, Sparkles, Trophy, Flag } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface DashboardHeaderProps {
  completedInterViews: number;
  totalInterViews: number;
  notAttendedInterViews?: number;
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
      <div className='flex gap-6 flex-col items-center lg:items-start px-4 lg:px-0 w-full mb-6 lg:mb-8'>
        <div className='flex w-full items-center lg:flex-row flex-col gap-6 lg:items-start justify-between mt-1'>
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
                    <span className='text-4xl md:text-5xl lg:text-6xl text-gray-900 dark:text-white font-bold'>{props.totalInterViews === 0 ? "0" : props.totalInterViews}</span>
                    <h2 className='text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 font-medium'>Interviews</h2>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/40 dark:bg-gray-800/40 border border-white/30 dark:border-gray-700 backdrop-blur-md shadow-md min-w-[120px]">
                    <span className='text-4xl md:text-5xl lg:text-6xl text-gray-900 dark:text-white font-bold'>{props.completedInterViews === 0 ? "0" : props.completedInterViews}</span>
                    <h2 className='text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 font-medium'>Completed</h2>
                </div>
                <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/40 dark:bg-gray-800/40 border border-white/30 dark:border-gray-700 backdrop-blur-md shadow-md min-w-[120px]">
                    <span className='text-4xl md:text-5xl lg:text-6xl text-gray-900 dark:text-white font-bold'>{props.notAttendedInterViews === 0 ? "0" : props.notAttendedInterViews}</span>
                    <h2 className='text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 font-medium'>Not Attended</h2>
                </div>
            </div>
        </div>
      </div>
    )
}

function InterviewProgressChart({ completedInterviews, inProgressInterviews, innerRadius = 65, outerRadius = 85, className = "flex flex-col flex-1 h-[390px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden", chartHeight = 285 }: { 
    completedInterviews: number, 
    inProgressInterviews: number,
    innerRadius?: number | string,
    outerRadius?: number | string,
    className?: string,
    chartHeight?: number
}) {
    const hasData = completedInterviews > 0 || inProgressInterviews > 0;
    const data = hasData ? [
        { name: "Completed", value: completedInterviews, color: "#10b981" },
        { name: "In Progress", value: inProgressInterviews, color: "#a855f7" },
    ] : [
        { name: "No Interviews", value: 1, color: "#e2e8f0" }
    ];

    return (
        <Card className={className}>
            <CardHeader className="pb-2 border-b border-gray-100 dark:border-gray-800/50">
                <CardTitle className="text-base font-bold text-gray-800 dark:text-gray-100">
                    Interview Progress Summary
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 relative">
                <div className="w-full" style={{ height: `${chartHeight}px` }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="45%"
                                innerRadius={innerRadius}
                                outerRadius={outerRadius}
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
  interviews = [],
  className = "flex flex-col flex-1 h-[390px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative"
}: { 
  problemSubmissions?: any[]; 
  feedBack?: any[]; 
  interviews?: any[]; 
  className?: string;
}) {
  const timeSeries = useMemo(() => {
    const seriesDates = ['2026-05-28', '2026-06-01', '2026-06-05', '2026-06-10'];
    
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
    <Card className={className}>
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

function LeaderBoard({ leaderboard, userRanking, className = "lg:col-span-2 xl:col-span-1" }: { leaderboard?: any[]; userRanking?: { rank: number | null; score: number } | null; className?: string }) {
  const [visibleIndex, setVisibleIndex] = useState(-1);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);
  const [myRanking, setMyRanking] = useState<{ rank: number | null; score: number } | null>(null);

  useEffect(() => {
    const delays = [300, 600, 900];
    delays.forEach((delay, i) => {
      setTimeout(() => {
        setVisibleIndex(i);
      }, delay);
    });
    fetchLeaderboardData();
  }, []);

  useEffect(() => {
    if (userRanking) {
      setMyRanking(userRanking);
    }
  }, [userRanking]);

  const fetchLeaderboardData = async () => {
    try {
      const response = await apiFetch('/leaderboard/');
      const data = await response.json();
      
      const leaderboardList = Array.isArray(data) ? data : (data.leaderboard || []);
      const userRank = Array.isArray(data) ? null : (data.user_ranking || null);

      const students = leaderboardList
        .filter((u: any) => (u.role || '').toLowerCase() === 'student');

      setLeaderboardData(
        students.slice(0, 3).map((u: any) => {
          const rawImage = u.profile_picture_url ?? u.image ?? null;
          let imageResolved = null;
          if (rawImage) {
            if (rawImage.startsWith('http') || rawImage.startsWith('data:')) {
              imageResolved = rawImage;
            } else {
              const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
              const baseUrl = apiBaseUrl.replace(/\/api\/?$/, '');
              imageResolved = `${baseUrl}${rawImage}`;
            }
          }
          return {
            id: String(u.id ?? ''),
            name: u.name ?? u.first_name ?? u.username ?? null,
            image: imageResolved,
            totalScore: u.total_score
          };
        })
      );
      
      if (userRank) {
        setMyRanking(userRank);
      }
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
    <Card className={`flex z-10 flex-col h-[390px] rounded-3xl select-none border border-white/30 dark:border-gray-700 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md shadow-xl ${className}`}>
        <CardHeader className="items-center pb-0">
          <CardTitle className="text-gray-900 dark:text-white">Batch Leaderboard</CardTitle>
        </CardHeader>
        <CardContent className="items-center flex justify-center flex-col px-4 sm:px-6 md:px-4 lg:px-8 w-full gap-2.5 md:gap-1 mt-2 md:mt-0 flex-1">
          <div className="w-full flex-1 flex flex-col justify-center gap-2.5 md:gap-1.5">
            {items.length > 0 ? (
              items.map((item, index) => (
                <div
                  key={`${item.id}-${index}`}
                  className={`relative ${item.z} w-full max-w-sm mx-auto px-4 md:px-2.5 lg:px-4 py-2.5 md:py-1.5 lg:py-2.5 flex items-center justify-between rounded-2xl text-white text-sm md:text-base lg:text-lg transition-all duration-500 ease-out transform
                    ${visibleIndex >= index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
                  `}
                  style={{ backgroundColor: item.bg }}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 md:w-8 md:h-8 lg:w-10 lg:h-10 rounded-full overflow-hidden flex-shrink-0 border border-white/20">
                      {item.image ? (
                        <img src={item.image} alt={item.label} className="w-full h-full object-cover" />
                      ) : (
                        <div className="bg-white/20 rounded-full w-full h-full flex items-center justify-center text-xs font-bold">?</div>
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold tracking-wide truncate max-w-[140px] sm:max-w-[180px] md:max-w-[90px] lg:max-w-[180px] text-sm">{item.label}</span>
                      <span className="text-xs text-white/80 font-medium">{item.score} Points</span>
                    </div>
                  </div>
                  <div className="flex items-center flex-shrink-0">
                    <img src={`/${item.imagepath}`} className='w-8 h-8 md:w-8 md:h-8 lg:w-10 lg:h-10 object-contain' alt="medal" />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 dark:text-gray-400">No data available</div>
            )}
          </div>

          {/* Your Ranking Section */}
          {myRanking && (
            <div className="w-full max-w-sm mx-auto mt-2 md:mt-1 pt-2.5 md:pt-1.5 border-t border-gray-200/50 dark:border-gray-700/50">
              <h4 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 text-center">Your Ranking</h4>
              <div className="flex justify-between items-center bg-purple-600/10 dark:bg-purple-400/10 border border-purple-500/20 rounded-xl px-4 py-1.5 text-xs text-gray-800 dark:text-gray-200">
                <div className="flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span className="font-medium">Rank:</span>
                  <span className="font-bold text-purple-700 dark:text-purple-400">#{myRanking.rank ?? '-'}</span>
                </div>
                <div>
                  <span className="font-medium">Points:</span>
                  <span className="font-bold ml-1 text-purple-700 dark:text-purple-400">{myRanking.score ?? 0}</span>
                </div>
              </div>
            </div>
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

const MOTIVATIONAL_QUOTES = [
  '"Success is not final, failure is not fatal: It is the courage to continue that counts." - Winston Churchill',
  '"The only way to do great work is to love what you do." - Steve Jobs',
  '"Believe you can and you\'re halfway there." - Theodore Roosevelt',
  '"It always seems impossible until it\'s done." - Nelson Mandela',
  '"Don\'t watch the clock; do what it does. Keep going." - Sam Levenson',
  '"The future depends on what you do today." - Mahatma Gandhi',
  '"You miss 100% of the shots you don\'t take." - Wayne Gretzky',
  '"The expert in anything was once a beginner." - Helen Hayes',
  '"Success is the sum of small efforts, repeated day in and day out." - Robert Collier',
  '"Opportunities don\'t happen, you create them." - Chris Grosser',
  '"The path to success is to take massive, determined action." - Tony Robbins',
  '"Study hard what interests you the most in the most undisciplined, irreverent and original manner possible." - Richard Feynman',
  '"What we learn with pleasure we never forget." - Alfred Mercier',
  '"The mind is not a vessel to be filled, but a fire to be kindled." - Plutarch',
  '"Perseverance is not a long race; it is many short races one after the other." - Walter Elliot',
  '"The beautiful thing about learning is that no one can take it away from you." - B.B. King',
  '"Don\'t let what you cannot do interfere with what you can do." - John Wooden',
  '"Strive for continuous improvement, instead of perfection." - Kim Collins',
  '"There are no shortcuts to any place worth going." - Beverly Sills',
  '"Make each day your masterpiece." - John Wooden',
  '"The mind is everything. What you think you become." - Buddha',
  '"An investment in knowledge pays the best interest." - Benjamin Franklin',
  '"You are never too old to set another goal or to dream a new dream." - C.S. Lewis',
  '"Action is the foundational key to all success." - Pablo Picasso',
  '"It is during our darkest moments that we must focus to see the light." - Aristotle',
  '"Do not wait; the time will never be \'just right.\' Start where you stand." - Napoleon Hill',
  '"I find that the harder I work, the more luck I seem to have." - Thomas Jefferson',
  '"The only limit to our realization of tomorrow will be our doubts of today." - Franklin D. Roosevelt',
  '"Go confidently in the direction of your dreams. Live the life you have imagined." - Henry David Thoreau',
  '"We generate fears while we sit. We overcome them by action." - Dr. Henry Link'
];

async function generateMotivationalQuote() {
  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Generate a short, inspiring motivational quote about perseverance, success, or personal growth. Format: "Quote text" - Author Name`
    });
    return text.trim();
  } catch (error) {
    const index = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    return MOTIVATIONAL_QUOTES[index];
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
  const [motivationalQuote, setMotivationalQuote] = useState<string>(() => MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  const [skillTips, setSkillTips] = useState<string[]>([]);

  const quoteParts = useMemo(() => {
    const full = (motivationalQuote || '"Success is not final, failure is not fatal: It is the courage to continue that counts." - Winston Churchill').trim();
    
    // Normalize Richard Feynma typo dynamically if it occurs
    let normalized = full.replace(/Richard Feynma$/, "Richard Feynman");
    
    // Split by common dash separators
    let lastDash = -1;
    let separatorLength = 1;
    const separators = [' - ', ' — ', ' – ', '–', '—', '-'];
    
    for (const sep of separators) {
      const idx = normalized.lastIndexOf(sep);
      if (idx !== -1 && idx > lastDash) {
        lastDash = idx;
        separatorLength = sep.length;
      }
    }
    
    if (lastDash !== -1) {
      return {
        text: normalized.substring(0, lastDash).replace(/^["']|["']$/g, '').trim(),
        author: normalized.substring(lastDash + separatorLength).replace(/^["']|["']$/g, '').trim()
      };
    }
    return { text: normalized.replace(/^["']|["']$/g, '').trim(), author: '' };
  }, [motivationalQuote]);

  const handleRefreshQuote = () => {
    let newQuote = motivationalQuote;
    while (newQuote === motivationalQuote) {
      newQuote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
    }
    setMotivationalQuote(newQuote);
  };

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
            userRanking: bundle.user_ranking || null,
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
      <div className="text-base md:text-lg font-medium text-inherit leading-snug flex items-center gap-3">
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
  const notAttendedInterViews = parsedFeedback.filter((f: any) => f.termination_reason === "Not Attended" || f.feedback === "Not Attended").length;
  const completedInterViews = parsedFeedback.filter((f: any) => f.status === "completed" && f.termination_reason !== "Not Attended" && f.feedback !== "Not Attended").length;
  const inProgressInterViews = totalInterViews - completedInterViews - notAttendedInterViews;
  const completionPercentage = parsedFeedback.length > 0 ? Math.round(parsedFeedback.reduce((sum: number, f: any) => sum + (f.score || 0), 0) / parsedFeedback.length) : 0;
  const weakestSkills = getWeakestSkills();

  return (
    <>
      <Suspense fallback={<Loader />}>
        {/* Mobile & Desktop/Laptop view */}
        <div className='md:hidden lg:flex lg:flex-col gap-8 w-full py-2 px-4 sm:px-6 lg:px-8'>
          <DashboardTabHeader 
            completedInterViews={completedInterViews} 
            totalInterViews={totalInterViews} 
            notAttendedInterViews={notAttendedInterViews}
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
            <LeaderBoard leaderboard={Data?.leaderboard} userRanking={Data?.userRanking} />
          </div>

          {/* Premium Daily Inspiration Section - Elegant Theme */}
          <Card className="relative overflow-hidden bg-gradient-to-r from-purple-50/60 via-indigo-50/30 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-none min-h-[130px] flex items-center group transition-all duration-500 hover:shadow-[0_12px_40px_rgba(147,51,234,0.06)] hover:border-purple-300/60 rounded-3xl border-l-4 border-l-purple-600">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-1/4 w-[200px] h-[200px] bg-purple-400/10 rounded-full blur-[60px] pointer-events-none z-0"></div>
            
            {/* Animated Mountain & Waving Flag background illustration */}
            <svg viewBox="0 0 200 120" className="absolute right-0 bottom-0 h-full w-auto opacity-35 dark:opacity-20 pointer-events-none z-0">
              <defs>
                <linearGradient id="sun-glow-insp" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="mountain-fill-insp" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.05" />
                </linearGradient>
                <linearGradient id="flag-fill-insp" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
              <circle cx="120" cy="60" r="30" fill="url(#sun-glow-insp)" className="animate-sun" />
              <path d="M35 50 Q38 47 41 50 Q44 47 47 50" stroke="rgba(99, 102, 241, 0.35)" strokeWidth="0.8" fill="none" className="animate-birds" />
              <path d="M80 120 L120 45 L160 120 Z" fill="url(#mountain-fill-insp)" />
              <line x1="120" y1="45" x2="120" y2="25" stroke="#8b5cf6" strokeWidth="1" />
              <path d="M120 25 L132 29 L120 33 Z" fill="url(#flag-fill-insp)" className="animate-flag" />
            </svg>

            {/* Faint quote decoration in background */}
            <span className="absolute left-6 top-2 text-[100px] font-serif text-purple-200/20 dark:text-purple-800/10 pointer-events-none select-none z-0 leading-none">“</span>

            <div className="relative flex items-center justify-between gap-6 w-full z-10 py-6 px-6 sm:px-10">
              <div className="flex-1 min-w-0 space-y-3.5 max-w-[85%] md:max-w-[90%]">
                {/* Header Badge */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-purple-700 dark:text-purple-400 bg-purple-100/60 dark:bg-purple-950/50 px-3 py-1 rounded-full border border-purple-200/30 dark:border-purple-900/30 shadow-sm">
                    Daily Inspiration
                  </span>
                </div>

                {/* Quote Content */}
                <div className="space-y-3">
                  <div className="text-sm sm:text-base md:text-lg lg:text-xl font-serif italic text-slate-800 dark:text-slate-200 leading-relaxed tracking-wide pr-2 sm:pr-8">
                    <Typewriter 
                      text={quoteParts.text} 
                      speed={30} 
                    />
                  </div>
                  {quoteParts.author && (
                    <div className="text-right text-xs sm:text-sm font-semibold text-purple-600 dark:text-purple-400 font-sans tracking-wide mt-1.5 animate-in fade-in slide-in-from-right duration-700">
                      — {quoteParts.author}
                    </div>
                  )}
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
          </div>
        </div>

        {/* Tablet View (768px–1024px) */}
        <div className="hidden md:grid lg:hidden grid-cols-2 gap-6 w-full py-2 px-4 sm:px-6">
          {/* Row 1 */}
          <Card className="col-span-2 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-6">
            <div className="flex flex-col gap-5">
              {/* Top Section: Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">Interview Progress</h3>
                  <span className="text-sm font-bold text-purple-600 dark:text-purple-400">{completionPercentage}%</span>
                </div>
                <div className="relative w-full bg-[#E5E7EB] dark:bg-[#4a4f5a] rounded-full h-4 overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full overflow-hidden transition-all duration-700 ease-out"
                    style={{ width: `${completionPercentage}%` }}
                  >
                    <div className="w-full h-full bg-gradient-to-r from-[#9333ea] to-[#9147e0] relative">
                      <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.15)_0px,rgba(255,255,255,0.15)_6px,transparent_6px,transparent_12px)] animate-stripes"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Section: 3-column stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col items-center justify-center py-3 px-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/50 shadow-sm">
                  <span className="text-2xl font-bold text-purple-700 dark:text-purple-400">{totalInterViews}</span>
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 mt-1">Interviews</span>
                </div>
                <div className="flex flex-col items-center justify-center py-3 px-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 shadow-sm">
                  <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{completedInterViews}</span>
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 mt-1">Completed</span>
                </div>
                <div className="flex flex-col items-center justify-center py-3 px-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 shadow-sm">
                  <span className="text-2xl font-bold text-amber-700 dark:text-amber-550">{notAttendedInterViews}</span>
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 mt-1">Not Attended</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Row 2 */}
          <InterviewProgressChart 
            completedInterviews={completedInterViews}
            inProgressInterviews={inProgressInterViews}
            innerRadius={45}
            outerRadius={65}
            className="flex flex-col flex-1 h-[360px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden"
            chartHeight={220}
          />

          <LeaderBoard leaderboard={Data?.leaderboard} userRanking={Data?.userRanking} className="col-span-1 h-[360px]" />

          {/* Row 3 */}
          <SkillsPerformanceChart 
            problemSubmissions={Data?.problemSubmissions || []}
            feedBack={Data?.feedBack || []}
            interviews={Data?.interviews || []}
            className="flex flex-col flex-1 h-[360px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative col-span-2"
          />

          <div className="col-span-2">
            <Card className="relative overflow-hidden bg-gradient-to-r from-purple-50/60 via-indigo-50/30 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border border-slate-200/80 dark:border-slate-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-none min-h-[130px] h-full flex items-center group transition-all duration-500 hover:shadow-[0_12px_40px_rgba(147,51,234,0.06)] hover:border-purple-300/60 rounded-3xl border-l-4 border-l-purple-600">
              <div className="absolute top-0 right-1/4 w-[200px] h-[200px] bg-purple-400/10 rounded-full blur-[60px] pointer-events-none z-0"></div>
              <svg viewBox="0 0 200 120" className="absolute right-0 bottom-0 h-full w-auto opacity-35 dark:opacity-20 pointer-events-none z-0">
                <defs>
                  <linearGradient id="sun-glow-insp-tab" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="mountain-fill-insp-tab" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.05" />
                  </linearGradient>
                  <linearGradient id="flag-fill-insp-tab" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#d946ef" />
                  </linearGradient>
                </defs>
                <circle cx="120" cy="60" r="30" fill="url(#sun-glow-insp-tab)" className="animate-sun" />
                <path d="M35 50 Q38 47 41 50 Q44 47 47 50" stroke="rgba(99, 102, 241, 0.35)" strokeWidth="0.8" fill="none" className="animate-birds" />
                <path d="M80 120 L120 45 L160 120 Z" fill="url(#mountain-fill-insp-tab)" />
                <line x1="120" y1="45" x2="120" y2="25" stroke="#8b5cf6" strokeWidth="1" />
                <path d="M120 25 L132 29 L120 33 Z" fill="url(#flag-fill-insp-tab)" className="animate-flag" />
              </svg>
              <span className="absolute left-6 top-2 text-[100px] font-serif text-purple-200/20 dark:text-purple-800/10 pointer-events-none select-none z-0 leading-none">“</span>
              <div className="relative flex items-center justify-between gap-6 w-full z-10 py-6 px-6 sm:px-10">
                <div className="flex-1 min-w-0 space-y-3.5 max-w-[85%] md:max-w-[90%]">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.2em] text-purple-700 dark:text-purple-400 bg-purple-100/60 dark:bg-purple-950/50 px-3 py-1 rounded-full border border-purple-200/30 dark:border-purple-900/30 shadow-sm">
                      Daily Inspiration
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div className="text-sm sm:text-base md:text-lg lg:text-xl font-serif italic text-slate-800 dark:text-slate-200 leading-relaxed tracking-wide pr-2 sm:pr-8">
                      <Typewriter text={quoteParts.text} speed={30} />
                    </div>
                    {quoteParts.author && (
                      <div className="text-right text-xs sm:text-sm font-semibold text-purple-600 dark:text-purple-400 font-sans tracking-wide mt-1.5">
                        — {quoteParts.author}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {weakestSkills.length > 0 && (
            <div className="col-span-2">
              <Card className="p-6 rounded-3xl bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/30 h-full flex flex-col justify-center shadow-sm">
                <h3 className="font-bold text-emerald-800 dark:text-emerald-400 mb-4 text-base">Personalized Tips</h3>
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
            </div>
          )}

          {/* Row 4 */}
          <div className="col-span-2">
            <Streak days={365} />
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