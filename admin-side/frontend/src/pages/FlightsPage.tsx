import { useState } from 'react'
import '../styles/flights.css'

interface Flight {
  id: string
  number: string
  route: string
  departure: string
  arrival: string
  aircraft: string
  capacity: number
  booked: number
  status: 'scheduled' | 'boarding' | 'departed' | 'completed' | 'cancelled'
}

export default function FlightsPage() {
  const [flights] = useState<Flight[]>([
    { id: '1', number: 'KA-101', route: 'JUB→CAI', departure: '08:30', arrival: '10:15', aircraft: 'B737', capacity: 180, booked: 165, status: 'scheduled' },
    { id: '2', number: 'KA-205', route: 'JUB→ADD', departure: '11:00', arrival: '12:30', aircraft: 'A320', capacity: 150, booked: 142, status: 'scheduled' },
    { id: '3', number: 'KA-308', route: 'JUB→NRB', departure: '14:00', arrival: '15:45', aircraft: 'B737', capacity: 180, booked: 178, status: 'boarding' },
    { id: '4', number: 'KA-401', route: 'JUB→DXB', departure: '16:30', arrival: '19:00', aircraft: 'B787', capacity: 240, booked: 198, status: 'scheduled' },
    { id: '5', number: 'KA-105', route: 'CAI→LHR', departure: '20:00', arrival: '23:30', aircraft: 'B777', capacity: 350, booked: 289, status: 'scheduled' },
    { id: '6', number: 'KA-210', route: 'ADD→JUB', departure: '06:00', arrival: '07:30', aircraft: 'A320', capacity: 150, booked: 134, status: 'completed' },
  ])

  const [showModal, setShowModal] = useState(false)
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null)

  const getOccupancy = (booked: number, capacity: number) => {
    return Math.round((booked / capacity) * 100)
  }

  return (
    <div className="flights-page fade-in">
      <div className="page-header">
        <div className="header-content">
          <h2>Flights Management</h2>
          <p className="subtitle">Manage and monitor all airline flights</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <span>➕</span> New Flight
        </button>
      </div>

      <div className="flights-grid">
        {flights.map((flight, idx) => {
          const occupancy = getOccupancy(flight.booked, flight.capacity)
          return (
            <div 
              key={flight.id}
              className="flight-card"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              <div className="flight-header">
                <h3 className="flight-number">{flight.number}</h3>
                <span className={`status-badge status-${flight.status}`}>
                  {flight.status.charAt(0).toUpperCase() + flight.status.slice(1)}
                </span>
              </div>

              <div className="flight-route">
                <p className="route-text">{flight.route}</p>
              </div>

              <div className="flight-times">
                <div className="time-box">
                  <span className="time-label">Departure</span>
                  <span className="time-value">{flight.departure}</span>
                </div>
                <div className="time-arrow">→</div>
                <div className="time-box">
                  <span className="time-label">Arrival</span>
                  <span className="time-value">{flight.arrival}</span>
                </div>
              </div>

              <div className="flight-info">
                <div className="info-row">
                  <span className="label">Aircraft:</span>
                  <span className="value">{flight.aircraft}</span>
                </div>
                <div className="info-row">
                  <span className="label">Capacity:</span>
                  <span className="value">{flight.capacity} seats</span>
                </div>
              </div>

              <div className="occupancy-section">
                <div className="occupancy-header">
                  <span className="label">Occupancy</span>
                  <span className="percentage">{occupancy}%</span>
                </div>
                <div className="occupancy-bar">
                  <div className="occupancy-fill" style={{ width: `${occupancy}%` }}></div>
                </div>
                <div className="occupancy-info">
                  <span className="booked">{flight.booked} booked</span>
                  <span className="available">{flight.capacity - flight.booked} available</span>
                </div>
              </div>

              <div className="flight-actions">
                <button className="action-btn" onClick={() => { setSelectedFlight(flight) }}>
                  👁️ View
                </button>
                <button className="action-btn">
                  ✏️ Edit
                </button>
                <button className="action-btn danger">
                  ❌ Cancel
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* New Flight Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Flight</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Flight Number</label>
                <input type="text" className="form-input" placeholder="KA-XXX" />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Departure Airport</label>
                  <select className="form-input">
                    <option>Juba (JUB)</option>
                    <option>Cairo (CAI)</option>
                    <option>Addis Ababa (ADD)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Arrival Airport</label>
                  <select className="form-input">
                    <option>Cairo (CAI)</option>
                    <option>Addis Ababa (ADD)</option>
                    <option>London (LHR)</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Departure Time</label>
                  <input type="time" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Arrival Time</label>
                  <input type="time" className="form-input" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Aircraft Type</label>
                  <select className="form-input">
                    <option>B737 (180 seats)</option>
                    <option>A320 (150 seats)</option>
                    <option>B787 (240 seats)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" className="form-input" />
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary">Create Flight</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
