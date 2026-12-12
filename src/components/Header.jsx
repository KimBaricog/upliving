import { useState } from 'react'
import logo from '../assets/logo.png'

const links = [['#home', 'Home'], ['#about', 'About us'], ['#services', 'Services'], ['#booking', 'Book'], ['#contact', 'Contact']]

export default function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="wrap row">
        <a href="#home"><img src={logo} alt="Upliving home" width="58" /></a>
        <nav id="site-nav" className={open ? 'open' : ''}>
          {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <a className="btn primary cta" href="#booking"><span className="cta-full">Book a support</span><span className="cta-short">Book</span></a>
        <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
    </header>
  )
}
