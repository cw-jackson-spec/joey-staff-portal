import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { hasRole } from '../lib/supabase'
import { ExternalLink, Lock } from 'lucide-react'

const STAFF_SHEET_ID = '19XRsL7jjLh_57pYfamZNELtiz_gwSDz8i5xnnRhoaKY'
const ADMIN_SHEET_ID = '1zNsiQjGKfKNeTY4jAZoZp9E3zHefj_NcodPFDg8E-V0'

export default function RosterPage() {
  const { profile } = useAuth()
  const isAdmin = hasRole(profile?.role, 'admin')
  const [tab, setTab] = useState('staff')

  const sheetId = tab === 'admin' ? ADMIN_SHEET_ID : STAFF_SHEET_ID

  const embedUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/htmlembed?widget=true&headers=false&rm=minimal`
  const editUrl = tab === 'admin'
    ? `https://docs.google.com/spreadsheets/d/${ADMIN_SHEET_ID}/edit`
    : `https://docs.google.com/spreadsheets/d/${STAFF_SHEET_ID}/edit`

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Staff Roster</h1>
          <p className="page-subtitle">Live view — updates automatically as the spreadsheet changes</p>
        </div>
        <a href={editUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
          <ExternalLink size={14} /> Open in Sheets
        </a>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${tab === 'staff' ? 'active' : ''}`} onClick={() => setTab('staff')}>
          Staff Roster
        </button>
        {isAdmin ? (
          <button className={`tab ${tab === 'admin' ? 'active' : ''}`} onClick={() => setTab('admin')}>
            <Lock size={12} style={{ marginRight: 4 }} />
            Admin Roster
          </button>
        ) : (
          <button className="tab" disabled title="Admin access required"
            style={{ opacity: 0.4, cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Lock size={12} /> Admin Roster
          </button>
        )}
      </div>

      {tab === 'admin' && isAdmin && (
        <div className="alert alert-info" style={{ marginBottom: 16 }}>
          <strong>Admin Roster</strong> — This sheet contains personal information. Handle with care. Not visible to regular staff.
        </div>
      )}

      {/* Sheet embed */}
      <div style={{
        borderRadius: 'var(--radius-lg)', overflow: 'hidden',
        border: '1px solid var(--border)', background: 'var(--bg2)',
        minHeight: 600
      }}>
        <iframe
          key={tab}
          src={embedUrl}
          style={{ width: '100%', height: '70vh', border: 'none', display: 'block' }}
          title={tab === 'admin' ? 'Admin Roster' : 'Staff Roster'}
          loading="lazy"
        />
      </div>

      <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <div className="dot dot-green" />
        Live sync — this view reflects the current state of the Google Sheet. Any admin edits appear here within ~1 minute.
      </div>

      {/* Edit note for admins */}
      {isAdmin && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>📋 Roster Management Tips</div>
          <ul style={{ fontSize: 13, color: 'var(--text2)', paddingLeft: 16, lineHeight: 2 }}>
            <li>Edit rosters directly in Google Sheets — changes appear here automatically</li>
            <li>New mods added via Onboarding Form populate the Staff Roster automatically</li>
            <li>LOA approvals in the Admin Panel add a note to the roster</li>
            <li>Keep status columns updated (Active / LOA / Terminated)</li>
          </ul>
        </div>
      )}
    </div>
  )
}
