import logo from '../assets/logo.png'

export default function Header() {
  return (
    <header className="header">
      <div className="wrap row">
        <a href="#home"><img src={logo} alt="Upliving" width="58" /></a>
        <nav>
          <a href="#home">Home</a>
          <a href="#about">About us</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="btn primary" href="#contact">Request a callback</a>
      </div>
    </header>
  )
}
