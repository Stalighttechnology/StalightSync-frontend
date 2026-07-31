'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'
import {
  Users, TrendingUp, UserCheck, ShieldAlert,
  ShieldCheck, GraduationCap, LayoutDashboard, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { apiFetch } from '@/lib/api'

/* ─────────────────────────── Types ─────────────────────────── */
interface Batch {
  id: number
  name: string
  batch_admin_name: string | null
  student_count: number
  created_at: string
}

/* ─────────────────────── Stat Card ─────────────────────────── */
type CardTheme = 'blue' | 'indigo' | 'orange' | 'amber' | 'green' | 'emerald' | 'purple' | 'violet' | 'rose'

const themeClasses: Record<CardTheme, { bg: string, border: string, text: string, iconBg: string, iconColor: string }> = {
  blue: {
    bg: "bg-blue-50/40 dark:bg-blue-950/10",
    border: "border-blue-100 dark:border-blue-900/30",
    text: "text-blue-600 dark:text-blue-400",
    iconBg: "bg-blue-100/60 dark:bg-blue-900/30",
    iconColor: "text-blue-600 dark:text-blue-400"
  },
  indigo: {
    bg: "bg-indigo-50/40 dark:bg-indigo-950/10",
    border: "border-indigo-100 dark:border-indigo-900/30",
    text: "text-indigo-600 dark:text-indigo-400",
    iconBg: "bg-indigo-100/60 dark:bg-indigo-900/30",
    iconColor: "text-indigo-600 dark:text-indigo-400"
  },
  orange: {
    bg: "bg-orange-50/40 dark:bg-orange-950/10",
    border: "border-orange-100 dark:border-orange-900/30",
    text: "text-orange-600 dark:text-orange-400",
    iconBg: "bg-orange-100/60 dark:bg-orange-900/30",
    iconColor: "text-orange-600 dark:text-orange-400"
  },
  amber: {
    bg: "bg-amber-50/40 dark:bg-amber-950/10",
    border: "border-amber-100 dark:border-amber-900/30",
    text: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-100/60 dark:bg-amber-900/30",
    iconColor: "text-amber-600 dark:text-amber-400"
  },
  green: {
    bg: "bg-green-50/40 dark:bg-green-950/10",
    border: "border-green-100 dark:border-green-900/30",
    text: "text-green-600 dark:text-green-400",
    iconBg: "bg-green-100/60 dark:bg-green-900/30",
    iconColor: "text-green-600 dark:text-green-400"
  },
  emerald: {
    bg: "bg-emerald-50/40 dark:bg-emerald-950/10",
    border: "border-emerald-100 dark:border-emerald-900/30",
    text: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-100/60 dark:bg-emerald-900/30",
    iconColor: "text-emerald-600 dark:text-emerald-400"
  },
  purple: {
    bg: "bg-purple-50/40 dark:bg-purple-950/10",
    border: "border-purple-100 dark:border-purple-900/30",
    text: "text-purple-600 dark:text-purple-400",
    iconBg: "bg-purple-100/60 dark:bg-purple-900/30",
    iconColor: "text-purple-600 dark:text-purple-400"
  },
  violet: {
    bg: "bg-violet-50/40 dark:bg-violet-950/10",
    border: "border-violet-100 dark:border-violet-900/30",
    text: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-100/60 dark:bg-violet-900/30",
    iconColor: "text-violet-600 dark:text-violet-400"
  },
  rose: {
    bg: "bg-rose-50/40 dark:bg-rose-950/10",
    border: "border-rose-100 dark:border-rose-900/30",
    text: "text-rose-600 dark:text-rose-400",
    iconBg: "bg-rose-100/60 dark:bg-rose-900/30",
    iconColor: "text-rose-600 dark:text-rose-400"
  }
}

interface StatCardProps {
  label: string
  value: React.ReactNode
  subtext: React.ReactNode
  icon: React.ReactNode
  theme?: CardTheme
}

const StatCard: React.FC<StatCardProps> = ({
  label, value, subtext, icon, theme = 'blue',
}) => {
  const cfg = themeClasses[theme] || themeClasses.blue;
  return (
    <div
      className={`relative rounded-2xl border ${cfg.bg} ${cfg.border}
        shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group backdrop-blur-md`}
    >
      <div className="p-5 pl-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              {label}
            </p>
            <div className={`text-3xl font-black ${cfg.text} tracking-tight leading-none`}>
              {value}
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-3.5 font-medium">
              {subtext}
            </p>
          </div>

          <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${cfg.iconBg}`}>
            <span className="flex items-center justify-center w-4 h-4" style={{ color: "currentColor" }}>{icon}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────── Batch Card ─────────────────────────── */
const BatchCard: React.FC<{ batch: Batch }> = ({ batch }) => {
  const hasAdmin = !!batch.batch_admin_name
  const year = batch.created_at
    ? new Date(batch.created_at).getFullYear()
    : 'N/A'

  return (
    <div
      className={`rounded-2xl border bg-white dark:bg-slate-905 p-5 transition-all duration-300 group
        hover:-translate-y-0.5 hover:shadow-md backdrop-blur-md
        ${hasAdmin
          ? 'border-slate-200/70 dark:border-slate-800/80 hover:border-purple-300 dark:hover:border-purple-800/80'
          : 'border-amber-200/80 dark:border-amber-900/40 hover:border-amber-300 dark:hover:border-amber-800/80'
        }`}
    >
      {/* header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm leading-snug
          group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
          {batch.name}
        </h3>
        <span className="flex-shrink-0 text-[10px] font-bold tracking-wider px-2 py-0.5
          bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400
          rounded-md border border-slate-200/50 dark:border-slate-700/60">
          {year}
        </span>
      </div>

      {/* students */}
      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/30 p-2.5 rounded-xl
        border border-slate-100/80 dark:border-slate-800/60 mb-3">
        <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center flex-shrink-0 border border-purple-100/50 dark:border-purple-900/20">
          <Users className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
        </div>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
          {batch.student_count}
          <span className="font-normal text-slate-400 dark:text-slate-500 ml-1">Enrolled Students</span>
        </span>
      </div>

      {/* admin status */}
      <div className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors
        ${hasAdmin
          ? 'bg-purple-50/30 dark:bg-purple-950/10 border-purple-100/40 dark:border-purple-900/10'
          : 'bg-amber-50/30 dark:bg-amber-950/10 border-amber-100/40 dark:border-amber-900/10'
        }`}>
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 border
          ${hasAdmin
            ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-100/50 dark:border-purple-900/20'
            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-100/50 dark:border-amber-900/20'
          }`}>
          {hasAdmin
            ? <ShieldCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            : <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          }
        </div>
        <div className="min-w-0">
          <p className={`text-[8px] font-black uppercase tracking-wider
            ${hasAdmin ? 'text-purple-500 dark:text-purple-400' : 'text-amber-500 dark:text-amber-400'}`}>
            {hasAdmin ? 'Assigned Admin' : 'Action Required'}
          </p>
          <p className={`text-xs font-bold truncate
            ${hasAdmin ? 'text-slate-700 dark:text-slate-200' : 'text-amber-600 dark:text-amber-400'}`}>
            {hasAdmin ? batch.batch_admin_name : 'No Admin Assigned'}
          </p>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────── Custom Tooltip ────────────────────────── */
const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700
        rounded-xl shadow-xl px-4 py-3">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">{label}</p>
        <p className="text-lg font-black text-[#9333ea]">
          {payload[0].value}
          <span className="text-xs font-medium text-slate-400 ml-1">students</span>
        </p>
      </div>
    )
  }
  return null
}

const CustomPieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700
        rounded-xl shadow-xl px-4 py-3">
        <p className="text-xs font-bold" style={{ color: payload[0].payload.color }}>
          {payload[0].name}
        </p>
        <p className="text-lg font-black text-slate-800 dark:text-white">
          {payload[0].value}
          <span className="text-xs font-medium text-slate-400 ml-1">interviews</span>
        </p>
      </div>
    )
  }
  return null
}

/* ─────────────────── Main Component ─────────────────────────── */
const AdminDashboardTab = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInterviews: 0,
    completedInterviews: 0,
    averageScore: 0,
    totalAiInterviews: 0,
    completedAiInterviews: 0,
    averageAiScore: 0,
  })
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [batchPage, setBatchPage] = useState(1)
  const batchPageSize = 6

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true)
        const statsRes = await apiFetch('/admin/stats/')
        if (!statsRes.ok) throw new Error('Failed to load stats')
        const statsJson = await statsRes.json()
        setStats({
          totalUsers: statsJson.totalUsers || 0,
          totalInterviews: statsJson.totalInterviews || 0,
          completedInterviews: statsJson.completedInterviews || 0,
          averageScore: statsJson.averageScore || 0,
          totalAiInterviews: statsJson.totalAiInterviews || 0,
          completedAiInterviews: statsJson.completedAiInterviews || 0,
          averageAiScore: statsJson.averageAiScore || 0,
        })
        setBatches(statsJson.batches || [])
      } catch (error) {
        console.error('Error fetching admin stats:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  const completionRate = stats.totalInterviews > 0
    ? Math.round((stats.completedInterviews / stats.totalInterviews) * 100)
    : 0

  const totalStudents     = batches.reduce((s, b) => s + (b.student_count || 0), 0)
  const batchesWithAdmins = batches.filter(b => b.batch_admin_name).length
  const batchesWithout    = batches.length - batchesWithAdmins

  const batchChartData = batches.map(b => ({
    name: b.name.length > 12 ? b.name.slice(0, 12) + '…' : b.name,
    students: b.student_count || 0,
  }))

  const pieData = [
    { name: 'Completed', value: stats.completedInterviews,                                color: '#22c55e' },
    { name: 'Pending',   value: Math.max(0, stats.totalInterviews - stats.completedInterviews), color: '#f59e0b' },
  ]

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-[#9333ea] border-t-transparent animate-spin" />
        <p className="text-sm font-semibold text-slate-400 animate-pulse">Loading dashboard…</p>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6 pb-10">

      {/* ── Page Title ── */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-purple-500/10 dark:bg-purple-500/20 flex items-center justify-center border border-purple-500/20">
          <LayoutDashboard className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Platform overview &amp; batch insights
          </p>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          label="Total Interviews Assigned"
          value={stats.totalInterviews}
          subtext="Assigned candidates"
          icon={<Users className="w-5 h-5" />}
          theme="blue"
        />

        <StatCard
          label="Completed Assessments"
          value={stats.completedInterviews}
          subtext="Submitted results"
          icon={<UserCheck className="w-5 h-5" />}
          theme="emerald"
        />

        <StatCard
          label="Total Batches"
          value={batches.length}
          subtext={
            <span>
              <span className="text-purple-600 dark:text-purple-400 font-bold">{batchesWithAdmins} with admin</span>
              <span className="text-slate-300 dark:text-slate-600 mx-1">·</span>
              <span className="text-amber-500 font-bold">{batchesWithout} pending</span>
            </span>
          }
          icon={<GraduationCap className="w-5 h-5" />}
          theme="orange"
        />

        <StatCard
          label="Completion Rate"
          value={
            <span>
              {completionRate}
              <span className="text-xl font-bold text-slate-300 dark:text-slate-600 ml-0.5">%</span>
            </span>
          }
          subtext="Interviews completed"
          icon={<TrendingUp className="w-5 h-5" />}
          theme="purple"
        />
      </div>

      {/* ── AI Analytics ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total AI Interviews"
          value={stats.totalAiInterviews}
          subtext="Assigned voice assessments"
          icon={<LayoutDashboard className="w-5 h-5" />}
          theme="indigo"
        />

        <StatCard
          label="Completed AI Interviews"
          value={stats.completedAiInterviews}
          subtext="Processed by Gemini"
          icon={<ShieldCheck className="w-5 h-5" />}
          theme="emerald"
        />

        <StatCard
          label="Average AI Score"
          value={
            <span>
              {stats.averageAiScore}
              <span className="text-xl font-bold text-slate-300 dark:text-slate-600 ml-0.5">%</span>
            </span>
          }
          subtext="Overall AI performance"
          icon={<TrendingUp className="w-5 h-5" />}
          theme="purple"
        />
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">

        {/* Bar Chart – wider */}
        <Card className="xl:col-span-3 rounded-2xl border border-slate-200/60 dark:border-slate-800/80
          bg-white dark:bg-slate-900/60 shadow-sm overflow-hidden backdrop-blur-md">
          <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/60">
            <CardTitle className="text-sm font-bold text-slate-800 dark:text-white">
              Students per Batch
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pt-4 pb-2">
            {batchChartData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-slate-400 dark:text-slate-500 text-sm">
                No batch data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={batchChartData}
                  margin={{ top: 8, right: 8, left: -20, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9333ea" />
                      <stop offset="100%" stopColor="#7e22ce" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.15)" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(147,51,234,0.04)' }} />
                  <Bar dataKey="students" fill="url(#barGrad)" radius={[8, 8, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Pie Chart – narrower */}
        <Card className="xl:col-span-2 rounded-2xl border border-slate-200/60 dark:border-slate-800/80
          bg-white dark:bg-slate-900/60 shadow-sm overflow-hidden backdrop-blur-md">
          <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/60">
            <CardTitle className="text-sm font-bold text-slate-800 dark:text-white">
              Interview Completion
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pt-2 pb-2 flex flex-col items-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(val) => (
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{val}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* centre stat */}
            <div className="mt-2 text-center">
              <p className="text-2xl font-black text-slate-900 dark:text-white">{completionRate}%</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">completion rate</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Batch Overview ── */}
      <Card className="rounded-2xl border border-slate-200/60 dark:border-slate-800/80
        bg-white dark:bg-slate-900/60 shadow-sm overflow-hidden backdrop-blur-md">
        <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-sm font-bold text-slate-800 dark:text-white">
              Batch Overview
            </CardTitle>
            <span className="text-[10px] font-extrabold tracking-widest px-3 py-1
              bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-full
              border border-purple-500/25">
              {batches.length} Active
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-5">
          {batches.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4
              bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed
              border-slate-200 dark:border-slate-700">
              <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-700
                flex items-center justify-center border border-slate-200 dark:border-slate-600">
                <Users className="w-7 h-7 text-slate-400 dark:text-slate-500" />
              </div>
              <div className="text-center">
                <p className="font-bold text-slate-700 dark:text-slate-200">No batches found</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Create a batch to see student statistics here.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {batches.slice((batchPage - 1) * batchPageSize, batchPage * batchPageSize).map(batch => (
                  <BatchCard key={batch.id} batch={batch} />
                ))}
              </div>
              {batches.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/60">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Showing <span className="font-bold text-slate-800 dark:text-white">{Math.min((batchPage - 1) * batchPageSize + 1, batches.length)}</span> to <span className="font-bold text-slate-800 dark:text-white">{Math.min(batchPage * batchPageSize, batches.length)}</span> of <span className="font-bold text-slate-800 dark:text-white">{batches.length}</span> batches
                  </p>
                  {Math.ceil(batches.length / batchPageSize) > 1 && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setBatchPage(p => Math.max(1, p - 1))}
                        disabled={batchPage === 1}
                        className="h-8 px-2.5 rounded-lg border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                      </Button>
                      {Array.from({ length: Math.ceil(batches.length / batchPageSize) }, (_, i) => i + 1).map(n => (
                        <Button
                          key={n}
                          variant={n === batchPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => setBatchPage(n)}
                          className={`w-8 h-8 p-0 rounded-lg text-xs font-bold ${n === batchPage ? "bg-[#9333ea] text-white hover:bg-[#7e22ce] border-transparent" : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`}
                        >
                          {n}
                        </Button>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setBatchPage(p => Math.min(Math.ceil(batches.length / batchPageSize), p + 1))}
                        disabled={batchPage === Math.ceil(batches.length / batchPageSize)}
                        className="h-8 px-2.5 rounded-lg border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                      >
                        Next <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminDashboardTab
