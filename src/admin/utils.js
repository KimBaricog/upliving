// Formatting, date ranges and CSV helpers for the admin dashboard.

export const DAY = 864e5

export const fmtDate = (iso) =>
  iso ? new Date(`${iso}T00:00`).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const fmtDateTime = (iso) =>
  new Date(iso).toLocaleString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

export const fmtShortDate = (d) => d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })

export function isoDay(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso)) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} h ago`
  const days = Math.round(hrs / 24)
  return days < 30 ? `${days} d ago` : new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const startOfDay = (d) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

// Date-range presets for the overview. `days: null` = all time.
export const RANGES = [
  { id: '7d', label: 'Last 7 days', days: 7 },
  { id: '30d', label: 'Last 30 days', days: 30 },
  { id: '90d', label: 'Last 90 days', days: 90 },
  { id: 'all', label: 'All time', days: null },
]

// The [start, end) window for a range, plus the same-length window before it (for "vs previous").
export function rangeWindow(range, items) {
  const end = startOfDay(Date.now() + DAY)
  if (range.days) {
    const start = new Date(end - range.days * DAY)
    return { start, end, prevStart: new Date(start - range.days * DAY) }
  }
  const first = items.reduce((min, x) => Math.min(min, new Date(x.createdAt)), Date.now())
  return { start: startOfDay(first), end, prevStart: null }
}

export const inWindow = (iso, start, end) => {
  const t = new Date(iso)
  return t >= start && t < end
}

// Signed percentage change, or null when there is nothing to compare with.
export function pctChange(now, before) {
  if (before == null || before === 0) return null
  return Math.round(((now - before) / before) * 100)
}

// Group counts into day / week / month buckets depending on how long the window is.
export function bucketise(start, end, series) {
  const spanDays = Math.round((end - start) / DAY)
  const unit = spanDays <= 31 ? 'day' : spanDays <= 120 ? 'week' : 'month'
  const buckets = []
  let cursor = startOfDay(start)
  if (unit === 'week') cursor.setDate(cursor.getDate() - ((cursor.getDay() + 6) % 7)) // Monday
  if (unit === 'month') cursor.setDate(1)
  while (cursor < end) {
    const next = new Date(cursor)
    if (unit === 'day') next.setDate(next.getDate() + 1)
    else if (unit === 'week') next.setDate(next.getDate() + 7)
    else next.setMonth(next.getMonth() + 1)
    const label =
      unit === 'month'
        ? cursor.toLocaleDateString('en-AU', { month: 'short', year: '2-digit' })
        : unit === 'week'
          ? `Week of ${fmtShortDate(cursor)}`
          : cursor.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' })
    const short = unit === 'month' ? cursor.toLocaleDateString('en-AU', { month: 'short' }) : fmtShortDate(cursor)
    const values = series.map((s) => s.items.filter((x) => inWindow(x.createdAt, cursor, next)).length)
    buckets.push({ key: cursor.toISOString(), label, short, values })
    cursor = next
  }
  return { unit, buckets }
}

// A "nice" axis maximum and ticks (0, 2, 4…) for small counts.
export function niceScale(max) {
  if (max <= 0) return { top: 4, ticks: [0, 2, 4] }
  const rough = max / 4
  const pow = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= rough) || pow * 10
  const stepInt = Math.max(1, Math.round(step))
  const top = Math.ceil(max / stepInt) * stepInt
  const ticks = []
  for (let v = 0; v <= top; v += stepInt) ticks.push(v)
  return { top, ticks }
}

export function exportCsv(rows, name = 'bookings') {
  const cols = ['reference', 'status', 'name', 'phone', 'email', 'contactMethod', 'bookingFor', 'service', 'notes', 'adminNotes', 'date', 'time', 'suburb', 'funding', 'createdAt', 'updatedAt']
  // Quote every cell, and neutralise spreadsheet formulas.
  const cell = (v = '') => `"${String(v ?? '').replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `upliving-${name}-${isoDay()}.csv` })
  a.click()
  URL.revokeObjectURL(url)
}

export const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
