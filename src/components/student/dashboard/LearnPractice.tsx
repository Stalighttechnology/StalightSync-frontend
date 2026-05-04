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
      case 'Easy': return 'bg-emerald-50 text-emerald-700 border border-emerald-100'
      case 'Medium': return 'bg-amber-50 text-amber-700 border border-amber-100'
      case 'Hard': return 'bg-rose-50 text-rose-700 border border-rose-100'
      default: return 'bg-[#F5F6FA] text-[#6B7280] border border-[#E5E7EB]'
    }
  }

  return (
    <div className="w-full min-h-screen bg-[#F5F6FA] font-sans selection:bg-[#6C3EF4]/20 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8 pb-10">
        
        {/* ================= HEADER SECTION ================= */}
        <div className="bg-[#FFFFFF] rounded-2xl p-8 sm:p-10 border border-[#E5E7EB] shadow-sm flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
          
          <div className="flex-1 w-full">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937] tracking-tight mb-2">
              Coding Practice
            </h1>
            <p className="text-[#6B7280] text-base font-medium mb-6">
              Master algorithms and data structures through structured practice.
            </p>

            <div className="max-w-xl bg-[#F5F6FA] p-5 rounded-xl border border-[#E5E7EB]">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-[#1F2937] uppercase tracking-wider">
                  Overall Progress
                </span>
                <span className="text-lg font-bold text-[#6C3EF4]">
                  {overallProgress}%
                </span>
              </div>
              <div className="w-full bg-[#E5E7EB] rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-full bg-[#6C3EF4] rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="flex gap-4 w-full lg:w-auto">
            <div className="flex-1 lg:flex-none min-w-[140px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
              <p className="text-3xl font-extrabold text-[#1F2937] mb-1">{totalSolved}</p>
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider text-center">Problems Solved</p>
            </div>
            <div className="flex-1 lg:flex-none min-w-[140px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
              <p className="text-3xl font-extrabold text-[#1F2937] mb-1">{totalProblems}</p>
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider text-center">Total Problems</p>
            </div>
          </div>
        </div>

        {/* ================= TOPICS GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {codingTopics.map((topic, index) => {
            const percentage = Math.round((topic.solved / topic.total) * 100)
            const isCompleted = percentage === 100
            const isStarted = topic.solved > 0

            return (
              <Card
                key={index}
                className="group bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden"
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
                  <p className="text-sm text-[#6B7280] font-medium leading-relaxed">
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

                    <div className="w-full bg-[#F5F6FA] rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          isCompleted ? 'bg-emerald-500' : 'bg-[#6C3EF4]'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>

                  <Button
                    onClick={() => handlePracticeClick(topic.name)}
                    className="w-full py-5 rounded-xl font-semibold !text-white hover:!text-white active:!text-white focus:!text-white bg-[#6C3EF4] hover:bg-[#5A32D6] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4] focus:ring-offset-2 transition-all shadow-sm"
                  >
                    {isCompleted ? 'Review Problems' : isStarted ? 'Continue Practice' : 'Start Practice'}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* ================= FOOTER ================= */}
        <div className="bg-[#FFFFFF] rounded-2xl p-8 border border-[#E5E7EB] text-center shadow-sm mt-4">
          <h3 className="text-lg font-bold text-[#1F2937] mb-2">Practice Guidelines</h3>
          <p className="text-[#6B7280] text-sm font-medium max-w-2xl mx-auto">
            Focus on understanding core concepts before moving to complex problems. Regular practice builds strong algorithmic thinking skills.
          </p>
        </div>

      </div>
    </div>
  )
}

export default LearnPracticeSection
