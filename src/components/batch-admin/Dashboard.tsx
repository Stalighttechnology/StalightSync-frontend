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

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 md:gap-6 items-stretch">
        
        {/* Batch cards */}
        {dashboardData?.batches && dashboardData.batches.length > 0 && (
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="flex items-center gap-2.5 px-0.5 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm shadow-purple-400/30">
                <GraduationCap className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white leading-tight">Your Managed Batches</p>
                <p className="text-[10px] text-slate-400 font-semibold">{dashboardData.batches.length} batch{dashboardData.batches.length !== 1 ? 'es' : ''} assigned</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 flex-1">
              {dashboardData.batches.map((batch: any, idx: number) => {
                return (
                  <div
                    key={batch.id}
                    onClick={() => navigate(`/batch-admin/manage-students?batch_id=${batch.id}`)}
                    className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-[#7c3aed] dark:hover:border-[#9333ea] hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 cursor-pointer h-full justify-between"
                  >
                    <div className="p-5 md:p-6 flex flex-col flex-1">
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-12 h-12 rounded-xl bg-[#f5f3ff] dark:bg-purple-900/20 text-[#7c3aed] dark:text-[#a855f7] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                          <GraduationCap className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-md uppercase tracking-wider">
                          Batch #{idx + 1}
                        </span>
                      </div>
                      
                      <div className="mt-auto">
                        <h3 className="font-extrabold text-slate-900 dark:text-white text-[22px] tracking-tight mb-2.5 group-hover:text-[#7c3aed] dark:group-hover:text-[#a855f7] transition-colors line-clamp-2 leading-tight">
                          {batch.name}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-md px-2.5 py-1.5 w-fit">
                          <Calendar className="w-3.5 h-3.5" />
                          {batch.year || 'N/A'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-5 md:p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex flex-col gap-3 shrink-0">
                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-[28px] font-black text-slate-800 dark:text-white leading-none tracking-tight">{batch.students}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1.5">Enrolled Students</p>
                        </div>
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-200/50 dark:bg-slate-700 text-slate-500 group-hover:bg-[#7c3aed] group-hover:text-white transition-all duration-300 shadow-sm">
                          <ArrowRight className="w-5 h-5 group-hover:-rotate-45 transition-transform duration-300" />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-2.5 px-0.5 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm shadow-purple-400/30">
                <BarChart2 className="w-3.5 h-3.5 text-white" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-white leading-tight">Strength Chart</p>
                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Students per batch</p>
              </div>
            </div>
            
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex flex-col flex-1 justify-between">
              <div className="flex-1 px-4 pt-5 pb-2">
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight={700} tickLine={false} axisLine={false} interval={0} />
                      <YAxis stroke="#94a3b8" fontSize={11} fontWeight={700} tickLine={false} axisLine={false} />
                      <Tooltip cursor={{ fill: 'rgba(147,51,234,0.05)' }}
                        contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontSize: '13px' }}
                        itemStyle={{ color: '#9333ea', fontWeight: '800' }} />
                      <Bar dataKey="Students" radius={[8, 8, 0, 0]} maxBarSize={64}>
                        {chartData.map((_: any, i: number) => <Cell key={i} fill={i % 2 === 0 ? '#6366f1' : '#7c3aed'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex flex-col gap-3 shrink-0">
                {chartData.map((d: any, i: number) => (
                  <div key={d.name} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded shrink-0" style={{ background: i % 2 === 0 ? '#6366f1' : '#7c3aed' }} />
                    <span className="flex-1 text-[12px] font-bold text-slate-500 truncate">{d.name}</span>
                    <div className="flex items-baseline gap-1.5 shrink-0">
                      <span className="text-base font-black text-[#7c3aed] leading-none">{d.Students}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">students</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}

export default BatchAdminDashboardTab
