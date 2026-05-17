import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { user, signIn, resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState('login') // login | forgot
  const [resetSent, setResetSent] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await signIn(email, password)
    if (error) setError(error.message)
    setLoading(false)
  }

  async function handleReset(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await resetPassword(email)
    if (error) setError(error.message)
    else setResetSent(true)
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: '20px', position: 'relative', overflow: 'hidden'
    }}>
      {/* Background grid effect */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.04,
        backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />
      {/* Glow */}
      <div style={{
        position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)',
        width: '600px', height: '400px',
        background: 'radial-gradient(ellipse, rgba(124,109,250,0.12) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      <div style={{ width: '100%', maxWidth: '400px', position: 'relative' }}>
        {/* Logo / Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'linear-gradient(135deg, var(--accent) 0%, #a855f7 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', fontSize: '24px', fontWeight: '800',
            fontFamily: 'var(--font-display)', color: '#fff',
            boxShadow: '0 8px 24px rgba(124,109,250,0.4)'
          }}>JS</div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: '800',
            letterSpacing: '-0.02em', marginBottom: '6px'
          }}>Joey Smallerz</h1>
          <p style={{ color: 'var(--text2)', fontSize: '14px' }}>Staff Portal — Authorized Access Only</p>
        </div>

        <div className="card" style={{ border: '1px solid var(--border2)' }}>
          {mode === 'login' ? (
            <>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '700', marginBottom: '20px' }}>
                Sign In
              </h2>
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={handleLogin}>
                <div className="field">
                  <label className="label">Email Address</label>
                  <input className="input" type="email" value={email}
                    onChange={e => setEmail(e.target.value)} required
                    placeholder="your@email.com" autoComplete="email" />
                </div>
                <div className="field">
                  <label className="label">Password</label>
                  <input className="input" type="password" value={password}
                    onChange={e => setPassword(e.target.value)} required
                    placeholder="••••••••" autoComplete="current-password" />
                </div>
                <button className="btn btn-primary" type="submit" disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', marginTop: '8px', padding: '12px' }}>
                  {loading ? 'Signing in…' : 'Sign In'}
                </button>
              </form>
              <button onClick={() => setMode('forgot')}
                style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: '13px',
                  cursor: 'pointer', marginTop: '16px', display: 'block', textAlign: 'center', width: '100%' }}>
                Forgot password?
              </button>
            </>
          ) : (
            <>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
                Reset Password
              </h2>
              <p style={{ color: 'var(--text2)', fontSize: '14px', marginBottom: '20px' }}>
                Enter your email and we'll send a reset link.
              </p>
              {error && <div className="alert alert-error">{error}</div>}
              {resetSent ? (
                <div className="alert alert-success">Check your email for a reset link!</div>
              ) : (
                <form onSubmit={handleReset}>
                  <div className="field">
                    <label className="label">Email Address</label>
                    <input className="input" type="email" value={email}
                      onChange={e => setEmail(e.target.value)} required placeholder="your@email.com" />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={loading}
                    style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>
                    {loading ? 'Sending…' : 'Send Reset Link'}
                  </button>
                </form>
              )}
              <button onClick={() => { setMode('login'); setResetSent(false); setError('') }}
                style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: '13px',
                  cursor: 'pointer', marginTop: '16px', display: 'block', textAlign: 'center', width: '100%' }}>
                ← Back to sign in
              </button>
            </>
          )}
        </div>

        <p style={{ textAlign: 'center', color: 'var(--text3)', fontSize: '12px', marginTop: '20px' }}>
          Access restricted to authorized staff only.<br />Contact an Administrator if you need access.
        </p>
      </div>
    </div>
  )
}
