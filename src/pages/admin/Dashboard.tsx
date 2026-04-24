'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, FileText, Award, TrendingUp, GraduationCap, UserCheck } from 'lucide-react'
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
    { name: 'Completed', value: stats.completedInterviews, color: '#10b981' },
    { name: 'Pending', value: stats.totalInterviews - stats.completedInterviews, color: '#f59e0b' },
  ]

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading dashboard...</div>
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">Active users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across all batches</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Batches</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{batches.length}</div>
            <p className="text-xs text-muted-foreground">
              {batchesWithAdmins} with admins, {batchesWithoutAdmins} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate}%</div>
            <p className="text-xs text-muted-foreground">Interviews completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Students per Batch Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Students per Batch</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={batchChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="students" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Completion Rate Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Interview Completion Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity removed */}

      {/* Batch Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {batches.length === 0 ? (
              <p className="text-muted-foreground">No batches found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {batches.map((batch) => (
                  <div key={batch.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{batch.name}</h3>
                      <span className="text-sm text-muted-foreground">
                        {batch.created_at ? new Date(batch.created_at).getFullYear() : 'N/A'}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-3 w-3 text-muted-foreground" />
                        <span>{batch.student_count} students</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <UserCheck className="h-3 w-3 text-muted-foreground" />
                        <span>
                          {batch.batch_admin_name ? `Admin: ${batch.batch_admin_name}` : 'No admin assigned'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminDashboardTab
