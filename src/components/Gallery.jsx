import Photo from './Photo'
import { images } from '../data/images'

export default function Gallery() {
  return (
    <section className="section wrap gallery" id="gallery">
      <h2>Life at Upliving</h2>
      <p>Everyday moments from the people we support and the team who supports them.</p>
      <div className="gallery-grid">
        {images.gallery.map((img) => (
          <figure key={img.caption}>
            <Photo image={img} />
            <figcaption>{img.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
