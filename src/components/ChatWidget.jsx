import { useEffect, useRef, useState } from 'react'
import { greeting, respond, serviceText, areaOf } from './chat/assistant'
import Icon from './Icon'

const STORE_KEY = 'upliving-chat'
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function loadChat() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_KEY))
    if (Array.isArray(saved?.messages) && saved.messages.length) return saved
  } catch {
    // storage unavailable – start fresh
  }
  return { messages: [{ id: 1, ...greeting() }], ctx: {} }
}

// Renders **bold** and line breaks without injecting HTML.
function Rich({ text }) {
  return text.split('\n').map((line, i) => (
    <span key={i} className="line">
      {line.split(/(\*\*[^*]+\*\*)/).map((part, j) => (part.startsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part))}
    </span>
  ))
}

function CallbackForm({ topic, onDone }) {
  const [form, setForm] = useState({ name: '', phone: '', bestTime: 'Anytime', message: '', consent: false })
  const [state, setState] = useState({ status: 'idle' })
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  async function submit(e) {
    e.preventDefault()
    if (form.name.trim().length < 2) return setState({ status: 'error', message: 'Please enter your name.' })
    if (!/^[+()\d\s-]{8,30}$/.test(form.phone.trim())) return setState({ status: 'error', message: 'Please enter a valid phone number.' })
    if (!form.consent) return setState({ status: 'error', message: 'Please tick the box so we can call you.' })
    setState({ status: 'sending' })
    try {
      const { requestCallback } = await import('../lib/supabase')
      const reference = await requestCallback({ ...form, topic })
      onDone({ name: form.name.trim().split(' ')[0], reference, bestTime: form.bestTime })
    } catch (err) {
      setState({ status: 'error', message: err.message })
    }
  }

  return (
    <form className="chat-form" onSubmit={submit} noValidate>
      <label>Your name<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
      <label>Phone<input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
      <label>Best time to call
        <select value={form.bestTime} onChange={set('bestTime')}>
          {['Anytime', 'Morning', 'Afternoon', 'Evening'].map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>Anything we should know? (optional)<input value={form.message} onChange={set('message')} maxLength="500" /></label>
      <label className="chat-check"><input type="checkbox" checked={form.consent} onChange={set('consent')} />Upliving can call me about my enquiry</label>
      {state.status === 'error' && <p className="chat-error" role="alert">{state.message}</p>}
      <button className="btn gold" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : 'Request my callback'}</button>
    </form>
  )
}

export default function ChatWidget({ open, setOpen, onBook, onExplore }) {
  const [chat, setChat] = useState(loadChat)
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const body = useRef(null)
  const input = useRef(null)
  const fab = useRef(null)
  const timer = useRef(null)
  const wasOpen = useRef(open)

  const { messages } = chat
  const ctx = chat.ctx ?? {}

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(chat))
    } catch {
      // ignore – the chat still works without storage
    }
  }, [chat])

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [messages, typing, open])

  // Focus the input when opened; return focus to the button when closed.
  useEffect(() => {
    if (open) input.current?.focus()
    else if (wasOpen.current) fab.current?.focus()
    wasOpen.current = open
  }, [open])

  useEffect(() => () => clearTimeout(timer.current), [])

  const push = (...msgs) => setChat((c) => ({
    ...c,
    messages: [...c.messages, ...msgs.map((m, i) => ({ id: Date.now() + i, ...m }))],
  }))

  function ask(question) {
    const q = question.trim()
    if (!q || typing) return
    push({ from: 'me', text: q })
    setText('')
    setTyping(true)
    const { ctx: nextCtx, ...reply } = respond(q, ctx)
    const delay = reducedMotion() ? 100 : Math.min(450 + reply.text.length * 4, 1300)
    timer.current = setTimeout(() => {
      setTyping(false)
      setChat((c) => ({
        ctx: nextCtx,
        messages: [...c.messages, { id: Date.now(), from: 'bot', ...reply }],
      }))
    }, delay)
  }

  function action(a) {
    if (a.type === 'callback') return ask('Request a callback')
    if (a.type === 'book') {
      setOpen(false)
      onBook(a.value || '')
    }
  }

  function restart() {
    clearTimeout(timer.current)
    setTyping(false)
    setChat({ messages: [{ id: Date.now(), ...greeting() }], ctx: {} })
  }

  function callbackDone(id, { name, reference, bestTime }) {
    setChat((c) => ({
      ...c,
      messages: [
        ...c.messages.map((m) => (m.id === id ? { ...m, form: null, formDone: true } : m)),
        {
          id: Date.now(),
          from: 'bot',
          text: `Thanks ${name}! We’ve got your request (reference **${reference}**). A member of our team will call you${bestTime === 'Anytime' ? '' : ` in the ${bestTime.toLowerCase()}`} within one business day.`,
          quick: ['Something else'],
        },
      ],
    }))
  }

  if (!open) {
    return (
      <button ref={fab} className="btn gold fab" onClick={() => setOpen(true)}>
        <Icon name="chat" />
        <span className="fab-label">Chat with us</span>
      </button>
    )
  }

  const last = messages[messages.length - 1]

  return (
    <aside className="chat" aria-label="Upliving Support chat" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="chat-head">
        <span className="chat-avatar" aria-hidden="true">U</span>
        <div>
          <strong>Upliving Support</strong>
          <small><i className="dot" aria-hidden="true" />Assistant · usually answers instantly</small>
        </div>
        <button className="chat-restart" onClick={restart} title="Start over" aria-label="Start a new conversation">↺</button>
        <button onClick={() => setOpen(false)} aria-label="Minimise chat">−</button>
      </div>

      <div className="chat-body" ref={body} role="log" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.from}`}>
            <div className={`bubble${m.from === 'me' ? ' me' : ''}${m.urgent ? ' urgent' : ''}`}><Rich text={m.text} /></div>

            {m.services?.map((title) => (
              <div key={title} className="card">
                <strong>{title}</strong>
                <small>{serviceText(title)}</small>
                <div className="card-actions">
                  <button onClick={() => { setOpen(false); onBook(title) }}>Book this</button>
                  <button onClick={() => { setOpen(false); onExplore(areaOf(title)) }}>See more</button>
                </div>
              </div>
            ))}

            {m.links?.map(([label, href]) => (
              <a key={href} className="chat-link" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{label} ↗</a>
            ))}

            {m.form === 'callback' && <CallbackForm topic={ctx.service || ''} onDone={(r) => callbackDone(m.id, r)} />}
            {m.formDone && <p className="chat-sent">✓ Callback requested</p>}

            {m === last && !typing && (m.actions || m.quick) && (
              <div className="quick">
                {m.actions?.map((a) => <button key={a.label} className="quick-primary" onClick={() => action(a)}>{a.label}</button>)}
                {m.quick?.filter((q) => !m.actions?.some((a) => a.label === q)).map((q) => <button key={q} onClick={() => ask(q)}>{q}</button>)}
              </div>
            )}
          </div>
        ))}
        {typing && <div className="bubble typing" aria-label="Assistant is typing"><i /><i /><i /></div>}
      </div>

      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); ask(text) }}>
        <input ref={input} placeholder="Ask a question…" aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} maxLength="300" />
        <button className="btn primary" disabled={!text.trim() || typing}>Send</button>
      </form>
      <small className="note">Automated assistant. Please don’t share your NDIS number or health details.</small>
    </aside>
  )
}
