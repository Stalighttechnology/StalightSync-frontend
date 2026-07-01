"use client";

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, FileText, TrendingUp, Calendar, Loader2, GraduationCap, BarChart2, ArrowRight } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts'

const BatchAdminDashboardTab = () => {
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchDashboardData() }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await apiFetch('/batch-admin/dashboard/')
      if (response.ok) setDashboardData(await response.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-3">
      <Loader2 className="w-9 h-9 text-[#9333ea] animate-spin" />
      <p className="text-sm font-semibold text-slate-400 animate-pulse">Loading dashboard…</p>
    </div>
  )

  const chartData = dashboardData?.batches?.map((b: any) => ({ name: b.name, Students: b.students })) || []
  const maxStudents = Math.max(...(dashboardData?.batches?.map((b: any) => b.students || 1) || [1]))

  const stats = [
    { label: 'Total Students',    value: dashboardData?.students || 0,
      icon: Users,      bg: 'bg-[#EEF2FF]', iconBg: 'bg-[#C7D2FE]', valueColor: 'text-[#4F46E5]', iconColor: 'text-[#4F46E5]', border: 'border-[#C7D2FE]/60' },
    { label: 'Active Interviews', value: dashboardData?.activeInterviews || 0,
      icon: Calendar,   bg: 'bg-[#FFF7ED]', iconBg: 'bg-[#FED7AA]', valueColor: 'text-[#EA580C]', iconColor: 'text-[#EA580C]', border: 'border-[#FED7AA]/60' },
    { label: 'Avg Performance',   value: dashboardData?.averageScore ? `${Math.round(dashboardData.averageScore)}%` : '0%',
      icon: TrendingUp, bg: 'bg-[#F0FDF4]', iconBg: 'bg-[#BBF7D0]', valueColor: 'text-[#16A34A]', iconColor: 'text-[#16A34A]', border: 'border-[#BBF7D0]/60' },
    { label: 'This Month',        value: dashboardData?.interviewsThisMonth || 0,
      icon: FileText,   bg: 'bg-[#F5F3FF]', iconBg: 'bg-[#DDD6FE]', valueColor: 'text-[#7C3AED]', iconColor: 'text-[#7C3AED]', border: 'border-[#DDD6FE]/60' },
  ]

  const batchPalettes = [
    { gradFrom: '#4F46E5', gradTo: '#7C3AED', bg: 'bg-[#EEF2FF]', border: 'border-[#C7D2FE]/60',
      valueTxt: 'text-[#4F46E5]', tagBg: 'bg-[#E0E7FF]', tagTxt: 'text-[#4338CA]' },
    { gradFrom: '#7C3AED', gradTo: '#A855F7', bg: 'bg-[#F5F3FF]', border: 'border-[#DDD6FE]/60',
      valueTxt: 'text-[#7C3AED]', tagBg: 'bg-[#EDE9FE]', tagTxt: 'text-[#6D28D9]' },
  ]

  return (
    <div className="w-full space-y-4 pb-8">

      {/* ── PASTEL STAT CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className={`group relative overflow-hidden rounded-2xl border ${stat.border} ${stat.bg} px-5 py-4 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5`}>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className={`w-9 h-9 rounded-xl ${stat.iconBg} flex items-center justify-center ${stat.iconColor}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-3xl font-black ${stat.valueColor} leading-none tracking-tight`}>{stat.value}</p>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mt-1.5 leading-tight">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* ── BATCHES + CHART ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Batch cards - square style, one below the other */}
        {dashboardData?.batches && dashboardData.batches.length > 0 && (
          <div className="lg:col-span-3 flex flex-col gap-4">

            <div className="flex items-center gap-2.5 px-0.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm shadow-purple-400/30">
                <GraduationCap className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white leading-tight">Your Managed Batches</p>
                <p className="text-[10px] text-slate-400 font-semibold">{dashboardData.batches.length} batch{dashboardData.batches.length !== 1 ? 'es' : ''} assigned</p>
              </div>
            </div>

            {dashboardData.batches.map((batch: any, idx: number) => {
              const pct = maxStudents > 0 ? Math.min(100, Math.round(((batch.students || 0) / maxStudents) * 100)) : 0
              const p = batchPalettes[idx % batchPalettes.length]
              return (
                <div
                  key={batch.id}
                  onClick={() => navigate(`/batch-admin/manage-students?batch_id=${batch.id}`)}
                  className={`group relative overflow-hidden rounded-2xl ${p.bg} border ${p.border} hover:shadow-2xl hover:shadow-purple-500/15 hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
                >
                  {/* ── Gradient header block ── */}
                  <div
                    className="relative px-5 pt-5 pb-5 overflow-hidden"
                    style={{ background: `linear-gradient(135deg, ${p.gradFrom} 0%, ${p.gradTo} 100%)` }}
                  >
                    {/* decorative rings */}
                    <div className="pointer-events-none absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10" />
                    <div className="pointer-events-none absolute top-3 right-12 w-12 h-12 rounded-full bg-white/8" />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      {/* icon + name */}
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-white/20 border border-white/25 flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shrink-0">
                          <GraduationCap className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-extrabold text-white text-lg leading-tight">{batch.name}</h3>
                          <p className="text-white/65 text-[11px] font-semibold mt-0.5">Batch #{idx + 1}</p>
                        </div>
                      </div>

                      {/* student count */}
                      <div className="shrink-0 text-right">
                        <p className="text-4xl font-black text-white leading-none">{batch.students}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-white/65 mt-0.5">students</p>
                      </div>
                    </div>
                  </div>

                  {/* ── Details row ── */}
                  <div className="px-5 py-4">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${p.tagTxt} ${p.tagBg} rounded-lg px-2.5 py-1`}>
                        <Calendar className="w-3 h-3" />{batch.year || '—'}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${p.tagTxt} ${p.tagBg} rounded-lg px-2.5 py-1`}>
                        <Users className="w-3 h-3" />{batch.students} Students enrolled
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-2 bg-white/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${p.gradFrom}, ${p.gradTo})` }}
                        />
                      </div>
                      <span className={`text-[11px] font-black tabular-nums shrink-0 ${p.valueTxt}`}>{pct}%</span>
                      <span className={`text-[11px] font-black ${p.valueTxt} flex items-center gap-1 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity`}>
                        Manage <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Chart — 2 cols */}
        {chartData.length > 0 && (
          <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white dark:bg-slate-900 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center gap-2.5 px-5 pt-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm shadow-purple-400/30">
                <BarChart2 className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white leading-tight">Strength Chart</p>
                <p className="text-[10px] text-slate-400 font-semibold">Students per batch</p>
              </div>
            </div>
            <div className="flex-1 px-3 pt-3 pb-1">
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontWeight={700} tickLine={false} axisLine={false} interval={0} />
                    <YAxis stroke="#94a3b8" fontSize={10} fontWeight={700} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(147,51,234,0.05)' }}
                      contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.09)', fontSize: '12px' }}
                      itemStyle={{ color: '#9333ea', fontWeight: '700' }} />
                    <Bar dataKey="Students" radius={[8, 8, 0, 0]} maxBarSize={56}>
                      {chartData.map((_: any, i: number) => <Cell key={i} fill={i % 2 === 0 ? '#6366f1' : '#7c3aed'} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
              {chartData.map((d: any, i: number) => (
                <div key={d.name} className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded shrink-0" style={{ background: i % 2 === 0 ? '#6366f1' : '#7c3aed' }} />
                  <span className="flex-1 text-[11px] font-semibold text-slate-500 truncate">{d.name}</span>
                  <div className="flex items-baseline gap-1 shrink-0">
                    <span className="text-sm font-black text-[#7c3aed]">{d.Students}</span>
                    <span className="text-[10px] font-medium text-slate-400">students</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  )
}

export default BatchAdminDashboardTab
