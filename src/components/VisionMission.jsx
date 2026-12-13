import Photo from './Photo'
import { images } from '../data/images'

export default function VisionMission() {
  return (
    <section className="about" id="about">
      <div className="about-text">
        <h2>Who we are</h2>
        <div>
          <h3>Our vision</h3>
          <p>To be a trusted partner in inspired living, empowering participants to achieve their goals, embrace choice and control, and thrive in inclusive communities where they feel valued, connected and supported.</p>
        </div>
        <div>
          <h3>Our mission</h3>
          <p>To deliver quality, person-centred supports that promote participant choice, independence, dignity and social inclusion, in partnership with participants, families, carers and stakeholders.</p>
        </div>
        <a className="btn primary" href="#values">Our values ›</a>
      </div>
      <Photo image={images.about} className="about-img" />
    </section>
  )
}
