import Icon from './Icon'
import Photo from './Photo'
import { images } from '../data/images'

// [icon, title, text, service area it opens, image]
const options = [
  ['home', 'Living at home', 'Housing, daily tasks, shared living', 'Home and living', images.helpHome],
  ['bus', 'Getting out and about', 'Transport and community', 'Community and connection', images.helpCommunity],
  ['work', 'Skills and work', 'Life skills, jobs, transitions', 'Skills, work and transitions', images.helpSkills],
  ['heart', 'A break for carers', 'Respite and short stays', 'Home and living', images.helpRespite],
]

export default function HelpOptions({ setArea }) {
  return (
    <section className="section wrap" id="help">
      <h2>What do you need help with?</h2>
      <div className="help-grid">
        {options.map(([icon, title, text, area, image]) => (
          <a key={title} href="#services" onClick={() => setArea(area)}>
            <Photo image={image} className="help-img" />
            <div className="help-body">
              <i className="ico"><Icon name={icon} /></i>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
