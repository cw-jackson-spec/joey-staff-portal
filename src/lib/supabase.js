import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Role hierarchy: moderator < lead_moderator < admin < super_admin
export const ROLES = {
  MODERATOR: 'moderator',
  LEAD_MODERATOR: 'lead_moderator',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
}

const ROLE_RANK = {
  moderator: 1,
  lead_moderator: 2,
  admin: 3,
  super_admin: 4,
}

export function hasRole(userRole, requiredRole) {
  return (ROLE_RANK[userRole] || 0) >= (ROLE_RANK[requiredRole] || 0)
}

export function getRoleLabel(role) {
  const labels = {
    moderator: 'Moderator',
    lead_moderator: 'Lead Moderator',
    admin: 'Administrator',
    super_admin: 'Super Admin',
  }
  return labels[role] || role
}

export function getRoleBadgeColor(role) {
  const colors = {
    moderator: '#3b82f6',
    lead_moderator: '#8b5cf6',
    admin: '#f59e0b',
    super_admin: '#ef4444',
  }
  return colors[role] || '#6b7280'
}
