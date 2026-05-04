"use client";

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, FileText, TrendingUp, Calendar } from 'lucide-react'
import { apiFetch } from '@/lib/api'

const BatchAdminDashboardTab = () => {
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Get aggregated dashboard data across all managed batches
      const response = await apiFetch('/batch-admin/dashboard/')
      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Batch Admin Dashboard</h2>
          <p className="text-gray-600 dark:text-gray-300">
            Aggregate overview across {dashboardData?.batches?.length || 0} batch(es)
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <img src={`/images/${encodeURIComponent('total students.png')}`} alt="Total Students" className="w-10 h-10 object-contain" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Students</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {dashboardData?.students || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <img src={`/images/${encodeURIComponent('Active Interviews.png')}`} alt="Active Interviews" className="w-10 h-10 object-contain" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Interviews</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {dashboardData?.activeInterviews || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <img src={`/images/${encodeURIComponent('Avg Performance.png')}`} alt="Avg Performance" className="w-10 h-10 object-contain" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Performance</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {dashboardData?.averageScore ? `${Math.round(dashboardData.averageScore)}%` : 'N/A'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <img src={`/images/${encodeURIComponent('This Month.png')}`} alt="This Month" className="w-10 h-10 object-contain" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">This Month</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {dashboardData?.interviewsThisMonth || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batches List */}
      {dashboardData?.batches && dashboardData.batches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your Batches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardData.batches.map((batch: any) => (
                <div
                  key={batch.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md dark:hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{batch.name}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Year: {batch.year}</p>
                    </div>
                    <Badge variant="outline">{batch.students} students</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default BatchAdminDashboardTab
