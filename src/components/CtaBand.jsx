import { PHONE, PHONE_LINK } from '../data/contact'

// A short call-to-action band, centred, between the gallery and the booking form.
export default function CtaBand({ onChat }) {
  return (
    <section className="cta-band">
      <div className="wrap">
        <h2>Talk to our team</h2>
        <p>Want to find out more about what we offer? We’d love to hear about you or your loved one’s needs and goals.</p>
        <div className="actions">
          <a className="btn primary" href={PHONE_LINK}>Call {PHONE}</a>
          <a className="btn outline" href="#booking">Book a support</a>
          <button className="btn outline" onClick={onChat}>Chat with us</button>
        </div>
      </div>
    </section>
  )
}
