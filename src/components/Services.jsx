import { useRef, useState } from 'react'
import Icon from './Icon'
import Photo from './Photo'
import { serviceAreas, allServices } from '../data/services'
import { serviceDetails } from '../data/serviceDetails'
import { images } from '../data/images'

const detailsId = (title) => 'svc-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function Services({ area, setArea, onBook }) {
  const [open, setOpen] = useState(null)
  const cards = useRef({})
  const toggle = (title) => setOpen((cur) => (cur === title ? null : title))
  // Closing from the bottom of a long description: bring the card's top back into view.
  const close = (title) => {
    setOpen(null)
    requestAnimationFrame(() => {
      const card = cards.current[title]
      if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start', behavior: 'smooth' })
    })
  }
  const chooseArea = (name, button) => {
    setArea(name)
    setOpen(null)
    // On phones the tabs scroll sideways: keep the chosen one fully visible.
    button.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
  }

  return (
    <section className="section wrap" id="services">
      <h2>Explore our services</h2>
      <p>{allServices.length} supports in {Object.keys(serviceAreas).length} areas. Choose an area to see what’s inside.</p>
      <div className="explorer">
        <div className="tabs" role="group" aria-label="Service areas">
          {Object.keys(serviceAreas).map((name) => (
            <button key={name} aria-pressed={name === area} onClick={(e) => chooseArea(name, e.currentTarget)}>{name}</button>
          ))}
        </div>
        <div className="services-panel">
        {images[area] && <Photo key={area} image={images[area]} className="area-img" />}
        <ul className="services">
          {serviceAreas[area].map(([icon, title, text]) => {
            const details = serviceDetails[title]
            const isOpen = open === title
            const id = detailsId(title)
            return (
              <li key={title} className={isOpen ? 'open' : undefined} ref={(el) => { cards.current[title] = el }}>
                <span className="ico"><Icon name={icon} /></span>
                <div className="svc-body">
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
                <div className="svc-actions">
                  {details && (
                    <button className="read-more" aria-expanded={isOpen} aria-controls={id} onClick={() => toggle(title)}>
                      {isOpen ? 'Show less' : 'Read more'}
                    </button>
                  )}
                  <button className="book-link" onClick={() => onBook(title)} aria-label={`Book ${title}`}>Book</button>
                </div>
                {details && isOpen && (
                  <div className="service-details" id={id}>
                    {details.map((para) => <p key={para}>{para}</p>)}
                    <button className="read-more" onClick={() => close(title)}>Show less</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        </div>
      </div>
    </section>
  )
}
