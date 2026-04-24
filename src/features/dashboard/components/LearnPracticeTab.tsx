'use client'

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { problemsData } from '@/lib/problems-data'

const LearnPracticeTab = () => {
  const [codingProgress, setCodingProgress] = useState(0)
  const [sqlProgress, setSqlProgress] = useState(0)

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const submissions = await fetchCurrentUserProblemSubmissions()
        if (!submissions.length) {
          setCodingProgress(0)
          setSqlProgress(0)
          return
        }

        // Get unique solved problems by topic and problemId
        const solvedProblems = new Set<string>()
        submissions.forEach((submission: any) => {
          const key = `${submission.problemType}-${submission.topic}-${submission.problemId}`
          solvedProblems.add(key)
        })

        // Calculate coding progress
        const codingTopics = [
          'conditional-statements-loops', 'arrays', 'string', 'recursion', 'searching', 
          'sorting', 'linked-list', 'stack', 'queue', 'hashing', 'trees', 'heap', 
          'graphs', 'dynamic-programming'
        ]
        
        const sqlTopics = [
          'sql-basics', 'where-clause', 'order-by', 'aggregate-functions', 
          'group-by', 'joins', 'subqueries', 'case-statement'
        ]

        const totalCodingProblems = codingTopics.reduce((sum, topic) => 
          sum + (problemsData[topic]?.length || 0), 0)
        
        const totalSqlProblems = sqlTopics.reduce((sum, topic) => 
          sum + (problemsData[topic]?.length || 0), 0)

        // Count coding problems solved
        let codingSolved = 0
        codingTopics.forEach(topic => {
          const topicProblems = problemsData[topic] || []
          topicProblems.forEach(problem => {
            const key = `coding-${topic}-${problem.id}`
            if (solvedProblems.has(key)) {
              codingSolved++
            }
          })
        })

        // Count SQL problems solved
        let sqlSolved = 0
        sqlTopics.forEach(topic => {
          const topicProblems = problemsData[topic] || []
          topicProblems.forEach(problem => {
            const key = `sql-${topic}-${problem.id}`
            if (solvedProblems.has(key)) {
              sqlSolved++
            }
          })
        })

        setCodingProgress(totalCodingProblems > 0 ? Math.round((codingSolved / totalCodingProblems) * 100) : 0)
        setSqlProgress(totalSqlProblems > 0 ? Math.round((sqlSolved / totalSqlProblems) * 100) : 0)
      } catch (error) {
        console.error('Error fetching progress:', error)
        setCodingProgress(0)
        setSqlProgress(0)
      }
    }

    fetchProgress()
  }, [])

  return (
    <div className='w-full flex flex-col gap-5 pb-10 xl:pb-0 overflow-auto md:overflow-y-none'>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Learn & Practice</h1>
        <p className="text-gray-600 dark:text-gray-300 text-lg">Enhance your skills with structured practice</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Coding Practice Card */}
        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-1 transition-all duration-300 group">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Coding Practice</CardTitle>
            <p className="text-gray-600 dark:text-gray-300 font-medium">Core Skill</p>
            <div className="flex gap-2 mt-2">
              <span className="px-2 py-1 text-xs bg-blue-50 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full font-medium">Algorithms</span>
              <span className="px-2 py-1 text-xs bg-purple-50 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full font-medium">Data Structures</span>
              <span className="px-2 py-1 text-xs bg-indigo-50 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full font-medium">Interview-style</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">{codingProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div className="h-2 bg-blue-500 rounded-full" style={{ width: `${codingProgress}%` }}></div>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Build strong problem-solving skills through topic-wise coding challenges designed for real interview scenarios.
            </p>
            <Link to="/learn-practice/coding">
              <Button
                style={{ backgroundColor: '#f97316' }}
                className="w-full text-white font-medium transition-all duration-200 hover:shadow-md hover:scale-[1.02] cursor-pointer"
              >
                Continue Coding {"->"}
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* SQL Practice Card */}
        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-1 transition-all duration-300 group">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">SQL Practice</CardTitle>
            <p className="text-gray-600 dark:text-gray-300 font-medium">Database Skill</p>
            <div className="flex gap-2 mt-2">
              <span className="px-2 py-1 text-xs bg-teal-50 dark:bg-teal-900 text-teal-800 dark:text-teal-200 rounded-full font-medium">Querying</span>
              <span className="px-2 py-1 text-xs bg-amber-50 dark:bg-amber-900 text-amber-800 dark:text-amber-200 rounded-full font-medium">Optimization</span>
              <span className="px-2 py-1 text-xs bg-emerald-50 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 rounded-full font-medium">Data Modeling</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">{sqlProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div className="h-2 bg-green-500 rounded-full" style={{ width: `${sqlProgress}%` }}></div>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Practice SQL on real database tables with schema guidance and correctness-based evaluation.
            </p>
            <Link to="/learn-practice/sql">
              <Button
                style={{ background: 'linear-gradient(90deg,#ffffff 0%,#c7e2ff 50%,#ffffff 100%)', color: '#0b4da8' }}
                className="w-full border border-blue-200 font-medium transition-all duration-200 hover:shadow-md hover:scale-[1.02] cursor-pointer"
              >
                Continue SQL {"->"}
              </Button>
            </Link>
          </CardContent>
        </Card>
        
        {/* Mock Interview Card */}
        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 hover:-translate-y-1 transition-all duration-300 group">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Mock Interview</CardTitle>
            <p className="text-gray-600 dark:text-gray-300 font-medium">Live Interview</p>
            <div className="flex gap-2 mt-2 flex-wrap">
              <span className="px-2 py-1 text-xs bg-blue-50 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full font-medium">Timed</span>
              <span className="px-2 py-1 text-xs bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-full font-medium">Voice</span>
              <span className="px-2 py-1 text-xs bg-indigo-50 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full font-medium">Face-to-face</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                <span className="text-sm font-bold text-gray-900 dark:text-white">0%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div className="h-2 bg-indigo-500 rounded-full" style={{ width: `0%` }}></div>
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Timed, realistic voice and face-to-face interview sessions with live feedback and a post-session report.
            </p>

            

            <Link to="/learn-practice/mock-interview">
              <Button
                style={{ backgroundColor: '#16a34a' }}
                className="w-full text-white font-medium transition-all duration-200 hover:shadow-md hover:scale-[1.02] cursor-pointer"
              >
                Start Mock Interview
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default LearnPracticeTab
