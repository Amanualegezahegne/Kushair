import React from 'react'
import '../../styles/footer.css'

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>About Kush Airlines</h3>
            <p>Kush Airlines is based in Juba, South Sudan. We provide reliable, affordable flights across Africa and beyond.</p>
            <p>✈️ Your trusted partner in aviation since 2024</p>
          </div>

          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/flights">Search Flights</a></li>
              <li><a href="/about">About Us</a></li>
              <li><a href="/faq">FAQs</a></li>
              <li><a href="/contact">Contact Us</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Contact Info</h3>
            <p>📍 Amin Mohamed Building,<br/>Opposite KCB, Juba Town</p>
            <p>📧 info@kushair.com</p>
            <p>📞 +211 912 301 004</p>
          </div>

          <div className="footer-section">
            <h3>Follow Us</h3>
            <div className="social-links">
              <a href="https://facebook.com" target="_blank">f</a>
              <a href="https://twitter.com" target="_blank">𝕏</a>
              <a href="https://instagram.com" target="_blank">📷</a>
              <a href="https://youtube.com" target="_blank">▶</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 Kush Airlines. All rights reserved.</p>
          <ul>
            <li><a href="/">Privacy Policy</a></li>
            <li><a href="/">Terms of Service</a></li>
            <li><a href="/">Cookie Policy</a></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

export default Footer
