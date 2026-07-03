'use client'

import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions } from '@/lib/api'
import { problemsData } from '@/lib/problems-data'
import { ChevronLeft, Code2, Target, CheckCircle2, Activity } from 'lucide-react'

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
          const problemType = submission.problem_type || submission.problemType
          const rawTopic = submission.topic || submission.topic_name || submission.problem_topic || submission.problemTopic || ''
          const topicSlug = String(rawTopic).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const problemId = submission.problem_id || submission.problemId
          
          if (problemType === 'coding') {
            const key = `coding-${topicSlug}-${problemId}`
            solvedProblems.add(key)
            if (problemId) {
              solvedProblems.add(String(problemId))
            }
          }
        })

        const topicsWithSolved = initialCodingTopics.map(topic => {
          const topicSlug = topic.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const topicProblems = problemsData[topicSlug] || []
          let solved = 0
          topicProblems.forEach(problem => {
            const key = `coding-${topicSlug}-${problem.id}`
            if (solvedProblems.has(key) || solvedProblems.has(String(problem.id))) {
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
      case 'Easy': return 'bg-[#FFFFFF] text-emerald-600 border border-emerald-200'
      case 'Medium': return 'bg-[#FFFFFF] text-amber-600 border border-amber-200'
      case 'Hard': return 'bg-[#FFFFFF] text-rose-600 border border-rose-200'
      default: return 'bg-[#FFFFFF] text-[#6B7280] border border-[#E5E7EB]'
    }
  }

  return (
    <div className="w-full min-h-screen bg-[#FFFFFF] font-sans selection:bg-[#9333ea]/20 py-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        
        <div className="flex justify-end mb-4">
          <Link to="/learn-practice">
            <Button 
              variant="outline" 
              className="rounded-xl px-5 py-2.5 bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm hover:shadow-md font-semibold group"
            >
              <ChevronLeft className="w-4 h-4 mr-1.5 text-slate-400 group-hover:text-slate-600 transition-colors" />
              Back to Menu
            </Button>
          </Link>
        </div>

        {/* ================= HEADER ================= */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#9333ea]/[0.05] via-white to-purple-50/40 rounded-2xl p-6 sm:p-8 md:p-10 border border-purple-100/60 shadow-sm mb-8 md:mb-12 flex flex-col lg:flex-row gap-6 md:gap-8 items-start lg:items-center justify-between">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#9333ea]/[0.04] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-purple-400/[0.04] rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative flex-1 w-full space-y-5 md:space-y-7">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#9333ea]/10 rounded-xl">
                  <Code2 className="w-6 h-6 text-[#9333ea]" />
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Coding Practice
                </h1>
              </div>
              <p className="text-slate-500 text-base font-medium ml-[52px]">
                Master algorithms and data structures through structured practice.
              </p>
            </div>

            {/* Main Progress Bar inside Header */}
            <div className="max-w-2xl bg-white/80 backdrop-blur-sm p-6 rounded-xl border border-white shadow-sm ml-0 sm:ml-[52px]">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#9333ea]" />
                  <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                    Overall Progress
                  </span>
                </div>
                <span className="text-xl font-black text-[#9333ea]">
                  {overallProgress}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-[#9333ea] rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(147,51,234,0.3)]"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="flex gap-6 sm:gap-8 bg-white/80 backdrop-blur-sm border border-white shadow-sm rounded-2xl p-6 ml-0 lg:ml-auto">
            <div className="flex flex-col items-center justify-center min-w-[70px]">
              <p className="text-3xl sm:text-4xl font-black text-slate-900">{totalSolved}</p>
              <p className="text-[10px] sm:text-xs font-bold text-emerald-600 uppercase tracking-widest mt-1">Solved</p>
            </div>
            
            <div className="w-px bg-slate-200" />
            
            <div className="flex flex-col items-center justify-center min-w-[70px]">
              <p className="text-3xl sm:text-4xl font-black text-slate-900">{totalProblems}</p>
              <p className="text-[10px] sm:text-xs font-bold text-[#9333ea] uppercase tracking-widest mt-1">Total</p>
            </div>
          </div>
        </div>

        {/* ================= TOPICS GRID ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">

          {codingTopics.map((topic, index) => {
            const percentage = topic.total > 0 ? Math.round((topic.solved / topic.total) * 100) : 0
            const isCompleted = percentage === 100
            const isStarted = topic.solved > 0

            return (
              <Card
                key={index}
                className="group bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-[#D1D5DB] hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden"
              >
                {/* HEADER */}
                <CardHeader className="flex-grow p-6">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <CardTitle className="text-lg font-bold text-[#1F2937] leading-tight group-hover:text-[#9333ea] transition-colors">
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
                      <span className="text-2xl font-bold text-[#1F2937]">
                        {percentage}%
                      </span>
                      <span className="text-sm font-semibold text-[#6B7280]">
                        {topic.solved} / {topic.total}
                      </span>
                    </div>

                    <div className="w-full bg-[#F5F6FA] rounded-full h-1.5 overflow-hidden border border-[#E5E7EB]">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          isCompleted ? 'bg-emerald-500' : 'bg-[#9333ea]'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  <Button
                    onClick={() => handlePracticeClick(topic.name)}
                    className="w-full py-4 md:py-5 lg:py-6 rounded-xl font-bold text-white bg-[#9333ea] hover:bg-[#9147e0] active:bg-[#7e22ce] focus:outline-none focus:ring-2 focus:ring-[#9333ea] focus:ring-offset-2 transition-all shadow-sm text-sm md:text-base"
                  >
                    {isCompleted ? 'Review Problems' : isStarted ? 'Continue Practice' : 'Start Practice'}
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

export default CodingPracticePage
