"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Code2, Database, Mic, ArrowRight } from "lucide-react";
import { apiFetch, fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from "@/lib/api";
import { problemsData } from "@/lib/problems-data";

const LearnPractice = () => {
  const [codingProgress, setCodingProgress] = useState(0)
  const [sqlProgress, setSqlProgress] = useState(0)

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const submissions = await fetchCurrentUserProblemSubmissions()
        if (!submissions || !submissions.length) {
          setCodingProgress(0)
          setSqlProgress(0)
          return
        }

        const solvedProblems = new Set<string>()
        submissions.forEach((submission: any) => {
          const key = `${submission.problemType}-${submission.topic}-${submission.problemId}`
          solvedProblems.add(key)
        })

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

        let codingSolved = 0
        codingTopics.forEach(topic => {
          const topicProblems = problemsData[topic] || []
          topicProblems.forEach(problem => {
            if (solvedProblems.has(`coding-${topic}-${problem.id}`)) codingSolved++
          })
        })

        let sqlSolved = 0
        sqlTopics.forEach(topic => {
          const topicProblems = problemsData[topic] || []
          topicProblems.forEach(problem => {
            if (solvedProblems.has(`sql-${topic}-${problem.id}`)) sqlSolved++
          })
        })

        setCodingProgress(totalCodingProblems > 0 ? Math.round((codingSolved / totalCodingProblems) * 100) : 0)
        setSqlProgress(totalSqlProblems > 0 ? Math.round((sqlSolved / totalSqlProblems) * 100) : 0)
      } catch (error) {
        console.error('Error fetching progress:', error)
      }
    }
    fetchProgress()
  }, [])

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Learn & Practice</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-2xl">Enhance your technical capabilities through structured, interactive practice environments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Coding Practice Card */}
        <Card className="group relative bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden flex flex-col h-full">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Code2 className="w-6 h-6" />
            </div>
            <CardTitle className="text-xl font-bold">Coding Practice</CardTitle>
            <div className="flex gap-2 mt-2">
              {['Algorithms', 'DS', 'Interview'].map(tag => (
                <span key={tag} className="px-2 py-0.5 text-[10px] font-bold bg-gray-100 dark:bg-gray-800 rounded uppercase tracking-wider">{tag}</span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col pt-0 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Progress</span>
                <span className="text-xl font-bold">{codingProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                <div className="h-full bg-orange-500 transition-all duration-1000" style={{ width: `${codingProgress}%` }} />
              </div>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">Build strong problem-solving skills through topic-wise coding challenges.</p>
            <Link to="/learn-practice/coding" className="mt-auto">
              <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl h-12 group/btn">
                Continue Coding
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* SQL Practice Card */}
        <Card className="group relative bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden flex flex-col h-full">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Database className="w-6 h-6" />
            </div>
            <CardTitle className="text-xl font-bold">SQL Practice</CardTitle>
            <div className="flex gap-2 mt-2">
              {['Querying', 'Optimization', 'Data'].map(tag => (
                <span key={tag} className="px-2 py-0.5 text-[10px] font-bold bg-gray-100 dark:bg-gray-800 rounded uppercase tracking-wider">{tag}</span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col pt-0 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Progress</span>
                <span className="text-xl font-bold">{sqlProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                <div className="h-full bg-blue-600 transition-all duration-1000" style={{ width: `${sqlProgress}%` }} />
              </div>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">Practice SQL on real database tables with schema guidance and evaluation.</p>
            <Link to="/learn-practice/sql" className="mt-auto">
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl h-12 group/btn">
                Continue SQL
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Mock Interview Card */}
        <Card className="group relative bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden flex flex-col h-full">
          <CardHeader className="pb-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Mic className="w-6 h-6" />
            </div>
            <CardTitle className="text-xl font-bold">Mock Interview</CardTitle>
            <div className="flex gap-2 mt-2">
              {['Timed', 'Voice', 'AI-Powered'].map(tag => (
                <span key={tag} className="px-2 py-0.5 text-[10px] font-bold bg-gray-100 dark:bg-gray-800 rounded uppercase tracking-wider">{tag}</span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col pt-0 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Status</span>
                <span className="text-xl font-bold text-emerald-600">Ready</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                <div className="h-full bg-emerald-500 w-full opacity-30" />
              </div>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">Timed, realistic AI interview sessions with live feedback and reports.</p>
            <Link to="/learn-practice/mock-interview" className="mt-auto">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl h-12 group/btn">
                Start Mock Session
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default LearnPractice;
