import { useCallback, useEffect, useState } from 'react'
import logo from '../assets/logo.png'
import { supabase, signIn, signOut } from '../lib/supabase'
import Dashboard from './Dashboard'
import './admin.css'
import './dashboard.css'

// ---------------- Login ----------------
function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await signIn(email.trim(), password) // the session listener in <Admin> switches to the dashboard
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-login">
      <form onSubmit={submit}>
        <img src={logo} alt="Upliving" width="64" />
        <h1>Staff sign in</h1>
        <p>View and manage booking requests.</p>
        <label>
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus autoComplete="username" />
        </label>
        <label>
          <span>Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        {error && <p className="a-error" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy || !email || !password}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a href="#home" className="a-back">← Back to website</a>
      </form>
    </div>
  )
}

export default function Admin() {
  const [session, setSession] = useState(undefined) // undefined = still checking

  useEffect(() => {
    document.title = 'Admin · Upliving'
    return () => { document.title = 'Upliving | NDIS Care and Community Services in Melbourne' }
  }, [])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const logout = useCallback(() => { signOut() }, [])

  if (!supabase) {
    return (
      <div className="admin-login">
        <div className="a-card">
          <h1>Supabase isn’t connected</h1>
          <p>Copy <code>.env.example</code> to <code>.env</code>, add your Supabase project URL and anon key, then restart <code>npm run dev</code>.</p>
          <a href="#home" className="a-back">← Back to website</a>
        </div>
      </div>
    )
  }
  if (session === undefined) return <p className="admin-loading">Loading…</p>
  return session ? <Dashboard onLogout={logout} userEmail={session.user?.email} /> : <Login />
}
