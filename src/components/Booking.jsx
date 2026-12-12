import { useState } from 'react'
import { serviceAreas, NOT_SURE, timeSlots, fundingTypes, contactMethods } from '../data/services'
import { validateBooking, localToday as today } from '../lib/validateBooking'
import { images } from '../data/images'
import Photo from './Photo'

const empty = {
  name: '', phone: '', email: '', contactMethod: 'Phone', bookingFor: 'Myself',
  date: '', time: '', suburb: '', funding: '', notes: '', consent: false, website: '',
}

function Field({ label, error, hint, children, wide }) {
  return (
    <label className={`field${wide ? ' wide' : ''}${error ? ' has-error' : ''}`}>
      <span className="label">{label}</span>
      {children}
      {hint && !error && <small className="hint">{hint}</small>}
      {error && <small className="error" role="alert">{error}</small>}
    </label>
  )
}

export default function Booking({ service, setService }) {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ status: 'idle' }) // idle | sending | done | error
  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }))
  }

  async function submit(e) {
    e.preventDefault()
    const { website, ...booking } = { ...form, service }
    const found = validateBooking(booking)
    setErrors(found)
    if (Object.keys(found).length) {
      setState({ status: 'error', message: 'Please check the highlighted fields.' })
      // Move focus to the first problem so keyboard and screen reader users land on it.
      requestAnimationFrame(() => e.target.querySelector('.has-error input, .has-error select')?.focus())
      return
    }
    setState({ status: 'sending' })
    try {
      // Honeypot filled in = a bot. Pretend it worked and store nothing.
      // Supabase is loaded on demand so it doesn't slow down the first page load.
      const { submitBooking } = await import('../lib/supabase')
      const reference = website ? 'UPL-RECEIVED' : await submitBooking(booking)
      setState({ status: 'done', reference, name: form.name.trim().split(' ')[0] })
      setForm(empty)
      setService('')
    } catch (err) {
      setState({ status: 'error', message: err.message })
    }
  }

  if (state.status === 'done') {
    return (
      <section className="booking" id="booking">
        <div className="wrap booking-done" role="status">
          <span className="tick" aria-hidden="true">✓</span>
          <h2>Thanks{state.name ? `, ${state.name}` : ''}. We’ve got your request.</h2>
          <p>Your reference is <strong>{state.reference}</strong>. A member of our team will contact you within one business day to talk through your support and confirm a time.</p>
          <button className="btn outline" onClick={() => setState({ status: 'idle' })}>Make another booking</button>
        </div>
      </section>
    )
  }

  return (
    <section className="booking" id="booking">
      <div className="wrap booking-grid">
        <div className="booking-intro">
          <h2>Book a support</h2>
          <p>Tell us what you need and when suits you. We’ll call to talk it through and confirm everything — there’s no cost and no commitment.</p>
          <ul>
            <li><b>1</b>Send your request</li>
            <li><b>2</b>We call you within one business day</li>
            <li><b>3</b>We match you with a support worker</li>
          </ul>
          <Photo image={images.booking} className="booking-img" />
          <p className="small">Prefer email? <a href="mailto:care@uplivingccs.com.au">care@uplivingccs.com.au</a></p>
        </div>

        <form className="booking-form" onSubmit={submit} noValidate>
          <fieldset className="field wide">
            <legend className="label">Who is the support for?</legend>
            <div className="seg">
              {['Myself', 'Someone else'].map((v) => (
                <label key={v}><input type="radio" name="bookingFor" value={v} checked={form.bookingFor === v} onChange={set('bookingFor')} />{v}</label>
              ))}
            </div>
          </fieldset>

          <Field label="Your name" error={errors.name}>
            <input value={form.name} onChange={set('name')} autoComplete="name" required />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" required />
          </Field>
          <Field label="Email (optional)" error={errors.email}>
            <input type="email" value={form.email} onChange={set('email')} autoComplete="email" />
          </Field>
          <Field label="Best way to contact you" error={errors.contactMethod}>
            <select value={form.contactMethod} onChange={set('contactMethod')}>
              {contactMethods.map((m) => <option key={m}>{m}</option>)}
            </select>
          </Field>

          <Field label="Service" error={errors.service} wide>
            <select value={service} onChange={(e) => { setService(e.target.value); setErrors((x) => ({ ...x, service: undefined })) }} required>
              <option value="">Choose a service…</option>
              {Object.entries(serviceAreas).map(([area, items]) => (
                <optgroup key={area} label={area}>
                  {items.map(([, title]) => <option key={title}>{title}</option>)}
                </optgroup>
              ))}
              <option>{NOT_SURE}</option>
            </select>
          </Field>

          <Field label="Preferred start date" error={errors.date}>
            <input type="date" min={today()} value={form.date} onChange={set('date')} required />
          </Field>
          <Field label="Preferred time" error={errors.time}>
            <select value={form.time} onChange={set('time')} required>
              <option value="">Choose a time…</option>
              {timeSlots.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Suburb" error={errors.suburb}>
            <input value={form.suburb} onChange={set('suburb')} autoComplete="address-level2" required />
          </Field>
          <Field label="How is your NDIS plan managed?" error={errors.funding}>
            <select value={form.funding} onChange={set('funding')} required>
              <option value="">Choose one…</option>
              {fundingTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>

          <Field label="Anything else we should know? (optional)" hint="Goals, access needs or questions. Please don’t include your NDIS number or medical details." wide>
            <textarea rows="3" maxLength="1000" value={form.notes} onChange={set('notes')} />
          </Field>

          {/* Honeypot for spam bots – hidden from people and screen readers */}
          <input className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />

          <label className={`check wide${errors.consent ? ' has-error' : ''}`}>
            <input type="checkbox" checked={form.consent} onChange={set('consent')} />
            <span>I agree to Upliving contacting me about this request and storing these details securely.</span>
          </label>
          {errors.consent && <small className="error wide" role="alert">{errors.consent}</small>}

          {state.status === 'error' && <p className="form-error wide" role="alert">{state.message}</p>}
          <button className="btn primary wide" disabled={state.status === 'sending'}>
            {state.status === 'sending' ? 'Sending…' : 'Send booking request'}
          </button>
        </form>
      </div>
    </section>
  )
}
