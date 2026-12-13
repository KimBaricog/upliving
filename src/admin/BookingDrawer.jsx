import { useEffect, useRef, useState } from 'react'
import { statuses } from '../data/services'
import AIcon from './icons'
import { fmtDate, fmtDateTime, initials, timeAgo } from './utils'

export default function BookingDrawer({ booking, onClose, onSave, onDelete }) {
  const [notes, setNotes] = useState(booking.adminNotes || '')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const panel = useRef(null)

  // Escape closes; focus moves into the panel when it opens.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    panel.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const run = async (fn) => {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  const details = [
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
  ]

  const notesChanged = notes !== (booking.adminNotes || '')

  return (
    <div className="d-overlay" onClick={onClose}>
      <aside ref={panel} tabIndex={-1} className="d-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" onClick={(e) => e.stopPropagation()}>
        <header className="d-drawer-head">
          <span className="d-avatar lg" aria-hidden="true">{initials(booking.name)}</span>
          <div>
            <h2 id="drawer-title">{booking.name}</h2>
            <small>{booking.reference} · received {timeAgo(booking.createdAt)}</small>
          </div>
          <button className="d-icon-btn" onClick={onClose} aria-label="Close"><AIcon name="close" /></button>
        </header>

        <div className="d-drawer-actions">
          <a className="d-btn primary" href={`tel:${booking.phone}`}><AIcon name="phone" size={16} />Call</a>
          {booking.email && <a className="d-btn" href={`mailto:${booking.email}?subject=${encodeURIComponent(`Your Upliving request ${booking.reference}`)}`}><AIcon name="mail" size={16} />Email</a>}
        </div>

        <div className="d-drawer-body">
          <section>
            <h3>Status</h3>
            <div className="d-status-pick" role="group" aria-label="Booking status">
              {statuses.map(([key, label]) => (
                <button key={key} className={`pill s-${key}`} aria-pressed={booking.status === key} disabled={busy}
                  onClick={() => run(() => onSave(booking.id, { status: key }))}>
                  {booking.status === key && <AIcon name="check" size={13} />}{label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3>Message</h3>
            <p className="d-quote">{booking.notes || 'No message.'}</p>
          </section>

          <section>
            <h3>Details</h3>
            <dl className="d-dl">
              {details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>

          <section>
            <h3><label htmlFor="admin-notes">Internal notes</label></h3>
            <textarea id="admin-notes" rows="4" value={notes} onChange={(e) => { setNotes(e.target.value); setSaved(false) }}
              placeholder="Call outcomes, assigned worker, follow-ups… (only staff can see this)" />
            <div className="d-notes-actions">
              <button className="d-btn primary sm" disabled={busy || !notesChanged}
                onClick={() => run(async () => { await onSave(booking.id, { adminNotes: notes }); setSaved(true) })}>Save notes</button>
              {saved && !notesChanged && <span className="d-saved"><AIcon name="check" size={14} />Saved</span>}
            </div>
          </section>

          <section>
            <h3>Activity</h3>
            <ol className="d-timeline">
              <li><b>Request received</b><span>{fmtDateTime(booking.createdAt)}</span></li>
              {booking.updatedAt && booking.updatedAt !== booking.createdAt && (
                <li><b>Last updated</b><span>{fmtDateTime(booking.updatedAt)}</span></li>
              )}
            </ol>
          </section>
        </div>

        <footer className="d-drawer-foot">
          {confirmDelete ? (
            <>
              <span>Delete this booking permanently?</span>
              <button className="d-btn danger sm" disabled={busy} onClick={() => run(() => onDelete(booking.id))}>Yes, delete</button>
              <button className="d-btn sm" onClick={() => setConfirmDelete(false)}>Keep</button>
            </>
          ) : (
            <button className="d-link-danger" onClick={() => setConfirmDelete(true)}><AIcon name="trash" size={15} />Delete booking</button>
          )}
        </footer>
      </aside>
    </div>
  )
}
