import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase, hasRole, getRoleLabel, getRoleBadgeColor, ROLES } from '../lib/supabase'
import { format } from 'date-fns'
import { Plus, Edit2, UserX, UserCheck, Key, X, Save } from 'lucide-react'

function CreateUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ display_name: '', email: '', role: 'moderator', password: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    // Create auth user via supabase admin (uses service key on backend)
    // For the portal we'll use a Supabase Edge Function or handle via invite
    // Alternative: use signUp and have them set password via email
    const { data, error: authErr } = await supabase.auth.admin?.createUser({
      email: form.email,
      password: form.password,
      email_confirm: true,
    })

    if (authErr) {
      // Fallback: create via signUp — user will get email
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { display_name: form.display_name } }
      })
      if (signUpErr) { setError(signUpErr.message); setSaving(false); return }

      if (signUpData?.user) {
        await supabase.from('staff_profiles').upsert({
          id: signUpData.user.id,
          display_name: form.display_name,
          email: form.email,
          role: form.role,
          is_active: true,
        })
      }
    } else if (data?.user) {
      await supabase.from('staff_profiles').upsert({
        id: data.user.id,
        display_name: form.display_name,
        email: form.email,
        role: form.role,
        is_active: true,
      })
    }

    setSaving(false)
    onCreated()
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Add Staff Member</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <div className="alert alert-info" style={{ marginBottom: 16 }}>
            The new staff member will receive an email with their login link. They should then set their own password via the "Forgot Password" flow.
          </div>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="label">Display Name</label>
              <input className="input" required value={form.display_name}
                onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))}
                placeholder="Mod Name..." />
            </div>
            <div className="field">
              <label className="label">Email Address</label>
              <input className="input" type="email" required value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="staff@email.com" />
            </div>
            <div className="field">
              <label className="label">Temporary Password</label>
              <input className="input" type="password" required value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Temporary password..." />
              <span style={{ fontSize: 11, color: 'var(--text3)' }}>They should change this after first login</span>
            </div>
            <div className="field">
              <label className="label">Role</label>
              <select className="select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="moderator">Moderator</option>
                <option value="lead_moderator">Lead Moderator</option>
                <option value="admin">Administrator</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Plus size={15} /> {saving ? 'Creating…' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function EditUserModal({ user, onClose, onSaved }) {
  const [form, setForm] = useState({ display_name: user.display_name, role: user.role })
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('staff_profiles').update(form).eq('id', user.id)
    setSaving(false)
    onSaved()
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Edit {user.display_name}</h3>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose}><X size={15} /></button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="label">Display Name</label>
              <input className="input" required value={form.display_name}
                onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))} />
            </div>
            <div className="field">
              <label className="label">Role</label>
              <select className="select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="moderator">Moderator</option>
                <option value="lead_moderator">Lead Moderator</option>
                <option value="admin">Administrator</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function AdminPage() {
  const { profile } = useAuth()
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [tab, setTab] = useState('users')

  useEffect(() => {
    loadStaff()
  }, [])

  async function loadStaff() {
    setLoading(true)
    const { data } = await supabase.from('staff_profiles').select('*').order('role').order('display_name')
    setStaff(data || [])
    setLoading(false)
  }

  async function toggleActive(user) {
    const newVal = !user.is_active
    await supabase.from('staff_profiles').update({ is_active: newVal }).eq('id', user.id)
    setStaff(s => s.map(u => u.id === user.id ? { ...u, is_active: newVal } : u))
  }

  async function sendPasswordReset(email) {
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })
    alert(`Password reset email sent to ${email}`)
  }

  const roleOrder = { super_admin: 0, admin: 1, lead_moderator: 2, moderator: 3 }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-subtitle">User management, accounts, and portal settings</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> Add Staff Member
        </button>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          Staff Accounts ({staff.length})
        </button>
        <button className={`tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>
          Portal Info
        </button>
      </div>

      {tab === 'users' && (
        loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>Loading…</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {[...staff].sort((a, b) => (roleOrder[a.role] ?? 9) - (roleOrder[b.role] ?? 9)).map(user => {
                  const roleColor = getRoleBadgeColor(user.role)
                  const isSelf = user.id === profile?.id
                  return (
                    <tr key={user.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: '50%',
                            background: `${roleColor}22`, border: `1px solid ${roleColor}44`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: 12, color: roleColor
                          }}>{(user.display_name || 'U')[0].toUpperCase()}</div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>
                              {user.display_name} {isSelf && <span style={{ fontSize: 11, color: 'var(--text3)' }}>(you)</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--text2)' }}>{user.email}</td>
                      <td>
                        <span className="badge" style={{
                          background: `${roleColor}18`, border: `1px solid ${roleColor}30`, color: roleColor
                        }}>{getRoleLabel(user.role)}</span>
                      </td>
                      <td>
                        <span className="badge" style={user.is_active
                          ? { background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: 'var(--green)' }
                          : { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--red)' }}>
                          {user.is_active ? '● Active' : '● Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-icon btn-sm" title="Edit"
                            onClick={() => setEditUser(user)}>
                            <Edit2 size={13} />
                          </button>
                          <button className="btn btn-ghost btn-icon btn-sm" title="Send password reset"
                            onClick={() => sendPasswordReset(user.email)}>
                            <Key size={13} />
                          </button>
                          {!isSelf && (
                            <button
                              className={`btn btn-icon btn-sm ${user.is_active ? 'btn-danger' : 'btn-ghost'}`}
                              title={user.is_active ? 'Deactivate' : 'Reactivate'}
                              onClick={() => toggleActive(user)}>
                              {user.is_active ? <UserX size={13} /> : <UserCheck size={13} />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'settings' && (
        <div style={{ maxWidth: 600 }}>
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 12 }}>🔗 Connected Resources</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'var(--text2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Staff Roster</span>
                <span style={{ fontFamily: 'monospace', fontSize: 11 }}>19XRsL7jjLh_57pYfamZNELtiz_gwSDz8i5xnnRhoaKY</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Admin Roster</span>
                <span style={{ fontFamily: 'monospace', fontSize: 11 }}>1zNsiQjGKfKNeTY4jAZoZp9E3zHefj_NcodPFDg8E-V0</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Ban/Watch Tracker</span>
                <span style={{ fontFamily: 'monospace', fontSize: 11 }}>1sDeV51DY7Mb8IBnIyvtPoi4q02lGS2cIY-Ujbk6uLYs</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Calendar</span>
                <span style={{ fontFamily: 'monospace', fontSize: 11 }}>joeysmallerztarp@gmail.com</span>
              </div>
            </div>
          </div>
          <div className="card">
            <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 8 }}>📋 Role Permissions</div>
            {[
              { role: 'Moderator', perms: 'Dashboard, Resources (Mod), Roster (basic), Calendar, Trackers (read/add), LOA Submit' },
              { role: 'Lead Moderator', perms: 'All above + Lead Mod Resources (SOPs, Training, Templates)' },
              { role: 'Administrator', perms: 'All above + Admin Resources, Admin Roster tab, LOA Review/Approval, Admin Panel' },
              { role: 'Super Admin', perms: 'Full access to everything including creating/deactivating accounts' },
            ].map(r => (
              <div key={r.role} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 3, color: getRoleBadgeColor(r.role.toLowerCase().replace(' ', '_')) }}>
                  {r.role}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{r.perms}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showCreate && <CreateUserModal onClose={() => setShowCreate(false)} onCreated={loadStaff} />}
      {editUser && <EditUserModal user={editUser} onClose={() => setEditUser(null)} onSaved={loadStaff} />}
    </div>
  )
}
