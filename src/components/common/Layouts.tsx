import React from 'react'
import DashboardLayout from './DashboardLayout'
import { Sidebar } from './Sidebar'
import { Navbar } from './Navbar'

export const AdminLayout = () => {
  return (
    <DashboardLayout
      Sidebar={(props) => <Sidebar role="admin" {...props} />}
      Navbar={() => <Navbar role="admin" />}
      roleTitle="Admin Portal"
      profileLink="/admin/profile"
    />
  )
}

export const StudentLayout = () => {
  return (
    <DashboardLayout
      Sidebar={(props) => <Sidebar role="student" {...props} />}
      Navbar={() => <Navbar role="student" />}
      roleTitle="Student Dashboard"
      profileLink="/dashboard?tab=complete_profile"
    />
  )
}

export const BatchAdminLayout = () => {
  return (
    <DashboardLayout
      Sidebar={(props) => <Sidebar role="batch-admin" {...props} />}
      Navbar={() => <Navbar role="batch-admin" />}
      roleTitle="Batch Admin"
      profileLink="/batch-admin/profile"
    />
  )
}

export const CompanyLayout = () => {
  return (
    <DashboardLayout
      Sidebar={(props) => <Sidebar role="company" {...props} />}
      Navbar={() => <Navbar role="company" />}
      roleTitle="Company"
      profileLink="/company/profile"
    />
  )
}
