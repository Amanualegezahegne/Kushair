import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/home.css'

interface SearchParams {
  from: string
  to: string
  departDate: string
  returnDate?: string
  passengers: number
  tripType: 'oneWay' | 'roundTrip'
}

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useState<SearchParams>({
    from: '',
    to: '',
    departDate: '',
    returnDate: '',
    passengers: 1,
    tripType: 'oneWay',
  })

  const airports = [
    { code: 'JUB', city: 'Juba' },
    { code: 'ADD', city: 'Addis Ababa' },
    { code: 'KRT', city: 'Khartoum' },
    { code: 'CAI', city: 'Cairo' },
    { code: 'NBO', city: 'Nairobi' },
    { code: 'DXB', city: 'Dubai' },
    { code: 'LHR', city: 'London' },
  ]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!searchParams.from || !searchParams.to || !searchParams.departDate) {
      alert('Please fill in all required fields')
      return
    }

    const params = new URLSearchParams({
      departure: searchParams.from,
      arrival: searchParams.to,
      departureDate: searchParams.departDate,
      ...(searchParams.tripType === 'roundTrip' && searchParams.returnDate && {
        returnDate: searchParams.returnDate,
      }),
      passengers: searchParams.passengers.toString(),
    })

    navigate(`/flights?${params.toString()}`)
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <p className="tagline">Welcome to Kush Air</p>
          <h1>Fly Higher,<br />Go Further</h1>
          <p className="description">Your trusted airline in South Sudan, connecting people and places with safety, comfort and care.</p>
          <button className="hero-btn" onClick={() => navigate('/flights')}>
            ✈️ Book Your Flight →
          </button>
        </div>
      </div>

      {/* Features Section - Below Hero */}
      <section className="features-banner">
        <div className="features-banner-grid">
          <div className="banner-feature">
            <div className="banner-icon">🛡️</div>
            <h4>Safe & Reliable<br />Travel</h4>
          </div>
          <div className="banner-feature">
            <div className="banner-icon">✈️</div>
            <h4>Modern & Comfortable<br />Fleet</h4>
          </div>
          <div className="banner-feature">
            <div className="banner-icon">🌍</div>
            <h4>Wide Network<br />Across South Sudan</h4>
          </div>
          <div className="banner-feature">
            <div className="banner-icon">🎧</div>
            <h4>Dedicated<br />Customer Support</h4>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="search-section">
        <div className="container">
          <h2>Find Your Flight</h2>
          
          <form onSubmit={handleSearch} className="search-form">
            {/* Trip Type Selection */}
            <div className="trip-type">
              <label>
                <input
                  type="radio"
                  value="oneWay"
                  checked={searchParams.tripType === 'oneWay'}
                  onChange={() => setSearchParams({ ...searchParams, tripType: 'oneWay' })}
                />
                One Way
              </label>
              <label>
                <input
                  type="radio"
                  value="roundTrip"
                  checked={searchParams.tripType === 'roundTrip'}
                  onChange={() => setSearchParams({ ...searchParams, tripType: 'roundTrip' })}
                />
                Round Trip
              </label>
            </div>

            {/* Search Fields */}
            <div className="search-fields">
              <div className="field">
                <label>From</label>
                <select
                  value={searchParams.from}
                  onChange={(e) => setSearchParams({ ...searchParams, from: e.target.value })}
                  required
                >
                  <option value="">Select departure city</option>
                  {airports.map(airport => (
                    <option key={airport.code} value={airport.code}>
                      {airport.city} ({airport.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>To</label>
                <select
                  value={searchParams.to}
                  onChange={(e) => setSearchParams({ ...searchParams, to: e.target.value })}
                  required
                >
                  <option value="">Select arrival city</option>
                  {airports.map(airport => (
                    <option key={airport.code} value={airport.code}>
                      {airport.city} ({airport.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Departure Date</label>
                <input
                  type="date"
                  value={searchParams.departDate}
                  onChange={(e) => setSearchParams({ ...searchParams, departDate: e.target.value })}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              {searchParams.tripType === 'roundTrip' && (
                <div className="field">
                  <label>Return Date</label>
                  <input
                    type="date"
                    value={searchParams.returnDate}
                    onChange={(e) => setSearchParams({ ...searchParams, returnDate: e.target.value })}
                    min={searchParams.departDate}
                  />
                </div>
              )}

              <div className="field">
                <label>Passengers</label>
                <input
                  type="number"
                  min="1"
                  max="9"
                  value={searchParams.passengers}
                  onChange={(e) => setSearchParams({ ...searchParams, passengers: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <button type="submit" className="search-btn">🔍 Search Flights</button>
          </form>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2>Why Choose Kush Airlines?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">✈️</div>
              <h3>Direct Flights</h3>
              <p>Convenient connections from Juba to major African cities</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Best Prices</h3>
              <p>Competitive fares with flexible booking options</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛫</div>
              <h3>On Time</h3>
              <p>Reliable schedules and excellent customer service</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌟</div>
              <h3>Comfort</h3>
              <p>Modern fleet with comfortable seating arrangements</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Easy Booking</h3>
              <p>Simple online booking with 24/7 customer support</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure</h3>
              <p>Encrypted payments and guaranteed seat reservations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Destinations Section */}
      <section className="destinations-section">
        <div className="container">
          <h2>Popular Destinations</h2>
          <div className="destinations-grid">
            <div className="destination-card">
              <h4>Addis Ababa</h4>
              <p>🇪🇹 Ethiopia</p>
              <p>Starting from $150</p>
            </div>
            <div className="destination-card">
              <h4>Cairo</h4>
              <p>🇪🇬 Egypt</p>
              <p>Starting from $200</p>
            </div>
            <div className="destination-card">
              <h4>Nairobi</h4>
              <p>🇰🇪 Kenya</p>
              <p>Starting from $180</p>
            </div>
            <div className="destination-card">
              <h4>Dubai</h4>
              <p>🇦🇪 UAE</p>
              <p>Starting from $350</p>
            </div>
            <div className="destination-card">
              <h4>Khartoum</h4>
              <p>🇸🇩 Sudan</p>
              <p>Starting from $120</p>
            </div>
            <div className="destination-card">
              <h4>London</h4>
              <p>🇬🇧 UK</p>
              <p>Starting from $600</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to Fly with Kush Airlines?</h2>
          <p>Book your next flight now and enjoy a seamless travel experience</p>
          <button className="cta-btn" onClick={() => navigate('/flights')}>
            Search Now →
          </button>
        </div>
      </section>
    </div>
  )
}

export default HomePage
