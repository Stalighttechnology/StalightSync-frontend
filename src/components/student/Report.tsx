"use client"
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { authenticatedFetch } from '@/lib/api'

type Report = {
  overall?: number,
  scores?: { [k:string]: number },
  aptitude_score?: number,
  strengths?: string[],
  weaknesses?: string[],
  recommendations?: string[],
  topicsCovered?: string[],
  topicScores?: { [k:string]: number }
}

export default function InterviewReportPage() {
  const { id = '' } = useParams()
  const [loading, setLoading] = useState(true)
  const [report, setReport] = useState<Report | null>(null)
  const [interview, setInterview] = useState<any>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true)
      try {
        const res = await authenticatedFetch(`interview/get/${id}/`)
        if (!res.ok) throw new Error('Failed to load')
        const data = await res.json()
        setInterview(data)
        // feedback may be a JSON string or object
        let fb = data.feedback || data.feedback || null
        let parsed = null
        if (fb) {
          try { parsed = typeof fb === 'string' ? JSON.parse(fb) : fb } catch(e) { parsed = fb }
        }
        setReport(parsed)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [id])

  if (loading) return <div className='p-6'>Loading report...</div>

  if (!report) return (
    <div className='p-6'>
      <h2 className='text-2xl font-semibold mb-4'>No report available</h2>
      <Button onClick={() => navigate('/interview-history')}>Go back to interview history page</Button>
    </div>
  )

  const scores = report.scores || {}
  const topicScores = report.topicScores || {}

  const maxScore = 10

  // Helper: normalize stored score to 0..10 scale for this UI.
  const toDisplayOutOf10 = (v: any) => {
    const n = Number(v);
    if (Number.isNaN(n)) return 0;
    // If value looks like a percentage (greater than 10), convert to 0-10 scale
    if (n > 10) return Math.round((n / 100) * 10 * 10) / 10; // keep one decimal
    return Math.round(n * 10) / 10;
  };

  return (
    <div className='w-full max-w-4xl mx-auto p-6'>
      <div className='flex justify-between items-start mb-6'>
        <div>
          <h1 className='text-3xl font-bold'>Post-Interview Report</h1>
          <p className='text-gray-600'>Interview: {interview?.name}</p>
        </div>
        <div className='text-right'>
          <div className='text-sm text-gray-500'>Overall Score</div>
          <div className='text-3xl font-semibold'>{report.overall ?? '--'}/10</div>
        </div>
      </div>

      <section className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
        <div className='p-4 border rounded'>
          <h3 className='font-semibold mb-3'>Scores</h3>
          {Object.keys(scores).length === 0 && <div className='text-sm text-gray-500'>No scores available</div>}
          {report.aptitude_score !== undefined && (
            <div className='mb-3'>
              <div className='flex justify-between text-sm mb-1'><span className='capitalize'>Aptitude</span><span>{report.aptitude_score}%</span></div>
              <div className='w-full bg-gray-200 h-3 rounded overflow-hidden'>
                <div style={{width: `${Math.max(0,Math.min(100,report.aptitude_score))}%`}} className='h-3 bg-indigo-500'></div>
              </div>
            </div>
          )}
          {Object.entries(scores).map(([k,v]) => {
            const display = toDisplayOutOf10(v);
            const percent = Math.max(0, Math.min(100, (display / maxScore) * 100));
            return (
              <div key={k} className='mb-3'>
                <div className='flex justify-between text-sm mb-1'><span className='capitalize'>{k.replace('_',' ')}</span><span>{display}/10</span></div>
                <div className='w-full bg-gray-200 h-3 rounded overflow-hidden'>
                  <div style={{width: `${percent}%`}} className='h-3 bg-blue-500'></div>
                </div>
              </div>
            )
          })}
        </div>

        <div className='p-4 border rounded'>
          <h3 className='font-semibold mb-3'>Topics Covered</h3>
          <div className='space-y-2'>
            {report.topicsCovered?.map(t => (
              <div key={t} className='flex items-center justify-between'>
                <div>{t}</div>
                <div className='text-sm font-medium'>{topicScores[t] ?? '--'}/10</div>
              </div>
            ))}
            {(!report.topicsCovered || report.topicsCovered.length===0) && <div className='text-sm text-gray-500'>No topics recorded</div>}
          </div>
        </div>
      </section>

      <section className='mb-6 p-4 border rounded'>
        <h3 className='font-semibold mb-3'>Strengths & Weaknesses</h3>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <h4 className='font-medium'>Strengths</h4>
            <ul className='list-disc pl-5 mt-2'>
              {report.strengths?.length ? report.strengths.map(s => <li key={s}>{s}</li>) : <li className='text-sm text-gray-500'>No strengths detected</li>}
            </ul>
          </div>
          <div>
            <h4 className='font-medium'>Weaknesses</h4>
            <ul className='list-disc pl-5 mt-2'>
              {report.weaknesses?.length ? report.weaknesses.map(s => <li key={s}>{s}</li>) : <li className='text-sm text-gray-500'>No weaknesses detected</li>}
            </ul>
          </div>
        </div>
      </section>

      <section className='mb-6 p-4 border rounded'>
        <h3 className='font-semibold mb-3'>Recommendations</h3>
        <ul className='list-decimal pl-5 mt-2'>
          {report.recommendations?.length ? report.recommendations.map(r => <li key={r}>{r}</li>) : <li className='text-sm text-gray-500'>No recommendations</li>}
        </ul>
      </section>

      <section className='mb-6 p-4 border rounded'>
        <h3 className='font-semibold mb-3'>Per-Question Detail</h3>
        {interview?.questions?.length ? (
          <div className='space-y-3'>
            {interview.questions.map((q:any, idx:number) => (
              <div key={idx} className='p-3 border rounded'>
                <div className='font-medium'>Q{idx+1}: {q.question || q.title || q.description}</div>
                <div className='text-sm text-gray-600 mt-1'>
                  Score: {toDisplayOutOf10(topicScores[q.topic] ?? report.overall ?? 0)}/10
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className='text-sm text-gray-500'>No question details available</div>
        )}
      </section>

      <div className='flex gap-3'>
        <Button onClick={() => navigate('/interview-history')}>Go back to interview history page</Button>
        <Button onClick={() => alert('Download feature coming soon')}>Download Report (PDF)</Button>
      </div>
    </div>
  )
}
