'use client'

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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

const topicSlugByName: Record<string, string> = {
  'Conditional statements, loops': 'conditional-statements-loops',
  Arrays: 'arrays',
  String: 'string',
  Recursion: 'recursion',
  Searching: 'searching',
  Sorting: 'sorting',
  'Linked list': 'linked-list',
  Stack: 'stack',
  Queue: 'queue',
  Hashing: 'hashing',
  Trees: 'trees',
  Heap: 'heap',
  Graphs: 'graphs',
  'Dynamic programming': 'dynamic-programming',
}

const LearnPracticeSection = () => {
  const navigate = useNavigate()
  const [codingTopics, setCodingTopics] = useState<TopicData[]>([])

  useEffect(() => {
    const loadTopicProgress = async () => {
      try {
        const submissions = await fetchCurrentUserProblemSubmissions()
        const solvedProblems = new Set<string>()

        submissions.forEach((submission: any) => {
          if (submission?.problemType === 'coding' && submission?.topic && submission?.problemId) {
            solvedProblems.add(`coding-${submission.topic}-${submission.problemId}`)
          }
        })

        const topicsWithSolved = initialCodingTopics.map((topic) => {
          const slug = topicSlugByName[topic.name] || topic.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const topicProblems = problemsData[slug] || []
          const solvedFromBackend = topicProblems.filter((problem) =>
            solvedProblems.has(`coding-${slug}-${problem.id}`)
          ).length

          let solvedFromLocal = 0
          for (let i = 1; i <= topic.total; i++) {
            if (typeof window !== 'undefined' && localStorage.getItem(`solved-${slug}-${i}`) === 'true') {
              solvedFromLocal++
            }
          }

          return { ...topic, solved: Math.max(solvedFromBackend, solvedFromLocal) }
        })

        setCodingTopics(topicsWithSolved)
      } catch (error) {
        console.error('Error loading learn practice topic progress:', error)

        const fallbackTopics = initialCodingTopics.map((topic) => {
          const slug = topicSlugByName[topic.name] || topic.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          let solved = 0
          for (let i = 1; i <= topic.total; i++) {
            if (typeof window !== 'undefined' && localStorage.getItem(`solved-${slug}-${i}`) === 'true') {
              solved++
            }
          }
          return { ...topic, solved }
        })

        setCodingTopics(fallbackTopics)
      }
    }

    loadTopicProgress()
  }, [])

  const totalSolved = codingTopics.reduce((sum, topic) => sum + topic.solved, 0)
  const totalProblems = codingTopics.reduce((sum, topic) => sum + topic.total, 0)
  const overallProgress = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0

  const handlePracticeClick = (topicName: string) => {
    const slug = topicSlugByName[topicName] || topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    navigate(`/learn-practice/${slug}`)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-800/30'
      case 'Medium': return 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-700 hover:bg-yellow-100 dark:hover:bg-yellow-800/30'
      case 'Hard': return 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700 hover:bg-red-100 dark:hover:bg-red-800/30'
      default: return 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
    }
  }

  return (
    <div className='w-full flex flex-col gap-6 pb-10 xl:pb-0'>
      {/* Header Section */}
      <div className="bg-white/60 dark:bg-gray-800/60 rounded-4xl p-8 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Coding Practice</h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg">Master algorithms and data structures through structured practice</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 group">
            <CardContent className="p-6">
              <div className="text-center group-hover:scale-105 transition-transform duration-200">
                <p className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{totalSolved}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Problems Solved</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 group">
            <CardContent className="p-6">
              <div className="text-center group-hover:scale-105 transition-transform duration-200">
                <p className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{totalProblems}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Total Problems</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200 group">
            <CardContent className="p-6">
              <div className="text-center group-hover:scale-105 transition-transform duration-200">
                <p className="text-3xl font-bold text-gray-800 dark:text-white mb-1">{overallProgress}%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Overall Progress</p>
              </div>
            </CardContent>
          </Card>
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
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-lg font-semibold text-gray-800 dark:text-gray-200 leading-tight group-hover:text-gray-900 dark:group-hover:text-white transition-colors duration-200">
                    {topic.name}
                  </CardTitle>
                  <span className={`px-3 py-1 text-xs font-medium rounded-md border transition-all duration-200 ${getDifficultyColor(topic.difficulty)}`}>
                    {topic.difficulty}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{topic.description}</p>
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
                  className={`w-full font-medium transition-all duration-200 ${
                    isCompleted
                      ? '!bg-green-600 hover:!bg-green-700 !text-white hover:shadow-md'
                      : isStarted
                      ? '!bg-blue-600 hover:!bg-blue-700 !text-white hover:shadow-md'
                      : '!bg-gray-600 hover:!bg-gray-700 !text-white hover:shadow-md'
                  }`}
                >
                  {isCompleted ? 'Review Problems' : isStarted ? 'Continue Practice' : 'Start Practice'}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-4xl p-6 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-300">
        <div className="text-center">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Practice Guidelines</h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm max-w-2xl mx-auto">
            Focus on understanding core concepts before moving to complex problems. Regular practice builds strong algorithmic thinking skills.
          </p>
        </div>
      </div>
    </div>
  )
}

export default LearnPracticeSection

