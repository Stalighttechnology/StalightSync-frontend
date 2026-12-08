"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Code2, Database, Mic, ArrowRight, Sparkles, CheckCircle2, Layers } from "lucide-react";
import { apiFetch, fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from "@/lib/api";
import { problemsData } from "@/lib/problems-data";
import { sqlSections } from "@/lib/sql-data";

const LearnPractice = () => {
  const [codingProgress, setCodingProgress] = useState(0)
  const [sqlProgress, setSqlProgress] = useState(0)
  const [codingStats, setCodingStats] = useState({ solved: 0, total: 0 })
  const [sqlStats, setSqlStats] = useState({ solved: 0, total: 0 })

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

        setCodingStats({ solved: codingSolved, total: totalCodingProblems })
        setSqlStats({ solved: sqlSolved, total: totalSqlProblems })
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

  const totalSolved = codingStats.solved + sqlStats.solved;
  const totalProblems = codingStats.total + sqlStats.total;
  const overallProgress = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0;

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">
            Learn &amp; Practice
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Enhance your technical capabilities through structured, interactive practice environments.
          </p>
        </div>
        {totalProblems > 0 && (
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-primary/5 border border-primary/15 self-start sm:self-auto">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
            <span className="text-xs font-semibold text-foreground">
              {totalSolved} <span className="text-muted-foreground font-medium">/ {totalProblems} problems solved</span>
            </span>
            <span className="text-xs font-extrabold text-primary pl-1 border-l border-primary/20">
              {overallProgress}%
            </span>
          </div>
        )}
      </div>

      {/* Practice Tracks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Coding Practice Card */}
        <Card className="group relative rounded-2xl border-border/80 bg-card shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/40 transition-all duration-300 flex flex-col h-full overflow-hidden">
          <CardContent className="p-6 flex flex-col h-full">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100/70 dark:from-amber-950/40 dark:to-orange-950/30 border border-amber-200/70 dark:border-amber-800/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-300">
                <Code2 className="w-6 h-6" />
              </div>
              <div className="flex flex-wrap gap-1.5 justify-end">
                {['Algorithms', 'DS', 'Interview'].map(tag => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  Coding Practice
                </h3>
                <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Layers className="w-3 h-3" /> 14 Topics
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Build strong problem-solving skills through topic-wise coding challenges. Master data structures and algorithms.
              </p>
            </div>

            <div className="mt-auto pt-4 border-t border-border/60 mb-5 min-h-[64px] flex flex-col justify-between">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Progress
                </span>
                <div className="flex items-baseline gap-2">
                  {codingStats.total > 0 && (
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {codingStats.solved}/{codingStats.total} solved
                    </span>
                  )}
                  <span className="text-base font-extrabold text-foreground tabular-nums">
                    {codingProgress}%
                  </span>
                </div>
              </div>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden mt-2">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-700"
                  style={{ width: `${codingProgress}%` }}
                />
              </div>
            </div>

            <Link to="/learn-practice/coding" className="w-full">
              <Button className="w-full h-10 rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm flex items-center justify-center gap-2 group/btn">
                Continue Coding
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* SQL Practice Card */}
        <Card className="group relative rounded-2xl border-border/80 bg-card shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/40 transition-all duration-300 flex flex-col h-full overflow-hidden">
          <CardContent className="p-6 flex flex-col h-full">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-100/70 dark:from-sky-950/40 dark:to-blue-950/30 border border-sky-200/70 dark:border-sky-800/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-300">
                <Database className="w-6 h-6" />
              </div>
              <div className="flex flex-wrap gap-1.5 justify-end">
                {['Querying', 'Optimization', 'Data'].map(tag => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 bg-sky-50/90 dark:bg-sky-950/30 border border-sky-200/60 dark:border-sky-800/40 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  SQL Practice
                </h3>
                <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Layers className="w-3 h-3" /> {sqlSections.length} Sections
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Practice SQL on real database tables. Learn querying patterns, optimizations, and data retrieval strategies.
              </p>
            </div>

            <div className="mt-auto pt-4 border-t border-border/60 mb-5 min-h-[64px] flex flex-col justify-between">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Progress
                </span>
                <div className="flex items-baseline gap-2">
                  {sqlStats.total > 0 && (
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      {sqlStats.solved}/{sqlStats.total} solved
                    </span>
                  )}
                  <span className="text-base font-extrabold text-foreground tabular-nums">
                    {sqlProgress}%
                  </span>
                </div>
              </div>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden mt-2">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-700"
                  style={{ width: `${sqlProgress}%` }}
                />
              </div>
            </div>

            <Link to="/learn-practice/sql" className="w-full">
              <Button className="w-full h-10 rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm flex items-center justify-center gap-2 group/btn">
                Continue SQL
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Mock Interview Card */}
        <Card className="group relative rounded-2xl border-border/80 bg-card shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/40 transition-all duration-300 flex flex-col h-full overflow-hidden md:col-span-2 xl:col-span-1">
          <CardContent className="p-6 flex flex-col h-full">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100/70 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200/70 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform duration-300">
                <Mic className="w-6 h-6" />
              </div>
              <div className="flex flex-wrap gap-1.5 justify-end">
                {['Timed', 'Voice', 'AI-Powered'].map(tag => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                  Mock Interview
                </h3>
                <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-500" /> AI Coach
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Take realistic, timed AI-powered voice interviews. Get comprehensive feedback and performance analytics.
              </p>
            </div>

            <div className="mt-auto pt-4 border-t border-border/60 mb-5 min-h-[64px] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  Environment Status
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/40">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Ready
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Instant voice simulation with detailed post-session scoring
              </p>
            </div>

            <Link to="/learn-practice/mock-interview" className="w-full">
              <Button className="w-full h-10 rounded-xl font-semibold text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm flex items-center justify-center gap-2 group/btn">
                Start Mock Session
                <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LearnPractice;
