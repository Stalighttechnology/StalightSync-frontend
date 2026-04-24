"use client";

import React, { Suspense, useState, useEffect } from 'react'
import { InterviewProgressChart } from '@/features/dashboard/charts/InterviewProgressChart'
import DashboardTabHeader from '@/features/dashboard/components/DashboardTabHeader'
import { SkillsPerformanceChart } from '@/features/dashboard/charts/SkillPerformanceChart'
import LeaderBoard from '@/features/dashboard/components/LeaderBoard'
import PlacementStatus from '@/features/dashboard/components/PlacementStatus'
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
        .filter(line => line.length > 0 && !line.startsWith('💡') && !line.startsWith('-') && !line.startsWith('•'))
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
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">💡 Quick Tips:</h4>
                <ul className="space-y-1">
                  {skillTips.map((tip: string, index: number) => (
                    <li key={index} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-green-600 dark:text-green-400 mt-1">•</span>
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

        {/* Submission Streak Section */}
        <div className="bg-gradient-to-br from-gray-50 to-green-50 dark:from-gray-900 dark:to-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-800 dark:text-white text-lg">Submission Streak</h3>
            <div className="text-xs text-gray-600 dark:text-gray-300 bg-gray-200/60 dark:bg-gray-700/60 px-2 py-1 rounded-full backdrop-blur-sm">
              This year
            </div>
          </div>
          
          {/* Streak Stats */}
          <div className="flex gap-8 mb-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">{streakData.currentStreak}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">Current streak</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">{streakData.longestStreak}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">Longest streak</div>
            </div>
          </div>
          
          {/* Contribution Calendar */}
          <div className="space-y-3">
            {/* Month labels */}
            <div className="relative text-xs text-gray-500 dark:text-gray-400 mb-2 h-4 overflow-hidden">
              {(() => {
                const currentYear = new Date().getFullYear();
                const startDate = new Date(currentYear, 0, 1);
                const endDate = new Date(currentYear, 11, 31);
                const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                
                const months: { name: string; position: number }[] = [];
                
                // Generate all 12 months of the current year
                for (let month = 0; month < 12; month++) {
                  const monthDate = new Date(currentYear, month, 1);
                  const daysFromStart = Math.floor((monthDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
                  const weekNumber = Math.floor(daysFromStart / 7);
                  const positionPercent = (weekNumber / 52) * 100;
                  
                  months.push({
                    name: monthDate.toLocaleDateString('en-US', { month: 'short' }),
                    position: positionPercent
                  });
                }
                
                return months.map((month, index) => (
                  <span 
                    key={`${month.name}-${index}`} 
                    className="absolute text-center font-medium text-gray-500 dark:text-gray-400"
                    style={{ 
                      left: `${month.position}%`,
                      transform: 'translateX(-50%)'
                    }}
                  >
                    {month.name}
                  </span>
                ));
              })()}
            </div>
            
            {/* Calendar Grid */}
            <div className="grid grid-cols-53 gap-1">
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
                      days.push(d);
                    }
                  }
                }
                
                return days.map((d) => {
                  const date = new Date(startDate);
                  date.setDate(startDate.getDate() + d);
                  const dateStr = date.toISOString().split('T')[0];
                  const submissionCount = streakData.submissionCounts[dateStr] || 0;
                  
                  let bgColor = "#e5e7eb"; // default gray

                  if (submissionCount > 0) {
                    if (submissionCount === 1) bgColor = "#bbf7d0";
                    else if (submissionCount === 2) bgColor = "#86efac";
                    else if (submissionCount === 3) bgColor = "#4ade80";
                    else bgColor = "#22c55e";
                  }
                  
                  return (
                    <div
                      key={d}
                      style={{ backgroundColor: bgColor }}
                      className="w-3 h-3 rounded-sm transition-all duration-200 cursor-pointer border border-gray-300/50 dark:border-gray-600/50 hover:scale-110"
                      title={`${date.toLocaleDateString()}: ${submissionCount} submission${submissionCount !== 1 ? 's' : ''}`}
                    />
                  );
                });
              })()}
            </div>
            
            {/* Legend */}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-gray-500 dark:text-gray-400">Less</span>
                <div className="flex gap-1">
                  <div
                    className="w-3 h-3 rounded-sm border border-gray-300/50 dark:border-gray-600/50"
                    style={{ backgroundColor: "#e5e7eb" }}
                  ></div>
                  <div
                    className="w-3 h-3 rounded-sm border border-gray-300/50 dark:border-gray-600/50"
                    style={{ backgroundColor: "#bbf7d0" }}
                  ></div>
                  <div
                    className="w-3 h-3 rounded-sm border border-gray-300/50 dark:border-gray-600/50"
                    style={{ backgroundColor: "#86efac" }}
                  ></div>
                  <div
                    className="w-3 h-3 rounded-sm border border-gray-300/50 dark:border-gray-600/50"
                    style={{ backgroundColor: "#4ade80" }}
                  ></div>
                  <div
                    className="w-3 h-3 rounded-sm border border-gray-300/50 dark:border-gray-600/50"
                    style={{ backgroundColor: "#22c55e" }}
                  ></div>
                </div>
                <span className="text-gray-500 dark:text-gray-400">More</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Suspense>
  )
}

export default DashboardTab 