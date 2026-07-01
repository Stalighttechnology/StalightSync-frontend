"use client";

import React, { useState } from 'react'
import CreateInterviewForm from '@/forms/CreateInterviewForm'
import AptitudeInterviewForm from '@/forms/AptitudeForm'
import CodingInterviewForm from '@/forms/CodingForm'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Mic, Code2, Brain, ChevronRight, Info } from 'lucide-react'

/* ─── Interview type definitions ─── */
interface InterviewType {
  id: 'live-voice' | 'coding' | 'aptitude'
  title: string
  description: string
  icon: string
  lucideIcon: React.ReactNode
  badge: string
  badgeColor: string
  accentFrom: string
  accentTo: string
  iconBg: string
}

const interviewTypes: InterviewType[] = [
  {
    id: 'live-voice',
    title: 'Live Voice Interview',
    description: 'Interactive voice-based technical interviews with real-time AI feedback and dynamic question generation.',
    icon: 'Live Voice Interview.png',
    lucideIcon: <Mic className="w-6 h-6" />,
    badge: 'AI Powered',
    badgeColor: 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300',
    accentFrom: '#9333ea',
    accentTo: '#a855f7',
    iconBg: 'rgba(147,51,234,0.10)',
  },
  {
    id: 'coding',
    title: 'Coding Interview',
    description: 'Programming challenges, data structures, and algorithmic assessments with live code execution.',
    icon: 'Coding Interview.png',
    lucideIcon: <Code2 className="w-6 h-6" />,
    badge: 'Technical',
    badgeColor: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    accentFrom: '#9333ea',
    accentTo: '#a855f7',
    iconBg: 'rgba(147,51,234,0.10)',
  },
  {
    id: 'aptitude',
    title: 'Aptitude Interview',
    description: 'Logical reasoning, quantitative, and analytical aptitude tests with timed assessments.',
    icon: 'aptitude.png',
    lucideIcon: <Brain className="w-6 h-6" />,
    badge: 'Analytical',
    badgeColor: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    accentFrom: '#9333ea',
    accentTo: '#a855f7',
    iconBg: 'rgba(147,51,234,0.10)',
  },
]

/* ─── Back button shared ─── */
const BackButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <div className="flex justify-end mb-6">
    <Button
      onClick={onClick}
      variant="outline"
      className="h-10 px-5 rounded-xl text-[13px] font-bold border-purple-200 dark:border-purple-800/40
        text-purple-700 dark:text-purple-300 bg-purple-50/50 dark:bg-purple-900/20
        hover:bg-purple-600 dark:hover:bg-purple-500 hover:text-white dark:hover:text-white
        hover:border-purple-600 hover:shadow-md hover:-translate-x-1 transition-all duration-300 shadow-sm gap-2"
    >
      <ArrowLeft className="w-4 h-4" />
      Back to Formats
    </Button>
  </div>
)

/* ─── Main component ─── */
const CreateInterviewTab = () => {
  const [selectedType, setSelectedType] = useState<string | null>(null)

  /* ── Form views ── */
  if (selectedType === 'live-voice') {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <BackButton onClick={() => setSelectedType(null)} />
        <CreateInterviewForm interviewType="Live Voice Interview" />
      </div>
    )
  }

  if (selectedType === 'coding') {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <BackButton onClick={() => setSelectedType(null)} />
        <CodingInterviewForm />
      </div>
    )
  }

  if (selectedType === 'aptitude') {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <BackButton onClick={() => setSelectedType(null)} />
        <AptitudeInterviewForm />
      </div>
    )
  }

  /* ── Selection view ── */
  return (
    <div className="w-full space-y-6 pb-8 animate-in fade-in duration-500">
      {/* Page header */}
      <div className="space-y-2 mb-2">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Create Interview
        </h1>
        <p className="text-base text-slate-500 dark:text-slate-400 font-medium max-w-2xl">
          Choose the format of the assessment you want to setup.
        </p>
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-200/60 dark:bg-slate-800/60 w-full" />

      {/* Cards grid */}
      <div className="flex flex-wrap justify-center gap-6 pt-2 w-full mx-auto">
        {interviewTypes.map((type) => (
          <div
            key={type.id}
            className="group relative flex flex-col bg-white dark:bg-slate-800/80
              border-2 border-slate-100 dark:border-slate-800/60 rounded-[1.5rem]
              shadow-sm hover:shadow-xl hover:-translate-y-1.5
              hover:border-purple-200/60 dark:hover:border-purple-900/30
              transition-all duration-300 overflow-hidden cursor-pointer
              w-full sm:w-[340px] lg:w-[320px] xl:w-[340px] flex-shrink-0"
            onClick={() => setSelectedType(type.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedType(type.id)}
          >
            {/* Gradient top accent on hover */}
            <div
              className="absolute inset-x-0 top-0 h-1.5 opacity-100 transition-opacity duration-300"
              style={{ background: `linear-gradient(90deg, ${type.accentFrom}, ${type.accentTo})` }}
            />

            <div className="p-7 flex flex-col items-center text-center flex-1 gap-6">
              {/* Icon row */}
              <div className="flex justify-center">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center
                    group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 shadow-sm"
                  style={{ backgroundColor: type.iconBg, color: type.accentFrom }}
                >
                  {type.lucideIcon}
                </div>
              </div>

              {/* Text */}
              <div className="flex-1 mt-1">
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2.5 tracking-tight group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {type.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                  {type.description}
                </p>
              </div>

              {/* CTA */}
              <button
                className="w-full flex items-center justify-center gap-2 h-12 rounded-xl
                  text-sm font-bold transition-all duration-300
                  border-2 border-purple-600 dark:border-purple-600
                  text-white dark:text-white
                  bg-purple-600 dark:bg-purple-600
                  hover:bg-purple-700 hover:border-purple-700
                  dark:hover:bg-purple-700 dark:hover:border-purple-700
                  shadow-sm hover:shadow-md mt-2"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedType(type.id)
                }}
              >
                Select Format
                <ChevronRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom hint */}
      <div className="pt-8 max-w-md xl:max-w-none mx-auto">
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100/50 dark:border-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-semibold shadow-xs">
          <Info className="w-5 h-5 flex-shrink-0 text-purple-600 dark:text-purple-400" />
          <p className="leading-snug">
            You can configure all assessment details (such as timings, duration, and test questions) after selecting a format.
          </p>
        </div>
      </div>
    </div>
  )
}

export default CreateInterviewTab
