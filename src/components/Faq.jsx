import { faqs, TODO_ANSWER } from '../data/faqs'
import { PHONE, PHONE_LINK } from '../data/contact'

export default function Faq({ onChat }) {
  return (
    <section className="faq">
      <div className="wrap faq-grid">
        <div>
          <h2>Frequently asked questions</h2>
          {faqs.map(([q, a], i) => (
            <details key={q} open={i < 2}><summary>{q}</summary><p>{a ?? TODO_ANSWER}</p></details>
          ))}
        </div>
        <aside>
          <h3>Still have a question?</h3>
          <p>Chat with us and we’ll point you to the right support, or arrange a callback.</p>
          <button className="btn gold" onClick={onChat}>Chat with us</button>
          <p className="faq-call">Or call us on <a href={PHONE_LINK}>{PHONE}</a></p>
        </aside>
      </div>
    </section>
  )
}
