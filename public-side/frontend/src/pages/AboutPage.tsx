import { Link } from 'react-router-dom'

const AboutPage: React.FC = () => (
  <div className="content-page about-page">
    <section className="page-hero">
      <div className="container">
        <p className="page-eyebrow">Our story</p>
        <h1>About Kush Air</h1>
        <p>Connecting people and places with safety, comfort and care.</p>
      </div>
    </section>

    <section className="about-intro content-container">
      <div>
        <p className="section-eyebrow">Proudly based in Juba</p>
        <h2>Closer connections start here.</h2>
      </div>
      <div className="about-copy">
        <p>
          Kush Air is based in Juba, South Sudan. We believe air travel can bring
          families, communities and opportunities closer together.
        </p>
        <p>
          Our focus is on making every part of the journey feel clear and
          welcoming, with thoughtful service from the first question to arrival.
        </p>
      </div>
    </section>

    <section className="values-section">
      <div className="content-container">
        <div className="section-heading">
          <p className="section-eyebrow">What matters to us</p>
          <h2>A better journey, built around you.</h2>
        </div>
        <div className="values-grid">
          <article className="value-card">
            <span className="value-number">01</span>
            <h3>Safety first</h3>
            <p>We put care, responsibility and peace of mind at the heart of every journey.</p>
          </article>
          <article className="value-card">
            <span className="value-number">02</span>
            <h3>Comfort matters</h3>
            <p>Travel should feel welcoming, with helpful service at every step.</p>
          </article>
          <article className="value-card">
            <span className="value-number">03</span>
            <h3>People come first</h3>
            <p>We are here to help people stay connected to the places and people they value.</p>
          </article>
        </div>
      </div>
    </section>

    <section className="about-cta content-container">
      <div>
        <p className="section-eyebrow">We’re here to help</p>
        <h2>Have a question about travelling with us?</h2>
      </div>
      <Link to="/contact" className="page-primary-button">Contact our team <span aria-hidden="true">→</span></Link>
    </section>
  </div>
)

export default AboutPage
