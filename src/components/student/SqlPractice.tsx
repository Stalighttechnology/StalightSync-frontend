'use client'

import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { sqlSections } from '@/lib/sql-data'
import { ChevronLeft } from 'lucide-react'

interface TopicData {
  id: string
  name: string
  solved: number
  total: number
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
}

/* ------------------------------
   Dynamic Section Difficulty
------------------------------ */
const getSectionDifficulty = (
  problems: { difficulty: 'Easy' | 'Medium' | 'Hard' }[]
): 'Easy' | 'Medium' | 'Hard' => {
  if (!problems || problems.length === 0) return 'Easy'

  const score = problems.reduce((total, p) => {
    if (p.difficulty === 'Easy') return total + 1
    if (p.difficulty === 'Medium') return total + 2
    return total + 3
  }, 0)

  const avg = score / problems.length

  if (avg >= 2.5) return 'Hard'
  if (avg >= 1.5) return 'Medium'
  return 'Easy'
}

/* ------------------------------
   Initial Topics Setup
------------------------------ */
const initialSqlTopics: Omit<TopicData, 'solved'>[] =
  sqlSections.map(section => ({
    id: section.id,
    name: section.title,
    total: section.problems.length,
    description: section.description,
    difficulty: getSectionDifficulty(section.problems)
  }))

