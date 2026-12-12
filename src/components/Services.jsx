import Icon from './Icon'
import Photo from './Photo'
import { serviceAreas, allServices } from '../data/services'
import { images } from '../data/images'

export default function Services({ area, setArea, onBook }) {
  return (
    <section className="section wrap" id="services">
      <h2>Explore our services</h2>
      <p>{allServices.length} supports in {Object.keys(serviceAreas).length} areas. Choose an area to see what’s inside.</p>
      <div className="explorer">
        <div className="tabs" role="group" aria-label="Service areas">
          {Object.keys(serviceAreas).map((name) => (
            <button key={name} aria-pressed={name === area} onClick={() => setArea(name)}>{name}</button>
          ))}
        </div>
        <div className="services-panel">
        {images[area] && <Photo key={area} image={images[area]} className="area-img" />}
        <ul className="services">
          {serviceAreas[area].map(([icon, title, text]) => (
            <li key={title}>
              <span className="ico"><Icon name={icon} /></span>
              <div><h3>{title}</h3><p>{text}</p></div>
              <button className="book-link" onClick={() => onBook(title)} aria-label={`Book ${title}`}>Book</button>
            </li>
          ))}
        </ul>
        </div>
      </div>
    </section>
  )
}
