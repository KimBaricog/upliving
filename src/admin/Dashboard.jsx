import { useCallback, useEffect, useMemo, useState } from 'react'
import logo from '../assets/logo.png'
import { supabase, listBookings, updateBooking, deleteBooking, listCallbacks, updateCallback } from '../lib/supabase'
import { statuses } from '../data/services'
import AIcon from './icons'
import BookingDrawer from './BookingDrawer'
import { BarList, ChartCard, DataTable, Legend, SERIES, StackedColumns } from './charts'
import { DAY, RANGES, bucketise, exportCsv, fmtDateTime, inWindow, initials, pctChange, rangeWindow, timeAgo } from './utils'

const statusLabel = Object.fromEntries(statuses)
const PAGE_SIZE = 15

// Views live in the URL hash: #/admin, #/admin/bookings, #/admin/callbacks
const VIEWS = [
  { id: 'overview', label: 'Overview', icon: 'overview', hash: '#/admin' },
  { id: 'bookings', label: 'Bookings', icon: 'bookings', hash: '#/admin/bookings' },
  { id: 'callbacks', label: 'Callbacks', icon: 'phone', hash: '#/admin/callbacks' },
]
const viewFromHash = () => VIEWS.find((v) => v.hash === window.location.hash.split('?')[0])?.id ?? 'overview'
const go = (id) => { window.location.hash = VIEWS.find((v) => v.id === id).hash }

// ---------------- Small building blocks ----------------
// A stat tile: label, value, and either the change vs the previous period or a short note.
// For every figure here, up is good (more requests, a higher confirmed rate).
function Kpi({ label, value, delta, unit = '%', note }) {
  const dir = delta == null || delta === 0 ? 'flat' : delta > 0 ? 'up' : 'down'
  return (
    <div className="d-kpi">
      <span className="d-kpi-label">{label}</span>
      <strong className="d-kpi-value">{value}</strong>
      {delta != null ? (
        <span className={`d-delta ${dir === 'up' ? 'good' : dir === 'down' ? 'bad' : ''}`}>
          <span aria-hidden="true">{dir === 'up' ? '▲' : dir === 'down' ? '▼' : '■'}</span>
          {dir === 'flat' ? 'No change' : `${dir === 'up' ? 'Up' : 'Down'} ${Math.abs(delta)}${unit}`}
          <span className="d-delta-vs">vs previous period</span>
        </span>
      ) : (
        <span className="d-kpi-note">{note || '\u00a0'}</span>
      )}
    </div>
  )
}

function Pager({ page, pages, total, onPage }) {
  if (pages <= 1) return null
  const from = (page - 1) * PAGE_SIZE + 1
  return (
    <div className="d-pager">
      <span>{from}–{Math.min(total, page * PAGE_SIZE)} of {total}</span>
      <div>
        <button className="d-btn sm" disabled={page === 1} onClick={() => onPage(page - 1)}>Previous</button>
        <button className="d-btn sm" disabled={page === pages} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  )
}

