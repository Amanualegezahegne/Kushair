import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import Sidebar from './Sidebar'
import '../styles/admin-layout.css'

interface AdminLayoutProps {
  onLogout: () => void
}

export default function AdminLayout({ onLogout }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    onLogout()
    navigate('/login')
  }

  return (
    <div className="admin-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="admin-main">
        {/* Top bar */}
        <div className="admin-topbar">
          <div className="topbar-left">
            <button 
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
            <h1 className="topbar-title">
              {location.pathname === '/dashboard' && 'Dashboard'}
              {location.pathname === '/bookings' && 'Bookings'}
              {location.pathname === '/flights' && 'Flights'}
              {location.pathname === '/users' && 'Users'}
              {location.pathname === '/reports' && 'Reports'}
              {location.pathname === '/settings' && 'Settings'}
            </h1>
          </div>

          <div className="topbar-right">
            <div className="search-bar">
              <input 
                type="text" 
                placeholder="Search..." 
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>
            
            <div className="topbar-actions">
              <button className="icon-btn" title="Notifications">
                <span className="notification-badge">3</span>
                🔔
              </button>
              <button className="icon-btn" title="Messages">
                💬
              </button>
              <div className="user-menu">
                <button className="user-btn">
                  <span className="user-avatar">👤</span>
                  <span className="user-name">Admin</span>
                </button>
                <div className="dropdown">
                  <a href="#profile">Profile</a>
                  <a href="#settings">Settings</a>
                  <hr />
                  <button onClick={handleLogout} className="logout-btn">
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
