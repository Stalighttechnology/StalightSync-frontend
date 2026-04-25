'use client'

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { problemsData } from '@/lib/problems-data'
import { Code2, Database, Mic, ArrowRight, Sparkles } from 'lucide-react'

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
    <div className="w-full flex flex-col gap-8 pb-10 xl:pb-0 overflow-auto md:overflow-y-hidden font-sans antialiased">
      
      {/* Header Section */}
      <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 w-fit text-sm font-semibold tracking-wide border border-blue-100 dark:border-blue-800/50">
          <span>Skill Development</span>
        </div>
    
        <p className="text-gray-500 dark:text-gray-400 text-lg font-medium max-w-2xl leading-relaxed">
          Enhance your technical capabilities through structured, interactive practice environments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Coding Practice Card */}
        <Card className="group relative bg-white dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 ease-out overflow-hidden rounded-2xl flex flex-col h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-transparent dark:from-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <CardHeader className="pb-4 relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="p-3 bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-xl group-hover:scale-110 transition-transform duration-500 ease-out shadow-inner">
                <Code2 className="w-6 h-6 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Coding Practice</CardTitle>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">Core Skill</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Algorithms', 'Data Structures', 'Interview-style'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] uppercase tracking-wider bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-md font-bold border border-gray-200 dark:border-gray-700">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow relative z-10">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Progress</span>
                <span className="text-lg font-black text-gray-900 dark:text-white tabular-nums">{codingProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 shadow-inner overflow-hidden">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)] transition-all duration-1000 ease-out" 
                  style={{ width: `${codingProgress}%` }} 
                />
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-8 flex-grow">
              Build strong problem-solving skills through topic-wise coding challenges designed for real interview scenarios.
            </p>
            <Link to="/learn-practice/coding" className="mt-auto">
              <Button
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold tracking-wide rounded-xl h-12 shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all duration-300 group/btn"
              >
                Continue Coding 
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* SQL Practice Card */}
        <Card className="group relative bg-white dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 ease-out overflow-hidden rounded-2xl flex flex-col h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <CardHeader className="pb-4 relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="p-3 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl group-hover:scale-110 transition-transform duration-500 ease-out shadow-inner">
                <Database className="w-6 h-6 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">SQL Practice</CardTitle>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">Database Skill</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Querying', 'Optimization', 'Data Modeling'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] uppercase tracking-wider bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-md font-bold border border-gray-200 dark:border-gray-700">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow relative z-10">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Progress</span>
                <span className="text-lg font-black text-gray-900 dark:text-white tabular-nums">{sqlProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 shadow-inner overflow-hidden">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.4)] transition-all duration-1000 ease-out" 
                  style={{ width: `${sqlProgress}%` }} 
                />
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-8 flex-grow">
              Practice SQL on real database tables with schema guidance and correctness-based evaluation.
            </p>
            <Link to="/learn-practice/sql" className="mt-auto">
              <Button
                variant="outline"
                className="w-full bg-white dark:bg-gray-900 border-2 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 font-bold tracking-wide rounded-xl h-12 transition-all duration-300 group/btn"
              >
                Continue SQL
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>
        
        {/* Mock Interview Card */}
        <Card className="group relative bg-white dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 ease-out overflow-hidden rounded-2xl flex flex-col h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <CardHeader className="pb-4 relative z-10">
            <div className="flex justify-between items-start mb-2">
              <div className="p-3 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl group-hover:scale-110 transition-transform duration-500 ease-out shadow-inner">
                <Mic className="w-6 h-6 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Mock Interview</CardTitle>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase tracking-wider">Live Interview</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Timed', 'Voice', 'Face-to-face'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] uppercase tracking-wider bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-md font-bold border border-gray-200 dark:border-gray-700">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow relative z-10">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Sessions</span>
                <span className="text-lg font-black text-gray-900 dark:text-white tabular-nums">Ready</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 shadow-inner overflow-hidden">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 w-full opacity-30" 
                />
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-8 flex-grow">
              Timed, realistic voice and face-to-face interview sessions with live feedback and a post-session report.
            </p>
            <Link to="/learn-practice/mock-interview" className="mt-auto">
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold tracking-wide rounded-xl h-12 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all duration-300 group/btn"
              >
                Start Mock Interview
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}

export default LearnPracticeTab