const SqlPracticePage = () => {
  const navigate = useNavigate()
  const [sqlTopics, setSqlTopics] = useState<TopicData[]>(initialSqlTopics.map(topic => ({ ...topic, solved: 0 })))
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const solvedProblems = new Set<string>()

        // ---------------------------------
        // Backend progress (if logged in)
        // ---------------------------------
        try {
          const submissions = await fetchCurrentUserProblemSubmissions()
          submissions.forEach((sub: any) => {
            const problemType = sub.problem_type || sub.problemType
            const problemId = sub.problem_id || sub.problemId
            const topic = sub.topic || sub.topic_name || sub.problem_topic || sub.problemTopic
            
            if (problemType === 'sql') {
              const key = `sql-${topic}-${problemId}`
              solvedProblems.add(key)
              
              // Also add fallback key if backend only stores raw problem ID
              if (problemId) {
                solvedProblems.add(String(problemId))
                // and a standard composite key just in case topic wasn't perfectly parsed
                solvedProblems.add(`sql-${sub.topic}-${problemId}`)
              }
            }
          })
        } catch (e) {
          console.error('Error fetching backend SQL progress:', e)
        }

        // ---------------------------------
        // Local progress from section pages
        // ---------------------------------
        if (typeof window !== 'undefined') {
          sqlSections.forEach(section => {
            const key = `sql-section-completed-${section.id}`
            try {
              const raw = window.localStorage.getItem(key)
              if (!raw) return
              const parsed = JSON.parse(raw)
              if (!Array.isArray(parsed)) return

              parsed
                .filter((x: any) => typeof x === 'number')
                .forEach((pid: number) => {
                  const compositeKey = `sql-${section.id}-${pid}`
                  solvedProblems.add(compositeKey)
                })
            } catch {
              // ignore malformed local storage
            }
          })
        }

        // ---------------------------------
        // Calculate solved per topic
        // ---------------------------------
        const topicsWithSolved: TopicData[] = initialSqlTopics.map(topic => {
          const section = sqlSections.find(s => s.id === topic.id)
          const problems = section?.problems || []

          let solved = 0

          problems.forEach(problem => {
            const key = `sql-${topic.id}-${problem.id}`
            if (solvedProblems.has(key) || solvedProblems.has(String(problem.id))) solved++
          })

          return { ...topic, solved }
        })

        setSqlTopics(topicsWithSolved)
        setIsLoading(false)
      } catch (error) {
        console.error('Error fetching progress:', error)
        setSqlTopics(initialSqlTopics.map(topic => ({ ...topic, solved: 0 })))
        setIsLoading(false)
      }
    }

    fetchProgress()
  }, [])

  /* ------------------------------
     Global Progress
  ------------------------------ */
  const totalSolved = sqlTopics.reduce((sum, topic) => sum + topic.solved, 0)
  const totalQuestions = sqlTopics.reduce((sum, topic) => sum + topic.total, 0)
  const overallProgress =
    totalQuestions > 0 ? Math.round((totalSolved / totalQuestions) * 100) : 0

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-100'
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border border-amber-100'
      case 'Hard':
        return 'bg-rose-50 text-rose-700 border border-rose-100'
      default:
        return 'bg-gray-50 text-[#6B7280] border border-[#E5E7EB]'
    }
  }

  const handlePracticeClick = (sectionId: string) => {
    navigate(`/learn-practice/sql/${sectionId}`)
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-zinc-950 font-sans selection:bg-[#9333ea]/20 py-6">
      <div className="w-full px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* ================= HEADER ================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] dark:text-white tracking-tight leading-none">
              SQL Practice
            </h1>
            <p className="text-[#6B7280] dark:text-gray-400 text-sm mt-1.5 font-medium">
              Practice SQL topic-wise with real-world queries.
            </p>
          </div>
          <Link to="/learn-practice">
            <Button 
              variant="outline" 
              className="rounded-xl h-9 px-4 bg-white dark:bg-zinc-900 border-[#E5E7EB] dark:border-zinc-800 text-[#6B7280] dark:text-gray-305 hover:bg-[#F9FAFB] dark:hover:bg-zinc-800 hover:text-[#1F2937] dark:hover:text-white transition-all text-xs font-bold flex items-center gap-1.5 shadow-2xs"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Menu
            </Button>
          </Link>
        </div>

        {/* Main Stats Card with Overall Progress */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-[#E5E7EB] dark:border-zinc-800 shadow-2xs">
          {/* Overall Progress Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 pb-6 border-b border-[#E5E7EB] dark:border-zinc-800">
            {/* Main Progress Display */}
            <div className="md:col-span-1 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#9333ea]/5 to-purple-50 dark:from-purple-950/10 dark:to-zinc-900 rounded-xl border border-[#9333ea]/10 dark:border-purple-900/20">
              <span className="text-3xl font-black text-[#9333ea] dark:text-purple-400 mb-1">
                {overallProgress}%
              </span>
              <span className="text-xs font-bold text-[#6B7280] dark:text-gray-400 uppercase tracking-wider mb-3">
                Overall Progress
              </span>
              <div className="w-full bg-[#F3F4F6] dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#9333ea] to-[#9147e0] rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="md:col-span-2 grid grid-cols-3 gap-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/10 border border-emerald-100/60 dark:border-emerald-900/20 rounded-xl p-4 text-center flex flex-col justify-center">
                <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mb-0.5">
                  {totalSolved}
                </div>
                <p className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider">
                  Solved
                </p>
              </div>
              <div className="bg-amber-50 dark:bg-amber-950/10 border border-amber-100/60 dark:border-amber-900/20 rounded-xl p-4 text-center flex flex-col justify-center">
                <div className="text-2xl font-black text-amber-700 dark:text-amber-400 mb-0.5">
                  {totalQuestions - totalSolved}
                </div>
                <p className="text-[10px] font-extrabold text-amber-600 uppercase tracking-wider">
                  Remaining
                </p>
              </div>
              <div className="bg-indigo-50 dark:bg-indigo-950/10 border border-indigo-100/60 dark:border-indigo-900/20 rounded-xl p-4 text-center flex flex-col justify-center">
                <div className="text-2xl font-black text-indigo-700 dark:text-indigo-400 mb-0.5">
                  {totalQuestions}
                </div>
                <p className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider">
                  Total
                </p>
              </div>
            </div>
          </div>

          {/* Topic Categories */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Querying', description: 'SELECT, WHERE, JOIN' },
              { label: 'Optimization', description: 'Indexing, Performance' },
              { label: 'Data', description: 'INSERT, UPDATE, DELETE' }
            ].map((cat, i) => (
              <div key={i} className="p-3 bg-gray-50 dark:bg-zinc-950/40 rounded-lg border border-[#E5E7EB] dark:border-zinc-800/80 text-center">
                <p className="font-bold text-xs text-[#1F2937] dark:text-gray-250 mb-0.5">{cat.label}</p>
                <p className="text-[11px] text-[#6B7280] dark:text-gray-400 font-medium">{cat.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ================= TOPICS GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">

          {sqlTopics.map(topic => {
            const percentage = topic.total > 0 ? Math.round((topic.solved / topic.total) * 100) : 0
            const isCompleted = percentage === 100
            const isStarted = topic.solved > 0

            return (
              <Card
                key={topic.id}
                className="group bg-white dark:bg-zinc-900 border border-[#E5E7EB] dark:border-zinc-800 rounded-xl shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full overflow-hidden"
              >
                {/* HEADER */}
                <CardHeader className="flex-grow p-5">
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <CardTitle className="text-base font-bold text-[#1F2937] dark:text-white leading-snug group-hover:text-[#9333ea] dark:group-hover:text-purple-400 transition-colors">
                      {topic.name}
                    </CardTitle>

                    <span className={`px-2 py-0.5 text-[9px] uppercase tracking-wider font-extrabold rounded-md whitespace-nowrap ${getDifficultyColor(topic.difficulty)}`}>
                      {topic.difficulty}
                    </span>
                  </div>

                  <p className="text-xs text-[#6B7280] dark:text-gray-400 font-medium leading-relaxed line-clamp-3">
                    {topic.description}
                  </p>
                </CardHeader>

                {/* FOOTER */}
                <CardContent className="p-5 pt-0 mt-auto">
                  <div className="mb-4">
                    <div className="flex justify-between items-end mb-1.5">
                      <span className="text-lg font-black text-[#1F2937] dark:text-white">
                        {percentage}%
                      </span>
                      <span className="text-xs font-bold text-[#6B7280] dark:text-gray-400">
                        {topic.solved} / {topic.total}
                      </span>
                    </div>

                    <div className="w-full bg-[#F3F4F6] dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          isCompleted ? 'bg-emerald-500' : 'bg-[#9333ea]'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    onClick={() => handlePracticeClick(topic.id)}
                    className="w-full h-9 rounded-xl font-bold text-white hover:text-white active:text-white bg-[#9333ea] hover:bg-[#9147e0] active:bg-[#7e22ce] focus:outline-none focus:ring-2 focus:ring-[#9333ea] focus:ring-offset-2 transition-all shadow-2xs text-xs"
                  >
                    {isCompleted ? 'Review Topic' : isStarted ? 'Continue Practice' : 'Start Practice'}
                  </Button>
                </CardContent>
              </Card>
            )
          })}

        </div>
      </div>
    </div>
  )
}

export default SqlPracticePage
