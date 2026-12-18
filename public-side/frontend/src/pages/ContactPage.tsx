import React from 'react'

const ContactPage: React.FC = () => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') || '')
    const email = String(formData.get('email') || '')
    const subject = String(formData.get('subject') || 'Website enquiry')
    const message = String(formData.get('message') || '')
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)

    window.location.href = `mailto:info@kushair.com?subject=${encodeURIComponent(subject)}&body=${body}`
  }

  return (
    <div className="content-page contact-page">
      <section className="page-hero">
        <div className="container">
          <p className="page-eyebrow">We’re here to help</p>
          <h1>Contact Kush Air</h1>
          <p>Our team is ready to help with your questions and travel plans.</p>
        </div>
      </section>

      <section className="contact-layout content-container">
        <div className="contact-details">
          <p className="section-eyebrow">Get in touch</p>
          <h2>Let’s talk about your journey.</h2>
          <p className="contact-intro">Reach us by phone, email or visit our office in Juba.</p>

          <a className="contact-detail-card" href="mailto:info@kushair.com">
            <span className="contact-detail-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            </span>
            <span><small>Email us</small><strong>info@kushair.com</strong></span>
          </a>

          <a className="contact-detail-card" href="tel:+211912301004">
            <span className="contact-detail-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M7 3 4.5 5.5c-.9.9-.8 2.7.2 4.9a18.7 18.7 0 0 0 8.9 8.9c2.2 1 4 .9 4.9 0L21 16.8l-5-3-2.2 2.2a14 14 0 0 1-5.8-5.8L10.2 8 7 3Z" /></svg>
            </span>
            <span><small>Call us</small><strong>+211 912 301 004</strong></span>
          </a>

          <div className="contact-detail-card">
            <span className="contact-detail-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
            </span>
            <span><small>Visit us</small><strong>Amin Mohamed Building,<br />Opposite KCB, Juba Town</strong></span>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <h2>Send us a message</h2>
          <p>Complete the form and it will open a message in your email app.</p>
          <div className="contact-form-row">
            <label>
              Your name
              <input name="name" type="text" autoComplete="name" placeholder="Enter your name" required />
            </label>
            <label>
              Email address
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
            </label>
          </div>
          <label>
            Subject
            <input name="subject" type="text" placeholder="How can we help?" required />
          </label>
          <label>
            Message
            <textarea name="message" rows={5} placeholder="Write your message here..." required />
          </label>
          <button type="submit" className="page-primary-button">Open email to send <span aria-hidden="true">→</span></button>
        </form>
      </section>
    </div>
  )
}

export default ContactPage
