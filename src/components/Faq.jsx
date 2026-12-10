const todo = 'Answer to be confirmed with Upliving.'
const faqs = [
  ['What is the NDIS and how does it work?', 'The National Disability Insurance Scheme (NDIS) provides funding to eligible people with disability to access supports and services that help them achieve their goals. More information is at ndis.gov.au.'],
  ['Who is eligible for the NDIS?', 'You may be eligible if you are under 65, live in Australia, and have a permanent and significant disability that affects your ability to take part in everyday activities.'],
  ['How can you help me with my NDIS plan?', todo],
  ['How do you keep clients safe and well?', todo],
  ['Do you service all areas of Melbourne?', todo],
  ['How do you match support workers with participants?', todo],
]

export default function Faq({ onChat }) {
  return (
    <section className="faq">
      <div className="wrap faq-grid">
        <div>
          <h2>Frequently asked questions</h2>
          {faqs.map(([q, a], i) => (
            <details key={q} open={i < 2}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
        <aside>
          <h3>Still have a question?</h3>
          <p>Chat with us and we’ll point you to the right support, or arrange a callback.</p>
          <button className="btn gold" onClick={onChat}>Chat with us</button>
        </aside>
      </div>
    </section>
  )
}
