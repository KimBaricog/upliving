import Icon from './Icon'

const values = [
  ['heart', 'Compassion'], ['star', 'Positivity'], ['people', 'Inclusion and connection'],
  ['leaf', 'Growth and development'], ['shield', 'Integrity'], ['key', 'Empowerment'],
]

export default function Values() {
  return (
    <section className="section wrap values" id="values">
      <h2>What we stand for</h2>
      <ul>
        {values.map(([icon, name]) => (
          <li key={name}><span className="ico"><Icon name={icon} /></span>{name}</li>
        ))}
      </ul>
    </section>
  )
}
