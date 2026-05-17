import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase, hasRole } from '../lib/supabase'
import { format } from 'date-fns'
import { CheckCircle, XCircle, Clock, ClipboardList } from 'lucide-react'

const STATUS_STYLES = {
  pending: { color: 'var(--amber)', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)', icon: Clock, label: 'Pending' },
  approved: { color: 'var(--green)', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)', icon: CheckCircle, label: 'Approved' },
  denied: { color: 'var(--red)', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)', icon: XCircle, label: 'Denied' },
}

function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.pending
  const Icon = s.icon
  return (
    <span className="badge" style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.color, gap: 4 }}>
      <Icon size={11} /> {s.label}
    </span>
  )
}

export default function LoaPage() {
  const { profile } = useAuth()
  const isAdmin = hasRole(profile?.role, 'admin')
  const [tab, setTab] = useState('submit')
  const [myLoAs, setMyLoAs] = useState([])
  const [allLoAs, setAllLoAs] = useState([])
  const [form, setForm] = useState({ start_date: '', end_date: '', reason: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => {
    loadMyLoAs()
    if (isAdmin) loadAllLoAs()
  }, [isAdmin])

  async function loadMyLoAs() {
    const { data } = await supabase.from('loa_requests')
      .select('*').eq('staff_id', profile.id)
      .order('created_at', { ascending: false })
    setMyLoAs(data || [])
  }

  async function loadAllLoAs() {
    const { data } = await supabase.from('loa_requests')
      .select('*').order('created_at', { ascending: false })
    setAllLoAs(data || [])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    await supabase.from('loa_requests').insert({
      staff_id: profile.id,
      staff_name: profile.display_name,
      staff_role: profile.role,
      start_date: form.start_date,
      end_date: form.end_date,
      reason: form.reason,
      status: 'pending',
    })
    setSubmitted(true)
    setSubmitting(false)
    setForm({ start_date: '', end_date: '', reason: '' })
    await loadMyLoAs()
  }

  async function handleAction(id, action) {
    setActionLoading(id)
    await supabase.from('loa_requests').update({
      status: action,
      reviewed_by: profile.display_name,
      reviewed_at: new Date().toISOString()
    }).eq('id', id)
    await loadAllLoAs()
    setActionLoading(null)
  }

  const pendingCount = allLoAs.filter(l => l.status === 'pending').length

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Leave of Absence</h1>
        <p className="page-subtitle">Submit a LOA request or check your request status</p>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'submit' ? 'active' : ''}`} onClick={() => setTab('submit')}>
          Submit Request
        </button>
        <button className={`tab ${tab === 'mine' ? 'active' : ''}`} onClick={() => setTab('mine')}>
          My Requests
        </button>
        {isAdmin && (
          <button className={`tab ${tab === 'review' ? 'active' : ''}`} onClick={() => setTab('review')}>
            Review Requests {pendingCount > 0 && (
              <span style={{ marginLeft: 6, background: 'var(--amber)', color: '#000',
                borderRadius: '999px', fontSize: 10, fontWeight: 700,
                padding: '1px 6px' }}>{pendingCount}</span>
            )}
          </button>
        )}
      </div>

      {tab === 'submit' && (
        <div style={{ maxWidth: 520 }}>
          {submitted && (
            <div className="alert alert-success">
              <strong>LOA request submitted!</strong> An administrator will review it shortly. You'll see the status update under "My Requests".
            </div>
          )}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 20 }}>
              New Leave of Absence Request
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label className="label">Your Name</label>
                <input className="input" value={profile?.display_name || ''} disabled
                  style={{ opacity: 0.6 }} />
              </div>
              <div className="grid-2">
                <div className="field">
                  <label className="label">Start Date</label>
                  <input className="input" type="date" required value={form.start_date}
                    onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
                </div>
                <div className="field">
                  <label className="label">End Date</label>
                  <input className="input" type="date" required value={form.end_date}
                    min={form.start_date}
                    onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} />
                </div>
              </div>
              <div className="field">
                <label className="label">Reason for LOA</label>
                <textarea className="textarea" required value={form.reason}
                  onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                  placeholder="Please describe the reason for your leave..." />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <ClipboardList size={15} />
                {submitting ? 'Submitting…' : 'Submit LOA Request'}
              </button>
            </form>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 12 }}>
            LOA requests are reviewed by administrators. Once approved, your status on the roster will be updated. 
            You should receive confirmation within 48 hours.
          </p>
        </div>
      )}

      {tab === 'mine' && (
        <div>
          {myLoAs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>
              You haven't submitted any LOA requests yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {myLoAs.map(loa => (
                <div key={loa.id} className="card card-sm">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <StatusBadge status={loa.status} />
                        <span style={{ fontSize: 13, color: 'var(--text3)' }}>
                          Submitted {format(new Date(loa.created_at), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                        {format(new Date(loa.start_date), 'MMM d')} – {format(new Date(loa.end_date), 'MMM d, yyyy')}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text2)' }}>{loa.reason}</div>
                      {loa.reviewed_by && (
                        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>
                          Reviewed by {loa.reviewed_by} · {format(new Date(loa.reviewed_at), 'MMM d, yyyy')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'review' && isAdmin && (
        <div>
          {allLoAs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>
              No LOA requests to review.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {allLoAs.map(loa => (
                <div key={loa.id} className="card card-sm">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 15 }}>{loa.staff_name}</span>
                        <span style={{ fontSize: 12, color: 'var(--text3)', textTransform: 'capitalize' }}>{loa.staff_role?.replace('_', ' ')}</span>
                        <StatusBadge status={loa.status} />
                      </div>
                      <div style={{ fontSize: 14, marginBottom: 4 }}>
                        <strong>{format(new Date(loa.start_date), 'MMM d')} – {format(new Date(loa.end_date), 'MMM d, yyyy')}</strong>
                        <span style={{ color: 'var(--text3)', marginLeft: 8 }}>
                          ({Math.ceil((new Date(loa.end_date) - new Date(loa.start_date)) / (1000*60*60*24))} days)
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text2)' }}>{loa.reason}</div>
                      {loa.reviewed_by && (
                        <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>
                          Reviewed by {loa.reviewed_by}
                        </div>
                      )}
                    </div>
                    {loa.status === 'pending' && (
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <button className="btn btn-sm btn-danger"
                          disabled={actionLoading === loa.id}
                          onClick={() => handleAction(loa.id, 'denied')}>
                          <XCircle size={13} /> Deny
                        </button>
                        <button className="btn btn-sm btn-primary"
                          disabled={actionLoading === loa.id}
                          style={{ background: 'var(--green)' }}
                          onClick={() => handleAction(loa.id, 'approved')}>
                          <CheckCircle size={13} /> Approve
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
