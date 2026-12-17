import { useState } from 'react'
import '../styles/bookings.css'

interface Booking {
  id: string
  ref: string
  passenger: string
  flight: string
  date: string
  seats: string
  amount: string
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
}

export default function BookingsPage() {
  const [bookings] = useState<Booking[]>([
    { id: '1', ref: 'KA001', passenger: 'Ahmed Hassan', flight: 'KA-101 (JUB→CAI)', date: '2024-01-15', seats: '12A, 12B', amount: '$450', status: 'confirmed' },
    { id: '2', ref: 'KA002', passenger: 'Fatima Ibrahim', flight: 'KA-205 (JUB→ADD)', date: '2024-01-15', seats: '5C', amount: '$320', status: 'confirmed' },
    { id: '3', ref: 'KA003', passenger: 'John Smith', flight: 'KA-308 (JUB→NRB)', date: '2024-01-16', seats: '15D, 15E', amount: '$520', status: 'pending' },
    { id: '4', ref: 'KA004', passenger: 'Mary Johnson', flight: 'KA-401 (JUB→DXB)', date: '2024-01-16', seats: '8F', amount: '$380', status: 'confirmed' },
    { id: '5', ref: 'KA005', passenger: 'Ali Mohamed', flight: 'KA-105 (CAI→LHR)', date: '2024-01-17', seats: '3A', amount: '$890', status: 'completed' },
    { id: '6', ref: 'KA006', passenger: 'Sarah Williams', flight: 'KA-210 (ADD→JUB)', date: '2024-01-17', seats: '10B, 10C, 10D', amount: '$980', status: 'confirmed' },
  ])

  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.ref.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.passenger.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || booking.status === filterStatus
    return matchesSearch && matchesFilter
  })

  return (
    <div className="bookings-page fade-in">
      <div className="page-header">
        <div className="header-content">
          <h2>Bookings Management</h2>
          <p className="subtitle">Manage and track all customer bookings</p>
        </div>
        <button className="btn btn-primary">
          <span>➕</span> Export Data
        </button>
      </div>

      {/* Filters */}
      <div className="filters-bar slide-in-down">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by booking ref or passenger name..."
            className="form-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filter-group">
          <select 
            className="form-input"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="filter-stats">
          <span className="stat">Total: {filteredBookings.length}</span>
          <span className="stat">Confirmed: {filteredBookings.filter(b => b.status === 'confirmed').length}</span>
          <span className="stat">Pending: {filteredBookings.filter(b => b.status === 'pending').length}</span>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bookings-container scale-in">
        <div className="table-wrapper">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Booking Ref</th>
                <th>Passenger</th>
                <th>Flight</th>
                <th>Date</th>
                <th>Seats</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking, idx) => (
                <tr key={booking.id} style={{ animationDelay: `${idx * 0.05}s` }} className="table-row">
                  <td className="booking-ref-cell">{booking.ref}</td>
                  <td>{booking.passenger}</td>
                  <td className="flight-cell">{booking.flight}</td>
                  <td>{booking.date}</td>
                  <td className="seats-cell">{booking.seats}</td>
                  <td className="amount-cell">{booking.amount}</td>
                  <td>
                    <span className={`badge badge-${booking.status}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button 
                      className="action-icon view-btn"
                      onClick={() => setSelectedBooking(booking)}
                      title="View Details"
                    >
                      👁️
                    </button>
                    <button className="action-icon edit-btn" title="Edit">
                      ✏️
                    </button>
                    <button className="action-icon delete-btn" title="Cancel">
                      ❌
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredBookings.length === 0 && (
          <div className="empty-state">
            <p className="empty-icon">📭</p>
            <p className="empty-text">No bookings found</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedBooking && (
        <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="modal-content scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Booking Details - {selectedBooking.ref}</h3>
              <button 
                className="close-btn"
                onClick={() => setSelectedBooking(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <label>Booking Reference</label>
                  <p>{selectedBooking.ref}</p>
                </div>
                <div className="detail-item">
                  <label>Passenger Name</label>
                  <p>{selectedBooking.passenger}</p>
                </div>
                <div className="detail-item">
                  <label>Flight</label>
                  <p>{selectedBooking.flight}</p>
                </div>
                <div className="detail-item">
                  <label>Booking Date</label>
                  <p>{selectedBooking.date}</p>
                </div>
                <div className="detail-item">
                  <label>Seats</label>
                  <p>{selectedBooking.seats}</p>
                </div>
                <div className="detail-item">
                  <label>Amount</label>
                  <p className="amount">{selectedBooking.amount}</p>
                </div>
                <div className="detail-item full-width">
                  <label>Status</label>
                  <span className={`badge badge-${selectedBooking.status}`}>
                    {selectedBooking.status.charAt(0).toUpperCase() + selectedBooking.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary">Cancel Booking</button>
              <button className="btn btn-primary">Send Confirmation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
