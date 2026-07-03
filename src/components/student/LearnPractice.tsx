"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Code2, Database, Mic, ArrowRight } from "lucide-react";
import { apiFetch, fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from "@/lib/api";
import { problemsData } from "@/lib/problems-data";
import { sqlSections } from "@/lib/sql-data";

const LearnPractice = () => {
  const [codingProgress, setCodingProgress] = useState(0)
  const [sqlProgress, setSqlProgress] = useState(0)

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        // Force refresh cached submissions to get the latest data
        const submissions = await fetchCurrentUserProblemSubmissions({ forceRefresh: true })
        if (!submissions || !submissions.length) {
          setCodingProgress(0)
          setSqlProgress(0)
          return
        }

        const normalizeTopic = (t: any) =>
          String(t ?? '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')

        const solvedProblems = new Set<string>()
        submissions.forEach((submission: any) => {
          // Prefer the backend-provided `problem_id` raw string when available
          const rawProblemId = String(submission.problem_id ?? submission.problemId ?? '')
          if (rawProblemId) {
            solvedProblems.add(rawProblemId)
          }

          // Keep compatibility with variants: also add a normalized key built from fields
          const problemType = (submission.problem_type ?? submission.problemType ?? submission.problemType) || ''
          const rawTopic = submission.topic ?? submission.topic_name ?? submission.problem_topic ?? submission.problemTopic ?? ''
          const topic = normalizeTopic(rawTopic)
          const problemId = String(submission.problem_id ?? submission.problemId ?? submission.problemId ?? '')
          if (problemType && topic && problemId) {
            const key = `${String(problemType).toLowerCase()}-${topic}-${problemId}`
            solvedProblems.add(key)
          }
        })

        // Diagnostic logs: inspect fetched submissions and derived solved keys.
        // Remove or reduce logging in production if noisy.
        try {
          // Log basic counts and a sample of raw submissions for debugging.
          // eslint-disable-next-line no-console
          console.log('LearnPractice: fetched submissions:', submissions.length, submissions.slice(0, 3))
          // eslint-disable-next-line no-console
          console.log('LearnPractice: solvedProblems sample:', Array.from(solvedProblems).slice(0, 10))
        } catch (e) {
          // ignore
        }

        // Add local storage SQL progress to match SqlPractice.tsx
        if (typeof window !== 'undefined') {
          sqlSections.forEach(section => {
            const key = `sql-section-completed-${section.id}`
            try {
              const raw = window.localStorage.getItem(key)
              if (raw) {
                const parsed = JSON.parse(raw)
                if (Array.isArray(parsed)) {
                  parsed
                    .filter((x: any) => typeof x === 'number')
                    .forEach((pid: number) => {
                      solvedProblems.add(`sql-${section.id}-${pid}`)
                    })
                }
              }
            } catch {
              // ignore
            }
          })
        }

        const codingTopics = [
          'conditional-statements-loops', 'arrays', 'string', 'recursion', 'searching', 
          'sorting', 'linked-list', 'stack', 'queue', 'hashing', 'trees', 'heap', 
          'graphs', 'dynamic-programming'
        ]

        const totalCodingProblems = codingTopics.reduce((sum, topic) => 
          sum + (problemsData[topic]?.length || 0), 0)
        
        const totalSqlProblems = sqlSections.reduce((sum, section) => 
          sum + (section.problems?.length || 0), 0)

        let codingSolved = 0
        codingTopics.forEach(topic => {
          const topicSlug = normalizeTopic(topic)
          const topicProblems = problemsData[topic] || []
          topicProblems.forEach(problem => {
            const key = `coding-${topicSlug}-${String(problem.id)}`
            // check both the constructed key and raw problem_id variants
            if (solvedProblems.has(key) || solvedProblems.has(String(problem.id))) codingSolved++
          })
        })

        let sqlSolved = 0
        sqlSections.forEach(section => {
          const sectionProblems = section.problems || []
          sectionProblems.forEach(problem => {
            const key1 = `sql-${section.id}-${problem.id}`
            const key2 = String(problem.id)
            if (solvedProblems.has(key1) || solvedProblems.has(key2)) sqlSolved++
          })
        })

        // Diagnostic: log computed values so the UI progress can be verified
        console.log('LearnPractice: codingSolved', codingSolved, 'totalCodingProblems', totalCodingProblems)
        console.log('LearnPractice: sqlSolved', sqlSolved, 'totalSqlProblems', totalSqlProblems)

        setCodingProgress(totalCodingProblems > 0 ? Math.round((codingSolved / totalCodingProblems) * 100) : 0)
        setSqlProgress(totalSqlProblems > 0 ? Math.round((sqlSolved / totalSqlProblems) * 100) : 0)
      } catch (error) {
        console.error('Error fetching progress:', error)
      }
    }
    fetchProgress()

    const onFocus = () => fetchProgress()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') fetchProgress()
    }

    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div className="w-full py-2 space-y-8 animate-in fade-in duration-700 px-4 sm:px-6 lg:px-8">
      {/* Header section with modern title and stats summary */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 dark:border-slate-800/60 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Learn & Practice
          </h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-sm md:text-base leading-relaxed">
            Enhance your technical capabilities through structured, interactive practice environments.
          </p>
        </div>
      </div>

      {/* Grid containing cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
        
        {/* Coding Practice Card */}
        <div className="group relative bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl overflow-hidden flex flex-col h-full hover:border-orange-500/40 dark:hover:border-orange-500/30 transition-all duration-500 hover:shadow-[0_12px_30px_-10px_rgba(249,115,22,0.15)] dark:hover:shadow-[0_12px_30px_-10px_rgba(249,115,22,0.08)]">
          {/* Subtle gradient light indicator top */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="p-6 lg:p-8 flex flex-col h-full">
            {/* Header / Icon */}
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-orange-50 dark:bg-orange-950/20 text-orange-500 dark:text-orange-400 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:bg-orange-100 dark:group-hover:bg-orange-950/30 transition-all duration-500 shadow-sm">
                <Code2 className="w-7 h-7" />
              </div>
              
              <div className="flex flex-wrap gap-1.5 justify-end max-w-[60%]">
                {['Algorithms', 'DS', 'Interview'].map(tag => (
                  <span 
                    key={tag} 
                    className="px-2 py-0.5 text-[10px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/20 border border-orange-100/50 dark:border-orange-900/30 rounded-full tracking-wide"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Title & Description */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-orange-500 transition-colors duration-300">
                Coding Practice
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Build strong problem-solving skills through topic-wise coding challenges. Master data structures and algorithms.
              </p>
            </div>

            {/* Progress Segment */}
            <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800/60 mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Progress
                </span>
                <span className="text-lg font-extrabold text-slate-800 dark:text-slate-200">
                  {codingProgress}%
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/60 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(249,115,22,0.3)]" 
                  style={{ width: `${codingProgress}%` }} 
                />
              </div>
            </div>

            {/* CTA Button */}
            <Link to="/learn-practice/coding" className="w-full">
              <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl h-11 shadow-md shadow-orange-500/10 hover:shadow-orange-500/20 transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                Continue Coding
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

        {/* SQL Practice Card */}
        <div className="group relative bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl overflow-hidden flex flex-col h-full hover:border-blue-500/40 dark:hover:border-blue-500/30 transition-all duration-500 hover:shadow-[0_12px_30px_-10px_rgba(37,99,235,0.15)] dark:hover:shadow-[0_12px_30px_-10px_rgba(37,99,235,0.08)]">
          {/* Subtle gradient light indicator top */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="p-6 lg:p-8 flex flex-col h-full">
            {/* Header / Icon */}
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-blue-50 dark:bg-blue-950/20 text-blue-500 dark:text-blue-400 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-100 dark:group-hover:bg-blue-950/30 transition-all duration-500 shadow-sm">
                <Database className="w-7 h-7" />
              </div>
              
              <div className="flex flex-wrap gap-1.5 justify-end max-w-[60%]">
                {['Querying', 'Optimization', 'Data'].map(tag => (
                  <span 
                    key={tag} 
                    className="px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/30 rounded-full tracking-wide"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Title & Description */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-500 transition-colors duration-300">
                SQL Practice
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Practice SQL on real database tables. Learn querying patterns, optimizations, and data retrieval strategies.
              </p>
            </div>

            {/* Progress Segment */}
            <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800/60 mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Progress
                </span>
                <span className="text-lg font-extrabold text-slate-800 dark:text-slate-200">
                  {sqlProgress}%
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/60 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(37,99,235,0.3)]" 
                  style={{ width: `${sqlProgress}%` }} 
                />
              </div>
            </div>

            {/* CTA Button */}
            <Link to="/learn-practice/sql" className="w-full">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl h-11 shadow-md shadow-blue-500/10 hover:shadow-blue-500/20 transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                Continue SQL
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Mock Interview Card */}
        <div className="group relative bg-white dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl overflow-hidden flex flex-col h-full hover:border-emerald-500/40 dark:hover:border-emerald-500/30 transition-all duration-500 hover:shadow-[0_12px_30px_-10px_rgba(16,185,129,0.15)] dark:hover:shadow-[0_12px_30px_-10px_rgba(16,185,129,0.08)] md:col-span-2 xl:col-span-1">
          {/* Subtle gradient light indicator top */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="p-6 lg:p-8 flex flex-col h-full">
            {/* Header / Icon */}
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 dark:text-emerald-400 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-950/30 transition-all duration-500 shadow-sm">
                <Mic className="w-7 h-7" />
              </div>
              
              <div className="flex flex-wrap gap-1.5 justify-end max-w-[60%]">
                {['Timed', 'Voice', 'AI-Powered'].map(tag => (
                  <span 
                    key={tag} 
                    className="px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/30 rounded-full tracking-wide"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Title & Description */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-500 transition-colors duration-300">
                Mock Interview
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Take realistic, timed AI-powered voice interviews. Get comprehensive feedback and performance analytics.
              </p>
            </div>

            {/* Status Segment */}
            <div className="mt-auto pt-6 border-t border-slate-100 dark:border-slate-800/60 mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Status
                </span>
                <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Ready
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800/60 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full w-full opacity-60" 
                />
              </div>
            </div>

            {/* CTA Button */}
            <Link to="/learn-practice/mock-interview" className="w-full">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl h-11 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                Start Mock Session
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LearnPractice;
