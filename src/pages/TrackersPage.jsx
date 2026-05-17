import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase, hasRole } from '../lib/supabase'
import { format } from 'date-fns'
import { Plus, Search, Trash2, Eye, Shield, AlertTriangle, X } from 'lucide-react'

function AddEntryModal({ type, onClose, onAdd }) {
  const { profile } = useAuth()
  const [form, setForm] = useState({ username: '', platform: 'Twitch', reason: '', notes: '' })
  const [saving, setSaving] = useState(false)

  const isAdmin = hasRole(profile?.role, 'admin')

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('trackers').insert({
      ...form,
      type,
      added_by: profile.display_name,
    })
    setSaving(false)
    onAdd()
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Add to {type === 'ban' ? 'Ban' : 'Watch'} List</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="label">Username / Display Name</label>
              <input className="input" required value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                placeholder="Username..." />
            </div>
            <div className="field">
              <label className="label">Platform</label>
              <select className="select" value={form.platform}
                onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}>
                <option>Twitch</option>
                <option>Discord</option>
                <option>TikTok</option>
                <option>All Platforms</option>
                <option>Other</option>
              </select>
            </div>
            <div className="field">
              <label className="label">Reason</label>
              <input className="input" required value={form.reason}
                onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                placeholder="Reason for ban/watch..." />
            </div>
            <div className="field">
              <label className="label">Additional Notes (optional)</label>
              <textarea className="textarea" value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                placeholder="Any extra context or details..." style={{ minHeight: 80 }} />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Adding…' : 'Add Entry'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function TrackersPage() {
  const { profile } = useAuth()
  const [tab, setTab] = useState('ban')
  const [entries, setEntries] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const canDelete = hasRole(profile?.role, 'admin')

  useEffect(() => {
    loadEntries()
  }, [tab])

  async function loadEntries() {
    setLoading(true)
    const { data } = await supabase
      .from('trackers')
      .select('*')
      .eq('type', tab)
      .order('created_at', { ascending: false })
    setEntries(data || [])
    setLoading(false)
  }

  async function deleteEntry(id) {
    if (!confirm('Remove this entry?')) return
    await supabase.from('trackers').delete().eq('id', id)
    setEntries(e => e.filter(x => x.id !== id))
  }

  const filtered = entries.filter(e =>
    !search || e.username?.toLowerCase().includes(search.toLowerCase()) ||
    e.reason?.toLowerCase().includes(search.toLowerCase()) ||
    e.platform?.toLowerCase().includes(search.toLowerCase())
  )

  const isBan = tab === 'ban'

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Trackers</h1>
          <p className="page-subtitle">Ban list and watch list — live and searchable</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={16} /> Add Entry
        </button>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'ban' ? 'active' : ''}`} onClick={() => setTab('ban')}>
          <Shield size={13} style={{ marginRight: 4 }} />
          Ban List {tab === 'ban' && entries.length > 0 && `(${entries.length})`}
        </button>
        <button className={`tab ${tab === 'watch' ? 'active' : ''}`} onClick={() => setTab('watch')}>
          <Eye size={13} style={{ marginRight: 4 }} />
          Watch List {tab === 'watch' && entries.length > 0 && `(${entries.length})`}
        </button>
      </div>

      {/* Info banner */}
      <div className="alert" style={{
        background: isBan ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)',
        border: `1px solid ${isBan ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)'}`,
        color: isBan ? '#fca5a5' : '#fde68a',
        display: 'flex', alignItems: 'center', gap: 8
      }}>
        {isBan ? <Shield size={15} /> : <AlertTriangle size={15} />}
        {isBan
          ? 'Users on the ban list are to be immediately banned on sight across all applicable platforms.'
          : 'Users on the watch list should be monitored closely. Escalate to admin if behavior worsens.'}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={15} color="var(--text3)"
          style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
        <input className="input" placeholder="Search by username, platform, or reason..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ paddingLeft: 38 }} />
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>Loading…</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>
          {search ? 'No results found.' : `No entries in the ${isBan ? 'ban' : 'watch'} list yet.`}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Platform</th>
                <th>Reason</th>
                <th>Notes</th>
                <th>Added By</th>
                <th>Date</th>
                {canDelete && <th></th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(entry => (
                <tr key={entry.id}>
                  <td>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{entry.username}</span>
                  </td>
                  <td>
                    <span className="badge" style={{
                      background: 'rgba(124,109,250,0.1)', color: 'var(--accent)',
                      border: '1px solid rgba(124,109,250,0.2)'
                    }}>{entry.platform}</span>
                  </td>
                  <td style={{ maxWidth: 200 }}>
                    <span style={{ fontSize: 13, color: 'var(--text2)' }}>{entry.reason}</span>
                  </td>
                  <td style={{ maxWidth: 160 }}>
                    <span style={{ fontSize: 12, color: 'var(--text3)' }}>{entry.notes || '—'}</span>
                  </td>
                  <td style={{ fontSize: 13 }}>{entry.added_by}</td>
                  <td style={{ fontSize: 12, color: 'var(--text3)', whiteSpace: 'nowrap' }}>
                    {format(new Date(entry.created_at), 'MMM d, yyyy')}
                  </td>
                  {canDelete && (
                    <td>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => deleteEntry(entry.id)}>
                        <Trash2 size={13} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <AddEntryModal type={tab} onClose={() => setShowAdd(false)} onAdd={loadEntries} />
      )}
    </div>
  )
}
