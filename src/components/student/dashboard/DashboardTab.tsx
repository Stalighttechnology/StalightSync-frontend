"use client";

import React, { Suspense, useState, useEffect } from 'react'
import { InterviewProgressChart } from '@/components/student/dashboard/InterviewProgressChart'
import DashboardTabHeader from '@/components/student/dashboard/DashboardTabHeader'
import { SkillsPerformanceChart } from '@/components/student/dashboard/SkillPerformanceChart'
import LeaderBoard from '@/components/student/dashboard/LeaderBoard'
import PlacementStatus from '@/components/student/dashboard/PlacementStatus'
import { generateText } from 'ai'
import { google } from '@ai-sdk/google'
import Loader from '@/components/ui/loader'
import { apiFetch, getCurrentUser } from '@/lib/api'

// AI-generated content functions
async function generateMotivationalQuote() {
  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Generate a short, inspiring motivational quote about perseverance, success, or personal growth. 
      Return ONLY the quote text and author, separated by a dash. 
      Format: "Quote text" - Author Name
      Keep it under 150 characters total.
      Make it relevant for someone preparing for job interviews or career development.`
    });
    return text.trim();
  } catch (error) {
    // Fallback quotes
    const fallbackQuotes = [
      '"Success is not final, failure is not fatal: It is the courage to continue that counts." - Winston Churchill',
      '"The only way to do great work is to love what you do." - Steve Jobs',
      '"Believe you can and you\'re halfway there." - Theodore Roosevelt',
      '"The future belongs to those who believe in the beauty of their dreams." - Eleanor Roosevelt'
    ];
    return fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
  }
}

async function generateSkillTips(weakSkills: string[]) {
  if (weakSkills.length === 0) return null;
  
  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Generate 2-3 specific, actionable tips for improving these interview skills: ${weakSkills.join(', ')}.
      
      CRITICAL: Return ONLY a valid JSON array of strings. No markdown, no code blocks, no extra text.
      Each tip should be concise (under 100 characters) and focus on practical advice for job interviews.
      
      Example output: ["Practice explaining your thought process out loud", "Use the STAR method for behavioral questions"]
      
      Do not include any text before or after the JSON array.`
    });
    
    // Clean the response - remove any markdown code blocks or extra text
    let cleanText = text.trim();
    
    // Remove markdown code blocks if present
    if (cleanText.includes('```json')) {
      cleanText = cleanText.split('```json')[1]?.split('```')[0]?.trim() || cleanText;
    } else if (cleanText.includes('```')) {
      cleanText = cleanText.split('```')[1]?.split('```')[0]?.trim() || cleanText;
    }
    
    // Try to find JSON array in the text
    const jsonMatch = cleanText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }
    
    try {
      const parsed = JSON.parse(cleanText);
      if (Array.isArray(parsed)) {
        return parsed.filter(tip => typeof tip === 'string' && tip.trim().length > 0).slice(0, 3);
      }
    } catch {
      // If parsing fails, try to extract individual tips
      const lines = cleanText.split('\n').map(line => line.trim())
        .filter(line => line.length > 0 && !line.startsWith('??') && !line.startsWith('-') && !line.startsWith('�'))
        .filter(line => line.length < 150) // Reasonable tip length
        .slice(0, 3);
      
      return lines.length > 0 ? lines : null;
    }
  } catch (error) {
    // Fallback tips based on skills
    const fallbackTips: { [key: string]: string[] } = {
      'Problem Solving': ['Break down complex problems into smaller steps', 'Practice algorithmic thinking daily'],
      'System Design': ['Study common design patterns and architectures', 'Practice explaining system trade-offs'],
      'Communication Skills': ['Practice speaking clearly and confidently', 'Record yourself answering questions'],
      'Technical Accuracy': ['Review fundamental concepts regularly', 'Explain concepts in simple terms'],
      'Behavioral Responses': ['Use the STAR method for all responses', 'Prepare stories from your experience'],
      'Time Management': ['Practice under time constraints', 'Prioritize key points in responses']
    };
    
    const tips: string[] = [];
    weakSkills.forEach(skill => {
      const skillTips = fallbackTips[skill] || ['Focus on consistent practice'];
      tips.push(...skillTips.slice(0, 1)); // Take 1 tip per skill
    });
    
    return tips.slice(0, 3);
  }
}

