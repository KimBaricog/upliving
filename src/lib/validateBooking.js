import { allServices, contactMethods } from '../data/services'

// Field-level checks for friendly messages. The database enforces the same rules (supabase/schema.sql).
export function validateBooking(b) {
  const errors = {}
  if (b.name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!/^[+()\d\s-]{8,30}$/.test(b.phone.trim())) errors.phone = 'Please enter a valid phone number.'
  if (b.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) errors.email = 'Please enter a valid email address.'
  if (b.contactMethod === 'Email' && !b.email.trim()) errors.email = 'Add an email so we can reply by email.'
  if (!contactMethods.includes(b.contactMethod)) errors.contactMethod = 'Choose how we should contact you.'
  // Service is optional: it is only set when someone pressed "Book" on a particular service.
  if (b.service && !allServices.includes(b.service)) errors.service = 'Please choose a service from the list.'
  if (b.notes.length > 1000) errors.notes = 'Please keep your message under 1000 characters.'
  if (!b.consent) errors.consent = 'Please agree so we can contact you.'
  return errors
}
