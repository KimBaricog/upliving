import { createClient } from '@supabase/supabase-js'
import { PHONE, EMAIL } from '../data/contact'

const url = import.meta.env.VITE_SUPABASE_URL
// Supabase's newer "publishable" key and the legacy "anon" key both work here.
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && key)

if (!supabaseConfigured) {
  console.warn('[upliving] Supabase is not configured. Copy .env.example to .env and add your project URL and anon key.')
}

export const supabase = supabaseConfigured ? createClient(url, key) : null

const NOT_CONFIGURED = `Bookings are not connected yet. Please call ${PHONE} or email ${EMAIL}.`
const NETWORK = 'We couldn’t reach the server. Check your connection and try again.'

const friendly = (error) => {
  if (!error) return null
  if (/fetch|network/i.test(error.message)) return new Error(NETWORK)
  return new Error(error.message)
}

// DB rows use snake_case; the UI uses camelCase.
export const fromRow = (r) => ({
  id: r.id,
  reference: r.reference,
  name: r.name,
  phone: r.phone,
  email: r.email || '',
  contactMethod: r.contact_method,
  bookingFor: r.booking_for,
  service: r.service,
  date: r.date,
  time: r.time,
  suburb: r.suburb,
  funding: r.funding,
  notes: r.notes || '',
  status: r.status,
  adminNotes: r.admin_notes || '',
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

// ---------- Public ----------
export async function submitBooking(payload) {
  if (!supabase) throw new Error(NOT_CONFIGURED)
  const { data, error } = await supabase.rpc('submit_booking', { payload })
  if (error) {
    // Messages raised by submit_booking() (code 22000) are written for customers; constraint errors are not.
    if (error.code === '22000') throw new Error(error.message)
    if (/fetch|network/i.test(error.message)) throw new Error(NETWORK)
    throw new Error('Please check your details and try again.')
  }
  return data // booking reference
}

export async function requestCallback(payload) {
  if (!supabase) throw new Error(NOT_CONFIGURED)
  const { data, error } = await supabase.rpc('request_callback', { payload })
  if (error) {
    if (error.code === '22000') throw new Error(error.message)
    if (/fetch|network/i.test(error.message)) throw new Error(NETWORK)
    throw new Error(`Sorry, that didn’t work. Please call ${PHONE} or email ${EMAIL}.`)
  }
  return data // reference
}

// ---------- Admin ----------
export async function signIn(email, password) {
  if (!supabase) throw new Error('Supabase is not configured (see .env.example).')
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw friendly(error)
  const { data: admin } = await supabase.from('admin_users').select('user_id').eq('user_id', data.user.id).maybeSingle()
  if (!admin) {
    await supabase.auth.signOut()
    throw new Error('This account does not have admin access.')
  }
}

export async function signOut() {
  await supabase?.auth.signOut()
}

export async function listBookings() {
  const { data, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false })
  if (error) throw friendly(error)
  return data.map(fromRow)
}

export async function updateBooking(id, patch) {
  const row = {}
  if (patch.status !== undefined) row.status = patch.status
  if (patch.adminNotes !== undefined) row.admin_notes = patch.adminNotes
  const { data, error } = await supabase.from('bookings').update(row).eq('id', id).select().single()
  if (error) throw friendly(error)
  return fromRow(data)
}

// Returns null when the callback table hasn't been created yet (schema.sql not re-run).
export async function listCallbacks() {
  const { data, error } = await supabase.from('callback_requests').select('*').order('created_at', { ascending: false })
  if (error) {
    if (['42P01', 'PGRST205'].includes(error.code)) return null
    throw friendly(error)
  }
  return data.map((r) => ({
    id: r.id,
    reference: r.reference,
    name: r.name,
    phone: r.phone,
    bestTime: r.best_time || '',
    topic: r.topic || '',
    message: r.message || '',
    status: r.status,
    createdAt: r.created_at,
  }))
}

export async function updateCallback(id, status) {
  const { error } = await supabase.from('callback_requests').update({ status }).eq('id', id)
  if (error) throw friendly(error)
}

export async function deleteBooking(id) {
  const { error } = await supabase.from('bookings').delete().eq('id', id)
  if (error) throw friendly(error)
}
