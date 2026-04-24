'use client'

import React, { useState, useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { problemsData } from '@/lib/problems-data'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'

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
          const key = `${submission.problemType}-${submission.topic}-${submission.problemId}`
          solvedProblems.add(key)
        })

        const problemType = topic.includes('sql') ? 'sql' : 'coding'
        const updatedProblems = probs.map(p => ({
          ...p,
          solved: solvedProblems.has(`${problemType}-${topic}-${p.id}`)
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
      case 'Easy': return 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/50'
      case 'Medium': return 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700 hover:bg-yellow-100 dark:hover:bg-yellow-900/50'
      case 'Hard': return 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700 hover:bg-red-100 dark:hover:bg-red-900/50'
      default: return 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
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
      <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-12 border border-gray-200/50 dark:border-gray-700/50 shadow-sm">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400">Topic not found.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      {/* Header Section */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-gray-200/50 dark:border-gray-700/50 shadow-sm mb-8">
        <div className="flex flex-col gap-6">
          {/* Top Row: Title and Back Button */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{topicData!.name}</h1>
              <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg mt-1">
                {isSqlTopic ? 'Practice SQL queries to master this topic' : 'Practice coding problems to master this topic'}
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link to={backHref}>
                <Button variant="outline" size="sm" className="cursor-pointer hover:bg-blue-50 hover:border-blue-300 border-gray-300 transition-all duration-200 hover:shadow-sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  {backText}
                </Button>
              </Link>
            </div>
          </div>

          {/* Progress Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold text-gray-900 dark:text-white">{solved}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <div className="font-medium">Completed</div>
                <div>of {total} problems</div>
              </div>
            </div>

            <div className="flex-1 max-w-md">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">{total > 0 ? Math.round((solved / total) * 100) : 0}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <div
                  className="h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${total > 0 ? (solved / total) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Problems List */}
      <div className="space-y-6">
        {problems.length === 0 ? (
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-12 border border-gray-200/50 dark:border-gray-700/50 shadow-sm">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No problems available</h3>
              <p className="text-gray-500 dark:text-gray-400">Problems for this topic are coming soon. Check back later!</p>
            </div>
          </div>
        ) : (
          problems.map((problem, index) => (
            <div
              key={problem.id}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-sm hover:shadow-lg hover:border-gray-300/50 dark:hover:border-gray-600/50 transition-all duration-300 group"
            >
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-6">
                  <div className="flex items-start gap-6 flex-1 min-w-0">
                    {/* Problem Number */}
                    <div className="flex-shrink-0">
                      <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-lg sm:text-xl font-bold transition-all duration-200 ${
                        problem.solved
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border-2 border-green-200 dark:border-green-700'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 border-2 border-gray-200 dark:border-gray-600 group-hover:border-blue-300 dark:group-hover:border-blue-500 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20'
                      }`}>
                        {problem.id}
                      </div>
                    </div>

                    {/* Problem Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-3 leading-tight group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                        {problem.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 ${getDifficultyColor(problem.difficulty)}`}>
                          {problem.difficulty}
                        </span>
                        {problem.solved && (
                          <span className="inline-flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            Completed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex-shrink-0">
                    <Link to={`${isSqlTopic ? '/sql-problem' : '/coding-problem'}/${topic}/${problem.id}`}>
                      <Button
                        size="sm"
                        className={`font-medium px-6 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 ${
                          problem.solved
                            ? '!bg-green-600 hover:!bg-green-700 !text-white'
                            : '!bg-blue-600 hover:!bg-blue-700 !text-white'
                        }`}
                      >
                        {problem.solved ? 'Review Problem →' : 'Solve Problem →'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {problems.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-6 sm:p-8 border border-blue-200/50 dark:border-blue-700/50 mt-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Practice Tips</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Focus on understanding the problem requirements first. Write clean, efficient code and test your solution thoroughly before moving to the next problem.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
