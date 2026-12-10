export default function TopBar() {
  return (
    <div className="topbar">
      <div className="wrap row">
        <span>Text size</span>
        <span className="sizes">
          <button aria-label="Normal text">A</button>
          <button aria-label="Large text">A</button>
          <button aria-label="Largest text">A</button>
        </span>
        <button className="link">High contrast</button>
        <button className="link">Easy read</button>
        <a className="email" href="mailto:care@uplivingccs.com.au">care@uplivingccs.com.au</a>
      </div>
    </div>
  )
}
