export default function ChatWidget({ open, setOpen }) {
  if (!open) return <button className="btn gold fab" onClick={() => setOpen(true)}>Chat with us</button>
  return (
    <aside className="chat" aria-label="Upliving Support chat">
      <div className="chat-head">
        <div><strong>Upliving Support</strong><small>We’ll help you find the right support</small></div>
        <button aria-label="Minimise chat" onClick={() => setOpen(false)}>−</button>
      </div>
      <div className="chat-body">
        <div className="bubble">Hi! What do you need help with?</div>
        <div className="choices">
          <button>Living at home</button>
          <button className="on">Getting out and about</button>
          <button>Skills and work</button>
          <button>A break for carers</button>
        </div>
        <div className="bubble me">Getting out and about</div>
        <div className="bubble">These services could suit you. Tap one to read more.</div>
        <div className="card"><strong>Participation in the Community</strong><small>Events, hobbies, friends and local attractions</small></div>
        <div className="card"><strong>Assistance with Travel and Transport</strong><small>Appointments, work, study and outings</small></div>
        <div className="bubble">Want us to call you to talk it through?</div>
        <button className="btn gold">Request a callback</button>
      </div>
      <div className="chat-input">
        <input placeholder="Type your message" aria-label="Message" />
        <button className="btn primary">Send</button>
      </div>
      <small className="note">Please don’t share your NDIS number or health details in chat.</small>
    </aside>
  )
}
