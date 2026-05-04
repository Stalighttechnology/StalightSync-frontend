'use client'

import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { sqlSections } from '@/lib/sql-data'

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
  const [sqlTopics, setSqlTopics] = useState<TopicData[]>([])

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
            if (sub.problemType === 'sql') {
              const key = `sql-${sub.topic}-${sub.problemId}`
              solvedProblems.add(key)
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
            if (solvedProblems.has(key)) solved++
          })

          return { ...topic, solved }
        })

        setSqlTopics(topicsWithSolved)
      } catch (error) {
        console.error('Error fetching progress:', error)
        setSqlTopics(initialSqlTopics.map(topic => ({ ...topic, solved: 0 })))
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
    <div className="w-full min-h-screen bg-white font-sans selection:bg-[#6C3EF4]/20 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ================= HEADER ================= */}
        <div className="bg-white rounded-2xl p-8 sm:p-10 border border-[#E5E7EB] shadow-sm mb-10 flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
          
          <div className="flex-1 w-full space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937] tracking-tight">
                  SQL Practice
                </h1>
                <p className="text-[#6B7280] text-base mt-2 font-medium">
                  Practice SQL topic-wise with real-world queries.
                </p>
              </div>
              <Link to="/learn-practice">
                <Button 
                  variant="outline" 
                  className="rounded-xl px-5 py-2 bg-white border-[#E5E7EB] text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#1F2937] transition-colors"
                >
                  ← Back to Menu
                </Button>
              </Link>
            </div>

            <div className="max-w-2xl bg-white p-5 rounded-xl border border-[#E5E7EB]">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-[#1F2937] uppercase tracking-wider">
                  Overall Progress
                </span>
                <span className="text-lg font-bold text-[#6C3EF4]">
                  {overallProgress}%
                </span>
              </div>
              <div className="w-full bg-[#F3F4F6] rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-full bg-[#6C3EF4] rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="flex gap-4 w-full lg:w-auto">
            {[
              { label: 'Solved', value: totalSolved },
              { label: 'Total', value: totalQuestions }
            ].map((item, i) => (
              <div key={i} className="flex-1 lg:flex-none min-w-[130px] bg-white border border-[#E5E7EB] rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
                <p className="text-3xl font-extrabold text-[#1F2937] mb-1">
                  {item.value}
                </p>
                <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider text-center">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ================= TOPICS GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {sqlTopics.map(topic => {
            const percentage = topic.total > 0 ? Math.round((topic.solved / topic.total) * 100) : 0
            const isCompleted = percentage === 100
            const isStarted = topic.solved > 0

            return (
              <Card
                key={topic.id}
                className="group bg-white border border-[#E5E7EB] rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden"
              >
                {/* HEADER */}
                <CardHeader className="flex-grow p-6">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <CardTitle className="text-lg font-bold text-[#1F2937] leading-tight group-hover:text-[#6C3EF4] transition-colors">
                      {topic.name}
                    </CardTitle>

                    <span className={`px-2.5 py-1 text-[10px] uppercase tracking-widest font-bold rounded-md whitespace-nowrap ${getDifficultyColor(topic.difficulty)}`}>
                      {topic.difficulty}
                    </span>
                  </div>

                  <p className="text-sm text-[#6B7280] font-medium leading-relaxed line-clamp-3">
                    {topic.description}
                  </p>
                </CardHeader>

                {/* FOOTER */}
                <CardContent className="p-6 pt-0 mt-auto">
                  <div className="mb-6">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-xl font-bold text-[#1F2937]">
                        {percentage}%
                      </span>
                      <span className="text-sm font-semibold text-[#6B7280]">
                        {topic.solved} / {topic.total}
                      </span>
                    </div>

                    <div className="w-full bg-[#F3F4F6] rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          isCompleted ? 'bg-emerald-500' : 'bg-[#6C3EF4]'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    onClick={() => handlePracticeClick(topic.id)}
                    className="w-full py-5 rounded-xl font-semibold text-white hover:text-white active:text-white bg-[#6C3EF4] hover:bg-[#5A32D6] active:bg-[#4b22cb] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4] focus:ring-offset-2 transition-all shadow-sm"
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
