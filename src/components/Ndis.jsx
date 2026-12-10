import badge from '../assets/ndis.png'

const steps = [
  ['Check eligibility', 'Start at ndis.gov.au.'],
  ['Share your goals', 'We work with you and your support coordinator.'],
  ['Meet your team', 'We match support workers to you.'],
]

export default function Ndis() {
  return (
    <section className="section wrap ndis">
      <img src={badge} alt="I love NDIS" />
      <div>
        <h2>The National Disability Insurance Scheme (NDIS)</h2>
        <p>The NDIS provides funding to eligible people with disability to access supports and services that help them achieve their goals. You may be eligible if you are under 65, live in Australia, and have a permanent and significant disability.</p>
        <ol>
          {steps.map(([title, text], i) => (
            <li key={title}><b>{i + 1}</b><strong>{title}</strong><span>{text}</span></li>
          ))}
        </ol>
        <a className="btn outline" href="https://www.ndis.gov.au" target="_blank" rel="noreferrer">Learn more at ndis.gov.au</a>
      </div>
    </section>
  )
}
