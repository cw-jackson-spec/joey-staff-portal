import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase, hasRole, getRoleLabel, getRoleBadgeColor } from '../lib/supabase'
import { format } from 'date-fns'
import { Megaphone, Users, Shield, ClipboardList, Plus, Trash2, Pin } from 'lucide-react'

export default function DashboardPage() {
  const { profile } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [loaPending, setLoaPending] = useState(0)
  const [totalStaff, setTotalStaff] = useState(0)
  const [showAddAnnouncement, setShowAddAnnouncement] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newBody, setNewBody] = useState('')
  const [newPriority, setNewPriority] = useState('normal')
  const [saving, setSaving] = useState(false)

  const isAdmin = hasRole(profile?.role, 'admin')

  useEffect(() => {
    loadAnnouncements()
    if (isAdmin) {
      loadStats()
    }
  }, [isAdmin])

  async function loadAnnouncements() {
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(10)
    setAnnouncements(data || [])
  }

  async function loadStats() {
    const [{ count: staff }, { count: loa }] = await Promise.all([
      supabase.from('staff_profiles').select('*', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('loa_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending')
    ])
    setTotalStaff(staff || 0)
    setLoaPending(loa || 0)
  }

  async function handleAddAnnouncement(e) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('announcements').insert({
      title: newTitle,
      body: newBody,
      priority: newPriority,
      author_name: profile.display_name,
      pinned: newPriority === 'urgent'
    })
    setNewTitle(''); setNewBody(''); setNewPriority('normal')
    setShowAddAnnouncement(false)
    await loadAnnouncements()
    setSaving(false)
  }

  async function deleteAnnouncement(id) {
    await supabase.from('announcements').delete().eq('id', id)
    setAnnouncements(a => a.filter(x => x.id !== id))
  }

  async function togglePin(ann) {
    await supabase.from('announcements').update({ pinned: !ann.pinned }).eq('id', ann.id)
    await loadAnnouncements()
  }

  const priorityColor = { urgent: 'var(--red)', important: 'var(--amber)', normal: 'var(--accent)' }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">
            Welcome back, {profile?.display_name?.split(' ')[0] || 'Staff'} 👋
          </h1>
          <p className="page-subtitle">
            {getRoleLabel(profile?.role)} · {format(new Date(), 'EEEE, MMMM d yyyy')}
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowAddAnnouncement(true)}>
            <Plus size={16} /> Post Announcement
          </button>
        )}
      </div>

      {/* Admin stats */}
      {isAdmin && (
        <div className="grid-3" style={{ marginBottom: '28px' }}>
          <div className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(124,109,250,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} color="var(--accent)" />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>{totalStaff}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Active Staff</div>
            </div>
          </div>
          <div className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: loaPending > 0 ? 'rgba(245,158,11,0.15)' : 'rgba(34,197,94,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ClipboardList size={20} color={loaPending > 0 ? 'var(--amber)' : 'var(--green)'} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>{loaPending}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Pending LOAs</div>
            </div>
          </div>
          <div className="card card-sm" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(168,85,247,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={20} color="var(--purple)" />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                <span style={{ fontSize: 13, color: 'var(--green)' }}>✓ Active</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Portal Status</div>
            </div>
          </div>
        </div>
      )}

      {/* Announcements */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <Megaphone size={16} color="var(--text3)" />
        <span className="section-title" style={{ marginBottom: 0 }}>Announcements</span>
      </div>

      {announcements.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>
          No announcements yet. Check back soon.
        </div>
      )}

      {announcements.map(ann => (
        <div key={ann.id} className="announcement" style={{ borderLeftColor: priorityColor[ann.priority] || 'var(--accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                {ann.pinned && <Pin size={12} color="var(--amber)" />}
                {ann.priority === 'urgent' && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Urgent</span>
                )}
                {ann.priority === 'important' && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Important</span>
                )}
              </div>
              <div className="announcement-title">{ann.title}</div>
              <div style={{ fontSize: 14, color: 'var(--text2)', whiteSpace: 'pre-line', marginTop: 4 }}>{ann.body}</div>
              <div className="announcement-meta">
                Posted by {ann.author_name} · {format(new Date(ann.created_at), 'MMM d, yyyy')}
              </div>
            </div>
            {isAdmin && (
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => togglePin(ann)} title={ann.pinned ? 'Unpin' : 'Pin'}>
                  <Pin size={13} color={ann.pinned ? 'var(--amber)' : undefined} />
                </button>
                <button className="btn btn-danger btn-icon btn-sm" onClick={() => deleteAnnouncement(ann.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Add announcement modal */}
      {showAddAnnouncement && (
        <div className="modal-overlay" onClick={() => setShowAddAnnouncement(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Post Announcement</h3>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowAddAnnouncement(false)}>✕</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleAddAnnouncement}>
                <div className="field">
                  <label className="label">Title</label>
                  <input className="input" value={newTitle} onChange={e => setNewTitle(e.target.value)} required placeholder="Announcement title..." />
                </div>
                <div className="field">
                  <label className="label">Message</label>
                  <textarea className="textarea" value={newBody} onChange={e => setNewBody(e.target.value)} required placeholder="Write your announcement..." />
                </div>
                <div className="field">
                  <label className="label">Priority</label>
                  <select className="select" value={newPriority} onChange={e => setNewPriority(e.target.value)}>
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent (pins to top)</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowAddAnnouncement(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Posting…' : 'Post Announcement'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
