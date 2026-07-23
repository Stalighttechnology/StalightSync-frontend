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
      <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
      <p className="text-sm font-semibold text-slate-400 dark:text-slate-500 animate-pulse">Loading dashboard…</p>
    </div>
  )

  const chartData = dashboardData?.batches?.map((b: any) => ({ name: b.name, Students: b.students })) || []

  const stats = [
    { 
      label: 'Total Students', 
      value: dashboardData?.students || 0,
      icon: Users, 
      bg: 'from-blue-500/10 to-indigo-500/5 dark:from-blue-500/20 dark:to-indigo-500/10', 
      iconBg: 'bg-blue-500/10 dark:bg-blue-500/20', 
      valueColor: 'text-blue-600 dark:text-blue-400', 
      iconColor: 'text-blue-600 dark:text-blue-400', 
      border: 'border-blue-500/20 dark:border-blue-500/30' 
    },
    { 
      label: 'Active Interviews', 
      value: dashboardData?.activeInterviews || 0,
      icon: Calendar, 
      bg: 'from-amber-500/10 to-orange-500/5 dark:from-amber-500/20 dark:to-orange-500/10', 
      iconBg: 'bg-amber-500/10 dark:bg-amber-500/20', 
      valueColor: 'text-amber-600 dark:text-amber-400', 
      iconColor: 'text-amber-600 dark:text-amber-400', 
      border: 'border-amber-500/20 dark:border-amber-500/30' 
    },
    { 
      label: 'Avg Performance', 
      value: dashboardData?.averageScore ? `${Math.round(dashboardData.averageScore)}%` : '0%',
      icon: TrendingUp, 
      bg: 'from-emerald-500/10 to-teal-500/5 dark:from-emerald-500/20 dark:to-teal-500/10', 
      iconBg: 'bg-emerald-500/10 dark:bg-emerald-500/20', 
      valueColor: 'text-emerald-600 dark:text-emerald-400', 
      iconColor: 'text-emerald-600 dark:text-emerald-400', 
      border: 'border-emerald-500/20 dark:border-emerald-500/30' 
    },
    { 
      label: 'This Month', 
      value: dashboardData?.interviewsThisMonth || 0,
      icon: FileText, 
      bg: 'from-purple-500/10 to-pink-500/5 dark:from-purple-500/20 dark:to-pink-500/10', 
      iconBg: 'bg-purple-500/10 dark:bg-purple-500/20', 
      valueColor: 'text-purple-600 dark:text-purple-400', 
      iconColor: 'text-purple-600 dark:text-purple-400', 
      border: 'border-purple-500/20 dark:border-purple-500/30' 
    },
  ]

  return (
    <div className="w-full space-y-6 pb-8">
      {/* ── TOP STAT CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div 
              key={stat.label} 
              className={`group relative overflow-hidden rounded-2xl border ${stat.border} bg-gradient-to-br ${stat.bg} p-5 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/5 hover:-translate-y-1 backdrop-blur-md`}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 dark:bg-white/2 rounded-full -mr-8 -mt-8 transition-all duration-500 group-hover:scale-150" />
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{stat.label}</p>
                <div className={`w-8 h-8 rounded-lg ${stat.iconBg} flex items-center justify-center ${stat.iconColor} transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-3xl font-extrabold ${stat.valueColor} tracking-tight leading-none`}>{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        {/* Batch Cards section */}
        {dashboardData?.batches && dashboardData.batches.length > 0 && (
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">Your Managed Batches</h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{dashboardData.batches.length} batch{dashboardData.batches.length !== 1 ? 'es' : ''} assigned</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1">
              {dashboardData.batches.map((batch: any, idx: number) => {
                const colors = idx % 2 === 0 
                  ? { border: 'group-hover:border-indigo-500/50', glow: 'group-hover:shadow-indigo-500/10', icon: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400', badge: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10' }
                  : { border: 'group-hover:border-purple-500/50', glow: 'group-hover:shadow-purple-500/10', icon: 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400', badge: 'text-purple-600 dark:text-purple-400 bg-purple-500/10' };

                return (
                  <div
                    key={batch.id}
                    onClick={() => navigate(`/batch-admin/manage-students?batch_id=${batch.id}`)}
                    className={`group flex flex-col justify-between bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden ${colors.border} hover:shadow-2xl ${colors.glow} transition-all duration-300 cursor-pointer h-full backdrop-blur-sm relative`}
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/10 rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-110" />
                    
                    <div className="p-6 flex flex-col flex-1 relative z-10">
                      <div className="flex items-center justify-between mb-8">
                        <div className={`w-12 h-12 rounded-2xl ${colors.icon} flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                          <GraduationCap className="w-6 h-6" />
                        </div>
                        <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider ${colors.badge}`}>
                          Batch #{idx + 1}
                        </span>
                      </div>
                      
                      <div className="mt-auto">
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-xl tracking-tight mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
                          {batch.name}
                        </h3>
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 rounded-lg px-2.5 py-1.5 w-fit">
                          <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Session: {batch.year || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 flex flex-col gap-3 shrink-0 relative z-10">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{batch.students}</span>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Students</span>
                          </div>
                          <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider">Enrolled in Batch</p>
                        </div>
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:bg-indigo-500 transition-all duration-300 shadow-inner">
                          <ArrowRight className="w-4 h-4 group-hover:-rotate-45 transition-transform duration-300" />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Chart section */}
        {chartData.length > 0 && (
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
                  <BarChart2 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">Strength Chart</h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Students per batch</p>
                </div>
              </div>
            </div>
            
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm overflow-hidden flex flex-col flex-1 justify-between backdrop-blur-sm">
              <div className="flex-1 px-4 pt-6 pb-2">
                <div className="h-[210px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="barGradientIndigo" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                          <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.7} />
                        </linearGradient>
                        <linearGradient id="barGradientPurple" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#a855f7" stopOpacity={1} />
                          <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/80" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} axisLine={false} interval={0} />
                      <YAxis stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} axisLine={false} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(99,102,241,0.03)' }}
                        contentStyle={{ 
                          background: 'rgba(255,255,255,0.95)', 
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(226,232,240,0.8)', 
                          borderRadius: '16px', 
                          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05)', 
                          fontSize: '12px',
                          fontWeight: '600'
                        }}
                        itemStyle={{ color: '#4f46e5', fontWeight: '700' }} 
                      />
                      <Bar dataKey="Students" radius={[6, 6, 0, 0]} maxBarSize={48}>
                        {chartData.map((_: any, i: number) => (
                          <Cell key={i} fill={i % 2 === 0 ? 'url(#barGradientIndigo)' : 'url(#barGradientPurple)'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 flex flex-col gap-2 shrink-0">
                {chartData.map((d: any, i: number) => (
                  <div key={d.name} className="flex items-center justify-between py-1 border-b border-slate-100/50 dark:border-slate-800/30 last:border-0">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: i % 2 === 0 ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'linear-gradient(135deg, #a855f7, #7c3aed)' }} />
                      <span className="text-[12px] font-bold text-slate-600 dark:text-slate-300 truncate max-w-[120px]">{d.name}</span>
                    </div>
                    <div className="flex items-baseline gap-1 shrink-0">
                      <span className="text-sm font-black text-slate-800 dark:text-white">{d.Students}</span>
                      <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">students</span>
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
