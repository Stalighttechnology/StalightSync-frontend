"use client";

import React, { useState } from 'react'
import CreateInterviewForm from '@/forms/CreateInterviewForm'
import AptitudeInterviewForm from '@/forms/AptitudeForm'
import CodingInterviewForm from '@/forms/CodingForm'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Mic, Code2, Brain, ArrowRight, CheckCircle2, Clock, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react'

/* ─── Interview type definitions ─── */
interface InterviewType {
  id: 'live-voice' | 'coding' | 'aptitude'
  title: string
  description: string
  lucideIcon: React.ReactNode
  badge: string
  highlights: string[]
  meta: string
}

const interviewTypes: InterviewType[] = [
  {
    id: 'live-voice',
    title: 'Live Voice Interview',
    description: 'Interactive voice-based technical interviews with real-time AI feedback and dynamic question generation.',
    lucideIcon: <Mic className="w-5 h-5" />,
    badge: 'AI Powered',
    highlights: [
      'Real-time voice conversation',
      'Dynamic follow-up questions',
      'Instant AI rubric & transcript',
    ],
    meta: 'Conversational · Auto-evaluated',
  },
  {
    id: 'coding',
    title: 'Coding Interview',
    description: 'Programming challenges, data structures, and algorithmic assessments with live code execution.',
    lucideIcon: <Code2 className="w-5 h-5" />,
    badge: 'Technical',
    highlights: [
      'Multi-language code editor',
      'Automated test-case runner',
      'Visible & hidden test cases',
    ],
    meta: 'Live IDE · Test-case graded',
  },
  {
    id: 'aptitude',
    title: 'Aptitude Interview',
    description: 'Logical reasoning, quantitative, and analytical aptitude tests with timed assessments.',
    lucideIcon: <Brain className="w-5 h-5" />,
    badge: 'Analytical',
    highlights: [
      'Timed MCQ question sets',
      'Quantitative & logical banks',
      'Instant score breakdown',
    ],
    meta: 'Timed MCQ · Auto-scored',
  },
]

/* ─── Main component ─── */
const CreateInterviewTab = () => {
  const [selectedType, setSelectedType] = useState<string | null>(null)

  /* ── Form views ── */
  if (selectedType === 'live-voice') {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <CreateInterviewForm interviewType="Live Voice Interview" onBack={() => setSelectedType(null)} />
      </div>
    )
  }

  if (selectedType === 'coding') {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <CodingInterviewForm onBack={() => setSelectedType(null)} />
      </div>
    )
  }

  if (selectedType === 'aptitude') {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <AptitudeInterviewForm onBack={() => setSelectedType(null)} />
      </div>
    )
  }

  /* ── Selection view ── */
  return (
    <div className="w-full space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Create Interview
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Choose the format of the assessment you want to set up.
        </p>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {interviewTypes.map((type) => (
          <Card
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedType(type.id)}
            className="group rounded-xl border border-border bg-card shadow-sm hover:border-primary/40 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col"
          >
            <CardContent className="p-6 flex flex-col flex-1 justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-200">
                    {type.lucideIcon}
                  </div>
                  <Badge variant="secondary" className="text-xs font-medium">
                    {type.badge}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-foreground tracking-tight group-hover:text-primary transition-colors">
                    {type.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {type.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border/60 space-y-2">
                  {type.highlights.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{type.meta}</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-between rounded-xl font-semibold border-border group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors duration-200"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedType(type.id)
                  }}
                >
                  <span>Select Format</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Setup workflow strip */}
      <Card className="rounded-xl border border-border bg-card shadow-sm">
        <CardContent className="p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="flex items-start gap-3 pt-1 md:pt-0">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">1. Configure Details</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Set title, duration, difficulty, and assessment questions after choosing a format.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 md:pt-0 md:pl-5">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">2. Proctoring &amp; Rules</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Built-in tab monitoring, camera checks, and attempt limits keep assessments fair.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-4 md:pt-0 md:pl-5">
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">3. Assign to Students</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Publish directly to batches or assign to selected students from Assign Interview.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CreateInterviewTab
