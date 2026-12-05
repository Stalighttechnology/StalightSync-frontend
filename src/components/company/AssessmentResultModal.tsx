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
import { VoiceInterviewResultModal } from '@/components/common/VoiceInterviewResultModal'

interface Question {
  id: string
  question: string
  options: string[]
  candidate_answer: string
  correct_answer: string
  result: 'correct' | 'wrong' | 'unanswered'
  marks_awarded?: number
  selected_option_label?: string
  selected_option_text?: string
  correct_option_label?: string
  correct_option_text?: string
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
  raw_score?: number | null
  max_score?: number | null
  marking_scheme?: {
    positive_marks: number
    negative_marks: number
    unanswered_marks: number
  }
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
  voice_scores?: any;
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

// ─── Extract text from options array/object given answer key/text ──────────────
function getOptionText(options: any, answer: string): string {
  if (!answer) return '—'
  if (options && typeof options === 'object' && !Array.isArray(options)) {
    return options[answer] || answer
  }
  if (Array.isArray(options) && /^[A-Z]$/i.test(answer.trim())) {
    const idx = answer.trim().toUpperCase().charCodeAt(0) - 65
    if (idx >= 0 && idx < options.length) {
      return String(options[idx])
    }
  }
  return answer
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
      const isSelected = q.selected_option_text ? (normalizeAnswer(opt) === normalizeAnswer(q.selected_option_text)) : (q.selected_option_label ? (q.selected_option_label === String.fromCharCode(65 + idx)) : optionMatches(opt, q.candidate_answer, idx))
      const isCorrect = q.correct_option_text ? (normalizeAnswer(opt) === normalizeAnswer(q.correct_option_text)) : (q.correct_option_label ? (q.correct_option_label === String.fromCharCode(65 + idx)) : optionMatches(opt, q.correct_answer, idx))

      const dotBg = isSelected ? '#7c3aed' : '#fff'
      const dotBorder = isSelected ? '#7c3aed' : '#d1d5db'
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
          ${opt}${badge}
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
        <div style="margin-top: 12px; font-size:13px;">
          <p style="margin: 0 0 6px;">
            <span style="font-weight:700;color:#6b7280;">Selected Answer:</span><br/>
            <span style="color:#111827;font-weight:600;">${q.selected_option_text ? q.selected_option_text : getOptionText(q.options, q.candidate_answer)}</span>
          </p>
          <p style="margin: 0;">
            <span style="font-weight:700;color:#6b7280;">Correct Answer:</span><br/>
            <span style="color:#111827;font-weight:600;">${q.correct_option_text ? q.correct_option_text : getOptionText(q.options, q.correct_answer)}</span>
          </p>
        </div>
      </div>`
  }).join('')

  // ── coding question rows
  const codingRows = (data.coding_questions || []).map((q, i) => {
    const execColor = q.execution_result?.toLowerCase().includes('success') ? '#16a34a' : '#d97706'
    const execBg = q.execution_result?.toLowerCase().includes('success') ? '#dcfce7' : '#fef3c7'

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
        <pre style="background:#1e1e1e;color:#d4d4d4;padding:14px;border-radius:8px;font-size:11px;font-family:Courier New,monospace;white-space:pre-wrap;word-break:break-all;margin:0;line-height:1.5;">${(q.candidate_code || '/* No submission */').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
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
          <span style="display:inline-block;text-align:center;margin-right:24px;">
            <p style="font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 3px;">Skipped</p>
            <p style="font-size:20px;font-weight:900;color:#6b7280;margin:0;">${data.unanswered_questions ?? 0}</p>
          </span>
          ${data.raw_score != null && data.max_score != null ? `
          <span style="display:inline-block;text-align:center;margin-right:24px;">
            <p style="font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.07em;margin:0 0 3px;">Marks</p>
            <p style="font-size:20px;font-weight:900;color:#4f46e5;margin:0;">${data.raw_score} / ${data.max_score}</p>
          </span>` : ''}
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
              score: json.scorePercentage != null ? json.scorePercentage : (json.totalScore != null ? json.totalScore : result.score || 0),
              ai_session: json.ai_session,
              voice_scores: json.voice_scores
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
                    result: resultStatus,
                    marks_awarded: typeof sub.marks_awarded === 'number' ? sub.marks_awarded : undefined,
                    selected_option_label: sub.selected_option_label,
                    selected_option_text: sub.selected_option_text,
                    correct_option_label: sub.correct_option_label,
                    correct_option_text: sub.correct_option_text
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
                      result: resultStatus,
                      marks_awarded: typeof sub.marks_awarded === 'number' ? sub.marks_awarded : undefined,
                      selected_option_label: sub.selected_option_label,
                      selected_option_text: sub.selected_option_text,
                      correct_option_label: sub.correct_option_label,
                      correct_option_text: sub.correct_option_text
                    }
                  })

            setData({
              candidate: json.candidate,
              job: json.job,
              interview: json.interview,
              score: json.scorePercentage != null ? json.scorePercentage : (json.totalScore != null ? json.totalScore : result.score || 0),
              raw_score: json.totalScore != null ? Number(json.totalScore) : null,
              max_score: json.max_score != null ? Number(json.max_score) : null,
              marking_scheme: json.marking_scheme,
              percentage: json.scorePercentage != null ? json.scorePercentage : (json.totalScore != null ? json.totalScore : result.score || 0),
              correct_answers: correct,
              wrong_answers: wrong,
              unanswered_questions: unanswered,
              questions: mappedQuestions,
              ai_session: json.ai_session,
              voice_scores: json.voice_scores
            })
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
      return (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 shadow-sm border border-slate-200 dark:border-slate-700">
            <AlertCircle className="w-6 h-6 text-slate-400" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No submission found</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md text-xs">
            It looks like this candidate did not complete the assessment, or the submission data is missing.
          </p>
        </div>
      )

    const q = data.questions[aptitudePage]
    const total = data.questions.length

    return (
      <div className="w-full">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          {/* Question Header */}
          <div className="flex items-center justify-between p-6 pb-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center w-9 h-9 rounded-full bg-[#6d28d9] text-white text-[15px] font-bold shrink-0">
                {aptitudePage + 1}
              </div>
              <p className="text-[17px] font-bold text-gray-900 dark:text-gray-100">
                {q.question}
              </p>
            </div>
            <div className="shrink-0 ml-4">
              {(() => {
                const pos = data?.marking_scheme?.positive_marks ?? 1
                const neg = data?.marking_scheme?.negative_marks ?? 0
                const unans = data?.marking_scheme?.unanswered_marks ?? 0
                const awarded =
                  q.marks_awarded !== undefined
                    ? q.marks_awarded
                    : q.result === 'correct'
                      ? pos
                      : q.result === 'wrong'
                        ? (neg > 0 ? -neg : 0)
                        : unans
                const formatted = awarded > 0 ? `+${awarded}` : `${awarded}`
                const badgeStyle =
                  awarded > 0
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : awarded < 0
                      ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                return (
                  <span className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-bold ${badgeStyle}`}>
                    {formatted} Marks
                  </span>
                )
              })()}
            </div>
          </div>

          {/* Options Section */}
          {q.options && q.options.length > 0 && (
            <div className="p-6 pt-4">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-4">Options</h4>
              <div className="flex flex-col gap-3">
                {q.options.map((opt, idx) => {
                  const label = String.fromCharCode(65 + idx)
                  const isSelected = q.selected_option_text ? (normalizeAnswer(opt) === normalizeAnswer(q.selected_option_text)) : (q.selected_option_label ? (q.selected_option_label === label) : (q.candidate_answer === opt || normalizeAnswer(q.candidate_answer) === normalizeAnswer(opt)))
                  const isCorrect = q.correct_option_text ? (normalizeAnswer(opt) === normalizeAnswer(q.correct_option_text)) : (q.correct_option_label ? (q.correct_option_label === label) : (q.correct_answer === opt || normalizeAnswer(q.correct_answer) === normalizeAnswer(opt)))
                  
                  let borderClass = 'border-gray-200 dark:border-gray-800'
                  let bgClass = 'bg-white dark:bg-gray-900'
                  
                  // In the screenshot, the selected correct option is highlighted in purple
                  if (isSelected) {
                    borderClass = 'border-[#e9d5ff] dark:border-purple-600'
                    bgClass = 'bg-[#faf5ff] dark:bg-purple-900/20'
                  }

                  return (
                    <div key={idx} className={`flex items-center px-4 py-3.5 rounded-xl border ${borderClass} ${bgClass} transition-colors`}>
                      <div className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 mr-4 ${isSelected ? 'border-[5px] border-[#6d28d9]' : 'border-2 border-gray-200 dark:border-gray-600'}`} />
                      <span className={`w-8 font-bold ${isCorrect ? 'text-[#10b981]' : 'text-gray-400 dark:text-gray-500'}`}>
                        {label}
                      </span>
                      <span className="text-[15px] text-gray-900 dark:text-gray-100 flex-1 font-medium">
                        {opt}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Feedback Banner */}
              {q.result !== 'unanswered' && (
                <div className={`mt-6 p-4 rounded-xl flex items-center gap-3 ${q.result === 'correct' ? 'bg-[#ecfdf5] dark:bg-emerald-900/20' : 'bg-[#fef2f2] dark:bg-red-900/20'}`}>
                  {q.result === 'correct' ? (
                     <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[#10b981] shrink-0">
                       <CheckCircle2 className="w-4 h-4 text-white" strokeWidth={3} />
                     </div>
                  ) : (
                     <div className="flex items-center justify-center w-6 h-6 rounded-full bg-[#ef4444] shrink-0">
                       <XCircle className="w-4 h-4 text-white" strokeWidth={3} />
                     </div>
                  )}
                  <span className={`font-bold text-[15px] ${q.result === 'correct' ? 'text-[#059669] dark:text-emerald-400' : 'text-[#dc2626] dark:text-red-400'}`}>
                    {q.result === 'correct' ? 'Correct! Well done.' : 'Incorrect!'}
                  </span>
                </div>
              )}
            </div>
          )}

          {(!q.options || q.options.length === 0) && (
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Selected Answer</span>
                <span className={`text-base font-medium ${q.result === 'correct' ? 'text-[#10b981]' : q.result === 'wrong' ? 'text-[#ef4444]' : 'text-gray-900 dark:text-white'}`}>
                  {q.selected_option_text ? q.selected_option_text : getOptionText(q.options, q.candidate_answer)}
                </span>
              </div>
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Correct Answer</span>
                <span className="text-base font-medium text-gray-900 dark:text-white">
                  {q.correct_option_text ? q.correct_option_text : getOptionText(q.options, q.correct_answer)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderCoding = () => {
    if (!data?.coding_questions?.length)
      return (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 shadow-sm border border-slate-200 dark:border-slate-700">
            <AlertCircle className="w-6 h-6 text-slate-400" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No submission found</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md text-xs">
            It looks like this candidate did not submit any code, or the submission data is missing.
          </p>
        </div>
      )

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

  const isCoding =
    result?.interview_type?.toLowerCase().includes('coding') ||
    result?.type?.toLowerCase().includes('coding')

  const isVoice =
    result?.interview_type?.toLowerCase().includes('voice') ||
    result?.type?.toLowerCase().includes('voice')

  if (isVoice) {
    const vs = (data as any)?.voice_scores || (result as any)?.voice_scores || null;
    return (
      <VoiceInterviewResultModal
        isOpen={open}
        onOpenChange={onOpenChange}
        isLoading={loading}
        fetchError={!!errorMsg}
        interviewName={data?.interview?.name || result?.interview_name || result?.type || 'Assessment'}
        companyName={data?.candidate?.organization || result?.organization_name || undefined}
        role={window.location.pathname.includes('/company/') ? data?.job?.title || result?.job_name || undefined : undefined}
        assignedByName={undefined}
        voiceScores={vs}
      />
    );
  }

  const totalQuestions = isCoding ? (data?.coding_questions?.length || 0) : (data?.questions?.length || 0)
  const currentPage = isCoding ? codingPage : aptitudePage
  const setPage = isCoding ? setCodingPage : setAptitudePage

  const scoreVal = data?.score != null ? data.score : result?.score || 0
  const scoreColor =
    scoreVal >= 75 ? 'text-emerald-600 dark:text-emerald-400' :
      scoreVal >= 50 ? 'text-amber-600 dark:text-amber-400' :
        'text-red-600 dark:text-red-400'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl w-[95vw] max-h-[90vh] p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl rounded-2xl">
        <DialogHeader className="flex-shrink-0 pl-6 pr-14 pt-5 pb-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-left space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Candidate Info */}
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex items-center justify-center w-11 h-11 rounded-full bg-purple-50 dark:bg-purple-900/30 text-primary dark:text-purple-300 text-base font-bold flex-shrink-0">
                {(data?.candidate?.name || result?.student_name || 'N')?.[0]?.toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <DialogTitle className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                    {data?.candidate?.name || result?.student_name || 'Not Available'}
                  </DialogTitle>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {data?.candidate?.organization || result?.organization_name || 'No Organization'}
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-500 flex-shrink-0" fill="currentColor" stroke="white" />
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {data?.interview?.name || result?.interview_name || result?.type || 'Assessment'}
                </p>
              </div>
            </div>

            {/* Score Summary */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 bg-white dark:bg-slate-900 shadow-sm ${totalQuestions === 0 ? 'border-slate-200 dark:border-slate-700' : scoreVal >= 75 ? 'border-emerald-500' : scoreVal >= 40 ? 'border-amber-500' : 'border-red-500'}`}>
                <span className={`text-sm font-extrabold tracking-tight ${totalQuestions === 0 ? 'text-slate-400' : scoreVal >= 75 ? 'text-emerald-600 dark:text-emerald-400' : scoreVal >= 40 ? 'text-amber-500' : 'text-red-500'}`}>
                  {totalQuestions === 0 ? '—' : scoreVal != null ? `${scoreVal}%` : '—'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className={`text-sm font-bold leading-tight ${totalQuestions === 0 ? 'text-slate-400' : scoreVal >= 75 ? 'text-emerald-600 dark:text-emerald-400' : scoreVal >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                  Score {totalQuestions > 0 && scoreVal === 100 ? '🏆' : ''}
                </span>
                {!isCoding && data?.raw_score != null && data?.max_score != null && (
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {data.raw_score} / {data.max_score} Marks
                  </span>
                )}
              </div>
            </div>
          </div>

          {totalQuestions > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <span className="text-[11px] font-bold text-primary uppercase tracking-wider whitespace-nowrap">
                Question {currentPage + 1} of {totalQuestions}
              </span>
              <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${((currentPage + 1) / totalQuestions) * 100}%` }}
                />
              </div>
            </div>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5 bg-white dark:bg-slate-900">
          <div className="w-full space-y-5">
            {errorMsg && (
              <div className="p-4 text-red-600 bg-red-50 rounded-xl dark:bg-red-900/20 dark:text-red-400 text-sm">
                {errorMsg}
              </div>
            )}
            {!errorMsg && loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <Loader2 className="h-7 w-7 animate-spin text-primary mb-3" />
                <p className="text-xs font-medium">Loading detailed results...</p>
              </div>
            ) : (
              <div className="space-y-5">
                {result && (result.qualification || result.address || result.phone || result.email || result.gender || result.date_of_birth) && (
                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {result.qualification && (
                      <div className="min-w-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Qualification / Branch</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block break-words mt-0.5">{result.qualification}</span>
                      </div>
                    )}
                    {result.phone && (
                      <div className="min-w-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Phone</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block break-words mt-0.5">{result.phone}</span>
                      </div>
                    )}
                    {result.email && (
                      <div className="min-w-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Email</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block break-words mt-0.5">{result.email}</span>
                      </div>
                    )}
                    {result.gender && (
                      <div className="min-w-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Gender</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block break-words mt-0.5">{result.gender}</span>
                      </div>
                    )}
                    {result.date_of_birth && (
                      <div className="min-w-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Date of Birth</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block break-words mt-0.5">{result.date_of_birth}</span>
                      </div>
                    )}
                    {result.address && (
                      <div className="sm:col-span-2 md:col-span-3 min-w-0">
                        <span className="block text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Address</span>
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block break-words mt-0.5">{result.address}</span>
                      </div>
                    )}
                  </div>
                )}
                {isCoding ? renderCoding() : renderAptitude()}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap justify-between items-center gap-3 shrink-0 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleExportPDF}
              className="rounded-xl text-xs font-bold px-4 h-9 gap-1.5 border-slate-200 dark:border-slate-700"
              disabled={loading || isExporting || !data}
            >
              {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              Export PDF
            </Button>
            {window.location.pathname.includes('/company/') && result && !result.shortlisted && (
              <Button
                onClick={() => onShortlist?.(result.id)}
                disabled={isShortlisting}
                variant="outline"
                className="rounded-xl h-9 px-4 text-xs text-emerald-600 border-emerald-500 font-bold hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
              >
                {isShortlisting ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />}
                Shortlist
              </Button>
            )}
            {result?.shortlisted && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/50">
                <CheckCircle2 className="w-3.5 h-3.5" /> Shortlisted
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {totalQuestions > 0 && (
              <>
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                  className="rounded-xl h-9 px-3.5 text-xs font-bold"
                >
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" /> Previous
                </Button>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                  {currentPage + 1} / {totalQuestions}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(p => Math.min(totalQuestions - 1, p + 1))}
                  disabled={currentPage === totalQuestions - 1}
                  className="rounded-xl h-9 px-3.5 text-xs font-bold"
                >
                  Next <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </>
            )}
            <Button
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs font-bold px-5 h-9 shadow-sm"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}