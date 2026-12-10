import { useState } from 'react'
import Icon from './Icon'

// [icon, title, text]. Home and living comes from the design; most other items are placeholders.
const areas = {
  'Home and living': [
    ['key', 'Accommodation / Tenancy', 'Find a home, understand tenancy and keep it with confidence.'],
    ['home', 'Daily Tasks / Shared Living', 'Help with meals, routines and independent living skills.'],
    ['leaf', 'Household Tasks', 'Cleaning, laundry, linen and meals so home stays comfortable.'],
    ['people', 'Supported Independent Living (SIL)', 'Daily support in a shared home that respects privacy and choice.'],
    ['shield', 'Specialist Disability Accommodation (SDA)', 'Purpose-designed homes for people with very high support needs.'],
    ['moon', 'Respite Care (Short-Term Accommodation)', 'A break for carers, with quality care and dignity continuing.'],
  ],
  'Daily support': [
    ['heart', 'Personal Activities', 'Help with showering, dressing and getting ready.'],
    ['shield', 'High Intensity Daily Activities', 'Trained support for more complex needs.'],
    ['heart', 'Community Nursing Care', 'Nursing support in your own home.'],
  ],
  'Community and connection': [
    ['people', 'Participation in the Community', 'Events, hobbies, friends and local attractions.'],
    ['bus', 'Assistance with Travel and Transport', 'Appointments, work, study and outings.'],
  ],
  'Skills, work and transitions': [
    ['leaf', 'Development of Life Skills', 'Practise everyday skills at your pace.'],
    ['work', 'Finding and Keeping a Job', 'Support to prepare for and stay in work.'],
    ['star', 'Life Stage Transitions', 'Planning help through big changes.'],
  ],
}

export default function Services() {
  const [area, setArea] = useState('Home and living')
  return (
    <section className="section wrap" id="services">
      <h2>Explore our services</h2>
      <p>Fourteen supports in four areas. Choose an area to see what’s inside.</p>
      <div className="explorer">
      <div className="tabs">
        {Object.keys(areas).map((name) => (
          <button key={name} aria-pressed={name === area} onClick={() => setArea(name)}>{name}</button>
        ))}
      </div>
      <ul className="services">
        {areas[area].map(([icon, title, text]) => (
          <li key={title}><span className="ico"><Icon name={icon} /></span><div><h3>{title}</h3><p>{text}</p></div></li>
        ))}
      </ul>
      </div>
    </section>
  )
}
