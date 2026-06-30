import React, { useEffect, useState, useMemo, useRef } from 'react'
import { fetchCurrentUserProblemSubmissions } from '@/lib/api'

type StreakProps = { days?: number }

const DAY_MS = 24 * 60 * 60 * 1000

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0,0,0,0)
  return x
}

function isoDate(d: Date) {
  return startOfDay(d).toISOString().slice(0,10)
}

function monthLabel(d: Date) {
  return d.toLocaleString(undefined, { month: 'short' }).toUpperCase()
}

export default function Streak({ days = 365 }: StreakProps) {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [currentStreak, setCurrentStreak] = useState(0)
  const [longestStreak, setLongestStreak] = useState(0)

  const fetchData = async () => {
    try {
      const subs = await fetchCurrentUserProblemSubmissions()
      // Count only successful submissions (match backend heuristic)
      const isSuccess = (s: any) => {
        const st = String(s?.status || '').toLowerCase()
        return !!st && ['pass','accept','complete','correct','passed'].some(k => st.includes(k))
      }

      const map: Record<string, number> = {}
      for (const s of subs || []) {
        if (!isSuccess(s)) continue
        const dateKey = (s.submitted_at || s.created_at) ? isoDate(new Date(s.submitted_at || s.created_at)) : null
        if (!dateKey) continue
        map[dateKey] = (map[dateKey] || 0) + 1
      }

      setCounts(map)
      console.debug('[Streak] counts loaded', map)

      // compute streaks from dates
      const uniqDates = Object.keys(map).sort()
      const dates = uniqDates.map(d => new Date(d))
      if (dates.length === 0) {
        setCurrentStreak(0); setLongestStreak(0); return
      }

      const today = startOfDay(new Date())
      // current streak
      let cs = 0
      let check = new Date(today)
      while (map[isoDate(check)]) {
        cs++
        check = new Date(check.getTime() - DAY_MS)
      }
      setCurrentStreak(cs)

      // longest streak
      let longest = 0
      let running = 0
      const sorted = Object.keys(map).sort()
      let prev: Date | null = null
      for (const d of sorted) {
        const dt = new Date(d)
        if (prev && (dt.getTime() === prev.getTime() + DAY_MS)) {
          running++
        } else {
          running = 1
        }
        prev = dt
        longest = Math.max(longest, running)
      }
      setLongestStreak(longest)
    } catch (e) {
      console.error('Failed to fetch streak submissions', e)
    }
  }

  useEffect(() => {
    fetchData()
    const handler = () => fetchData()
    window.addEventListener('problemSubmission:created', handler as any)
    return () => window.removeEventListener('problemSubmission:created', handler as any)
  }, [])

  // Build calendar grid aligned to Monday rows, weeks as columns
  const { weeks, startDate } = useMemo(() => {
    const today = startOfDay(new Date())
    const totalWeeks = Math.ceil(days / 7)
    // compute start so grid covers `days` ending today, and starts on a Monday
    const rawStart = new Date(today.getTime() - (days - 1) * DAY_MS)
    // find Monday on or before rawStart
    const dayIdx = (rawStart.getDay() + 6) % 7 // Monday=0
    const monday = new Date(rawStart.getTime() - dayIdx * DAY_MS)
    return { weeks: totalWeeks, startDate: monday }
  }, [days])

  const weekCols = Array.from({ length: weeks }).map((_, w) => {
    const colDates = Array.from({ length: 7 }).map((__, dow) => {
      const d = new Date(startDate.getTime() + (w * 7 + dow) * DAY_MS)
      return d
    })
    return colDates
  })

  // month for each week column (e.g., 'JAN', 'FEB') using majority month of days in that week
  const colMonths: string[] = weekCols.map((col) => {
    const monthCounts: Record<string, number> = {}
    for (const d of col) {
      const m = d.toLocaleString(undefined, { month: 'short' }).toUpperCase()
      monthCounts[m] = (monthCounts[m] || 0) + 1
    }
    let majorityMonth = col[0].toLocaleString(undefined, { month: 'short' }).toUpperCase()
    let maxCount = 0
    for (const [m, count] of Object.entries(monthCounts)) {
      if (count > maxCount) {
        maxCount = count
        majorityMonth = m
      }
    }
    return majorityMonth
  })

  // compress consecutive columns into month label spans: [{name, span}]
  const monthLabels = (() => {
    const out: { name: string; span: number }[] = []
    let currentName: string | null = null
    let span = 0
    for (let i = 0; i < colMonths.length; i++) {
      const m = colMonths[i]
      if (m !== currentName) {
        if (currentName !== null) out.push({ name: currentName, span })
        currentName = m
        span = 1
      } else {
        span++
      }
    }
    if (currentName !== null) out.push({ name: currentName, span })
    return out
  })()

  console.debug('[Streak] monthLabels', monthLabels.slice(0, 24))

  // helper for color intensity — use project purple theme (light → dark)
  const colorPalette = ['#f5f3ff', '#c7b8ff', '#9f7aea', '#9333ea', '#4c1d95']
  const colorStyleForCount = (n: number) => {
    const idx = Math.min(Math.max(0, n), colorPalette.length - 1)
    const bg = n ? colorPalette[idx] : colorPalette[0]
    // subtle border using translucent primary
    return { backgroundColor: bg, border: n ? '1px solid rgba(139,92,246,0.14)' : '1px solid rgba(0,0,0,0.04)' }
  }

  const weekdayLabels = ['MON','TUE','WED','THU','FRI','SAT','SUN']

  const containerRef = useRef<HTMLDivElement | null>(null)
  const weekdayRef = useRef<HTMLDivElement | null>(null)
  const [hover, setHover] = useState<{ x: number; y: number; date: string; count: number } | null>(null)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [selectedSubs, setSelectedSubs] = useState<any[] | null>(null)
  const [colWidth, setColWidth] = useState<number | null>(null)
  const [contentWidth, setContentWidth] = useState<number | null>(null)

  // measure and compute column width so months align nicely
  useEffect(() => {
    const measure = () => {
      const el = containerRef.current
      if (!el) return
      const available = el.clientWidth
      const leftSpace = (weekdayRef.current && weekdayRef.current.clientWidth) ? weekdayRef.current.clientWidth : 36
      const gap = 4
      const maxCell = 16
      const minCell = 6
      const usable = Math.max(0, available - leftSpace - 16)
      const totalGaps = Math.max(0, (weeks - 1) * gap)

      // compute raw cell size; ensure total width (weeks*c + gaps) <= usable
      let rawCell = Math.floor((usable - totalGaps) / weeks)
      if (rawCell < minCell) {
        // try reducing gap to 1
        const totalGapsSmall = Math.max(0, (weeks - 1) * 1)
        rawCell = Math.floor((usable - totalGapsSmall) / weeks)
      }
      const cell = Math.max(minCell, Math.min(maxCell, rawCell || minCell))
      setColWidth(cell)
      // compute inner content width so month labels + grid align and enable horizontal scrolling when needed
      const totalWidth = Math.max(usable, weeks * (cell + gap))
      setContentWidth(totalWidth)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [weeks])

  const openDayModal = async (iso: string) => {
    setSelectedDay(iso)
    try {
      const subs = await fetchCurrentUserProblemSubmissions()
      const filtered = (subs || []).filter((s: any) => {
        const d = (s.submitted_at || s.created_at)
        if (!d) return false
        return isoDate(new Date(d)) === iso
      })
      setSelectedSubs(filtered)
    } catch (e) {
      console.error('failed to fetch submissions for day', e)
      setSelectedSubs([])
    }
  }

  return (
    <div className="w-full overflow-hidden" ref={containerRef}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Activity Streak</h3>
        <div className="text-xs text-gray-500">Current: {currentStreak} • Max: {longestStreak}</div>
      </div>

      <div className="flex gap-1 sm:gap-2">
        {/* Weekday labels — fixed width column */}
        <div 
          ref={weekdayRef} 
          className="hidden md:flex flex-col select-none shrink-0 pt-1"
          style={{ width: 32 }}
        >
          {/* Spacer to align with month labels */}
          <div className="mb-2 h-4" />
          <div className="flex flex-col justify-between" style={{ height: (colWidth || 12) * 7 + 6 * 6 }}>
            {weekdayLabels.map((l, idx) => (
              <div 
                key={l} 
                style={{ 
                  height: colWidth || 12, 
                  lineHeight: `${colWidth || 12}px`,
                  marginBottom: idx < 6 ? 6 : 0
                }} 
                className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase flex items-center leading-none"
              >
                {l}
              </div>
            ))}
          </div>
        </div>

        <div className="relative overflow-x-auto flex-1 min-w-0 no-scrollbar">
          {/* month labels + grid in the same scroll area so they align */}
          <div style={{ width: contentWidth ? `${contentWidth}px` : 'auto' }} className="pt-1">
            
            {/* Month Labels Row aligned to columns */}
            <div style={{ display: 'flex', paddingLeft: 0, gap: 6 }} className="mb-2 h-4 relative select-none">
              {(() => {
                let lastRenderedColIndex = -999;
                return weekCols.map((col, ci) => {
                  const isNewMonth = ci === 0 || colMonths[ci] !== colMonths[ci - 1]
                  const showLabel = isNewMonth && (ci - lastRenderedColIndex >= 3)
                  if (showLabel) {
                    lastRenderedColIndex = ci
                  }
                  const cellSize = colWidth || 12
                  return (
                    <div key={`ml-${ci}`} style={{ width: cellSize }} className="relative flex-shrink-0">
                      {showLabel && (
                        <span className="absolute left-0 top-0 text-[9px] sm:text-[10px] font-semibold text-slate-400 dark:text-slate-500 whitespace-nowrap leading-none">
                          {colMonths[ci]}
                        </span>
                      )}
                    </div>
                  )
                })
              })()}
            </div>

            {/* Grid Columns */}
            <div style={{ display: 'flex', paddingLeft: 0, gap: 6 }}>
              {weekCols.map((col, ci) => (
                <div key={`col-${ci}`} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {col.map((d, ri) => {
                    const key = isoDate(d)
                    const c = counts[key] || 0
                    const isFuture = d.getTime() > startOfDay(new Date()).getTime()
                    const baseStyle = colorStyleForCount(c)
                    const cellSize = colWidth || 12
                    const isHoverCell = hover?.date === key
                    const hoverStyle = isHoverCell ? { transform: 'scale(1.15)', boxShadow: '0 4px 10px rgba(0,0,0,0.12)' } : {}
                    return (
                      <div
                        key={key}
                        onMouseEnter={(e) => setHover({ x: (e as any).clientX, y: (e as any).clientY, date: key, count: c })}
                        onMouseLeave={() => setHover(null)}
                        onClick={() => !isFuture && openDayModal(key)}
                        className={`rounded-md transition-transform duration-150 ease-in-out`}
                        style={{ width: cellSize, height: cellSize, ...baseStyle, opacity: isFuture ? 0.35 : 1, cursor: isFuture ? 'default' : 'pointer', ...hoverStyle }}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 text-[10px] text-gray-400 flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] text-gray-500 mr-1 font-medium">LESS</span>
        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorPalette[0], border: '1px solid rgba(0,0,0,0.04)' }} />
        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorPalette[1], border: '1px solid rgba(139,92,246,0.08)' }} />
        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorPalette[2], border: '1px solid rgba(139,92,246,0.12)' }} />
        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorPalette[3], border: '1px solid rgba(139,92,246,0.16)' }} />
        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorPalette[4], border: '1px solid rgba(139,92,246,0.18)' }} />
        <span className="ml-1 text-[10px] text-gray-500 font-medium">MORE</span>
      </div>

      {/* Tooltip */}
      {hover && (
        <div 
          style={{ 
            position: 'fixed', 
            left: hover.x, 
            top: hover.y + 12, 
            transform: hover.x + 220 > window.innerWidth ? 'translateX(-100%) translateX(-12px)' : 'translateX(12px)',
            zIndex: 60,
            pointerEvents: 'none'
          }}
        >
          <div className="px-3 py-1 rounded bg-black text-white text-xs shadow whitespace-nowrap">
            {hover.date} — {hover.count} submissions
          </div>
        </div>
      )}

      {/* Modal for selected day */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => { setSelectedDay(null); setSelectedSubs(null) }} />
          <div className="relative w-[min(720px,92%)] bg-white dark:bg-gray-900 rounded-lg p-6 shadow-lg z-60">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Submissions on {selectedDay}</h3>
              <button onClick={() => { setSelectedDay(null); setSelectedSubs(null) }} className="text-gray-500">Close</button>
            </div>
            <div className="max-h-[60vh] overflow-auto">
              {!selectedSubs ? (
                <div className="text-sm text-gray-500">Loading…</div>
              ) : selectedSubs.length === 0 ? (
                <div className="text-sm text-gray-500">No submissions</div>
              ) : (
                <ul className="space-y-3">
                  {selectedSubs.map((s: any, i: number) => (
                    <li key={i} className="border rounded p-3">
                      <div className="text-sm font-medium">{s.problem_id || s.title || 'Problem'}</div>
                      <div className="text-xs text-gray-500">Status: {String(s.status || '')}</div>
                      <pre className="text-xs mt-2 bg-gray-50 p-2 rounded overflow-auto">{String(s.code || '').slice(0, 300)}</pre>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
