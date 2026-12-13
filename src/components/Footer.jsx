import { PHONE, PHONE_LINK, EMAIL, EMAIL_LINK } from '../data/contact'

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="wrap footer-grid">
        <div><big>Upliving</big><p>Care and Community Services<br />Your Journey. Our Commitment.</p></div>
        <div><strong>Services</strong>{['Home and living', 'Daily support', 'Community', 'Skills and work'].map((x) => <a key={x} href="#services">{x}</a>)}</div>
        <div><strong>Company</strong><a href="#about">About us</a><a href="#about">Mission and vision</a><a href="#values">Values</a></div>
        <div><strong>Contact</strong><a href={PHONE_LINK}>{PHONE}</a><a href={EMAIL_LINK}>{EMAIL}</a><span>Melbourne and surrounds</span><a href="#booking">Book a support</a></div>
      </div>
      <div className="wrap footer-base">
        <span>© {new Date().getFullYear()} Upliving Care and Community Services</span>
        <a href="#/admin">Staff login</a>
      </div>
    </footer>
  )
}
