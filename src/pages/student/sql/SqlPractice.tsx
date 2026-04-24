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
          // ignore backend progress failures, we'll still use local progress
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
        return 'bg-green-100 text-green-800'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'Hard':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handlePracticeClick = (sectionId: string) => {
    navigate(`/learn-practice/sql/${sectionId}`)
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* ================= HEADER ================= */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-gray-200/50 dark:border-gray-700/50 shadow-sm mb-8">

        <div className="flex flex-col gap-6">

          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                SQL Practice
              </h1>
              <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mt-1">
                Practice SQL topic-wise with real queries
              </p>

              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Overall Progress
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {overallProgress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 bg-green-500 rounded-full transition-all duration-700"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>
            </div>

            <Link to="/learn-practice">
              <Button variant="outline" size="sm" className="!bg-white hover:!bg-blue-50 !text-gray-900 !border-gray-300 dark:!bg-gray-800 dark:!text-white dark:!border-gray-600 dark:hover:!bg-gray-700">
                ← Back to Learn & Practice
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[{
              label: 'Solved',
              value: totalSolved
            }, {
              label: 'Total Questions',
              value: totalQuestions
            }, {
              label: 'Overall Progress',
              value: `${overallProgress}%`
            }].map((item, i) => (
              <Card key={i} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
                <CardContent className="p-6 text-center">
                  <p className="text-3xl font-bold text-gray-800 dark:text-white mb-1">
                    {item.value}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                    {item.label}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

        </div>
      </div>

      {/* ================= TOPICS GRID ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

        {sqlTopics.map(topic => {
          const percentage =
            topic.total > 0
              ? Math.round((topic.solved / topic.total) * 100)
              : 0

          const isCompleted = percentage === 100
          const isStarted = topic.solved > 0

          return (
            <Card
  key={topic.id}
  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
>

  {/* HEADER */}
  <CardHeader className="flex-grow">
    <div className="flex items-start justify-between mb-2">
      <CardTitle className="text-lg font-semibold text-gray-800 dark:text-white leading-tight">
        {topic.name}
      </CardTitle>

      <span
        className={`px-3 py-1 text-xs font-medium rounded-full ${getDifficultyColor(topic.difficulty)}`}
      >
        {topic.difficulty}
      </span>
    </div>

    <p className="text-sm text-gray-600 dark:text-gray-300">
      {topic.description}
    </p>
  </CardHeader>

  {/* FOOTER */}
  <CardContent className="mt-auto">
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {percentage}%
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {topic.solved} of {topic.total} solved
        </span>
      </div>

      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${
            isCompleted
              ? 'bg-green-500'
              : isStarted
              ? 'bg-blue-500'
              : 'bg-gray-400'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>

    <Button
      size="sm"
      onClick={() => handlePracticeClick(topic.id)}
      className={`w-full ${
        isCompleted
          ? '!bg-green-600 hover:!bg-green-700'
          : isStarted
          ? '!bg-blue-600 hover:!bg-blue-700'
          : '!bg-gray-600 hover:!bg-gray-700'
      } !text-white`}
    >
      {isStarted ? 'Continue Practice' : 'Start Practice'}
    </Button>
  </CardContent>
</Card>
          )
        })}

      </div>
    </div>
  )
}

export default SqlPracticePage
