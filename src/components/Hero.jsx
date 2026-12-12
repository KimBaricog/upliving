import photo from "../assets/hero.png";

export default function Hero({ onChat }) {
  return (
    <section className="hero" id="home">
      <div className="wrap hero-grid">
        <div>
          <h1>Individualised and Empowerment-Based Support</h1>
          <p className="slogan">
            Support. Empower. <span>Thrive.</span>
          </p>
          <p>
            Person-centred NDIS supports across Melbourne and surrounding
            suburbs. Tell us what matters to you, and we’ll build the support
            around it.
          </p>
          <div className="actions">
            <a className="btn primary" href="#help">
              Find your support
            </a>
            <button className="btn outline" onClick={onChat}>
              Chat with us
            </button>
          </div>
        </div>
        <div className="art">
          <img
            src={photo}
            alt="A support worker walking with an older woman using a walking frame"
          />
        </div>
      </div>
    </section>
  );
}
