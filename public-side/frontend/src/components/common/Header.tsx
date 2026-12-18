import React, { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import kushAirLogo from '../../assets/KUSH-AIR-LOGO.png'
import '../../styles/header.css'

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="header">
      <div className="header-top">
        <div className="container header-top-content">
          <div className="contact-info">
            <a href="mailto:info@kushair.com"><span aria-hidden="true">✉</span> info@kushair.com</a>
            <span><span aria-hidden="true">📍</span> Amin Mohamed Building, Opposite KCB, Juba Town</span>
            <a href="tel:+211912301004"><span aria-hidden="true">☎</span> +211 912 301 004</a>
          </div>
          <div className="header-social-links" aria-label="Social media">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">f</a>
            <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X">𝕏</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">▶</a>
          </div>
        </div>
      </div>

      <nav className="navbar">
        <div className="container navbar-content">
          <Link to="/" className="logo">
            <img src={kushAirLogo} alt="Kush Air" className="logo-image" />
          </Link>

          <button 
            className="menu-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
          >
            ☰
          </button>

          <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            <li><NavLink to="/" end onClick={() => setIsMenuOpen(false)}>Home</NavLink></li>
            <li><NavLink to="/flights" onClick={() => setIsMenuOpen(false)}>Search Flights</NavLink></li>
            <li><NavLink to="/my-bookings" onClick={() => setIsMenuOpen(false)}>My Bookings</NavLink></li>
            <li><NavLink to="/about" onClick={() => setIsMenuOpen(false)}>About Us</NavLink></li>
            <li><NavLink to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</NavLink></li>
            <li><NavLink to="/login" className="nav-button login-button" onClick={() => setIsMenuOpen(false)}>Login</NavLink></li>
            <li><NavLink to="/register" className="nav-button register-button" onClick={() => setIsMenuOpen(false)}>Register</NavLink></li>
          </ul>
        </div>
      </nav>
    </header>
  )
}

export default Header
