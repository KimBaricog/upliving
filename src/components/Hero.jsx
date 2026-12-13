import Photo from "./Photo";
import { images } from "../data/images";

export default function Hero({ onChat }) {
  return (
    <>
      <section className="hero" id="home">
        <Photo image={images.hero} className="hero-img" eager />
        <div className="hero-panel">
          {/* Set line by line so the heading narrows like an inverted pyramid */}
          <h1 className="pyramid">
            <span>Individualised and</span>{" "}
            <span>Empowerment-Based</span>{" "}
            <span>Support</span>
          </h1>
          <p className="slogan">
            Your Journey. Our <span>Commitment.</span>
          </p>
          <div className="actions">
            <a className="btn dark" href="#help">
              Find your support
            </a>
            <button className="btn light" onClick={onChat}>
              Chat with us
            </button>
          </div>
        </div>
      </section>
      <section className="intro">
        <div className="wrap">
          <p className="intro-lead">Person-centred NDIS supports across Melbourne and surrounding suburbs.</p>
          <p>Tell us what matters to you, and we’ll build the support around it.</p>
        </div>
      </section>
    </>
  );
}