const DashboardTab = () => {
  const [Data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [motivationalQuote, setMotivationalQuote] = useState<string>("");
  const [skillTips, setSkillTips] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentUser = await getCurrentUser()
        if (!currentUser?.id) {
          setData(null)
          return
        }

        const res = await apiFetch('/dashboard/')
        if (!res.ok) {
          console.error('Failed to fetch dashboard bundle', res.status)
          setData(null)
          return
        }
        const bundle = await res.json()
        console.debug('[dashboard] dashboard payload', bundle)

        const normalizedData = {
          user: {
            ...currentUser,
            ...bundle.user,
            name: bundle.user?.name || currentUser?.name || 'User',
          },
          interviews: Array.isArray(bundle.interviews) ? bundle.interviews : [],
          feedBack: Array.isArray(bundle.feedback) ? bundle.feedback : [],
          problemSubmissions: Array.isArray(bundle.problem_submissions) ? bundle.problem_submissions : [],
          stats: bundle.user_stats || {},
          leaderboard: Array.isArray(bundle.leaderboard) ? bundle.leaderboard : [],
        }

        setData(normalizedData)
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (Data) {
      console.log("FEEDBACK DATA:", Data?.feedBack)
      // Generate AI content on client
      generateMotivationalQuote().then(setMotivationalQuote);
      const weakSkills = getWeakestSkills();
      if (weakSkills.length > 0) {
        generateSkillTips(weakSkills).then(tips => setSkillTips(tips || []));
      }
    }
  }, [Data]);

  if (loading) {
    return <Loader />;
  }
  
  const parsedFeedback = Data?.feedBack?.map((f: any) => {
    try {
      return JSON.parse(f.feedback);
    } catch {
      return {};
    }
  }) || [];
  
  const totalInterViews = Data?.interviews?.length || 0;

  const completedInterViews =
    parsedFeedback.filter((f: any) => f.status === "completed").length;

  const inProgressInterViews =
    totalInterViews - completedInterViews;
    
  // Calculate completion percentage based on average feedback score
  const completionPercentage: number =
    parsedFeedback.length > 0
      ? Math.round(
          parsedFeedback.reduce((sum: number, f: any) => sum + (f.score || 0), 0) /
          parsedFeedback.length
        )
      : 0;

  const chartData = parsedFeedback.map((f: any, i: number) => ({
    type: `Interview ${i + 1}`,
    value: f.score || 0,
  }));

  // Get weakest skills for development suggestions
  const getWeakestSkills = () => {
    if (!chartData || chartData.length === 0) return [];
    
    return chartData
      .filter((skill: any) => skill.value < 50)
      .sort((a: any, b: any) => a.value - b.value)
      .map((skill: any) => skill.type)
      .slice(0, 3) 
  };

  const weakestSkills = getWeakestSkills();

  // Calculate submission streak data
  const calculateStreakData = () => {
    if (!Data?.problemSubmissions) return { currentStreak: 0, longestStreak: 0, submissionDates: [], submissionCounts: {} };

    // Get problem submissions with their submission dates
    const problemSubmissions = Data.problemSubmissions || [];
    const problemDates = problemSubmissions
      .map((submission: any) => new Date(submission.submitted_at || submission.created_at))
      .filter((date: Date) => !isNaN(date.getTime()));

    if (problemDates.length === 0) return { currentStreak: 0, longestStreak: 0, submissionDates: [], submissionCounts: {} };

    // Create submission count map
    const submissionCounts: { [key: string]: number } = {};
    problemDates.forEach((date: Date) => {
      const dateStr = date.toISOString().split('T')[0];
      submissionCounts[dateStr] = (submissionCounts[dateStr] || 0) + 1;
    });

    // Get unique days with submissions
    const uniqueDays = Object.keys(submissionCounts)
      .map(dateStr => new Date(dateStr))
      .sort((a, b) => a.getTime() - b.getTime());

    // Calculate current streak (consecutive days from today backwards)
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkDate = new Date(today);

    // loop from last (latest date)
    for (let i = uniqueDays.length - 1; i >= 0; i--) {
      const day = new Date(uniqueDays[i]);
      day.setHours(0, 0, 0, 0);

      if (day.getTime() === checkDate.getTime()) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (day < checkDate) {
        break;
      }
    }

    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 1;
    
    for (let i = 1; i < uniqueDays.length; i++) {
      const prevDay = new Date(uniqueDays[i - 1]);
      const currentDay = new Date(uniqueDays[i]);
      const diffTime = prevDay.getTime() - currentDay.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return { currentStreak, longestStreak, submissionDates: uniqueDays, submissionCounts };
  };

  const streakData = calculateStreakData();

  return (
    <Suspense fallback={<Loader />}>
       <div className='w-full flex flex-col gap-5'>
        <div>
          <DashboardTabHeader 
            completedInterViews={completedInterViews} 
            totalInterViews={totalInterViews} 
            userName={Data?.user?.name ?? ''}
            completionPercentage={completionPercentage}
          />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch'>
          <InterviewProgressChart 
            completedInterviews={completedInterViews}
            inProgressInterviews={inProgressInterViews} 
          />
          <SkillsPerformanceChart ChartData={chartData} />
          <LeaderBoard leaderboard={Data?.leaderboard} />
        </div>

        {/* Motivational Quote Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#f8f9ff] to-[#f3f5ff] dark:from-indigo-950/20 dark:to-purple-950/20 rounded-2xl p-5 border border-indigo-50 dark:border-indigo-800/30 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] transition-all duration-300 hover:shadow-md hover:-translate-y-1 group flex items-center gap-5 min-h-[90px]">
          
          {/* Background Mountain Graphic */}
          <div className="absolute right-0 bottom-0 h-full w-[70%] sm:w-[400px] pointer-events-none select-none z-0">
            <svg viewBox="0 0 400 100" className="absolute right-0 bottom-0 h-full w-full object-cover object-right-bottom opacity-100 dark:opacity-50" preserveAspectRatio="none">
              <defs>
                <linearGradient id="mountainFade" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="20%" stopColor="#e0e7ff" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#c7d2fe" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="mountainFadeFront" x1="0%" y1="0%" x2="100%" y2="0%">
                   <stop offset="0%" stopColor="transparent" />
                   <stop offset="30%" stopColor="#c7d2fe" stopOpacity="0.7" />
                   <stop offset="100%" stopColor="#a5b4fc" stopOpacity="1" />
                </linearGradient>
              </defs>
              
              {/* Back Peak (Lowered) */}
              <path d="M140,100 L250,55 L360,100 Z" fill="url(#mountainFade)" />
              {/* Middle Peak (Lowered) */}
              <path d="M210,100 L295,65 L380,100 Z" fill="url(#mountainFade)" />
              {/* Front Peak with Flag (Lowered & corrected) */}
              <path d="M280,100 L340,45 L400,100 Z" fill="url(#mountainFadeFront)" />
              
              {/* Flag Pole (Adjusted to new peak) */}
              <line x1="340" y1="45" x2="340" y2="25" stroke="#818cf8" strokeWidth="2.5" />
              {/* Flag (Adjusted to new pole height) */}
              <path d="M340,25 L355,30 L340,35 Z" fill="#6366f1" />
            </svg>
          </div>

          {/* Quote Icon */}
          <div className="relative z-10 flex-shrink-0 w-12 h-12 bg-[#ebefff] dark:bg-indigo-900/60 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-indigo-700 dark:text-indigo-400">
              <path d="M9.983 3V11H5.483C5.483 13.761 7.722 16 10.483 16V20C5.513 20 1.483 15.971 1.483 11V3H9.983ZM20.983 3V11H16.483C16.483 13.761 18.722 16 21.483 16V20C16.513 20 12.483 15.971 12.483 11V3H20.983Z" fill="currentColor"/>
            </svg>
          </div>

          {/* Text Content */}
          <div className="relative z-10 flex-1 pr-16 sm:pr-40">
            <h3 className="text-base font-semibold text-[#1e293b] dark:text-white mb-1">Keep Pushing Forward!</h3>
            <p className="text-sm text-[#64748b] dark:text-slate-400 italic">
              {motivationalQuote || "Loading..."}
            </p>
          </div>
        </div>

        {/* Skills Development Section */}
        {weakestSkills.length > 0 && (
          <div className="bg-linear-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-6 border border-green-100 dark:border-green-800/50">
            <div className="mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white">Today's Skills to Develop</h3>
            </div>
            <div className="space-y-2">
              {weakestSkills.map((skill: string, index: number) => (
                <div key={skill} className="flex items-center gap-3 bg-white/60 dark:bg-gray-800/60 rounded-lg p-3">
                  <div className="w-6 h-6 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center text-xs font-semibold text-green-700 dark:text-green-300">
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {skill}
                  </span>
                  <div className="ml-auto text-xs text-gray-500 dark:text-gray-400">
                    Focus Area
                  </div>
                </div>
              ))}
            </div>
            {skillTips && skillTips.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">?? Quick Tips:</h4>
                <ul className="space-y-1">
                  {skillTips.map((tip: string, index: number) => (
                    <li key={index} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-green-600 dark:text-green-400 mt-1">�</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-4 text-xs text-gray-600 dark:text-gray-400">
              <span>Practice these skills in your next interview to improve your overall performance!</span>
            </div>
          </div>
        )}

        {/* Improved Submission Streak Section */}
        <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden group">
          {/* Decorative background glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none transition-opacity duration-700 group-hover:bg-emerald-500/10"></div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 relative z-10">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                Submission Activity
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Track your consistency and practice history</p>
            </div>
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-800/50 shadow-sm w-fit">
              Current Year
            </div>
          </div>
          
          {/* Enhanced Streak Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 relative z-10">
            {/* Current Streak Card */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-800/80 dark:to-gray-800/40 p-5 rounded-2xl border border-orange-100 dark:border-gray-700/60 flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
              <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm flex items-center justify-center">
                <span className="text-2xl animate-pulse">??</span>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-orange-600 dark:text-orange-400 leading-tight">{streakData.currentStreak}</div>
                <div className="text-xs font-bold text-orange-800/50 dark:text-orange-300/60 uppercase tracking-wider mt-0.5">Current Streak</div>
              </div>
            </div>

            {/* Longest Streak Card */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-800/80 dark:to-gray-800/40 p-5 rounded-2xl border border-emerald-100 dark:border-gray-700/60 flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
              <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm flex items-center justify-center">
                <span className="text-2xl">??</span>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 leading-tight">{streakData.longestStreak}</div>
                <div className="text-xs font-bold text-emerald-800/50 dark:text-emerald-300/60 uppercase tracking-wider mt-0.5">Longest Streak</div>
              </div>
            </div>
          </div>
          
          {/* GitHub-style Contribution Calendar */}
          <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-xl p-5 md:p-6 border border-gray-100 dark:border-gray-800 overflow-hidden relative z-10">
            <div className="overflow-x-auto pb-4 custom-scrollbar">
              <div className="min-w-[750px] pr-4">
                
                {/* Month labels */}
                <div className="relative text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-2 h-4 w-full">
                  {(() => {
                    const currentYear = new Date().getFullYear();
                    const startDate = new Date(currentYear, 0, 1);
                    const endDate = new Date(currentYear, 11, 31);
                    
                    const months: { name: string; position: number }[] = [];
                    
                    for (let month = 0; month < 12; month++) {
                      const monthDate = new Date(currentYear, month, 1);
                      const daysFromStart = Math.floor((monthDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
                      const weekNumber = Math.floor(daysFromStart / 7);
                      const positionPercent = (weekNumber / 53) * 100;
                      
                      months.push({
                        name: monthDate.toLocaleDateString('en-US', { month: 'short' }),
                        position: positionPercent
                      });
                    }
                    
                    return months.map((month, index) => (
                      <span 
                        key={`${month.name}-${index}`} 
                        className="absolute text-center"
                        style={{ 
                          left: `${month.position}%`,
                        }}
                      >
                        {month.name}
                      </span>
                    ));
                  })()}
                </div>
                
                {/* Calendar Grid Container */}
                <div className="flex gap-2">
                  
                  {/* Day of Week Labels */}
                  <div className="flex flex-col justify-between text-[10px] text-gray-400 dark:text-gray-500 font-medium py-1">
                    <span></span>
                    <span>Mon</span>
                    <span></span>
                    <span>Wed</span>
                    <span></span>
                    <span>Fri</span>
                    <span></span>
                  </div>

                  {/* Grid squares mapping exactly as original logic but customized styling */}
                  <div className="grid gap-[3px] flex-1" style={{ gridTemplateColumns: 'repeat(53, minmax(0, 1fr))' }}>
                    {(() => {
                      const currentYear = new Date().getFullYear();
                      const startDate = new Date(currentYear, 0, 1);
                      const endDate = new Date(currentYear, 11, 31);
                      const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                      
                      const days = [];
                      for (let dow = 0; dow < 7; dow++) {
                        for (let w = 0; w < 53; w++) {
                          const d = w * 7 + dow;
                          if (d < totalDays) {
                            days.push({ id: d, valid: true });
                          } else {
                            days.push({ id: d, valid: false });
                          }
                        }
                      }
                      
                      return days.map((dayItem) => {
                        if (!dayItem.valid) {
                          return <div key={`empty-${dayItem.id}`} className="w-full aspect-square"></div>;
                        }

                        const d = dayItem.id;
                        const date = new Date(startDate);
                        date.setDate(startDate.getDate() + d);
                        const dateStr = date.toISOString().split('T')[0];
                        const submissionCount = streakData.submissionCounts[dateStr] || 0;
                        
                        // Dynamic styling based on activity intensity
                        let boxClass = "bg-gray-100 dark:bg-gray-800 border-gray-200/50 dark:border-gray-700/50"; 
                        
                        if (submissionCount > 0) {
                          if (submissionCount === 1) boxClass = "bg-emerald-200 dark:bg-emerald-900/60 border-emerald-300/30 dark:border-emerald-800/30";
                          else if (submissionCount === 2) boxClass = "bg-emerald-400 dark:bg-emerald-700/80 border-emerald-500/30 dark:border-emerald-600/30";
                          else if (submissionCount === 3) boxClass = "bg-emerald-500 dark:bg-emerald-500 border-emerald-600/30 dark:border-emerald-400/30";
                          else boxClass = "bg-emerald-600 dark:bg-emerald-400 border-emerald-700/30 dark:border-emerald-300/30 shadow-[0_0_8px_rgba(16,185,129,0.4)]";
                        }
                        
                        return (
                          <div
                            key={d}
                            className={`w-full aspect-square rounded-[3px] border transition-all duration-300 cursor-pointer hover:scale-125 hover:z-10 hover:ring-2 hover:ring-emerald-400/50 hover:ring-offset-1 dark:hover:ring-offset-gray-900 ${boxClass}`}
                            title={`${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}\n${submissionCount} submission${submissionCount !== 1 ? 's' : ''}`}
                          />
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Elegant Legend */}
            <div className="flex items-center justify-end text-[11px] font-medium text-gray-500 dark:text-gray-400 mt-5 pt-3 border-t border-gray-200/60 dark:border-gray-700/50">
              <div className="flex items-center gap-2">
                <span>Less</span>
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-[2px] bg-gray-100 dark:bg-gray-800 border border-gray-200/50 dark:border-gray-700/50"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-200 dark:bg-emerald-900/60 border border-emerald-300/30 dark:border-emerald-800/30"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-400 dark:bg-emerald-700/80 border border-emerald-500/30 dark:border-emerald-600/30"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-500 dark:bg-emerald-500 border border-emerald-600/30 dark:border-emerald-400/30"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-600 dark:bg-emerald-400 border border-emerald-700/30 dark:border-emerald-300/30"></div>
                </div>
                <span>More</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Suspense>
  )
}

export default DashboardTab