// ---------------- Overview ----------------
function Overview({ bookings, callbacks, onOpenBooking, onFilterBookings }) {
  const [rangeId, setRangeId] = useState('30d')
  const range = RANGES.find((r) => r.id === rangeId)
  const cbs = callbacks ?? []

  const data = useMemo(() => {
    const { start, end, prevStart } = rangeWindow(range, [...bookings, ...cbs])
    const inRange = (x) => inWindow(x.createdAt, start, end)
    const inPrev = (x) => prevStart && inWindow(x.createdAt, prevStart, start)
    const b = bookings.filter(inRange)
    const c = cbs.filter(inRange)
    const bPrev = prevStart ? bookings.filter(inPrev) : null
    const cPrev = prevStart ? cbs.filter(inPrev) : null
    const won = (list) => list.filter((x) => x.status === 'confirmed' || x.status === 'completed').length
    const rate = (list) => (list.length ? Math.round((won(list) / list.length) * 100) : null)
    const services = {}
    for (const x of b) if (x.service) services[x.service] = (services[x.service] || 0) + 1
    const { unit, buckets } = bucketise(start, end, [{ items: b }, { items: c }])
    return {
      bookings: b,
      callbacks: c,
      bookingsDelta: bPrev ? pctChange(b.length, bPrev.length) : null,
      callbacksDelta: cPrev ? pctChange(c.length, cPrev.length) : null,
      rate: rate(b),
      rateDelta: bPrev && rate(b) != null && rate(bPrev) != null ? rate(b) - rate(bPrev) : null,
      pipeline: statuses.map(([key, label]) => ({ key, label, value: b.filter((x) => x.status === key).length })),
      services: Object.entries(services).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([label, value]) => ({ label, value })),
      unit,
      buckets,
    }
  }, [bookings, cbs, range])

  // "Right now" figures (not limited by the date range).
  const waiting = bookings.filter((b) => b.status === 'new').sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const overdue = waiting.filter((b) => Date.now() - new Date(b.createdAt) > DAY).length
  const openCallbacks = cbs.filter((c) => c.status === 'new')

  const series = [
    { ...SERIES.bookings, total: data.bookings.length },
    { ...SERIES.callbacks, total: data.callbacks.length },
  ]
  const unitWord = { day: 'day', week: 'week', month: 'month' }[data.unit]

  return (
    <>
      {(overdue > 0 || openCallbacks.length > 0) && (
        <div className="d-attention" role="status">
          <AIcon name="alert" />
          <div>
            <b>Needs attention</b>
            <span>
              {overdue > 0 && `${overdue} ${overdue === 1 ? 'booking has' : 'bookings have'} waited over 24 hours for a call. `}
              {openCallbacks.length > 0 && `${openCallbacks.length} callback ${openCallbacks.length === 1 ? 'request is' : 'requests are'} open.`}
            </span>
          </div>
          <div className="d-attention-actions">
            {overdue > 0 && <button className="d-btn sm" onClick={() => onFilterBookings('new')}>View bookings</button>}
            {openCallbacks.length > 0 && <button className="d-btn sm" onClick={() => go('callbacks')}>View callbacks</button>}
          </div>
        </div>
      )}

      <div className="d-filters" role="group" aria-label="Date range">
        {RANGES.map((r) => (
          <button key={r.id} aria-pressed={r.id === rangeId} onClick={() => setRangeId(r.id)}>{r.label}</button>
        ))}
      </div>

      <section className="d-kpis" aria-label="Key figures">
        <Kpi label="Booking requests" value={data.bookings.length} delta={data.bookingsDelta} />
        <Kpi label="Callback requests" value={data.callbacks.length} delta={data.callbacksDelta} />
        <Kpi label="Confirmed or completed" value={data.rate == null ? '—' : `${data.rate}%`} delta={data.rateDelta} unit=" pts" />
        <Kpi label="Waiting for a call · now" value={waiting.length} note={overdue ? `${overdue} over 24 hours` : 'None overdue'} />
      </section>

      <div className="d-grid">
        <ChartCard
          className="span-2"
          title="Requests over time"
          subtitle={`Bookings and callback requests per ${unitWord}, ${range.label.toLowerCase()}`}
          table={<DataTable columns={['Period', 'Bookings', 'Callbacks', 'Total']} rows={data.buckets.map((b) => [b.label, b.values[0], b.values[1], b.values[0] + b.values[1]])} />}
        >
          <Legend items={series} />
          <StackedColumns buckets={data.buckets} series={series} />
        </ChartCard>

        <ChartCard
          title="Booking pipeline"
          subtitle="Where this period’s bookings are now"
          table={<DataTable columns={['Status', 'Bookings']} rows={data.pipeline.map((p) => [p.label, p.value])} />}
        >
          <BarList rows={data.pipeline} onSelect={(r) => onFilterBookings(r.key)} empty="No bookings in this period." />
        </ChartCard>

        <section className="d-card span-2">
          <header className="d-card-head">
            <div>
              <h2>Waiting for a call</h2>
              <p>New bookings nobody has contacted yet, longest waiting first</p>
            </div>
            {waiting.length > 5 && <button className="d-view-toggle" onClick={() => onFilterBookings('new')}>View all {waiting.length}</button>}
          </header>
          {waiting.length ? (
            <ul className="d-queue">
              {waiting.slice(0, 5).map((b) => {
                const late = Date.now() - new Date(b.createdAt) > DAY
                return (
                  <li key={b.id}>
                    <button onClick={() => onOpenBooking(b.id)}>
                      <span className="d-avatar" aria-hidden="true">{initials(b.name)}</span>
                      <span className="d-queue-main">
                        <strong>{b.name}</strong>
                        <small>{b.service || b.notes || 'No message'}</small>
                      </span>
                      <span className="d-queue-phone">{b.phone}</span>
                      <span className={`d-wait${late ? ' late' : ''}`} title={fmtDateTime(b.createdAt)}>
                        {late && <AIcon name="alert" size={14} />}{timeAgo(b.createdAt)}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="d-empty"><AIcon name="check" /> Everyone has been contacted.</p>
          )}
        </section>

        <ChartCard
          title="Most requested services"
          subtitle="Bookings made from a service’s “Book” button"
          table={data.services.length ? <DataTable columns={['Service', 'Bookings']} rows={data.services.map((s) => [s.label, s.value])} /> : null}
        >
          <BarList rows={data.services} stacked empty="No service-specific bookings in this period." />
        </ChartCard>
      </div>
    </>
  )
}

// ---------------- Bookings ----------------
function Bookings({ bookings, loading, filter, setFilter, onOpenBooking }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  const counts = useMemo(() => {
    const c = Object.fromEntries(statuses.map(([k]) => [k, 0]))
    for (const b of bookings) c[b.status]++
    return c
  }, [bookings])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bookings
      .filter((b) => filter === 'all' || b.status === filter)
      .filter((b) => !q || [b.reference, b.name, b.phone, b.email, b.suburb, b.service, b.notes].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => (sort === 'oldest' ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt)))
  }, [bookings, query, filter, sort])

  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const choose = (f) => { setFilter(f); setPage(1) }

  return (
    <section className="d-card d-table-card">
      <div className="d-toolbar">
        <label className="d-search">
          <AIcon name="search" size={16} />
          <input type="search" placeholder="Search name, reference, phone, message…" value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1) }} aria-label="Search bookings" />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort bookings">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        <button className="d-btn" onClick={() => exportCsv(visible)} disabled={!visible.length}><AIcon name="download" size={16} />Export CSV</button>
      </div>
      <div className="d-chips" role="group" aria-label="Filter by status">
        <button aria-pressed={filter === 'all'} onClick={() => choose('all')}>All <b>{bookings.length}</b></button>
        {statuses.map(([key, label]) => (
          <button key={key} aria-pressed={filter === key} onClick={() => choose(key)}>{label} <b>{counts[key]}</b></button>
        ))}
      </div>

      {loading ? <p className="d-empty">Loading bookings…</p> : rows.length === 0 ? (
        <p className="d-empty">{bookings.length ? 'No bookings match these filters.' : 'No bookings yet. Requests from the website’s booking form will appear here.'}</p>
      ) : (
        <div className="d-table-scroll">
          <table className="d-table">
            <thead>
              <tr><th>Customer</th><th>Contact</th><th>Service</th><th>Message</th><th>Status</th><th>Received</th></tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} onClick={() => onOpenBooking(b.id)} tabIndex="0" onKeyDown={(e) => e.key === 'Enter' && onOpenBooking(b.id)}>
                  <td data-label="Customer">
                    <span className="d-person">
                      <span className="d-avatar" aria-hidden="true">{initials(b.name)}</span>
                      <span><strong>{b.name}</strong><small>{b.reference}</small></span>
                    </span>
                  </td>
                  <td data-label="Contact"><span className="d-contact">{b.phone}<small>{b.email || b.contactMethod}</small></span></td>
                  <td data-label="Service">{b.service || <span className="d-muted">—</span>}</td>
                  <td data-label="Message"><div className="d-msg">{b.notes || <span className="d-muted">—</span>}</div></td>
                  <td data-label="Status"><span className={`pill s-${b.status}`}>{statusLabel[b.status]}</span></td>
                  <td data-label="Received" title={fmtDateTime(b.createdAt)} className="d-nowrap">{timeAgo(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={current} pages={pages} total={visible.length} onPage={setPage} />
    </section>
  )
}

// ---------------- Callbacks ----------------
const CB_FILTERS = [['new', 'Open'], ['called', 'Called'], ['closed', 'Closed'], ['all', 'All']]

function Callbacks({ callbacks, onStatus }) {
  const [filter, setFilter] = useState('new')
  if (callbacks === null) {
    return <section className="d-card"><p className="d-empty">Callback requests aren’t set up yet. Run the latest <code>supabase/schema.sql</code> in the Supabase SQL Editor.</p></section>
  }
  const count = (k) => (k === 'all' ? callbacks.length : callbacks.filter((c) => c.status === k).length)
  const shown = callbacks.filter((c) => filter === 'all' || c.status === filter)

  return (
    <section className="d-card d-table-card">
      <div className="d-chips" role="group" aria-label="Filter callbacks">
        {CB_FILTERS.map(([k, label]) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label} <b>{count(k)}</b></button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="d-empty">{filter === 'new' && callbacks.length ? <><AIcon name="check" /> All callbacks done.</> : 'No callback requests here yet. Requests made in the website chat appear here.'}</p>
      ) : (
        <ul className="d-cb-list">
          {shown.map((c) => (
            <li key={c.id} className={c.status !== 'new' ? 'done' : ''}>
              <span className="d-avatar" aria-hidden="true">{initials(c.name)}</span>
              <div className="d-cb-main">
                <div className="d-cb-top">
                  <strong>{c.name}</strong>
                  <a href={`tel:${c.phone}`}><AIcon name="phone" size={14} />{c.phone}</a>
                </div>
                <small>{c.reference} · {timeAgo(c.createdAt)} · best time: {c.bestTime || 'Anytime'}</small>
                {(c.topic || c.message) && <p>{c.topic && <b>{c.topic}</b>}{c.topic && c.message && ' – '}{c.message}</p>}
              </div>
              <div className="d-cb-actions">
                {c.status === 'new' ? (
                  <>
                    <button className="d-btn primary sm" onClick={() => onStatus(c.id, 'called')}><AIcon name="check" size={14} />Mark called</button>
                    <button className="d-btn sm" onClick={() => onStatus(c.id, 'closed')}>Close</button>
                  </>
                ) : (
                  <>
                    <span className={`pill ${c.status === 'called' ? 's-confirmed' : 's-completed'}`}>{c.status === 'called' ? 'Called' : 'Closed'}</span>
                    <button className="d-link" onClick={() => onStatus(c.id, 'new')}>Reopen</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// ---------------- Shell ----------------
export default function Dashboard({ onLogout, userEmail }) {
  const [view, setView] = useState(viewFromHash)
  const [navOpen, setNavOpen] = useState(false)
  const [bookings, setBookings] = useState([])
  const [callbacks, setCallbacks] = useState([]) // null = table not created yet
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [updated, setUpdated] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [bookingFilter, setBookingFilter] = useState('all')

  useEffect(() => {
    const onHash = () => { setView(viewFromHash()); setNavOpen(false) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const handleError = useCallback((err) => {
    if (/jwt|session|not authenticated/i.test(err.message)) onLogout()
    else setError(err.message)
  }, [onLogout])

  const load = useCallback(async () => {
    setRefreshing(true)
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
      setRefreshing(false)
    }
  }, [handleError])

  useEffect(() => {
    load()
    // Live updates when a booking or callback is added or changed (Supabase Realtime), plus a slow poll as backup.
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
      throw err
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
  const setCallbackStatus = async (id, status) => {
    try {
      await updateCallback(id, status)
      setCallbacks((list) => list.map((c) => (c.id === id ? { ...c, status } : c)))
    } catch (err) {
      handleError(err)
    }
  }
  const filterBookings = (status) => {
    setBookingFilter(status)
    go('bookings')
  }

  const newBookings = bookings.filter((b) => b.status === 'new').length
  const openCallbacks = (callbacks ?? []).filter((c) => c.status === 'new').length
  const badges = { bookings: newBookings, callbacks: openCallbacks }
  const titles = {
    overview: ['Overview', 'How requests are coming in and what needs a call'],
    bookings: ['Bookings', 'Every booking request from the website'],
    callbacks: ['Callbacks', 'Callback requests made in the website chat'],
  }
  const selected = bookings.find((b) => b.id === selectedId)
  const closeDrawer = useCallback(() => setSelectedId(null), [])

  return (
    <div className={`dash${navOpen ? ' nav-open' : ''}`}>
      <aside className="d-side" aria-label="Admin navigation">
        <a href="#/admin" className="d-brand">
          <img src={logo} alt="" width="44" height="32" />
          <span>Upliving<small>Staff dashboard</small></span>
        </a>
        <nav className="d-nav">
          {VIEWS.map((v) => (
            <a key={v.id} href={v.hash} aria-current={view === v.id ? 'page' : undefined}>
              <AIcon name={v.icon} />
              {v.label}
              {badges[v.id] > 0 && <b className="d-badge" aria-label={`${badges[v.id]} new`}>{badges[v.id]}</b>}
            </a>
          ))}
        </nav>
        <div className="d-side-foot">
          <a href="#home"><AIcon name="external" />View website</a>
          <button onClick={onLogout}><AIcon name="logout" />Sign out</button>
          {userEmail && <span className="d-user"><AIcon name="user" size={16} />{userEmail}</span>}
        </div>
      </aside>
      <button className="d-scrim" aria-label="Close menu" onClick={() => setNavOpen(false)} tabIndex={navOpen ? 0 : -1} />

      <main className="d-main">
        <header className="d-top">
          <button className="d-menu-btn" onClick={() => setNavOpen(true)} aria-label="Open menu" aria-expanded={navOpen}><AIcon name="menu" size={22} /></button>
          <div className="d-title">
            <h1>{titles[view][0]}</h1>
            <p>{titles[view][1]}</p>
          </div>
          <div className="d-top-actions">
            <span className="d-live" title={updated ? `Last updated ${updated.toLocaleTimeString('en-AU')}` : ''}>
              <i aria-hidden="true" />{updated ? `Live · ${updated.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' })}` : 'Loading…'}
            </span>
            <button className="d-btn" onClick={load} disabled={refreshing}><AIcon name="refresh" size={16} />{refreshing ? 'Refreshing…' : 'Refresh'}</button>
          </div>
        </header>

        {error && <p className="d-error" role="alert">{error}</p>}

        <div className={`d-content${refreshing && !loading ? ' is-refreshing' : ''}`}>
          {view === 'overview' && (
            loading ? <p className="d-empty">Loading…</p> : (
              <Overview bookings={bookings} callbacks={callbacks} onOpenBooking={setSelectedId} onFilterBookings={filterBookings} />
            )
          )}
          {view === 'bookings' && (
            <Bookings bookings={bookings} loading={loading} filter={bookingFilter} setFilter={setBookingFilter} onOpenBooking={setSelectedId} />
          )}
          {view === 'callbacks' && <Callbacks callbacks={callbacks} onStatus={setCallbackStatus} />}
        </div>
      </main>

      {selected && <BookingDrawer key={selected.id} booking={selected} onClose={closeDrawer} onSave={save} onDelete={remove} />}
    </div>
  )
}
