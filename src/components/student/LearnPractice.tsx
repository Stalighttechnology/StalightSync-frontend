'use client'

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { problemsData } from '@/lib/problems-data'
import { sqlSections } from '@/lib/sql-data'
import { Code2, Database, Mic, ArrowRight } from 'lucide-react'

const LearnPracticePage = () => {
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
        
        const totalCodingProblems = codingTopics.reduce((sum, topic) => 
          sum + (problemsData[topic]?.length || 0), 0)
        
        const totalSqlProblems = sqlSections.reduce(
          (sum, section) => sum + section.problems.length,
          0
        )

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
        sqlSections.forEach(section => {
          section.problems.forEach(problem => {
            const key = `sql-${section.id}-${problem.id}`
            if (solvedProblems.has(key)) {
              sqlSolved++
            }
          })
        })

        setCodingProgress(totalCodingProblems > 0 ? parseFloat(((codingSolved / totalCodingProblems) * 100).toFixed(1)) : 0)
        setSqlProgress(totalSqlProblems > 0 ? parseFloat(((sqlSolved / totalSqlProblems) * 100).toFixed(1)) : 0)
      } catch (error) {
        console.error('Error fetching progress:', error)
        setCodingProgress(0)
        setSqlProgress(0)
      }
    }

    fetchProgress()
  }, [])

  return (
    <div className="w-full min-h-screen bg-[#FFFFFF] flex flex-col gap-8 py-12 px-4 sm:px-6 lg:px-8 font-sans antialiased max-w-7xl mx-auto selection:bg-[#6C3EF4]/20">
      
      {/* ================= Header Section ================= */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        <div className="flex flex-col gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFFFF] text-[#6C3EF4] w-fit text-xs font-bold tracking-wide border border-[#E5E7EB] shadow-sm">
            <span>Skill Development</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937] tracking-tight">
            Learn & Practice
          </h1>
          <p className="text-[#6B7280] text-base font-medium max-w-2xl leading-relaxed">
            Enhance your technical capabilities through structured, interactive practice environments.
          </p>
        </div>

        <Link to="/dashboard">
          <Button 
            variant="outline" 
            className="rounded-xl px-5 py-2.5 bg-[#FFFFFF] border-[#E5E7EB] text-[#6B7280] hover:bg-[#F9FAFB] hover:border-[#D1D5DB] hover:text-[#1F2937] transition-all shadow-sm flex items-center gap-2"
          >
            Go to Dashboard
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ================= Coding Practice Card ================= */}
        <Card className="group bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm hover:shadow-[0_12px_40px_rgb(0,0,0,0.08)] hover:border-[#D1D5DB] hover:-translate-y-1.5 transition-all duration-400 ease-out rounded-2xl flex flex-col h-full min-h-[420px]">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#FFFFFF] text-[#6C3EF4] rounded-xl group-hover:scale-105 transition-transform duration-400 ease-out border border-[#E5E7EB] shadow-sm">
                <Code2 className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold text-[#1F2937] tracking-tight">Coding Practice</CardTitle>
            <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wider mt-1">Core Skill</p>
            <div className="flex flex-wrap gap-2 mt-5">
              {['Algorithms', 'Data Structures', 'Interview-style'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] font-bold tracking-wide bg-[#F9FAFB] text-[#6B7280] rounded-md border border-[#E5E7EB]">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow pt-5 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Progress</span>
                <span className="text-xl font-bold text-[#1F2937] tabular-nums">{codingProgress}%</span>
              </div>
              <div className="w-full bg-[#F3F4F6] rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-[#6C3EF4] transition-all duration-1000 ease-out" 
                  style={{ width: `${codingProgress}%` }} 
                />
              </div>
            </div>
            <p className="text-[#6B7280] text-sm font-medium leading-relaxed mb-8 flex-grow">
              Build strong problem-solving skills through topic-wise coding challenges designed for real interview scenarios.
            </p>
            <Link to="/learn-practice/coding" className="mt-auto block">
              <Button
                className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6] active:bg-[#4b22cb] !text-white hover:!text-white active:!text-white focus:outline-none focus:ring-2 focus:ring-[#6C3EF4] focus:ring-offset-2 font-bold tracking-wide rounded-xl h-12 shadow-sm transition-all duration-300 group/btn flex items-center justify-center"
              >
                Continue Coding 
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* ================= SQL Practice Card ================= */}
        <Card className="group bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm hover:shadow-[0_12px_40px_rgb(0,0,0,0.08)] hover:border-[#D1D5DB] hover:-translate-y-1.5 transition-all duration-400 ease-out rounded-2xl flex flex-col h-full min-h-[420px]">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#FFFFFF] text-[#6C3EF4] rounded-xl group-hover:scale-105 transition-transform duration-400 ease-out border border-[#E5E7EB] shadow-sm">
                <Database className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold text-[#1F2937] tracking-tight">SQL Practice</CardTitle>
            <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wider mt-1">Database Skill</p>
            <div className="flex flex-wrap gap-2 mt-5">
              {['Querying', 'Optimization', 'Data Modeling'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] font-bold tracking-wide bg-[#F9FAFB] text-[#6B7280] rounded-md border border-[#E5E7EB]">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow pt-5 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Progress</span>
                <span className="text-xl font-bold text-[#1F2937] tabular-nums">{sqlProgress}%</span>
              </div>
              <div className="w-full bg-[#F3F4F6] rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-[#6C3EF4] transition-all duration-1000 ease-out" 
                  style={{ width: `${sqlProgress}%` }} 
                />
              </div>
            </div>
            <p className="text-[#6B7280] text-sm font-medium leading-relaxed mb-8 flex-grow">
              Practice SQL on real database tables with schema guidance and correctness-based evaluation.
            </p>
            <Link to="/learn-practice/sql" className="mt-auto block">
              <Button
                className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6] active:bg-[#4b22cb] !text-white hover:!text-white active:!text-white focus:outline-none focus:ring-2 focus:ring-[#6C3EF4] focus:ring-offset-2 font-bold tracking-wide rounded-xl h-12 shadow-sm transition-all duration-300 group/btn flex items-center justify-center"
              >
                Continue SQL
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>
        
        {/* ================= Mock Interview Card ================= */}
        <Card className="group bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm hover:shadow-[0_12px_40px_rgb(0,0,0,0.08)] hover:border-[#D1D5DB] hover:-translate-y-1.5 transition-all duration-400 ease-out rounded-2xl flex flex-col h-full min-h-[420px]">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-[#FFFFFF] text-[#6C3EF4] rounded-xl group-hover:scale-105 transition-transform duration-400 ease-out border border-[#E5E7EB] shadow-sm">
                <Mic className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold text-[#1F2937] tracking-tight">Mock Interview</CardTitle>
            <p className="text-[#6B7280] text-xs font-semibold uppercase tracking-wider mt-1">Live Interview</p>
            <div className="flex flex-wrap gap-2 mt-5">
              {['Timed', 'Voice', 'Face-to-face'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] font-bold tracking-wide bg-[#F9FAFB] text-[#6B7280] rounded-md border border-[#E5E7EB]">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow pt-5 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Sessions</span>
                <span className="text-lg font-bold text-[#1F2937] tabular-nums">Ready</span>
              </div>
              <div className="w-full bg-[#F3F4F6] rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-[#6C3EF4] w-full opacity-30" 
                />
              </div>
            </div>
            <p className="text-[#6B7280] text-sm font-medium leading-relaxed mb-8 flex-grow">
              Timed, realistic voice and face-to-face interview sessions with live feedback and a post-session report.
            </p>
            <Link to="/learn-practice/mock-interview" className="mt-auto block">
              <Button
                className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6] active:bg-[#4b22cb] !text-white hover:!text-white active:!text-white focus:outline-none focus:ring-2 focus:ring-[#6C3EF4] focus:ring-offset-2 font-bold tracking-wide rounded-xl h-12 shadow-sm transition-all duration-300 group/btn flex items-center justify-center"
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

export default LearnPracticePage
