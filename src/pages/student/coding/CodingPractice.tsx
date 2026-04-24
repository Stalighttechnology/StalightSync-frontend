'use client'

import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { problemsData } from '@/lib/problems-data'

interface TopicData {
  name: string
  solved: number
  total: number
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
}

const initialCodingTopics: Omit<TopicData, 'solved'>[] = [
  { name: 'Conditional statements, loops', total: 30, description: 'Coding problem set', difficulty: 'Easy' },
  { name: 'Arrays', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'String', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Recursion', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Searching', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Sorting', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Linked list', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Stack', total: 30, description: 'Coding problem set', difficulty: 'Easy' },
  { name: 'Queue', total: 30, description: 'Coding problem set', difficulty: 'Easy' },
  { name: 'Hashing', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Trees', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Heap', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Graphs', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Dynamic programming', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
]

const CodingPracticePage = () => {
  const navigate = useNavigate()
  const [codingTopics, setCodingTopics] = useState<TopicData[]>([])

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const submissions = await fetchCurrentUserProblemSubmissions()
        if (!submissions.length) {
          const topicsWithSolved = initialCodingTopics.map(topic => ({ ...topic, solved: 0 }))
          setCodingTopics(topicsWithSolved)
          return
        }

        // Get unique solved problems by topic and problemId
        const solvedProblems = new Set<string>()
        submissions.forEach((submission: any) => {
          if (submission.problemType === 'coding') {
            const key = `${submission.problemType}-${submission.topic}-${submission.problemId}`
            solvedProblems.add(key)
          }
        })

        const topicsWithSolved = initialCodingTopics.map(topic => {
          const topicSlug = topic.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const topicProblems = problemsData[topicSlug] || []
          let solved = 0
          topicProblems.forEach(problem => {
            const key = `coding-${topicSlug}-${problem.id}`
            if (solvedProblems.has(key)) {
              solved++
            }
          })
          return { ...topic, solved }
        })

        setCodingTopics(topicsWithSolved)
      } catch (error) {
        console.error('Error fetching progress:', error)
        const topicsWithSolved = initialCodingTopics.map(topic => ({ ...topic, solved: 0 }))
        setCodingTopics(topicsWithSolved)
      }
    }

    fetchProgress()
  }, [])

  const totalSolved = codingTopics.reduce((sum, topic) => sum + topic.solved, 0)
  const totalProblems = codingTopics.reduce((sum, topic) => sum + topic.total, 0)
  const overallProgress = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0

  const handlePracticeClick = (topicName: string) => {
    const slug = topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    navigate(`/learn-practice/${slug}`)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'
      case 'Medium': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200'
      case 'Hard': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
    }
  }

  return (
    <div className='w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      {/* Header Section */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-gray-200/50 dark:border-gray-700/50 shadow-sm mb-8">
        <div className="flex flex-col gap-6">
          {/* Top Row: Title and Back Button */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Coding Practice</h1>
              <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mt-1">Master algorithms and data structures through structured practice</p>
            </div>
            <div className="flex-shrink-0">
              <Link to="/learn-practice">
                <Button variant="outline" size="sm" className="cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 dark:hover:border-blue-600 border-gray-300 dark:border-gray-600 transition-all duration-200 hover:shadow-sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Learn & Practice
                </Button>
              </Link>
            </div>
          </div>

          {/* Progress Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 group">
              <CardContent className="p-6">
                <div className="text-center group-hover:scale-105 transition-transform duration-200">
                  <p className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{totalSolved}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">Problems Solved</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 group">
              <CardContent className="p-6">
                <div className="text-center group-hover:scale-105 transition-transform duration-200">
                  <p className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{totalProblems}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">Total Problems</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 group">
              <CardContent className="p-6">
                <div className="text-center group-hover:scale-105 transition-transform duration-200">
                  <p className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{overallProgress}%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">Overall Progress</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Topics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {codingTopics.map((topic, index) => {
          const percentage = Math.round((topic.solved / topic.total) * 100)
          const isCompleted = percentage === 100
          const isStarted = topic.solved > 0

          return (
            <Card
              key={index}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-1 transition-all duration-300 group"
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-lg font-semibold text-gray-800 dark:text-white leading-tight group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-200">
                    {topic.name}
                  </CardTitle>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full transition-all duration-200 ${getDifficultyColor(topic.difficulty)}`}>
                    {topic.difficulty}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">{topic.description}</p>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{percentage}% Complete</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{topic.solved}/{topic.total} solved</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ease-out ${
                        isCompleted ? 'bg-green-500' :
                        isStarted ? 'bg-blue-500' :
                        'bg-gray-300 dark:bg-gray-600'
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>

                <Button
                  size="sm"
                  onClick={() => handlePracticeClick(topic.name)}
                  className={`w-full font-medium transition-all duration-200 cursor-pointer ${
                    isCompleted
                      ? '!bg-green-600 hover:!bg-green-700 !text-white hover:shadow-md'
                      : isStarted
                      ? '!bg-blue-600 hover:!bg-blue-700 !text-white hover:shadow-md'
                      : '!bg-gray-600 hover:!bg-gray-700 !text-white hover:shadow-md'
                  }`}
                >
                  <span className="group-hover:hidden">
                    {isCompleted ? 'Review Problems' : isStarted ? 'Continue Practice' : 'Start Practice'}
                  </span>
                  <span className="hidden group-hover:inline">
                    {isCompleted ? 'Review Again' : 'Practice Now'}
                  </span>
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

export default CodingPracticePage
