import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { hasRole, getRoleLabel, getRoleBadgeColor } from '../lib/supabase'
import {
  LayoutDashboard, BookOpen, Users, Calendar, Shield, FileText,
  Settings, LogOut, AlertTriangle, ClipboardList, ChevronRight
} from 'lucide-react'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/resources', label: 'Resources', icon: BookOpen },
  { to: '/roster', label: 'Staff Roster', icon: Users },
  { to: '/calendar', label: 'Stream Calendar', icon: Calendar },
  { to: '/trackers', label: 'Ban & Watch List', icon: Shield },
  { to: '/loa', label: 'Leave of Absence', icon: ClipboardList },
  { to: '/admin', label: 'Admin Panel', icon: Settings, requiredRole: 'admin' },
]

export default function Layout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  const roleColor = getRoleBadgeColor(profile?.role)
  const visibleNav = navItems.filter(item =>
    !item.requiredRole || hasRole(profile?.role, item.requiredRole)
  )

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: 'var(--sidebar-w)', flexShrink: 0,
        background: 'var(--bg2)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden'
      }}>
        {/* Brand */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
              background: 'linear-gradient(135deg, var(--accent) 0%, #a855f7 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '14px', color: '#fff'
            }}>JS</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '15px' }}>Joey Smallerz</div>
              <div style={{ fontSize: '11px', color: 'var(--text3)' }}>Staff Portal</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 8px' }}>
          <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text3)',
            textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 8px', marginBottom: '8px' }}>
            Navigation
          </div>
          {visibleNav.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '9px 10px', borderRadius: '8px', marginBottom: '2px',
                textDecoration: 'none', fontSize: '14px', fontWeight: '500',
                transition: 'all 0.15s ease',
                background: isActive ? 'var(--accent-glow)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text2)',
                borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              })}
            >
              <item.icon size={17} strokeWidth={1.8} />
              {item.label}
              {item.requiredRole && (
                <span style={{ marginLeft: 'auto', fontSize: '10px', opacity: 0.5 }}>⚡</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '10px', borderRadius: '10px', background: 'var(--bg3)',
            marginBottom: '8px'
          }}>
            <div style={{
              width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
              background: `${roleColor}22`, border: `1px solid ${roleColor}44`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '13px',
              color: roleColor
            }}>
              {(profile?.display_name || 'U')[0].toUpperCase()}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '600', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile?.display_name || 'Staff Member'}
              </div>
              <div style={{ fontSize: '11px', fontWeight: '600', color: roleColor, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {getRoleLabel(profile?.role)}
              </div>
            </div>
          </div>
          <button onClick={handleSignOut} className="btn btn-ghost btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}>
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 28px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
