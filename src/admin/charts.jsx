import { useState } from 'react'
import { niceScale } from './utils'

// Chart colours, checked with the dataviz palette validator (light surface):
// lightness band, chroma, colour-blind separation and normal-vision separation all pass.
// The gold is below 3:1 contrast on white, so its values are always also given as text
// (legend, tooltip and table view) – never by colour alone.
export const SERIES = {
  bookings: { label: 'Bookings', color: '#7646c2' },
  callbacks: { label: 'Callbacks', color: '#e0a82e' },
}

// A card with a title, and a toggle between the chart and the same data as a table.
export function ChartCard({ title, subtitle, table, children, className = '' }) {
  const [asTable, setAsTable] = useState(false)
  return (
    <section className={`d-card ${className}`}>
      <header className="d-card-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {table && (
          <button className="d-view-toggle" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}>
            {asTable ? 'Chart' : 'Table'}
          </button>
        )}
      </header>
      {asTable && table ? <div className="d-table-view">{table}</div> : children}
    </section>
  )
}

export function Legend({ items }) {
  return (
    <ul className="d-legend">
      {items.map((s) => (
        <li key={s.label}>
          <i style={{ background: s.color }} aria-hidden="true" />
          {s.label}
          {s.total != null && <b>{s.total}</b>}
        </li>
      ))}
    </ul>
  )
}

// Stacked columns: one column per day/week/month, bookings at the base and callbacks on top.
export function StackedColumns({ buckets, series }) {
  const [active, setActive] = useState(null)
  const totals = buckets.map((b) => b.values.reduce((a, v) => a + v, 0))
  const { top, ticks } = niceScale(Math.max(0, ...totals))
  // Label about five columns along the x axis, always including the first and last.
  const every = Math.max(1, Math.ceil(buckets.length / 5))
  const showLabel = (i) => i === 0 || i === buckets.length - 1 || (i % every === 0 && buckets.length - 1 - i >= every)

  return (
    <div className="d-colchart" onPointerLeave={() => setActive(null)}>
      <div className="d-yaxis" aria-hidden="true">
        {ticks.map((t) => (
          <span key={t} style={{ bottom: `${(t / top) * 100}%` }}>{t}</span>
        ))}
      </div>
      <div className="d-plot">
        {ticks.map((t) => (
          <i key={t} className={`d-gridline${t === 0 ? ' base' : ''}`} style={{ bottom: `${(t / top) * 100}%` }} aria-hidden="true" />
        ))}
        <div className="d-cols" role="list" aria-label="Requests by period">
          {buckets.map((b, i) => {
            const total = totals[i]
            return (
              <div
                key={b.key}
                role="listitem"
                tabIndex={0}
                className={`d-col${active === i ? ' active' : ''}`}
                aria-label={`${b.label}: ${series.map((s, k) => `${b.values[k]} ${s.label.toLowerCase()}`).join(', ')}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <div className="d-stack" style={{ height: `${(total / top) * 100}%` }}>
                  {series.map((s, k) =>
                    b.values[k] > 0 ? (
                      <span key={s.label} style={{ flexGrow: b.values[k], background: s.color }} />
                    ) : null,
                  )}
                </div>
                {active === i && (
                  <div className={`d-tip${i > buckets.length * 0.66 ? ' left' : ''}`} role="tooltip">
                    <small>{b.label}</small>
                    {series.map((s, k) => (
                      <div key={s.label} className="d-tip-row">
                        <i style={{ background: s.color }} />
                        <b>{b.values[k]}</b>
                        <span>{s.label}</span>
                      </div>
                    ))}
                    <div className="d-tip-total"><b>{total}</b><span>Total</span></div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <div className="d-xaxis" aria-hidden="true">
          {buckets.map((b, i) => (
            <span key={b.key}>{showLabel(i) ? b.short : ''}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

// Ranked horizontal bars (one hue), with the value at the bar's end.
// `onSelect` makes each row a button (e.g. to filter the bookings list).
export function BarList({ rows, color = SERIES.bookings.color, onSelect, stacked = false, empty = 'No data yet.' }) {
  if (!rows.length) return <p className="d-empty">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <ul className={`d-barlist${stacked ? " stacked" : ""}`}>
      {rows.map((r) => {
        const inner = (
          <>
            <span className="d-bar-name">{r.icon}{r.label}</span>
            <span className="d-bar-track">
              <i style={{ width: r.value ? `max(4px, ${(r.value / max) * 100}%)` : 0, background: color }} />
            </span>
            <b className="d-bar-value">{r.value}</b>
          </>
        )
        return (
          <li key={r.label}>
            {onSelect ? (
              <button onClick={() => onSelect(r)} title={`Show ${r.label.toLowerCase()} bookings`}>{inner}</button>
            ) : (
              <div>{inner}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

// A simple accessible table for a chart's "Table" view.
export function DataTable({ columns, rows }) {
  return (
    <table className="d-datatable">
      <thead>
        <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>
        ))}
      </tbody>
    </table>
  )
}
