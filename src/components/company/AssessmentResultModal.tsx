import React, { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, CheckCircle2, XCircle, MinusCircle, ChevronLeft, ChevronRight, Download, Play, Pause, AlertCircle, FileText, Activity, Clock } from 'lucide-react'
import html2pdf from 'html2pdf.js'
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
  ai_session?: {
    id: number;
    recording_url?: string;
    transcript_url?: string;
    evaluation_url?: string;
    final_report_url?: string;
    session_status?: string;
    started_at?: string;
    ended_at?: string;
  }
}

// ─── Normalize answer for comparison: strip letter prefix, trim, lowercase ─────
function normalizeAnswer(val: string): string {
  if (!val) return ''
  // Handle "A. some text", "A) some text", "A some text" → strip leading letter
  return val.replace(/^[A-Za-z][.)]\s*/, '').trim().toLowerCase()
}

// ─── Determine if an option matches the candidate/correct answer ───────────────
// Handles: exact text match, letter match (A/B/C/D), normalized text match
function optionMatches(opt: string, answer: string, idx: number): boolean {
  if (!answer) return false
  const letter = String.fromCharCode(65 + idx) // A, B, C, D…
  const ans = answer.trim()
  // Direct letter match e.g. candidate_answer = "A"
  if (ans.toUpperCase() === letter) return true
  // Direct full text match
  if (ans === opt) return true
  // Normalized text match (strip leading letter prefix from both)
  if (normalizeAnswer(ans) === normalizeAnswer(opt)) return true
  return false
}

