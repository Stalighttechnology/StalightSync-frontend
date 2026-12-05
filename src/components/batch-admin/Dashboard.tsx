"use client";

import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, FileText, TrendingUp, Calendar, GraduationCap, ArrowRight, Search } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { AdminPagination } from '@/components/common/AdminPagination'
import DashboardCard from '@/components/common/DashboardCard'
import { DashboardSkeleton } from '@/components/common/PageSkeletons'

const BATCHES_PER_PAGE = 4

const BatchAdminDashboardTab = () => {
  const navigate = useNavigate()
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [batchSearch, setBatchSearch] = useState('')
  const [batchPage, setBatchPage] = useState(1)

  useEffect(() => { fetchDashboardData() }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await apiFetch('/batch-admin/dashboard/')
      if (response.ok) setDashboardData(await response.json())
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const batches = dashboardData?.batches || []

  const filteredBatches = useMemo(() => {
    const q = batchSearch.trim().toLowerCase()
    if (!q) return batches
    return batches.filter((b: any) =>
      String(b.name || '').toLowerCase().includes(q) ||
      String(b.year || '').toLowerCase().includes(q)
    )
  }, [batches, batchSearch])

  const totalBatchPages = Math.max(1, Math.ceil(filteredBatches.length / BATCHES_PER_PAGE))
  const paginatedBatches = filteredBatches.slice(
    (batchPage - 1) * BATCHES_PER_PAGE,
    batchPage * BATCHES_PER_PAGE
  )

  if (loading) return <DashboardSkeleton statCards={4} />

  const chartData = batches.map((b: any) => ({ name: b.name, Students: b.students || 0 }))

  const stats = [
    {
      label: 'Total Students',
      value: dashboardData?.students || 0,
      description: 'Across managed batches',
      icon: Users,
    },
    {
      label: 'Active Interviews',
      value: dashboardData?.activeInterviews || 0,
      description: 'Live & scheduled',
      icon: Calendar,
    },
    {
      label: 'Avg Performance',
      value: dashboardData?.averageScore ? `${Math.round(dashboardData.averageScore)}%` : '0%',
      description: 'Overall interview score',
      icon: TrendingUp,
    },
    {
      label: 'This Month',
      value: dashboardData?.interviewsThisMonth || 0,
      description: 'Interviews conducted',
      icon: FileText,
    },
  ]

  return (
    <div className="w-full space-y-6 pb-8">
      {/* ── TOP STAT CARDS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <DashboardCard
              key={stat.label}
              title={stat.label}
              value={stat.value}
              description={stat.description}
              icon={<Icon className="w-4 h-4" />}
            />
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Managed Batches Card */}
        <Card className="lg:col-span-3 rounded-xl border border-border bg-card shadow-sm flex flex-col overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border bg-muted/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg font-bold text-foreground tracking-tight">
                  Your Managed Batches
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {batches.length} batch{batches.length !== 1 ? 'es' : ''} assigned
                </p>
              </div>
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                {batches.length > 4 && (
                  <div className="relative flex-1 sm:w-52">
                    <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      value={batchSearch}
                      onChange={(e) => {
                        setBatchSearch(e.target.value)
                        setBatchPage(1)
                      }}
                      placeholder="Search batches..."
                      className="pl-8 h-8 text-xs bg-background rounded-lg"
                    />
                  </div>
                )}
                <Badge variant="secondary" className="text-xs font-medium shrink-0">
                  {batches.length} Total
                </Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 flex-1">
            {filteredBatches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center">
                <GraduationCap className="w-10 h-10 text-muted-foreground/40 mb-3" />
                <p className="text-sm font-semibold text-foreground">
                  {batches.length === 0 ? 'No batches assigned yet' : 'No matching batches found'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {batches.length === 0
                    ? 'Assigned student batches will appear here once configured.'
                    : 'Try adjusting your batch search query.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {paginatedBatches.map((batch: any, idx: number) => {
                  const globalIdx = (batchPage - 1) * BATCHES_PER_PAGE + idx
                  const colors = globalIdx % 2 === 0
                    ? { border: 'group-hover:border-indigo-500/50', glow: 'group-hover:shadow-indigo-500/10', icon: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400', badge: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10' }
                    : { border: 'group-hover:border-purple-500/50', glow: 'group-hover:shadow-purple-500/10', icon: 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400', badge: 'text-purple-600 dark:text-purple-400 bg-purple-500/10' };

                  return (
                    <div
                      key={batch.id}
                      onClick={() => navigate(`/batch-admin/manage-students?batch_id=${batch.id}`)}
                      className={`group flex flex-col justify-between bg-card border border-border rounded-3xl overflow-hidden ${colors.border} hover:shadow-xl ${colors.glow} transition-all duration-300 cursor-pointer h-full relative`}
                    >
                      <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/10 rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-110" />

                      <div className="p-4 flex flex-col flex-1 relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`w-10 h-10 rounded-xl ${colors.icon} flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                            <GraduationCap className="w-5 h-5" />
                          </div>
                          <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${colors.badge}`}>
                            Batch #{globalIdx + 1}
                          </span>
                        </div>

                        <div className="mt-auto">
                          <h3 className="font-extrabold text-foreground text-lg tracking-tight mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1 leading-snug">
                            {batch.name}
                          </h3>
                          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground bg-muted rounded-lg px-2.5 py-1 w-fit">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Session: {batch.year || 'N/A'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 py-3.5 border-t border-border bg-muted/20 flex flex-col gap-2 shrink-0 relative z-10">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-2xl font-black text-foreground tracking-tight">{batch.students ?? 0}</span>
                              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Students</span>
                            </div>
                            <p className="text-[10px] font-semibold text-muted-foreground tracking-wider">Enrolled in Batch</p>
                          </div>
                          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-muted text-muted-foreground group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:bg-indigo-500 transition-all duration-300 shadow-inner">
                            <ArrowRight className="w-4 h-4 group-hover:-rotate-45 transition-transform duration-300" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
          {filteredBatches.length > BATCHES_PER_PAGE && (
            <CardFooter className="p-0">
              <AdminPagination
                pagination={{
                  page: batchPage,
                  pageSize: BATCHES_PER_PAGE,
                  totalPages: totalBatchPages,
                  totalItems: filteredBatches.length,
                }}
                onPageChange={(p) => setBatchPage(p)}
              />
            </CardFooter>
          )}
        </Card>

        {/* Strength Chart Card */}
        <Card className="lg:col-span-2 rounded-xl border border-border bg-card shadow-sm flex flex-col overflow-hidden">
          <CardHeader className="px-6 py-4 border-b border-border bg-muted/30">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle className="text-lg font-bold text-foreground tracking-tight">
                  Strength Chart
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Students per batch{chartData.length > 4 ? ` · Scroll to view all ${chartData.length}` : ''}
                </p>
              </div>
              {chartData.length > 4 && (
                <Badge variant="secondary" className="text-[11px] font-medium shrink-0">
                  {chartData.length} Batches
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
            {chartData.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-14 px-4 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center">
                <p className="text-sm font-semibold text-foreground">No strength data yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Student counts will appear once batches have enrollments.
                </p>
              </div>
            ) : (
              <>
                <div className={`w-full ${chartData.length > 4 ? 'overflow-x-auto pb-2 visible-scrollbar' : 'overflow-hidden'}`}>
                  <div
                    className="h-[220px]"
                    style={{ minWidth: chartData.length > 4 ? `${chartData.length * 105}px` : '100%' }}
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis
                          dataKey="name"
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={11}
                          fontWeight={500}
                          tickLine={false}
                          axisLine={false}
                          interval={0}
                          tickFormatter={(v) => (String(v).length > 12 ? `${String(v).slice(0, 12)}…` : String(v))}
                        />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} fontWeight={500} tickLine={false} axisLine={false} />
                        <Tooltip
                          cursor={{ fill: 'hsl(var(--muted) / 0.4)' }}
                          contentStyle={{
                            background: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '0.75rem',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: 'hsl(var(--foreground))',
                          }}
                        />
                        <Bar dataKey="Students" radius={[6, 6, 0, 0]} maxBarSize={44}>
                          {chartData.map((_: any, i: number) => (
                            <Cell key={i} fill={i % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.65)'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className={`pt-3 border-t border-border space-y-2 ${chartData.length > 6 ? 'max-h-[220px] overflow-y-auto pr-2 visible-scrollbar' : ''}`}>
                  {chartData.map((d: any, i: number) => (
                    <div key={d.name} className="flex items-center justify-between text-xs py-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: i % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.65)' }}
                        />
                        <span className="font-medium text-foreground truncate">{d.name}</span>
                      </div>
                      <span className="font-semibold text-muted-foreground shrink-0">
                        <span className="text-foreground font-bold">{d.Students}</span> students
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default BatchAdminDashboardTab
