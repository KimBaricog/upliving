export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="wrap footer-grid">
        <div><big>Upliving</big><p>Care and Community Services<br />Support. Empower. Thrive.</p></div>
        <div><strong>Services</strong>{['Home and living', 'Daily support', 'Community', 'Skills and work'].map((x) => <a key={x} href="#services">{x}</a>)}</div>
        <div><strong>Company</strong><a href="#about">About us</a><a href="#about">Mission and vision</a><a href="#values">Values</a></div>
        <div><strong>Contact</strong><a href="mailto:care@uplivingccs.com.au">care@uplivingccs.com.au</a><span>Melbourne and surrounds</span></div>
      </div>
    </footer>
  )
}
