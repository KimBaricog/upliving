import { useCallback, useEffect, useMemo, useState } from 'react'
import logo from '../assets/logo.png'
import { supabase, signIn, signOut, listBookings, updateBooking, deleteBooking, listCallbacks, updateCallback } from '../lib/supabase'
import { statuses } from '../data/services'
import './admin.css'

const statusLabel = Object.fromEntries(statuses)

const fmtDate = (iso) => (iso ? new Date(`${iso}T00:00`).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—')
const fmtDateTime = (iso) => new Date(iso).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

function isoDay(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso)) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} h ago`
  const days = Math.round(hrs / 24)
  return days < 30 ? `${days} d ago` : fmtDateTime(iso)
}

function exportCsv(rows) {
  const cols = ['reference', 'status', 'name', 'phone', 'email', 'contactMethod', 'bookingFor', 'service', 'date', 'time', 'suburb', 'funding', 'notes', 'adminNotes', 'createdAt']
  // Quote every cell, and neutralise spreadsheet formulas.
  const cell = (v = '') => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `upliving-bookings-${isoDay()}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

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

// ---------------- Detail drawer ----------------
function Detail({ booking, onClose, onSave, onDelete }) {
  const [notes, setNotes] = useState(booking.adminNotes || '')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const run = async (fn) => {
    setBusy(true)
    try { await fn() } finally { setBusy(false) }
  }

  const rows = [
    ['Phone', <a key="tel" href={`tel:${booking.phone}`}>{booking.phone}</a>],
    ['Email', booking.email ? <a key="mail" href={`mailto:${booking.email}`}>{booking.email}</a> : '—'],
    ['Prefers', booking.contactMethod],
    ['Booking for', booking.bookingFor],
    // Service is only set when the customer pressed "Book" on a particular service.
    ['Service', booking.service || 'Not specified'],
    // Older bookings (before the form was shortened) also have these details.
    ...(booking.date ? [['Preferred date', fmtDate(booking.date)]] : []),
    ...(booking.time ? [['Preferred time', booking.time]] : []),
    ...(booking.suburb ? [['Suburb', booking.suburb]] : []),
    ...(booking.funding ? [['Plan managed', booking.funding]] : []),
    ['Received', fmtDateTime(booking.createdAt)],
    ['Last updated', fmtDateTime(booking.updatedAt)],
  ]

  return (
    <div className="a-overlay" onClick={onClose}>
      <aside className="a-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" onClick={(e) => e.stopPropagation()}>
        <header>
          <div>
            <small>{booking.reference}</small>
            <h2 id="drawer-title">{booking.name}</h2>
          </div>
          <button className="a-icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </header>

        <div className="a-drawer-body">
          <section>
            <h3>Status</h3>
            <div className="a-status-pick">
              {statuses.map(([key, label]) => (
                <button key={key} className={`pill s-${key}`} aria-pressed={booking.status === key} disabled={busy}
                  onClick={() => run(() => onSave(booking.id, { status: key }))}>{label}</button>
              ))}
            </div>
          </section>

          <dl className="a-dl">
            {rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>

          <section>
            <h3>Message</h3>
            <p className="a-quote">{booking.notes || 'No message.'}</p>
          </section>

          <section>
            <h3><label htmlFor="admin-notes">Internal notes</label></h3>
            <textarea id="admin-notes" rows="4" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Call outcomes, assigned worker, follow-ups… (only staff can see this)" />
            <button className="btn primary sm" disabled={busy || notes === (booking.adminNotes || '')}
              onClick={() => run(() => onSave(booking.id, { adminNotes: notes }))}>Save notes</button>
          </section>
        </div>

        <footer>
          {confirmDelete ? (
            <>
              <span>Delete this booking permanently?</span>
              <button className="btn sm a-danger" disabled={busy} onClick={() => run(() => onDelete(booking.id))}>Yes, delete</button>
              <button className="btn sm outline" onClick={() => setConfirmDelete(false)}>Keep</button>
            </>
          ) : (
            <button className="a-link-danger" onClick={() => setConfirmDelete(true)}>Delete booking</button>
          )}
        </footer>
      </aside>
    </div>
  )
}

// ---------------- Dashboard ----------------
function Dashboard({ onLogout }) {
  const [bookings, setBookings] = useState([])
  const [callbacks, setCallbacks] = useState([]) // null = table not created yet
  const [showClosedCallbacks, setShowClosedCallbacks] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('received')
  const [selectedId, setSelectedId] = useState(null)
  const [updated, setUpdated] = useState(null)

  const handleError = useCallback((err) => {
    if (/jwt|session|not authenticated/i.test(err.message)) onLogout()
    else setError(err.message)
  }, [onLogout])

  const load = useCallback(async () => {
    try {
      const [b, c] = await Promise.all([listBookings(), listCallbacks()])
      setBookings(b)
      setCallbacks(c)
      setUpdated(new Date())
      setError('')
    } catch (err) {
      handleError(err)
    } finally {
      setLoading(false)
    }
  }, [handleError])

  useEffect(() => {
    load()
    // Live updates when a booking is added or changed (needs Realtime – see schema.sql), plus a slow poll as backup.
    const channel = supabase.channel('bookings-admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'callback_requests' }, () => load())
      .subscribe()
    const t = setInterval(load, 60_000)
    return () => {
      clearInterval(t)
      supabase.removeChannel(channel)
    }
  }, [load])

  const save = async (id, patch) => {
    try {
      const booking = await updateBooking(id, patch)
      setBookings((list) => list.map((b) => (b.id === id ? booking : b)))
    } catch (err) {
      handleError(err)
    }
  }
  const setCallbackStatus = async (id, status) => {
    try {
      await updateCallback(id, status)
      setCallbacks((list) => list.map((c) => (c.id === id ? { ...c, status } : c)))
    } catch (err) {
      handleError(err)
    }
  }
  const remove = async (id) => {
    try {
      await deleteBooking(id)
      setBookings((list) => list.filter((b) => b.id !== id))
      setSelectedId(null)
    } catch (err) {
      handleError(err)
    }
  }

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 864e5
    const counts = Object.fromEntries(statuses.map(([k]) => [k, 0]))
    const services = {}
    for (const b of bookings) {
      counts[b.status]++
      if (b.service) services[b.service] = (services[b.service] || 0) + 1
    }
    return {
      counts,
      total: bookings.length,
      thisWeek: bookings.filter((b) => new Date(b.createdAt) > weekAgo).length,

      services: Object.entries(services).sort((a, b) => b[1] - a[1]).slice(0, 6),
      // New requests nobody has contacted yet, longest-waiting first.
      waiting: bookings
        .filter((b) => b.status === 'new')
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(0, 8),
      overdue: bookings.filter((b) => b.status === 'new' && Date.now() - new Date(b.createdAt) > 864e5).length,
    }
  }, [bookings])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bookings
      .filter((b) => filter === 'all' || b.status === filter)
      .filter((b) => !q || [b.reference, b.name, b.phone, b.email, b.suburb, b.service, b.notes].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => (sort === 'oldest' ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt)))
  }, [bookings, query, filter, sort])

  const openCallbacks = callbacks?.filter((c) => c.status === 'new') ?? []
  const shownCallbacks = (callbacks ?? []).filter((c) => showClosedCallbacks || c.status === 'new')
  const selected = bookings.find((b) => b.id === selectedId)
  const maxService = stats.services[0]?.[1] || 1

  return (
    <div className="admin">
      <header className="a-top">
        <div className="a-wrap a-top-row">
          <a href="#/admin" className="a-brand"><img src={logo} alt="" width="40" /><span>Upliving <b>Admin</b></span></a>
          <div className="a-top-actions">
            <a href="#home" className="a-ghost">View website</a>
            <button className="a-ghost" onClick={onLogout}>Sign out</button>
          </div>
        </div>
      </header>

      <main className="a-wrap">
        <div className="a-title">
          <div>
            <h1>Dashboard</h1>
            <p>{updated ? `Updated ${updated.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })} · live`: 'Loading…'}</p>
          </div>
          <div className="a-title-actions">
            <button className="btn outline sm" onClick={load}>Refresh</button>
            <button className="btn primary sm" onClick={() => exportCsv(visible)} disabled={!visible.length}>Export CSV</button>
          </div>
        </div>

        {error && <p className="a-error" role="alert">{error}</p>}
        {stats.overdue > 0 && (
          <button className="a-alert" onClick={() => { setFilter('new'); setSort('received') }}>
            <b>{stats.overdue}</b> new {stats.overdue === 1 ? 'request has' : 'requests have'} waited more than 24 hours for a call. Show them →
          </button>
        )}

        <section className="a-stats">
          <div className="a-stat"><span>Total requests</span><strong>{stats.total}</strong></div>
          <div className="a-stat accent"><span>New · awaiting contact</span><strong>{stats.counts.new}</strong></div>
          <div className="a-stat"><span>Confirmed</span><strong>{stats.counts.confirmed}</strong></div>
          <div className="a-stat"><span>Received last 7 days</span><strong>{stats.thisWeek}</strong></div>
          <a className="a-stat gold" href="#callbacks"><span>Callbacks to make</span><strong>{openCallbacks.length}</strong></a>
        </section>

        <section className="a-panel a-callbacks" id="callbacks">
          <div className="a-toolbar">
            <h2>Callback requests from chat</h2>
            {callbacks?.length > 0 && (
              <label className="a-toggle"><input type="checkbox" checked={showClosedCallbacks} onChange={(e) => setShowClosedCallbacks(e.target.checked)} /> Show called &amp; closed</label>
            )}
          </div>
          {callbacks === null ? (
            <p className="a-empty">Callback requests aren’t set up yet. Run the latest <code>supabase/schema.sql</code> in the Supabase SQL Editor.</p>
          ) : shownCallbacks.length === 0 ? (
            <p className="a-empty">{callbacks.length ? 'All callbacks done. 🎉' : 'No callback requests yet. Requests made in the website chat appear here.'}</p>
          ) : (
            <ul className="a-cb-list">
              {shownCallbacks.map((c) => (
                <li key={c.id} className={c.status !== 'new' ? 'done' : ''}>
                  <div className="a-cb-main">
                    <strong>{c.name}</strong>
                    <a href={`tel:${c.phone}`}>{c.phone}</a>
                    <small>{c.reference} · {timeAgo(c.createdAt)} · best time: {c.bestTime || 'Anytime'}</small>
                    {(c.topic || c.message) && <p>{c.topic && <b>{c.topic}</b>}{c.topic && c.message && ' – '}{c.message}</p>}
                  </div>
                  <div className="a-cb-actions">
                    {c.status === 'new' ? (
                      <>
                        <button className="btn primary sm" onClick={() => setCallbackStatus(c.id, 'called')}>Mark called</button>
                        <button className="btn outline sm" onClick={() => setCallbackStatus(c.id, 'closed')}>Close</button>
                      </>
                    ) : (
                      <>
                        <span className={`pill ${c.status === 'called' ? 's-confirmed' : 's-completed'}`}>{c.status === 'called' ? 'Called' : 'Closed'}</span>
                        <button className="a-link" onClick={() => setCallbackStatus(c.id, 'new')}>Reopen</button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="a-panels">
          <div className="a-panel">
            <h2>Waiting for a call</h2>
            {stats.waiting.length ? (
              <ul className="a-upcoming">
                {stats.waiting.map((b) => (
                  <li key={b.id}>
                    <button onClick={() => setSelectedId(b.id)}>
                      <time title={fmtDateTime(b.createdAt)}>{timeAgo(b.createdAt)}</time>
                      <span><strong>{b.name}</strong><small>{b.phone}{b.service ? ` · ${b.service}` : ''}</small></span>
                      <em className={`pill s-${b.status}`}>{statusLabel[b.status]}</em>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="a-empty">Everyone has been contacted.</p>}
          </div>

          <div className="a-panel">
            <h2>Most requested services</h2>
            {stats.services.length ? (
              <ul className="a-bars">
                {stats.services.map(([name, n]) => (
                  <li key={name}>
                    <span>{name}</span>
                    <div><i style={{ width: `${(n / maxService) * 100}%` }} /></div>
                    <b>{n}</b>
                  </li>
                ))}
              </ul>
            ) : <p className="a-empty">No data yet.</p>}
            <h2 className="a-mt">Pipeline</h2>
            <div className="a-pipeline">
              {statuses.map(([key, label]) => (
                <button key={key} onClick={() => setFilter(key)}><b>{stats.counts[key]}</b><span className={`pill s-${key}`}>{label}</span></button>
              ))}
            </div>
          </div>
        </section>

        <section className="a-panel a-table-panel">
          <div className="a-toolbar">
            <h2>Bookings</h2>
            <input type="search" placeholder="Search name, reference, phone, message…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search bookings" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort bookings">
              <option value="received">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
          <div className="a-filters" role="group" aria-label="Filter by status">
            <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All <b>{stats.total}</b></button>
            {statuses.map(([key, label]) => (
              <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} <b>{stats.counts[key]}</b></button>
            ))}
          </div>

          {loading ? <p className="a-empty">Loading bookings…</p> : visible.length === 0 ? (
            <p className="a-empty">{bookings.length ? 'No bookings match these filters.' : 'No bookings yet. Requests from the website’s booking form will appear here.'}</p>
          ) : (
            <div className="a-table-scroll">
              <table className="a-table">
                <thead>
                  <tr><th>Customer</th><th>Service</th><th>Message</th><th>Status</th><th>Received</th></tr>
                </thead>
                <tbody>
                  {visible.map((b) => (
                    <tr key={b.id} onClick={() => setSelectedId(b.id)} tabIndex="0" onKeyDown={(e) => e.key === 'Enter' && setSelectedId(b.id)}>
                      <td><strong>{b.name}</strong><small>{b.reference} · {b.phone}</small></td>
                      <td>{b.service || '—'}</td>
                      <td><div className="a-msg">{b.notes || '—'}</div></td>
                      <td><span className={`pill s-${b.status}`}>{statusLabel[b.status]}</span></td>
                      <td title={fmtDateTime(b.createdAt)}>{timeAgo(b.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selected && <Detail key={selected.id} booking={selected} onClose={() => setSelectedId(null)} onSave={save} onDelete={remove} />}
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
  return session ? <Dashboard onLogout={logout} /> : <Login />
}
