'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, TrendingUp, UserCheck, ShieldAlert, ShieldCheck } from 'lucide-react'
import { apiFetch } from '@/lib/api'

interface Activity {
  id: number;
  user: string;
  action: string;
  time: string;
  score: number | null;
}

interface Batch {
  id: number;
  name: string;
  batch_admin_name: string | null;
  student_count: number;
  created_at: string;
}

const AdminDashboardTab = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInterviews: 0,
    completedInterviews: 0,
    averageScore: 0
  })
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('AdminDashboardTab useEffect triggered');
    // Fetch admin dashboard statistics from server
    const fetchStats = async () => {
      try {
        setLoading(true)
        
        // Fetch stats (includes batches now)
        const statsRes = await apiFetch('/admin/stats/')
        if (!statsRes.ok) throw new Error('Failed to load stats')
        const statsJson = await statsRes.json()
        setStats({
          totalUsers: statsJson.totalUsers || 0,
          totalInterviews: statsJson.totalInterviews || 0,
          completedInterviews: statsJson.completedInterviews || 0,
          averageScore: statsJson.averageScore || 0,
        })

        // Use batches included in stats response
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

  const totalStudents = batches.reduce((sum, batch) => sum + (batch.student_count || 0), 0)
  const batchesWithAdmins = batches.filter(batch => batch.batch_admin_name).length
  const batchesWithoutAdmins = batches.length - batchesWithAdmins

  const batchChartData = batches.map(batch => ({
    name: batch.name.length > 10 ? batch.name.substring(0, 10) + '...' : batch.name,
    students: batch.student_count || 0,
    admin: batch.batch_admin_name ? 'Assigned' : 'Pending'
  }))

  const pieData = [
    { name: 'Completed', value: stats.completedInterviews, color: '#10b981' }, // Emerald
    { name: 'Pending', value: stats.totalInterviews - stats.completedInterviews, color: '#f59e0b' }, // Amber
  ]

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <div className="w-10 h-10 border-4 border-[#6C3EF4] border-t-transparent rounded-full animate-spin" />
        <p className="text-[#6B7280] font-medium animate-pulse">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-8">
      
      {/* --- PREMIUM STATS CARDS --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Users */}
        <Card className="relative rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden bg-white">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-widest">Total Users</p>
                <h3 className="text-4xl font-black text-[#1F2937] mt-1.5 tracking-tight">{stats.totalUsers}</h3>
                <p className="text-sm text-[#9CA3AF] mt-1 font-medium">Active platform users</p>
              </div>
              <div className="p-3.5 bg-blue-50/80 rounded-2xl border border-blue-100 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shadow-inner">
                <img src="/images/totalusers.png" alt="total users" className="w-12 h-12 object-contain" />
              </div>
            </div>
          </div>
        </Card>

        {/* Total Students */}
        <Card className="relative rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden bg-white">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#8B5CF6] to-[#6C3EF4] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-widest">Total Students</p>
                <h3 className="text-4xl font-black text-[#1F2937] mt-1.5 tracking-tight">{totalStudents}</h3>
                <p className="text-sm text-[#9CA3AF] mt-1 font-medium">Across all batches</p>
              </div>
              <div className="p-3.5 bg-[#6C3EF4]/10 rounded-2xl border border-[#6C3EF4]/20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-inner">
                <img src="/images/total%20students.png" alt="total students" className="w-12 h-12 object-contain" />
              </div>
            </div>
          </div>
        </Card>

        {/* Total Batches */}
        <Card className="relative rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden bg-white">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-400 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-widest">Total Batches</p>
                <h3 className="text-4xl font-black text-[#1F2937] mt-1.5 tracking-tight">{batches.length}</h3>
                <p className="text-sm font-medium mt-1 whitespace-nowrap">
                  <span className="text-emerald-600 font-bold">{batchesWithAdmins} Admins</span> <span className="text-gray-300">|</span> <span className="text-amber-500 font-bold">{batchesWithoutAdmins} Pending</span>
                </p>
              </div>
              <div className="p-3.5 bg-indigo-50/80 rounded-2xl border border-indigo-100 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 shadow-inner">
                <img src="/images/Total Batches.png" alt="total batches" className="w-12 h-12 object-contain" />
              </div>
            </div>
          </div>
        </Card>

        {/* Completion Rate */}
        <Card className="relative rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden bg-white">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <p className="text-[11px] font-bold text-[#6B7280] uppercase tracking-widest">Completion Rate</p>
                <div className="flex items-baseline gap-1 mt-1.5">
                  <h3 className="text-4xl font-black text-[#1F2937] tracking-tight">{completionRate}</h3>
                  <span className="text-2xl font-bold text-[#9CA3AF]">%</span>
                </div>
                <p className="text-sm text-[#9CA3AF] mt-1 font-medium">Interviews completed</p>
              </div>
              <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 shadow-inner flex items-center justify-center">
                <TrendingUp className="h-10 w-10 text-emerald-600" strokeWidth={2} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* --- CHARTS SECTION --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Chart */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden bg-white">
          <CardHeader className="border-b border-[#E5E7EB] bg-[#F9FAFB]/50 px-6 py-5">
            <CardTitle className="text-lg font-bold text-[#1F2937]">Students per Batch</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={batchChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 500 }} 
                />
                <Tooltip 
                  cursor={{ fill: '#F5F6FA' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="students" fill="#6C3EF4" radius={[6, 6, 0, 0]} barSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden bg-white">
          <CardHeader className="border-b border-[#E5E7EB] bg-[#F9FAFB]/50 px-6 py-5">
            <CardTitle className="text-lg font-bold text-[#1F2937]">Interview Completion Status</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={6}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#9CA3AF', strokeWidth: 1 }}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', fontWeight: 600 }}
                  itemStyle={{ color: '#1F2937' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* --- BATCH OVERVIEW SECTION --- */}
      <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden bg-white">
        <CardHeader className="border-b border-[#E5E7EB] bg-[#F9FAFB]/50 px-6 py-5">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-[#1F2937]">Batch Overview</CardTitle>
            <span className="bg-[#6C3EF4]/10 text-[#6C3EF4] text-xs font-bold px-3 py-1.5 rounded-full border border-[#6C3EF4]/20 shadow-sm">
              {batches.length} Active Batches
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-6 bg-[#F9FAFB]/30">
          {batches.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-[#D1D5DB]">
              <div className="w-16 h-16 bg-[#F3F4F6] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#E5E7EB]">
                <Users className="w-8 h-8 text-[#9CA3AF]" />
              </div>
              <p className="text-[#1F2937] font-bold text-lg">No batches found</p>
              <p className="text-sm text-[#6B7280] mt-1.5">Create a batch to see student statistics here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {batches.map((batch) => (
                <div 
                  key={batch.id} 
                  className="bg-white border border-[#E5E7EB] rounded-xl p-6 hover:border-[#6C3EF4]/40 hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="flex items-start justify-between mb-5">
                    <h3 className="font-bold text-[#1F2937] text-lg leading-tight group-hover:text-[#6C3EF4] transition-colors">
                      {batch.name}
                    </h3>
                    <span className="bg-[#F3F4F6] text-[#4B5563] text-[11px] font-bold px-3 py-1.5 rounded-md tracking-wider border border-[#E5E7EB]">
                      {batch.created_at ? new Date(batch.created_at).getFullYear() : 'N/A'}
                    </span>
                  </div>
                  
                  <div className="space-y-3.5">
                    {/* Students Count */}
                    <div className="flex items-center gap-3 bg-[#F9FAFB] p-3 rounded-lg border border-[#F3F4F6] transition-colors group-hover:bg-blue-50/30 group-hover:border-blue-100">
                      <div className="p-2 bg-blue-100 text-blue-700 rounded-lg shadow-sm">
                        <Users className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-bold text-[#1F2937]">
                        {batch.student_count} <span className="font-medium text-[#6B7280]">Enrolled Students</span>
                      </span>
                    </div>

                    {/* Admin Status */}
                    <div className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${batch.batch_admin_name ? 'bg-emerald-50/40 border-emerald-100' : 'bg-amber-50/40 border-amber-100'}`}>
                      <div className={`p-2 rounded-lg shadow-sm ${batch.batch_admin_name ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {batch.batch_admin_name ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                      </div>
                      <div className="flex flex-col">
                        <span className={`text-[10px] font-black uppercase tracking-widest ${batch.batch_admin_name ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {batch.batch_admin_name ? 'Assigned Admin' : 'Action Required'}
                        </span>
                        <span className={`text-sm font-bold ${batch.batch_admin_name ? 'text-[#1F2937]' : 'text-amber-600'}`}>
                          {batch.batch_admin_name ? batch.batch_admin_name : 'No Admin Assigned'}
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminDashboardTab
