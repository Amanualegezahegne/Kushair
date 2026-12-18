import { Link } from 'react-router-dom'

const MyBookingsPage: React.FC = () => (
  <div className="content-page bookings-page">
    <section className="page-hero">
      <div className="container">
        <p className="page-eyebrow">Your trip, supported</p>
        <h1>My Bookings</h1>
        <p>Get help with a reservation or ask us about your upcoming journey.</p>
      </div>
    </section>

    <section className="booking-help content-container">
      <div className="booking-help-card">
        <div className="booking-illustration" aria-hidden="true">
          <svg viewBox="0 0 64 64">
            <path d="M13 21h38a4 4 0 0 1 4 4v25a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V25a4 4 0 0 1 4-4Z" />
            <path d="M23 21v-6a9 9 0 0 1 18 0v6M9 33h46M25 33v5h12v-5" />
          </svg>
        </div>
        <p className="section-eyebrow">Booking support</p>
        <h2>Need help with an existing booking?</h2>
        <p className="booking-message">
          Online booking management isn’t available yet. Our team can help you
          with your reservation by email or phone.
        </p>
        <p className="booking-note">For faster assistance, have your booking reference and passenger name ready.</p>
        <div className="booking-actions">
          <a className="page-primary-button" href="mailto:info@kushair.com?subject=Help%20with%20my%20booking">
            Email customer support <span aria-hidden="true">→</span>
          </a>
          <a className="page-secondary-button" href="tel:+211912301004">Call +211 912 301 004</a>
        </div>
      </div>
      <div className="booking-side-note">
        <h3>Planning a new trip?</h3>
        <p>Search available flights and start planning your next journey.</p>
        <Link to="/flights">Search flights <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  </div>
)

export default MyBookingsPage
