"use client";

import React, { useState } from 'react'
import CreateInterviewForm from '@/forms/CreateInterviewForm'
import AptitudeInterviewForm from '@/forms/AptitudeForm'
import CodingInterviewForm from '@/forms/CodingForm'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Mic, Code2, Brain, ChevronRight } from 'lucide-react'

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
    accentFrom: '#3b82f6',
    accentTo: '#6366f1',
    iconBg: 'rgba(59,130,246,0.10)',
  },
  {
    id: 'aptitude',
    title: 'Aptitude Interview',
    description: 'Logical reasoning, quantitative, and analytical aptitude tests with timed assessments.',
    icon: 'aptitude.png',
    lucideIcon: <Brain className="w-6 h-6" />,
    badge: 'Analytical',
    badgeColor: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    accentFrom: '#22c55e',
    accentTo: '#16a34a',
    iconBg: 'rgba(34,197,94,0.10)',
  },
]

/* ─── Back button shared ─── */
const BackButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <Button
    onClick={onClick}
    variant="outline"
    className="mb-5 h-9 px-4 rounded-xl text-xs font-semibold border-slate-200 dark:border-slate-700
      text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800
      hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-white
      transition-all duration-200 shadow-sm gap-2"
  >
    <ArrowLeft className="w-3.5 h-3.5" />
    Back to Interview Types
  </Button>
)

/* ─── Main component ─── */
const CreateInterviewTab = () => {
  const [selectedType, setSelectedType] = useState<string | null>(null)

  /* ── Form views ── */
  if (selectedType === 'live-voice') {
    return (
      <div className="w-full">
        <BackButton onClick={() => setSelectedType(null)} />
        <CreateInterviewForm interviewType="Live Voice Interview" />
      </div>
    )
  }

  if (selectedType === 'coding') {
    return (
      <div className="w-full">
        <BackButton onClick={() => setSelectedType(null)} />
        <CodingInterviewForm />
      </div>
    )
  }

  if (selectedType === 'aptitude') {
    return (
      <div className="w-full">
        <BackButton onClick={() => setSelectedType(null)} />
        <AptitudeInterviewForm />
      </div>
    )
  }

  /* ── Selection view ── */
  return (
    <div className="w-full space-y-6 pb-6">

      {/* Page header */}
      <div className="space-y-1">
        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
          Create Interview
        </h1>
        <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
          Choose the format of the assessment you want to setup.
        </p>
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-100 dark:bg-slate-800" />

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {interviewTypes.map((type) => (
          <div
            key={type.id}
            className="group relative flex flex-col bg-white dark:bg-slate-800
              border border-slate-200 dark:border-slate-700 rounded-2xl
              shadow-sm hover:shadow-lg hover:-translate-y-1
              transition-all duration-300 overflow-hidden cursor-pointer"
            onClick={() => setSelectedType(type.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedType(type.id)}
          >
            {/* Gradient top accent on hover */}
            <div
              className="absolute inset-x-0 top-0 h-[3px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: `linear-gradient(90deg, ${type.accentFrom}, ${type.accentTo})` }}
            />

            <div className="p-6 flex flex-col flex-1 gap-4">

              {/* Icon + badge row */}
              <div className="flex items-start justify-between">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center
                    group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300"
                  style={{ backgroundColor: type.iconBg }}
                >
                  <img
                    src={`/images/${encodeURIComponent(type.icon)}`}
                    alt={type.title}
                    className="w-8 h-8 object-contain"
                    onError={(e) => {
                      /* fallback to lucide icon if image missing */
                      const el = e.target as HTMLImageElement
                      el.style.display = 'none'
                    }}
                  />
                  <span
                    className="hidden"
                    style={{ color: type.accentFrom }}
                    aria-hidden
                  >
                    {type.lucideIcon}
                  </span>
                </div>
                <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full ${type.badgeColor}`}>
                  {type.badge}
                </span>
              </div>

              {/* Text */}
              <div className="flex-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5
                  group-hover:text-[#9333ea] dark:group-hover:text-[#a855f7] transition-colors">
                  {type.title}
                </h3>
                <p className="text-sm text-slate-400 dark:text-slate-500 leading-relaxed">
                  {type.description}
                </p>
              </div>

              {/* CTA */}
              <button
                className="w-full flex items-center justify-center gap-2 h-10 rounded-xl
                  text-sm font-semibold border transition-all duration-300
                  border-slate-200 dark:border-slate-600
                  text-slate-700 dark:text-slate-200
                  bg-slate-50 dark:bg-slate-700/50
                  group-hover:border-[#9333ea] group-hover:bg-[#9333ea] group-hover:text-white
                  dark:group-hover:border-[#9333ea] dark:group-hover:bg-[#9333ea] dark:group-hover:text-white
                  shadow-sm"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedType(type.id)
                }}
              >
                Select Format
                <ChevronRight className="w-4 h-4 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom hint */}
      <p className="text-xs text-center text-slate-300 dark:text-slate-600 font-medium">
        You can configure all assessment details after selecting a format.
      </p>
    </div>
  )
}

export default CreateInterviewTab
