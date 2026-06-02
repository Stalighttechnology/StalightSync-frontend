"use client";

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { User, Mail, Shield, Lock, Building2, Badge, CalendarDays, CheckCircle2, XCircle } from 'lucide-react'
import { apiFetch, getCurrentUser } from '@/lib/api'

function getDisplayName(user: any | null) {
  if (!user) return null
  // Prefer explicit name fields if present, fall back to first/last name, username, or email
  if (user.name) return user.name
  if (user.full_name) return user.full_name
  const first = user.first_name || user.firstName || ''
  const last = user.last_name || user.lastName || ''
  const combined = `${first} ${last}`.trim()
  if (combined) return combined
  if (user.username) return user.username
  return user.email || null
}

const AdminProfileTab = () => {
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const currentUser = await getCurrentUser()
      if (currentUser) {
        setUserData(currentUser)
        // Fetch fresh data from backend to get updated org details
        try {
          const res = await apiFetch('/auth/me/')
          if (res.ok) {
            const freshData = await res.json()
            setUserData(freshData)
            // Optionally update localStorage if needed
            if (typeof window !== 'undefined') {
              localStorage.setItem('user_data', JSON.stringify(freshData))
            }
          }
        } catch (fetchError) {
          console.error('Failed to fetch fresh user data', fetchError)
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    setChangingPassword(true)
    try {
      const response = await apiFetch('/auth/change-password/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldPassword: passwords.oldPassword,
          newPassword: passwords.newPassword
        })
      })

      if (response.ok) {
        toast.success('Password changed successfully')
        setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        const data = await response.json()
        toast.error(data.error || 'Failed to change password')
      }
    } catch (error) {
      console.error('Error changing password:', error)
      toast.error('Error changing password')
    } finally {
      setChangingPassword(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Profile Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-gray-500" />
              <div>
                <Label className="text-sm font-medium">Name</Label>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {getDisplayName(userData) || 'N/A'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gray-500" />
              <div>
                <Label className="text-sm font-medium">Email</Label>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {userData?.email || 'N/A'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-4 w-4 text-gray-500" />
              <div>
                <Label className="text-sm font-medium">Role</Label>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {userData?.role || 'Admin'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Change Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <Label htmlFor="oldPassword">Current Password</Label>
                <Input
                  id="oldPassword"
                  type="password"
                  value={passwords.oldPassword}
                  onChange={(e) => setPasswords(prev => ({ ...prev, oldPassword: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords(prev => ({ ...prev, newPassword: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={changingPassword}
                className="w-full"
              >
                {changingPassword ? 'Changing...' : 'Change Password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Organization Details */}
      {userData?.org && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Organization Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {/* Org Name */}
              <div className="flex items-start gap-3">
                <Building2 className="h-4 w-4 text-gray-500 mt-0.5" />
                <div>
                  <Label className="text-sm font-medium">Organization</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{userData.org.name}</p>
                </div>
              </div>

              {/* Plan */}
              <div className="flex items-start gap-3">
                <Badge className="h-4 w-4 text-gray-500 mt-0.5" />
                <div>
                  <Label className="text-sm font-medium">Plan</Label>
                  <p className="text-sm font-semibold capitalize text-indigo-600 dark:text-indigo-400">
                    {userData.org.plan_type || 'Basic'}
                  </p>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-start gap-3">
                {userData.org.is_active
                  ? <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5" />
                  : <XCircle className="h-4 w-4 text-red-500 mt-0.5" />}
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <p className={`text-sm font-semibold ${userData.org.is_active ? 'text-green-600' : 'text-red-500'}`}>
                    {userData.org.is_active ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>

              {/* Trial ends */}
              {userData.org.trial_ends_at && (
                <div className="flex items-start gap-3">
                  <CalendarDays className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div>
                    <Label className="text-sm font-medium">Trial Ends</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(userData.org.trial_ends_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              )}

              {/* Subscription expiry */}
              {userData.org.subscription_expires_at && (
                <div className="flex items-start gap-3">
                  <CalendarDays className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div>
                    <Label className="text-sm font-medium">Subscription Expires</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(userData.org.subscription_expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Admin Name */}
              {userData.org.admin_name && (
                <div className="flex items-start gap-3">
                  <User className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div>
                    <Label className="text-sm font-medium">Campus Admin Name</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {userData.org.admin_name}
                    </p>
                  </div>
                </div>
              )}
              
              {/* Admin Email */}
              {userData.org.admin_email && (
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-gray-500 mt-0.5" />
                  <div>
                    <Label className="text-sm font-medium">Campus Admin Email</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {userData.org.admin_email}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default AdminProfileTab
