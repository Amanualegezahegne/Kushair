import { useState } from 'react'
import '../styles/users.css'

interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'flight_manager' | 'booking_manager'
  status: 'active' | 'inactive'
  joined: string
}

export default function UsersPage() {
  const [users] = useState<User[]>([
    { id: '1', name: 'Ahmed Hassan', email: 'ahmed@kushair.com', role: 'admin', status: 'active', joined: '2023-01-15' },
    { id: '2', name: 'Fatima Ibrahim', email: 'fatima@kushair.com', role: 'flight_manager', status: 'active', joined: '2023-02-20' },
    { id: '3', name: 'John Smith', email: 'john@kushair.com', role: 'booking_manager', status: 'active', joined: '2023-03-10' },
    { id: '4', name: 'Mary Johnson', email: 'mary@kushair.com', role: 'flight_manager', status: 'inactive', joined: '2023-04-05' },
    { id: '5', name: 'Ali Mohamed', email: 'ali@kushair.com', role: 'booking_manager', status: 'active', joined: '2023-05-12' },
  ])

  const [showModal, setShowModal] = useState(false)

  return (
    <div className="users-page fade-in">
      <div className="page-header">
        <div className="header-content">
          <h2>User Management</h2>
          <p className="subtitle">Manage admin users and their permissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <span>➕</span> Add User
        </button>
      </div>

      <div className="users-container">
        <div className="users-grid">
          {users.map((user, idx) => (
            <div 
              key={user.id}
              className="user-card"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              <div className="user-header">
                <div className="user-avatar">{user.name.charAt(0)}</div>
                <div className="user-status">
                  <span className={`status-indicator ${user.status}`}></span>
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </div>
              </div>

              <div className="user-info">
                <h3>{user.name}</h3>
                <p className="email">{user.email}</p>
              </div>

              <div className="role-badge">
                <span className={`badge role-${user.role}`}>
                  {user.role.replace('_', ' ').toUpperCase()}
                </span>
              </div>

              <div className="user-meta">
                <span className="joined">Joined {new Date(user.joined).toLocaleDateString()}</span>
              </div>

              <div className="user-actions">
                <button className="btn btn-sm btn-secondary">Edit</button>
                <button className="btn btn-sm btn-danger">Remove</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add User Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New User</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="form-input" placeholder="John Doe" />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input type="email" className="form-input" placeholder="user@kushair.com" />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select className="form-input">
                  <option>Flight Manager</option>
                  <option>Booking Manager</option>
                  <option>Admin</option>
                </select>
              </div>

              <div className="form-group">
                <label>Send Invitation Email</label>
                <input type="checkbox" className="checkbox" defaultChecked />
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary">Add User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
