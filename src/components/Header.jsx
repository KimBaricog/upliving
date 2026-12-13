import { useEffect, useRef, useState } from 'react'
import logo from '../assets/logo.png'

const links = [['#home', 'Home'], ['#about', 'About us'], ['#services', 'Services'], ['#booking', 'Book'], ['#contact', 'Contact']]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // A soft shadow under the sticky header once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Phone menu: close it with Escape or by tapping anywhere outside the header.
  const header = useRef(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onTap = (e) => !header.current?.contains(e.target) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onTap)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onTap)
    }
  }, [open])

  return (
    <header ref={header} className={`header${scrolled ? ' scrolled' : ''}${open ? ' open' : ''}`}>
      <div className="wrap row">
        <a href="#home" className="brand"><img src={logo} alt="Upliving home" width="325" height="240" /></a>
        <nav id="site-nav" className={open ? 'open' : ''}>
          {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <a className="btn primary cta" href="#booking"><span className="cta-full">Book a support</span><span className="cta-short">Book</span></a>
        <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <span className="burger" aria-hidden="true"><i /><i /><i /></span>
        </button>
      </div>
    </header>
  )
}
