import Icon from './Icon'

const options = [
  ['home', 'Living at home', 'Housing, daily tasks, shared living'],
  ['bus', 'Getting out and about', 'Transport and community'],
  ['work', 'Skills and work', 'Life skills, jobs, transitions'],
  ['heart', 'A break for carers', 'Respite and short stays'],
]

export default function HelpOptions() {
  return (
    <section className="section wrap" id="help">
      <h2>What do you need help with?</h2>
      <div className="help-grid">
        {options.map(([icon, title, text]) => (
          <a key={title} href="#services">
            <i className="ico"><Icon name={icon} /></i>
            <strong>{title}</strong>
            <span>{text}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
