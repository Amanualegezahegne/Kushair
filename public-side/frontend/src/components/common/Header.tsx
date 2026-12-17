import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import '../../styles/header.css'

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="header">
      <div className="header-top">
        <div className="container">
          <div className="contact-info">
            <span>📧 info@kushair.com</span>
            <span>📍 Amin Mohamed Building, Opposite KCB, Juba Town</span>
            <span>📞 +211 912 301 004</span>
          </div>
          <div className="social-links">
            <a href="#facebook" target="_blank" rel="noopener noreferrer" title="Facebook">f</a>
            <a href="#twitter" target="_blank" rel="noopener noreferrer" title="Twitter">𝕏</a>
            <a href="#linkedin" target="_blank" rel="noopener noreferrer" title="LinkedIn">in</a>
            <a href="#youtube" target="_blank" rel="noopener noreferrer" title="YouTube">▶</a>
          </div>
        </div>
      </div>

      <nav className="navbar">
        <div className="container navbar-content">
          <Link to="/" className="logo">
            <svg className="logo-icon" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#003d82" strokeWidth="2"/>
              <path d="M 30 55 L 50 25 L 70 55 M 50 25 L 50 65" stroke="#003d82" strokeWidth="1.5" fill="none"/>
              <circle cx="50" cy="70" r="2" fill="#003d82"/>
            </svg>
            <div className="logo-text">
              <h1>KUSH AIR</h1>
              <p>كوش إير</p>
            </div>
          </Link>

          <button 
            className="menu-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            ☰
          </button>

          <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/flights">Search Flights</Link></li>
            <li><Link to="/my-bookings">My Bookings</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/login" className="btn-primary">Login</Link></li>
            <li><Link to="/register" className="btn-secondary">Register</Link></li>
          </ul>
        </div>
      </nav>
    </header>
  )
}

export default Header