// ─── Build a self-contained HTML string from data (no Tailwind needed) ────────
// A4 usable width at 96dpi scale=2 → keep content at 650px with 32px side padding
function buildPdfHtml(
  data: DetailsData,
  result: AssessmentResult,
  scoreVal: number,
  isCompany: boolean
): string {
  const date = new Date().toLocaleDateString()

  // ── aptitude question rows
  const aptitudeRows = (data.questions || []).map((q, i) => {
    const resultColor =
      q.result === 'correct' ? '#16a34a' : q.result === 'wrong' ? '#dc2626' : '#6b7280'
    const resultLabel =
      q.result === 'correct' ? '&#10003; Correct' : q.result === 'wrong' ? '&#10007; Incorrect' : 'Unanswered'
    const resultBg =
      q.result === 'correct' ? '#dcfce7' : q.result === 'wrong' ? '#fee2e2' : '#f3f4f6'

    const optionItems = (q.options || []).map((opt, idx) => {
      const isSelected = optionMatches(opt, q.candidate_answer, idx)
      const isCorrect  = optionMatches(opt, q.correct_answer, idx)

      const dotBg      = isSelected ? '#7c3aed' : '#fff'
      const dotBorder  = isSelected ? '#7c3aed' : '#d1d5db'
      const labelColor = isCorrect ? '#16a34a' : isSelected ? '#dc2626' : '#374151'
      const labelWeight = (isCorrect || isSelected) ? '700' : '400'

      const badge = isCorrect && isSelected
        ? ' <span style="font-size:10px;font-weight:700;color:#16a34a;margin-left:6px;">(Correct Answer)</span>'
        : isCorrect
        ? ' <span style="font-size:10px;font-weight:700;color:#16a34a;margin-left:6px;">(Correct Answer)</span>'
        : isSelected
        ? ' <span style="font-size:10px;font-weight:700;color:#dc2626;margin-left:6px;">(Your Answer)</span>'
        : ''

      return `<tr>
        <td style="padding:5px 8px 5px 0;width:22px;vertical-align:middle;">
          <span style="display:inline-block;width:14px;height:14px;border-radius:50%;
            border:2px solid ${dotBorder};background:${dotBg};vertical-align:middle;
            position:relative;">
            ${isSelected ? '<span style="display:block;width:5px;height:5px;border-radius:50%;background:#fff;margin:2.5px auto;"></span>' : ''}
          </span>
        </td>
        <td style="padding:5px 0;font-size:13px;color:${labelColor};font-weight:${labelWeight};vertical-align:middle;">
          ${String.fromCharCode(65 + idx)}. ${opt}${badge}
        </td>
      </tr>`
    }).join('')

    return `
      <div style="border:1px solid #e5e7eb;border-radius:10px;padding:18px 20px;margin-bottom:16px;background:#fff;page-break-inside:avoid;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:10px;">
          <tr>
            <td style="vertical-align:middle;">
              <span style="background:#ede9fe;color:#6d28d9;font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;">Question ${i + 1}</span>
            </td>
            <td style="text-align:right;vertical-align:middle;">
              <span style="background:${resultBg};color:${resultColor};font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;">${resultLabel}</span>
            </td>
          </tr>
        </table>
        <p style="font-size:13px;font-weight:600;color:#111827;white-space:pre-wrap;margin:0 0 12px;line-height:1.5;">${q.question}</p>
        ${q.options?.length ? `
          <div style="background:#f9fafb;border:1px solid #f0f0f0;border-radius:8px;padding:10px 14px;margin-bottom:10px;">
            <table style="width:100%;border-collapse:collapse;">${optionItems}</table>
          </div>` : ''}
        <p style="font-size:12px;color:#6b7280;margin:0;">
          <span style="font-weight:700;">Correct Answer:</span>
          <span style="color:#111827;font-weight:600;margin-left:6px;">${q.correct_answer || '—'}</span>
        </p>
      </div>`
  }).join('')

  // ── coding question rows
  const codingRows = (data.coding_questions || []).map((q, i) => {
    const execColor = q.execution_result?.toLowerCase().includes('success') ? '#16a34a' : '#d97706'
    const execBg    = q.execution_result?.toLowerCase().includes('success') ? '#dcfce7' : '#fef3c7'

    return `
      <div style="border:1px solid #e5e7eb;border-radius:10px;padding:18px 20px;margin-bottom:16px;background:#fff;page-break-inside:avoid;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">
          <tr>
            <td style="vertical-align:middle;">
              <span style="background:#ede9fe;color:#6d28d9;font-size:11px;font-weight:700;padding:3px 10px;border-radius:999px;">${q.problem_title || `Problem ${i + 1}`}</span>
            </td>
            <td style="text-align:right;vertical-align:middle;">
              <span style="background:#f3f4f6;color:#374151;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;margin-right:6px;">${q.language_used || 'N/A'}</span>
              <span style="background:${execBg};color:${execColor};font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;">${q.execution_result || 'N/A'}</span>
            </td>
          </tr>
        </table>

        <p style="font-size:11px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 6px;">Problem Statement</p>
        <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin-bottom:14px;">
          <p style="font-size:13px;color:#1f2937;white-space:pre-wrap;margin:0;line-height:1.5;">${q.problem_statement}</p>
        </div>

        <p style="font-size:11px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 4px;">Test Cases Passed</p>
        <p style="font-size:14px;font-weight:700;color:#111827;margin:0 0 14px;">${q.test_cases_passed || '—'}</p>

        <p style="font-size:11px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 6px;">Submitted Code</p>
        <pre style="background:#1e1e1e;color:#d4d4d4;padding:14px;border-radius:8px;font-size:11px;font-family:Courier New,monospace;white-space:pre-wrap;word-break:break-all;margin:0;line-height:1.5;">${(q.candidate_code || '/* No submission */').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</pre>
      </div>`
  }).join('')

  const scoreColor = scoreVal >= 75 ? '#16a34a' : scoreVal >= 50 ? '#d97706' : '#dc2626'

  const jobRow = isCompany
    ? `<tr><td style="font-size:13px;color:#6b7280;font-weight:600;padding:3px 12px 3px 0;white-space:nowrap;">Job Title</td>
        <td style="font-size:13px;color:#1f2937;font-weight:500;padding:3px 0;">${data?.job?.title || result?.job_name || 'N/A'}</td></tr>`
    : ''

  const hasScoreBreakdown = data.correct_answers != null

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    *{box-sizing:border-box;}
    body{font-family:Arial,Helvetica,sans-serif;margin:0;padding:0;background:#fff;color:#111827;}
  </style>
</head>
<body style="width:714px;padding:32px;background:#fff;">

  <!-- ── Header ── -->
  <div style="border-bottom:3px solid #7c3aed;padding-bottom:20px;margin-bottom:28px;">
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
      <tr>
        <td style="vertical-align:top;">
          <h1 style="font-size:26px;font-weight:900;color:#111827;margin:0 0 3px;">Assessment Report</h1>
          <p style="font-size:10px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:0.1em;margin:0;">Official Candidate Record</p>
        </td>
        <td style="text-align:right;vertical-align:top;white-space:nowrap;">
          <p style="font-size:11px;color:#6b7280;font-weight:500;margin:0 0 2px;">Generated On</p>
          <p style="font-size:12px;font-weight:700;color:#111827;margin:0;">${date}</p>
        </td>
      </tr>
    </table>

    <table style="width:100%;border-collapse:collapse;">
      <tr>
        <td style="width:50%;padding-right:10px;vertical-align:top;">
          <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:14px;">
            <p style="font-size:10px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 10px;">Candidate Details</p>
            <table style="border-collapse:collapse;">
              <tr><td style="font-size:13px;color:#6b7280;font-weight:600;padding:3px 12px 3px 0;white-space:nowrap;">Name</td>
                  <td style="font-size:13px;color:#111827;font-weight:700;padding:3px 0;">${data?.candidate?.name || result?.student_name || 'N/A'}</td></tr>
              <tr><td style="font-size:13px;color:#6b7280;font-weight:600;padding:3px 12px 3px 0;white-space:nowrap;">Organization</td>
                  <td style="font-size:13px;color:#1f2937;font-weight:500;padding:3px 0;">${data?.candidate?.organization || result?.organization_name || 'N/A'}</td></tr>
              ${jobRow}
            </table>
          </div>
        </td>
        <td style="width:50%;padding-left:10px;vertical-align:top;">
          <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:14px;">
            <p style="font-size:10px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 10px;">Assessment Details</p>
            <table style="border-collapse:collapse;">
              <tr><td style="font-size:13px;color:#6b7280;font-weight:600;padding:3px 12px 3px 0;white-space:nowrap;">Interview</td>
                  <td style="font-size:13px;color:#111827;font-weight:700;padding:3px 0;">${data?.interview?.name || result?.interview_name || result?.type || 'Assessment'}</td></tr>
              <tr><td style="font-size:13px;color:#6b7280;font-weight:600;padding:3px 12px 3px 0;white-space:nowrap;">Type</td>
                  <td style="font-size:13px;color:#1f2937;font-weight:500;padding:3px 0;text-transform:capitalize;">${result?.interview_type || result?.type || 'Standard'}</td></tr>
              <tr><td style="font-size:13px;color:#6b7280;font-weight:600;padding:3px 12px 3px 0;white-space:nowrap;">Status</td>
                  <td style="font-size:13px;font-weight:700;padding:3px 0;color:${result?.shortlisted ? '#16a34a' : '#374151'};">${result?.shortlisted ? 'Shortlisted' : 'Evaluated'}</td></tr>
            </table>
          </div>
        </td>
      </tr>
    </table>
  </div>

  <!-- ── Score Banner ── -->
  <div style="background:#f5f3ff;border:1px solid #ddd6fe;border-radius:12px;padding:20px 24px;margin-bottom:32px;">
    <table style="width:100%;border-collapse:collapse;">
      <tr>
        <td style="vertical-align:middle;">
          <p style="font-size:15px;font-weight:800;color:#3b0764;margin:0 0 3px;">Overall Performance</p>
          <p style="font-size:12px;color:#7c3aed;font-weight:500;margin:0;">Final calculated assessment score</p>
        </td>
        <td style="text-align:right;vertical-align:middle;white-space:nowrap;">
          ${hasScoreBreakdown ? `
          <span style="display:inline-block;text-align:center;margin-right:24px;">
            <p style="font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 3px;">Correct</p>
            <p style="font-size:20px;font-weight:900;color:#16a34a;margin:0;">${data.correct_answers}</p>
          </span>
          <span style="display:inline-block;text-align:center;margin-right:24px;">
            <p style="font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 3px;">Wrong</p>
            <p style="font-size:20px;font-weight:900;color:#dc2626;margin:0;">${data.wrong_answers ?? '—'}</p>
          </span>
          <span style="display:inline-block;border-left:2px solid #ddd6fe;padding-left:20px;text-align:center;">` : `<span style="display:inline-block;text-align:center;">`}
            <p style="font-size:10px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 3px;">Total Score</p>
            <p style="font-size:38px;font-weight:900;color:${scoreColor};margin:0;">${scoreVal != null ? `${scoreVal}%` : '—'}</p>
          </span>
        </td>
      </tr>
    </table>
  </div>

  <!-- ── Detailed Responses ── -->
  <div>
    <h2 style="font-size:17px;font-weight:800;color:#111827;border-bottom:1px solid #e5e7eb;padding-bottom:8px;margin:0 0 20px;">Detailed Responses</h2>
    ${aptitudeRows}
    ${codingRows}
    ${!aptitudeRows && !codingRows ? '<p style="color:#6b7280;font-size:14px;">No submission data available.</p>' : ''}
  </div>

  <!-- ── Footer ── -->
  <div style="margin-top:40px;padding-top:16px;border-top:1px solid #e5e7eb;text-align:center;">
    <p style="font-size:10px;font-weight:700;color:#9ca3af;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 3px;">Confidential Assessment Report</p>
    <p style="font-size:10px;color:#9ca3af;margin:0;">Generated automatically by the assessment system</p>
  </div>

</body>
</html>`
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
  const [isExporting, setIsExporting] = useState(false)
  const [transcriptData, setTranscriptData] = useState<any[] | null>(null)
  const [evaluationData, setEvaluationData] = useState<any[] | null>(null)
  const [reportData, setReportData] = useState<any | null>(null)

  const handleExportPDF = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (loading || !data || !result) return

    setIsExporting(true)
    try {
      const isCompany = window.location.pathname.includes('/company/')
      const scoreVal = data?.score != null ? data.score : (result?.score || 0)
      const htmlString = buildPdfHtml(data, result, scoreVal, isCompany)

      // Create an off-screen iframe to render the full HTML with inline styles
      const iframe = document.createElement('iframe')
      // Width must match body width (714px) so layout doesn't reflow
      iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:714px;height:1px;border:none;visibility:hidden;'
      document.body.appendChild(iframe)

      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
      if (!iframeDoc) throw new Error('Could not access iframe document')

      iframeDoc.open()
      iframeDoc.write(htmlString)
      iframeDoc.close()

      // Wait for iframe to fully render (fonts + layout)
      await new Promise(resolve => setTimeout(resolve, 400))

      const opt = {
        margin: [6, 0, 6, 0] as [number, number, number, number],
        filename: `${data?.candidate?.name || result?.student_name || 'Candidate'}_Assessment_Report.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          windowWidth: 714,
          scrollY: 0
        },
        jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
      }

      await html2pdf().set(opt).from(iframeDoc.body).save()
      document.body.removeChild(iframe)
    } catch (err) {
      console.error('Failed to export PDF', err)
    } finally {
      setIsExporting(false)
    }
  }

  useEffect(() => {
    if (open && result) {
      setLoading(true)
      setData(null)
      setCodingPage(0)
      setAptitudePage(0)
      setErrorMsg(null)
      setTranscriptData(null)
      setEvaluationData(null)
      setReportData(null)

      if (!result.student_id || !result.interview_id) {
        setLoading(false)
        setErrorMsg('This assessment is missing valid student or interview information.')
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
          if (!res.ok) throw new Error('Failed to fetch assessment details')
          return res.json()
        })
        .then(json => {
          const isCoding =
            result.interview_type?.toLowerCase().includes('coding') ||
            result.type?.toLowerCase().includes('coding')
          const qs = Array.isArray(json.questions)
            ? json.questions
            : typeof json.questions === 'string'
            ? JSON.parse(json.questions || '[]')
            : []
          const subs = json.submissions || {}
          const subsList = Array.isArray(subs) ? subs : Object.values(subs)

          if (isCoding) {
            const coding_questions =
              subsList.length > 0
                ? subsList.map((sub: any, i: number) => ({
                    id: String(sub.problemId || i),
                    problem_title: sub.problem_title,
                    problem_statement: sub.problem_statement,
                    candidate_code: sub.code || sub.submitted_code,
                    language_used: sub.language,
                    execution_result: sub.execution_result,
                    test_cases_passed:
                      sub.passed_test_cases != null && sub.total_test_cases != null
                        ? `${sub.passed_test_cases}/${sub.total_test_cases}`
                        : undefined
                  }))
                : qs
                    .filter((q: any, i: number) => {
                      const qId = q.id || q.questionId || q.question_id || String(i)
                      return Array.isArray(subs)
                        ? subs.some((s: any) => s.problemId === qId)
                        : !!subs[qId] || !!subs[qId.replace('question-', '')]
                    })
                    .map((q: any, i: number) => {
                      const qId = q.id || q.questionId || q.question_id || String(i)
                      const sub =
                        (Array.isArray(subs)
                          ? subs.find((s: any) => s.problemId === qId)
                          : subs[qId] || subs[qId.replace('question-', '')]) || {}
                      return {
                        id: String(qId),
                        problem_title: q.title || `Problem ${i + 1}`,
                        problem_statement: q.description || q.question || q.title || `Problem Statement ${i + 1}`,
                        candidate_code: sub.code || sub.submitted_code,
                        language_used: sub.language,
                        execution_result: sub.execution_result || sub.status,
                        test_cases_passed:
                          sub.passed_test_cases != null && sub.total_test_cases != null
                            ? `${sub.passed_test_cases}/${sub.total_test_cases}`
                            : undefined
                      }
                    })
            setData({
              candidate: json.candidate,
              job: json.job,
              interview: json.interview,
              coding_questions,
              score: json.totalScore != null ? json.totalScore : result.score || 0,
              ai_session: json.ai_session
            })
          } else {
            let correct = 0, wrong = 0, unanswered = 0

            const mappedQuestions =
              subsList.length > 0 && subsList.some((s: any) => s.question_text || s.student_answer)
                ? subsList.map((sub: any, i: number) => {
                    let resultStatus: 'correct' | 'wrong' | 'unanswered' = 'unanswered'
                    const candidateAnswer =
                      sub.student_answer || sub.code || sub.submitted_code || sub.answer || sub.candidate_answer || ''
                    if (candidateAnswer) {
                      if (sub.status?.toLowerCase() === 'correct' || sub.is_correct) {
                        resultStatus = 'correct'; correct++
                      } else {
                        resultStatus = 'wrong'; wrong++
                      }
                    } else { unanswered++ }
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
                      return Array.isArray(subs)
                        ? subs.some((s: any) => s.problemId === qId)
                        : !!subs[qId] || !!subs[qId.replace('question-', '')]
                    })
                    .map((q: any, i: number) => {
                      const qId = q.id || q.questionId || q.question_id || String(i)
                      const sub =
                        (Array.isArray(subs)
                          ? subs.find((s: any) => s.problemId === qId)
                          : subs[qId] || subs[qId.replace('question-', '')]) || {}
                      const candidateAnswer =
                        sub.code || sub.submitted_code || sub.answer || sub.candidate_answer || ''
                      const correctAnswer = q.correctAnswer || q.correct_answer || ''
                      let resultStatus: 'correct' | 'wrong' | 'unanswered' = 'unanswered'
                      if (candidateAnswer) {
                        if (
                          sub.status?.toLowerCase() === 'correct' ||
                          (correctAnswer && candidateAnswer.toString().toLowerCase() === correctAnswer.toString().toLowerCase())
                        ) {
                          resultStatus = 'correct'; correct++
                        } else {
                          resultStatus = 'wrong'; wrong++
                        }
                      } else { unanswered++ }
                      return {
                        id: String(qId),
                        question: q.question || q.title || `Question ${i + 1}`,
                        options: q.options || q.choices || [],
                        candidate_answer: candidateAnswer,
                        correct_answer: correctAnswer,
                        result: resultStatus
                      }
                    })

            setData({
              candidate: json.candidate,
              job: json.job,
              interview: json.interview,
              score: json.totalScore != null ? json.totalScore : result.score || 0,
              percentage: json.totalScore != null ? json.totalScore : result.score || 0,
              correct_answers: correct,
              wrong_answers: wrong,
              unanswered_questions: unanswered,
              questions: mappedQuestions,
              ai_session: json.ai_session
            })
          }
          
          if (json.ai_session) {
            if (json.ai_session.transcript_url) {
              fetch(json.ai_session.transcript_url).then(r => r.json()).then(setTranscriptData).catch(e => console.error('Failed to load transcript', e));
            }
            if (json.ai_session.evaluation_url) {
              fetch(json.ai_session.evaluation_url).then(r => r.json()).then(setEvaluationData).catch(e => console.error('Failed to load evaluation', e));
            }
            if (json.ai_session.final_report_url) {
              fetch(json.ai_session.final_report_url).then(r => r.json()).then(setReportData).catch(e => console.error('Failed to load report', e));
            }
          }
          
          setLoading(false)
        })
        .catch(err => {
          console.error(err)
          setErrorMsg('Failed to load assessment details.')
          setLoading(false)
        })
    }
  }, [open, result])

  if (!result) return null

  const renderAptitude = () => {
    if (!data?.questions?.length)
      return <div className="text-center py-20 text-gray-500"><p>No assessment submission available.</p></div>

    const q = data.questions[aptitudePage]
    const total = data.questions.length

    return (
      <div className="space-y-3 w-full">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          Question {aptitudePage + 1} of {total}
        </h3>
        <p className="text-sm font-medium text-gray-900 dark:text-white whitespace-pre-wrap mb-4">{q.question}</p>

        {q.options && q.options.length > 0 && (
          <div className="mb-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Options</h4>
            <ul className="space-y-1">
              {q.options.map((opt, idx) => {
                const isSelected = q.candidate_answer === opt
                const isCorrect = q.correct_answer === opt
                return (
                  <li key={idx} className="flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 py-1.5">
                    {isSelected ? (
                      <div className="w-4 h-4 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 bg-white rounded-full" />
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-gray-400 shrink-0" />
                    )}
                    <span className={isCorrect ? 'font-semibold text-emerald-600 dark:text-emerald-400' : ''}>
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
            {q.result === 'correct' && <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100"><CheckCircle2 className="w-3 h-3 mr-1" /> Correct</Badge>}
            {q.result === 'wrong' && <Badge className="bg-red-100 text-red-700 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" /> Incorrect</Badge>}
            {q.result === 'unanswered' && <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100"><MinusCircle className="w-3 h-3 mr-1" /> Unanswered</Badge>}
          </div>
        </div>
      </div>
    )
  }

  const renderCoding = () => {
    if (!data?.coding_questions?.length)
      return <div className="text-center py-20 text-gray-500"><p>No assessment submission available.</p></div>

    const q = data.coding_questions[codingPage]
    const total = data.coding_questions.length

    return (
      <div className="space-y-3 w-full">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          {q.problem_title || `Problem ${codingPage + 1} of ${total}`}
        </h3>
        <div className="mb-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Problem Statement</h4>
          <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{q.problem_statement}</p>
        </div>
        <div className="flex flex-wrap items-center gap-6 mb-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-600 dark:text-gray-400">Language:</span>
            <Badge variant="outline" className="bg-violet-50 text-violet-700 border-violet-200">{q.language_used || '—'}</Badge>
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
    )
  }

  const renderVoice = () => {
    if (!data?.ai_session)
      return <div className="text-center py-20 text-gray-500"><p>No AI Voice Interview session available.</p></div>

    const session = data.ai_session;
    return (
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-6 bg-gray-100 dark:bg-gray-800/60 p-1 h-auto rounded-xl w-full flex overflow-x-auto custom-scrollbar">
          <TabsTrigger value="overview" className="rounded-lg px-4 py-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm data-[state=active]:text-violet-600 dark:data-[state=active]:text-violet-400 flex-1 whitespace-nowrap">Overview</TabsTrigger>
          <TabsTrigger value="transcript" className="rounded-lg px-4 py-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm data-[state=active]:text-violet-600 dark:data-[state=active]:text-violet-400 flex-1 whitespace-nowrap">Transcript</TabsTrigger>
          <TabsTrigger value="recording" className="rounded-lg px-4 py-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm data-[state=active]:text-violet-600 dark:data-[state=active]:text-violet-400 flex-1 whitespace-nowrap">Recording</TabsTrigger>
          <TabsTrigger value="analysis" className="rounded-lg px-4 py-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm data-[state=active]:text-violet-600 dark:data-[state=active]:text-violet-400 flex-1 whitespace-nowrap">Question Analysis</TabsTrigger>
          <TabsTrigger value="feedback" className="rounded-lg px-4 py-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm data-[state=active]:text-violet-600 dark:data-[state=active]:text-violet-400 flex-1 whitespace-nowrap">AI Feedback</TabsTrigger>
          <TabsTrigger value="timeline" className="rounded-lg px-4 py-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm data-[state=active]:text-violet-600 dark:data-[state=active]:text-violet-400 flex-1 whitespace-nowrap">Timeline</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6 mt-0">
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                 <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Status</p>
                 <p className="font-bold text-gray-900 dark:text-white capitalize">{session.session_status?.replace('_', ' ')}</p>
              </div>
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                 <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Started</p>
                 <p className="font-bold text-gray-900 dark:text-white text-sm">{session.started_at ? new Date(session.started_at).toLocaleString() : 'N/A'}</p>
              </div>
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                 <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Ended</p>
                 <p className="font-bold text-gray-900 dark:text-white text-sm">{session.ended_at ? new Date(session.ended_at).toLocaleString() : 'N/A'}</p>
              </div>
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
                 <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Total Questions</p>
                 <p className="font-bold text-gray-900 dark:text-white text-xl">{evaluationData?.length || 0}</p>
              </div>
           </div>
           
           {reportData && (
              <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm">
                 <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2"><Activity className="w-4 h-4"/> Overall Performance</h4>
                 <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{reportData.summary || 'No summary available'}</p>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div>
                       <h5 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Strengths</h5>
                       <ul className="space-y-2">
                          {(reportData.strengths || []).map((s: string, i: number) => <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2"><span className="text-emerald-500 mt-0.5">•</span> <span>{s}</span></li>)}
                       </ul>
                    </div>
                    <div>
                       <h5 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4"/> Areas for Improvement</h5>
                       <ul className="space-y-2">
                          {(reportData.weaknesses || []).map((w: string, i: number) => <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2"><span className="text-amber-500 mt-0.5">•</span> <span>{w}</span></li>)}
                       </ul>
                    </div>
                 </div>
              </div>
           )}
        </TabsContent>
        
        <TabsContent value="transcript" className="mt-0">
          <div className="space-y-4">
            {transcriptData && transcriptData.length > 0 ? transcriptData.map((turn: any, i: number) => (
              <div key={i} className={`p-4 rounded-2xl ${turn.role === 'interviewer' ? 'bg-violet-50 dark:bg-violet-900/10 border border-violet-100 dark:border-violet-900/30' : 'bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800'}`}>
                <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${turn.role === 'interviewer' ? 'text-violet-600 dark:text-violet-400' : 'text-gray-500'}`}>{turn.role === 'interviewer' ? 'Interviewer' : 'Candidate'}</p>
                <p className="text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap">{turn.text}</p>
              </div>
            )) : <p className="text-sm text-gray-500 text-center py-8">No transcript available.</p>}
          </div>
        </TabsContent>
        
        <TabsContent value="recording" className="mt-0">
          {session.recording_url ? (
            <div className="flex flex-col items-center justify-center p-12 bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 rounded-2xl">
              <audio controls className="w-full max-w-md" src={session.recording_url}>
                Your browser does not support the audio element.
              </audio>
              <p className="text-xs text-gray-500 mt-4">Full interview audio recording</p>
            </div>
          ) : (
             <div className="text-center py-12 text-gray-500 bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 rounded-2xl">
               <p className="text-sm">Recording not available or retention policy expired.</p>
             </div>
          )}
        </TabsContent>
        
        <TabsContent value="analysis" className="mt-0">
          <div className="space-y-6">
            {evaluationData && evaluationData.length > 0 ? evaluationData.map((ev: any, i: number) => (
              <div key={i} className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
                <div className="flex justify-between items-start mb-4 gap-4">
                   <h4 className="font-bold text-gray-900 dark:text-white flex-1 leading-relaxed">Q: {ev.question_text || ev.question}</h4>
                   <Badge variant="outline" className={`shrink-0 ${ev.score >= 8 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ev.score >= 5 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                     Score: {ev.score}/10
                   </Badge>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl mb-4 border border-gray-100 dark:border-gray-800">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Candidate Answer</p>
                  <p className="text-sm text-gray-800 dark:text-gray-200">{ev.candidate_answer}</p>
                </div>
                <div className="p-4 bg-violet-50/50 dark:bg-violet-900/10 rounded-xl border border-violet-100 dark:border-violet-900/30">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-2">Evaluation Feedback</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{ev.feedback}</p>
                </div>
              </div>
            )) : <p className="text-sm text-gray-500 text-center py-8">No question-level analysis available.</p>}
          </div>
        </TabsContent>
        
        <TabsContent value="feedback" className="mt-0">
           <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                 <Activity className="w-4 h-4 text-violet-500" />
                 Detailed AI Feedback
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                 {reportData?.detailed_feedback || reportData?.feedback || 'No detailed feedback available.'}
              </p>
           </div>
        </TabsContent>
        
        <TabsContent value="timeline" className="mt-0">
          <div className="relative border-l border-gray-200 dark:border-gray-800 ml-4 py-2 space-y-8 pl-6">
            {transcriptData && transcriptData.length > 0 ? transcriptData.map((turn: any, i: number) => (
              <div key={i} className="relative">
                 <div className="absolute w-3 h-3 bg-violet-500 rounded-full -left-[31px] top-1 ring-4 ring-white dark:ring-gray-900"></div>
                 <p className="text-xs font-bold text-gray-500 mb-1 flex items-center gap-2">
                    <Clock className="w-3 h-3"/> 
                    {new Date(turn.timestamp || Date.now()).toLocaleTimeString()} 
                    <span className="uppercase ml-2 tracking-wider text-violet-600 dark:text-violet-400">{turn.role}</span>
                 </p>
                 <p className="text-sm text-gray-800 dark:text-gray-200">{turn.text}</p>
              </div>
            )) : <p className="text-sm text-gray-500">No timeline available.</p>}
          </div>
        </TabsContent>
      </Tabs>
    )
  }

  const isCoding =
    result?.interview_type?.toLowerCase().includes('coding') ||
    result?.type?.toLowerCase().includes('coding')
  
  const isVoice =
    result?.interview_type?.toLowerCase().includes('voice') ||
    result?.type?.toLowerCase().includes('voice')

  const totalQuestions = isVoice ? 0 : (isCoding ? (data?.coding_questions?.length || 0) : (data?.questions?.length || 0))
  const currentPage = isCoding ? codingPage : aptitudePage
  const setPage = isCoding ? setCodingPage : setAptitudePage

  const scoreVal = data?.score != null ? data.score : result?.score || 0
  const scoreColor =
    scoreVal >= 75 ? 'text-emerald-600 dark:text-emerald-400' :
    scoreVal >= 50 ? 'text-amber-600 dark:text-amber-400' :
    'text-red-600 dark:text-red-400'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl w-[92vw] h-[85vh] p-0 gap-0 overflow-hidden bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 flex flex-col shadow-2xl rounded-2xl">
        <DialogHeader className="px-8 py-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-20 shrink-0">
          <div className="flex items-start justify-between">
            <div className="flex flex-col space-y-1 w-full">
              <div className="flex justify-between items-start">
                <div>
                  <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                    {data?.candidate?.name || result?.student_name || 'Not Available'}
                  </DialogTitle>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-sm text-gray-600 dark:text-gray-400">
                    {[
                      data?.candidate?.organization || result?.organization_name,
                      window.location.pathname.includes('/company/')
                        ? data?.job?.title || result?.job_name
                        : null,
                      data?.interview?.name || result?.interview_name || result?.type || 'Assessment'
                    ]
                      .filter(Boolean)
                      .map((val, idx, arr) => (
                        <React.Fragment key={idx}>
                          <span className="font-medium text-gray-700 dark:text-gray-300">{val}</span>
                          {idx < arr.length - 1 && <span>•</span>}
                        </React.Fragment>
                      ))}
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
                    <div
                      className="h-full bg-violet-600 transition-all"
                      style={{ width: `${((currentPage + 1) / totalQuestions) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 ml-6 shrink-0">
              <Button
                type="button"
                size="sm"
                onClick={handleExportPDF}
                className="gap-2 hidden sm:flex bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-sm h-9"
                disabled={loading || isExporting || !data}
              >
                {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Export PDF
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <XCircle className="w-6 h-6" />
              </Button>
            </div>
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
              <div>
                {isVoice ? renderVoice() : isCoding ? renderCoding() : renderAptitude()}
              </div>
            )}
          </div>
        </ScrollArea>

        {!isVoice && totalQuestions > 0 && (
          <div className="px-8 py-2 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-between items-center shrink-0 z-20 w-full h-14">
            <div className="flex items-center gap-6">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="rounded-full w-8 h-8 text-gray-500 hover:text-gray-900 dark:hover:text-white"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400 tracking-wide">
                Question {currentPage + 1} of {totalQuestions}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setPage(p => Math.min(totalQuestions - 1, p + 1))}
                disabled={currentPage === totalQuestions - 1}
                className="rounded-full w-8 h-8 text-gray-500 hover:text-gray-900 dark:hover:text-white"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex items-center">
              {result?.shortlisted ? (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800">
                  <CheckCircle2 className="w-4 h-4" /> Shortlisted
                </span>
              ) : window.location.pathname.includes('/company/') ? (
                <Button
                  onClick={() => onShortlist?.(result.id)}
                  disabled={isShortlisting}
                  className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-sm h-9"
                  size="sm"
                >
                  {isShortlisting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Shortlist Candidate
                </Button>
              ) : null}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}