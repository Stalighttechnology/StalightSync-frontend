'use client'

import React, { useState, useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { problemsData } from '@/lib/problems-data'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { ArrowLeft, CheckCircle2, Award, Sparkles, BookOpen, ChevronRight, GraduationCap } from 'lucide-react'

// Define the topics and their slugs
const topics = [
  { name: 'Conditional statements, loops', slug: 'conditional-statements-loops', difficulty: 'Easy' },
  { name: 'Arrays', slug: 'arrays', difficulty: 'Medium' },
  { name: 'String', slug: 'string', difficulty: 'Medium' },
  { name: 'Recursion', slug: 'recursion', difficulty: 'Hard' },
  { name: 'Searching', slug: 'searching', difficulty: 'Medium' },
  { name: 'Sorting', slug: 'sorting', difficulty: 'Medium' },
  { name: 'Linked list', slug: 'linked-list', difficulty: 'Medium' },
  { name: 'Stack', slug: 'stack', difficulty: 'Easy' },
  { name: 'Queue', slug: 'queue', difficulty: 'Easy' },
  { name: 'Hashing', slug: 'hashing', difficulty: 'Medium' },
  { name: 'Trees', slug: 'trees', difficulty: 'Hard' },
  { name: 'Heap', slug: 'heap', difficulty: 'Hard' },
  { name: 'Graphs', slug: 'graphs', difficulty: 'Hard' },
  { name: 'Dynamic programming', slug: 'dynamic-programming', difficulty: 'Hard' },
  { name: 'SQL Basics', slug: 'sql-basics', difficulty: 'Easy' },
  { name: 'WHERE Clause', slug: 'where-clause', difficulty: 'Easy' },
  { name: 'ORDER BY', slug: 'order-by', difficulty: 'Easy' },
  { name: 'Aggregate Functions', slug: 'aggregate-functions', difficulty: 'Easy' },
  { name: 'GROUP BY', slug: 'group-by', difficulty: 'Medium' },
  { name: 'JOINS', slug: 'joins', difficulty: 'Medium' },
  { name: 'Subqueries', slug: 'subqueries', difficulty: 'Hard' },
  { name: 'CASE Statement', slug: 'case-statement', difficulty: 'Medium' },
]

interface Problem {
  id: number
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  solved: boolean
}

export default function TopicPracticePage() {
  const { topic = '' } = useParams()
  const [topicData, setTopicData] = useState<{ name: string; slug: string; difficulty: string } | null>(null)
  const [problems, setProblems] = useState<Problem[]>([])
  const [total, setTotal] = useState(0)
  const [solved, setSolved] = useState(0)

  useEffect(() => {
    const fetchTopicData = async () => {
      try {
        const foundTopicData = topics.find(tp => tp.slug === topic)
        if (!foundTopicData) {
          setTopicData(null)
          setProblems([])
          setTotal(0)
          setSolved(0)
          return
        }
        setTopicData(foundTopicData)

        const probs = problemsData[topic] || []
        setTotal(probs.length)

        // Fetch user progress from backend
        const submissions = await fetchCurrentUserProblemSubmissions()
        if (!submissions.length) {
          // No submissions yet
          const updatedProblems = probs.map(p => ({ ...p, solved: false }))
          setProblems(updatedProblems)
          setSolved(0)
          return
        }
        const solvedProblems = new Set<string>()
        submissions.forEach((submission: any) => {
          const problemType = submission.problem_type || submission.problemType
          const rawTopic = submission.topic || submission.topic_name || submission.problem_topic || submission.problemTopic || ''
          const topicSlug = String(rawTopic).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const problemId = submission.problem_id || submission.problemId
          
          if (problemType) {
            const key = `${problemType}-${topicSlug}-${problemId}`
            solvedProblems.add(key)
            if (problemId) {
              solvedProblems.add(String(problemId))
            }
          }
        })

        const problemType = topic.includes('sql') ? 'sql' : 'coding'
        const updatedProblems = probs.map(p => ({
          ...p,
          solved: solvedProblems.has(`${problemType}-${topic}-${p.id}`) || solvedProblems.has(String(p.id))
        }))

        setProblems(updatedProblems)
        setSolved(updatedProblems.filter(p => p.solved).length)
      } catch (error) {
        console.error('Error fetching topic data:', error)
        // On error, show no progress
        const probs = problemsData[topic] || []
        const updatedProblems = probs.map(p => ({ ...p, solved: false }))
        setProblems(updatedProblems)
        setTotal(probs.length)
        setSolved(0)
      }
    }

    fetchTopicData()
  }, [topic])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
      case 'Medium': return 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50'
      case 'Hard': return 'bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50'
      default: return 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
    }
  }

  const sqlTopics = ['sql-basics', 'where-clause', 'order-by', 'aggregate-functions', 'group-by', 'joins', 'subqueries', 'case-statement']
  const isSqlTopic = sqlTopics.includes(topic)
  const backHref = isSqlTopic ? '/learn-practice/sql' : '/learn-practice/coding'
  const backText = isSqlTopic ? 'Back to SQL' : 'Back to Coding'

  if (!topic) {
    return <Navigate to="/learn-practice" replace />
  }

  if (!topicData && topic) {
    return (
      <div className='w-full px-4 sm:px-6 lg:px-8 py-8'>
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-2xl p-12 border border-slate-200 dark:border-slate-800 shadow-xl text-center">
          <p className="text-slate-600 dark:text-slate-400 text-lg">Topic not found.</p>
        </div>
      </div>
    )
  }

  const percent = total > 0 ? Math.round((solved / total) * 100) : 0

  return (
    <div className='w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300'>
      
      {/* Navigation & Header card */}
      <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-md">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-6">
            
            {/* Top row with Back button & Topic info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  <BookOpen className="w-3.5 h-3.5" />
                  {isSqlTopic ? 'SQL Track' : 'Coding Track'}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {topicData!.name}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base">
                  {isSqlTopic ? 'Practice structured queries to master data retrieval' : 'Sharpen your algorithmic thinking and coding implementation'}
                </p>
              </div>

              <div>
                <Link to={backHref}>
                  <Button variant="outline" size="sm" className="w-full sm:w-auto cursor-pointer !bg-white hover:!bg-primary/5 !text-primary !border-primary dark:!bg-slate-900 dark:hover:!bg-primary/10 transition-all duration-200 rounded-xl px-4 py-2 font-semibold shadow-sm gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    {backText}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Progress stats widget */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-950/40 rounded-lg text-emerald-600 dark:text-emerald-400">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-950 dark:text-white">{solved} / {total}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Problems Completed</div>
                </div>
              </div>

              <div className="md:col-span-2 flex flex-col justify-center bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Overall Progress</span>
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{percent}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Problems List section header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span>Problem Set</span>
          <span className="text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 py-0.5 px-2 rounded-full">
            {problems.length} challenge{problems.length !== 1 ? 's' : ''}
          </span>
        </h2>
      </div>

      {/* Problems List */}
      <div className="space-y-3">
        {problems.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-200/80 dark:border-slate-800/80 shadow-md text-center">
            <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200 dark:border-slate-700">
              <GraduationCap className="w-7 h-7 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">No problems available</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">
              Problems for this topic are being curated. Check back shortly for new challenges!
            </p>
          </div>
        ) : (
          problems.map((problem, index) => (
            <div
              key={problem.id}
              className={`bg-white dark:bg-slate-900 border rounded-xl transition-all duration-200 shadow-sm hover:shadow-md group overflow-hidden ${
                problem.solved
                  ? 'border-emerald-100 dark:border-emerald-950/30 hover:border-emerald-200 dark:hover:border-emerald-900/50'
                  : 'border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-300 dark:hover:border-indigo-800/50'
              }`}
            >
              <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Left side: status/index & details */}
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center text-sm sm:text-base font-bold shrink-0 transition-colors ${
                    problem.solved
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-900/40'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/60 group-hover:bg-indigo-50/50 dark:group-hover:bg-indigo-950/20 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                  }`}>
                    {problem.id}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {problem.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                      {problem.solved && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right side: Action Button */}
                <div className="shrink-0 flex items-center justify-end">
                  <Link to={`${isSqlTopic ? '/sql-problem' : '/coding-problem'}/${topic}/${problem.id}`} className="w-full sm:w-auto">
                    <Button
                      size="sm"
                      className={`w-full sm:w-auto font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all duration-200 hover:scale-102 flex items-center justify-center gap-1.5 ${
                        problem.solved
                          ? '!bg-green-600 hover:!bg-green-700 !text-white'
                          : '!bg-blue-600 hover:!bg-blue-700 !text-white'
                      }`}
                    >
                      <span>{problem.solved ? 'Review Problem' : 'Solve Problem'}</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </Button>
                  </Link>
                </div>

              </div>
            </div>
          ))
        )}
      </div>

      {/* Practice tips footer card */}
      {problems.length > 0 && (
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-50 to-indigo-50/30 dark:from-slate-900 dark:to-indigo-950/10 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="p-3 bg-indigo-100/80 dark:bg-indigo-950/40 rounded-xl text-indigo-600 dark:text-indigo-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">Pro Practice Tip</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed max-w-3xl">
                Always trace the recursive steps manually on a sheet of paper or whiteboard first. Visualizing tree nodes and their respective left/right pointers will save you substantial debugging time when writing tree traversals or structural edits.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

