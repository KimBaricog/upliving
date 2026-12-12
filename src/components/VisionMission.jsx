import Photo from './Photo'
import { images } from '../data/images'

export default function VisionMission() {
  return (
    <section className="vision" id="about">
      <div className="wrap vision-grid">
        <Photo image={images.aboutTeam} className="vision-img" />
        <div className="vision-text">
          <div>
            <h2>Our vision</h2>
            <p>To be a trusted partner in inspired living, empowering participants to achieve their goals, embrace choice and control, and thrive in inclusive communities where they feel valued, connected and supported.</p>
          </div>
          <div>
            <h3>Our mission</h3>
            <p>To deliver quality, person-centred supports that promote participant choice, independence, dignity and social inclusion, in partnership with participants, families, carers and stakeholders.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
