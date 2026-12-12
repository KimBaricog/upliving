import { allServices, NOT_SURE, timeSlots, fundingTypes, contactMethods } from '../data/services'

export function localToday() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Field-level checks for friendly messages. The database enforces the same rules (supabase/schema.sql).
export function validateBooking(b) {
  const errors = {}
  if (b.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[+()\d\s-]{8,30}$/.test(b.phone.trim())) errors.phone = 'Please enter a valid phone number.'
  if (b.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) errors.email = 'Please enter a valid email address.'
  if (b.contactMethod === 'Email' && !b.email.trim()) errors.email = 'Add an email so we can reply by email.'
  if (!contactMethods.includes(b.contactMethod)) errors.contactMethod = 'Choose how we should contact you.'
  if (![...allServices, NOT_SURE].includes(b.service)) errors.service = 'Choose a service.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date)) errors.date = 'Choose a date.'
  else if (b.date < localToday()) errors.date = 'Choose today or a later date.'
  if (!timeSlots.includes(b.time)) errors.time = 'Choose a time of day.'
  if (b.suburb.trim().length < 2) errors.suburb = 'Please enter your suburb.'
  if (!fundingTypes.includes(b.funding)) errors.funding = 'Choose how your plan is managed.'
  if (!b.consent) errors.consent = 'Please agree so we can contact you.'
  return errors
}
