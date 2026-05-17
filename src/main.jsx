import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ResourcesPage from './pages/ResourcesPage'
import RosterPage from './pages/RosterPage'
import CalendarPage from './pages/CalendarPage'
import TrackersPage from './pages/TrackersPage'
import LoaPage from './pages/LoaPage'
import AdminPage from './pages/AdminPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import Layout from './components/Layout'
import './index.css'

function ProtectedRoute({ children, requiredRole }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>
  if (!user || !profile) return <Navigate to="/login" replace />
  if (profile.is_active === false) return <Navigate to="/login" replace />
  if (requiredRole && !hasRoleAccess(profile.role, requiredRole)) return <Navigate to="/" replace />
  return children
}

function hasRoleAccess(userRole, required) {
  const rank = { moderator: 1, lead_moderator: 2, admin: 3, super_admin: 4 }
  return (rank[userRole] || 0) >= (rank[required] || 0)
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<DashboardPage />} />
            <Route path="resources" element={<ResourcesPage />} />
            <Route path="roster" element={<RosterPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="trackers" element={<TrackersPage />} />
            <Route path="loa" element={<LoaPage />} />
            <Route path="admin" element={<ProtectedRoute requiredRole="admin"><AdminPage /></ProtectedRoute>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
