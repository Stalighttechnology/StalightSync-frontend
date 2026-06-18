import React, { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, CheckCircle2, XCircle, MinusCircle, ChevronLeft, ChevronRight, Code2 } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { AssessmentResult } from '../shared/assessment-types'

interface Question {
  id: string
  question: string
  options: string[]
  candidate_answer: string
  correct_answer: string
  result: 'correct' | 'wrong' | 'unanswered'
}

interface CodingQuestion {
  id: string
  problem_title?: string
  problem_statement: string
  candidate_code: string
  language_used: string
  execution_result: string
  test_cases_passed: string
}

interface DetailsData {
  candidate?: { name: string; organization: string }
  job?: { id: number; title: string }
  interview?: { id: number; name: string; type: string }
  score?: number
  percentage?: number
  correct_answers?: number
  wrong_answers?: number
  unanswered_questions?: number
  questions?: Question[]
  coding_questions?: CodingQuestion[]
}

export function AssessmentResultModal({ 
  result, 
  open, 
  onOpenChange,
  onShortlist,
  isShortlisting 
}: { 
  result: AssessmentResult | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onShortlist?: (id: string) => void
  isShortlisting?: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<DetailsData | null>(null)
  const [codingPage, setCodingPage] = useState(0)
  const [aptitudePage, setAptitudePage] = useState(0)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (open && result) {
      setLoading(true)
      setData(null)
      setCodingPage(0)
      setAptitudePage(0)
      setErrorMsg(null)
      
      console.log({
        student_id: result.student_id,
        interview_id: result.interview_id,
      });

      if (!result.student_id || !result.interview_id) {
        setLoading(false)
        setErrorMsg("This assessment is missing valid student or interview information.")
        return
      }

      let endpoint = '/company/assessment-results/details/'
      if (window.location.pathname.includes('/batch-admin/')) {
        endpoint = '/batch-admin/assessment-results/details/'
      } else if (window.location.pathname.includes('/admin/')) {
        endpoint = '/admin/assessment-results/details/'
      }

      apiFetch(`${endpoint}?student_id=${result.student_id}&interview_id=${result.interview_id}`)
        .then(res => {
          if (!res.ok) throw new Error("Failed to fetch assessment details")
          return res.json()
        })
        .then(json => {
          const isCoding = result.interview_type?.toLowerCase().includes("coding") || result.type?.toLowerCase().includes("coding")
          const qs = Array.isArray(json.questions) ? json.questions : (typeof json.questions === 'string' ? JSON.parse(json.questions || '[]') : [])
          const subs = json.submissions || {}
          
          const subsList = Array.isArray(subs) ? subs : Object.values(subs)
          
          if (isCoding) {
            const coding_questions = subsList.length > 0
              ? subsList.map((sub: any, i: number) => ({
                  id: String(sub.problemId || i),
                  problem_title: sub.problem_title,
                  problem_statement: sub.problem_statement,
                  candidate_code: sub.code || sub.submitted_code,
                  language_used: sub.language,
                  execution_result: sub.execution_result,
                  test_cases_passed: sub.passed_test_cases != null && sub.total_test_cases != null ? `${sub.passed_test_cases}/${sub.total_test_cases}` : undefined,
                }))
              : qs
                  .filter((q: any, i: number) => {
                     const qId = q.id || q.questionId || q.question_id || String(i)
                     return Array.isArray(subs) ? subs.some((s:any)=>s.problemId===qId) : (!!subs[qId] || !!subs[qId.replace('question-','')])
                  })
                  .map((q: any, i: number) => {
                    const qId = q.id || q.questionId || q.question_id || String(i)
                    const sub = (Array.isArray(subs) ? subs.find((s:any)=>s.problemId===qId) : (subs[qId] || subs[qId.replace('question-','')])) || {}
                    return {
                      id: String(qId),
                      problem_title: q.title || `Problem ${i + 1}`,
                      problem_statement: q.description || q.question || q.title || `Problem Statement ${i + 1}`,
                      candidate_code: sub.code || sub.submitted_code,
                      language_used: sub.language,
                      execution_result: sub.execution_result || sub.status,
                      test_cases_passed: sub.passed_test_cases != null && sub.total_test_cases != null ? `${sub.passed_test_cases}/${sub.total_test_cases}` : undefined,
                    }
                  })
            setData({ 
              candidate: json.candidate,
              job: json.job,
              interview: json.interview,
              coding_questions, 
              score: json.totalScore != null ? json.totalScore : (result.score || 0) 
            })
          } else {
            let correct = 0, wrong = 0, unanswered = 0
            
            const mappedQuestions = subsList.length > 0 && subsList.some((s:any) => s.question_text || s.student_answer)
              ? subsList.map((sub: any, i: number) => {
                  let resultStatus: 'correct' | 'wrong' | 'unanswered' = 'unanswered'
                  const candidateAnswer = sub.student_answer || sub.code || sub.submitted_code || sub.answer || sub.candidate_answer || ''
                  
                  if (candidateAnswer) {
                    if (sub.status?.toLowerCase() === 'correct' || sub.is_correct) {
                      resultStatus = 'correct'
                      correct++
                    } else {
                      resultStatus = 'wrong'
                      wrong++
                    }
                  } else {
                    unanswered++
                  }

                  return {
                    id: String(sub.problemId || i),
                    question: sub.question_text || `Question ${i + 1}`,
                    options: sub.options || [],
                    candidate_answer: candidateAnswer,
                    correct_answer: sub.correct_answer || '',
                    result: resultStatus
                  }
                })
              : qs
                  .filter((q: any, i: number) => {
                     const qId = q.id || q.questionId || q.question_id || String(i)
                     return Array.isArray(subs) ? subs.some((s:any)=>s.problemId===qId) : (!!subs[qId] || !!subs[qId.replace('question-','')])
                  })
                  .map((q: any, i: number) => {
                    const qId = q.id || q.questionId || q.question_id || String(i)
                    const sub = (Array.isArray(subs) ? subs.find((s:any)=>s.problemId===qId) : (subs[qId] || subs[qId.replace('question-','')])) || {}
                    const candidateAnswer = sub.code || sub.submitted_code || sub.answer || sub.candidate_answer || ''
                    const correctAnswer = q.correctAnswer || q.correct_answer || ''
                    let resultStatus: 'correct' | 'wrong' | 'unanswered' = 'unanswered'
                    
                    if (candidateAnswer) {
                      if (sub.status?.toLowerCase() === 'correct' || (correctAnswer && candidateAnswer.toString().toLowerCase() === correctAnswer.toString().toLowerCase())) {
                        resultStatus = 'correct'
                        correct++
                      } else {
                        resultStatus = 'wrong'
                        wrong++
                      }
                    } else {
                      unanswered++
                    }

                    return {
                      id: String(qId),
                      question: q.question || q.title || `Question ${i + 1}`,
                      options: q.options || q.choices || [],
                      candidate_answer: candidateAnswer,
                      correct_answer: correctAnswer,
                      result: resultStatus
                    }
                  })

            const mappedData = {
              candidate: json.candidate,
              job: json.job,
              interview: json.interview,
              score: json.totalScore != null ? json.totalScore : (result.score || 0),
              percentage: json.totalScore != null ? json.totalScore : (result.score || 0),
              correct_answers: correct,
              wrong_answers: wrong,
              unanswered_questions: unanswered,
              questions: mappedQuestions
            }
            setData(mappedData)
          }
          setLoading(false)
        })
        .catch(err => {
          console.error(err)
          setErrorMsg("Failed to load assessment details.")
          setLoading(false)
        })
    }
  }, [open, result])

  if (!result) return null

  const renderAptitude = () => {
    if (!data?.questions?.length) return (
      <div className="text-center py-20 text-gray-500">
        <p>No assessment submission available.</p>
      </div>
    )
    const q = data.questions[aptitudePage]
    const total = data.questions.length

    return (
      <div className="space-y-3 w-full">
        {/* Question Display */}
        <div className="w-full">
           <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Question {aptitudePage + 1} of {total}</h3>
           <p className="text-sm font-medium text-gray-900 dark:text-white whitespace-pre-wrap mb-4">{q.question}</p>

           {q.options && q.options.length > 0 && (
             <div className="mb-4">
               <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Options</h4>
               <ul className="space-y-1">
                 {q.options.map((opt: string, idx: number) => {
                   const isSelected = q.candidate_answer === opt;
                   const isCorrect = q.correct_answer === opt;
                   return (
                     <li key={idx} className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 py-1.5">
                       {isSelected ? (
                         <div className="w-4 h-4 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                           <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                         </div>
                       ) : (
                         <div className="w-4 h-4 rounded-full border border-gray-400 shrink-0"></div>
                       )}
                       <span className={`${isCorrect ? 'font-semibold text-emerald-600 dark:text-emerald-400' : ''}`}>
                         {String.fromCharCode(65 + idx)}. {opt}
                       </span>
                     </li>
                   )
                 })}
               </ul>
             </div>
           )}

           <div className="flex flex-col gap-2 text-sm">
             <div className="flex gap-2">
               <span className="font-semibold text-gray-600 dark:text-gray-400">Selected Answer:</span>
               <span className={`font-medium ${q.result === 'correct' ? 'text-emerald-600 dark:text-emerald-400' : q.result === 'wrong' ? 'text-red-600 dark:text-red-400' : 'text-gray-500'}`}>
                 {q.candidate_answer || '—'}
               </span>
             </div>
             <div className="flex gap-2">
               <span className="font-semibold text-gray-600 dark:text-gray-400">Correct Answer:</span>
               <span className="font-medium text-gray-900 dark:text-gray-100">{q.correct_answer || '—'}</span>
             </div>
             <div className="mt-1">
               {q.result === 'correct' && <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100"><CheckCircle2 className="w-3 h-3 mr-1"/> Correct</Badge>}
               {q.result === 'wrong' && <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1"/> Incorrect</Badge>}
               {q.result === 'unanswered' && <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100"><MinusCircle className="w-3 h-3 mr-1"/> Unanswered</Badge>}
             </div>
           </div>
        </div>
      </div>
    )
  }

  const renderCoding = () => {
    if (!data?.coding_questions?.length) return (
      <div className="text-center py-20 text-gray-500">
        <p>No assessment submission available.</p>
      </div>
    )
    const q = data.coding_questions[codingPage]
    const total = data.coding_questions.length
    
    return (
      <div className="space-y-3 w-full">
        <div className="w-full">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{q.problem_title || `Problem ${codingPage + 1} of ${total}`}</h3>
          
          <div className="mb-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Problem Statement</h4>
            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{q.problem_statement}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-6 mb-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-600 dark:text-gray-400">Language:</span>
              <Badge variant="outline" className="bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/20 dark:text-violet-300 dark:border-violet-800">{q.language_used || '—'}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-600 dark:text-gray-400">Execution Result:</span>
              <span className={`font-medium ${q.execution_result?.toLowerCase().includes('success') ? 'text-emerald-600' : 'text-amber-600'}`}>{q.execution_result || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-600 dark:text-gray-400">Passed Test Cases:</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">{q.test_cases_passed || '—'}</span>
            </div>
          </div>

          <div className="w-full">
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Submitted Code</h4>
            <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg text-sm font-mono max-h-[40vh] overflow-auto w-full border border-gray-800 shadow-inner">
              <code>{q.candidate_code || 'No submission available'}</code>
            </pre>
          </div>
        </div>
      </div>
    )
  }

  const isCoding = result?.interview_type?.toLowerCase().includes("coding") || result?.type?.toLowerCase().includes("coding")
  const totalQuestions = isCoding ? (data?.coding_questions?.length || 0) : (data?.questions?.length || 0)
  const currentPage = isCoding ? codingPage : aptitudePage
  const setPage = isCoding ? setCodingPage : setAptitudePage

  const scoreVal = data?.score != null ? data.score : (result?.score || 0);
  const scoreColor = scoreVal >= 75 ? 'text-emerald-600 dark:text-emerald-400' : scoreVal >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl w-[92vw] h-[85vh] p-0 gap-0 overflow-hidden bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 flex flex-col shadow-2xl rounded-2xl">
        <DialogHeader className="px-8 py-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-20 shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex flex-col space-y-1 w-full">
              <div className="flex justify-between items-start">
                <div>
                  <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                    {data?.candidate?.name || result.student_name}
                  </DialogTitle>
                  <div className="flex items-center gap-2 mt-1.5 text-sm text-gray-600 dark:text-gray-400">
                    {(data?.candidate?.organization || result.organization_name) && <span className="font-medium text-gray-700 dark:text-gray-300">{data?.candidate?.organization || result.organization_name}</span>}
                    {(data?.candidate?.organization || result.organization_name) && <span>•</span>}
                    <span className="font-medium">{data?.job?.title || result.job_name || '—'}</span>
                    <span>•</span>
                    <span>{data?.interview?.name || result.interview_name || result.type || 'Assessment'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bold ${scoreColor}`}>
                    {scoreVal != null ? `${scoreVal}% Score` : 'No Score'}
                  </p>
                </div>
              </div>
              {totalQuestions > 0 && (
                <div className="mt-4 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <span>Question {currentPage + 1} of {totalQuestions}</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-violet-600 transition-all" style={{ width: `${((currentPage + 1) / totalQuestions) * 100}%` }}></div>
                  </div>
                </div>
              )}
            </div>
            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 ml-6 shrink-0">
              <XCircle className="w-6 h-6" />
            </Button>
          </div>
        </DialogHeader>
        <ScrollArea className="flex-1 px-8 pt-4 pb-6 min-h-0 bg-white dark:bg-gray-900">
          <div className="w-full">
            {errorMsg && (
              <div className="p-4 mb-4 text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
                {errorMsg}
              </div>
            )}
            
            {!errorMsg && loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                <Loader2 className="h-8 w-8 animate-spin text-violet-500 mb-4" />
                <p className="text-sm">Loading detailed results...</p>
              </div>
            ) : (
              <>
                <div>
                  {(result.interview_type?.toLowerCase().includes("coding") || result.type?.toLowerCase().includes("coding")) ? (
                    renderCoding()
                  ) : (
                    renderAptitude()
                  )}
                </div>


              </>
            )}
          </div>
        </ScrollArea>

        {totalQuestions > 0 && (
          <div className="px-8 py-2 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-between items-center shrink-0 z-20 w-full h-14">
            <div className="flex items-center gap-6">
              <Button variant="ghost" size="icon" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={currentPage === 0} className="rounded-full w-8 h-8 text-gray-500 hover:text-gray-900 dark:hover:text-white">
                <ChevronLeft className="w-5 h-5"/>
              </Button>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400 tracking-wide">Question {currentPage + 1} of {totalQuestions}</span>
              <Button variant="ghost" size="icon" onClick={() => setPage(p => Math.min(totalQuestions - 1, p + 1))} disabled={currentPage === totalQuestions - 1} className="rounded-full w-8 h-8 text-gray-500 hover:text-gray-900 dark:hover:text-white">
                <ChevronRight className="w-5 h-5"/>
              </Button>
            </div>
            
            {window.location.pathname.includes('/company/') && (
              <div className="flex items-center">
                {result.shortlisted ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800">
                    <CheckCircle2 className="w-4 h-4" /> Shortlisted
                  </span>
                ) : (
                  <Button
                    onClick={() => onShortlist?.(result.id)}
                    disabled={isShortlisting}
                    className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-sm h-9"
                    size="sm"
                  >
                    {isShortlisting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    Shortlist Candidate
                  </Button>
                )}
              </div>
            )}
          </div>
        )}


      </DialogContent>
    </Dialog>
  )
}
