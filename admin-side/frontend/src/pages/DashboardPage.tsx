import { useState, useEffect } from 'react'
import '../styles/dashboard.css'

export default function DashboardPage() {
  const [stats, setStats] = useState([
    { label: 'Total Bookings', value: '2,547', change: '+12%', icon: '📋', color: 'blue' },
    { label: 'Revenue Today', value: '$45,230', change: '+8%', icon: '💰', color: 'green' },
    { label: 'Active Flights', value: '23', change: '+2', icon: '✈️', color: 'purple' },
    { label: 'Passengers', value: '8,942', change: '+5%', icon: '👥', color: 'orange' },
  ])

  const [recentBookings] = useState([
    { ref: 'KA001', name: 'Ahmed Hassan', flight: 'JUB→CAI', time: '2 mins ago', status: 'confirmed' },
    { ref: 'KA002', name: 'Fatima Ibrahim', flight: 'JUB→ADD', time: '5 mins ago', status: 'confirmed' },
    { ref: 'KA003', name: 'John Smith', flight: 'JUB→NRB', time: '8 mins ago', status: 'pending' },
    { ref: 'KA004', name: 'Mary Johnson', flight: 'JUB→DXB', time: '15 mins ago', status: 'confirmed' },
    { ref: 'KA005', name: 'Ali Mohamed', flight: 'CAI→LHR', time: '22 mins ago', status: 'completed' },
  ])

  useEffect(() => {
    // Simulate real-time stats update
    const interval = setInterval(() => {
      setStats(prev => prev.map(stat => ({
        ...stat,
        value: stat.label === 'Revenue Today' 
          ? '$' + (Math.floor(Math.random() * 50000) + 40000)
          : stat.value
      })))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="dashboard-page fade-in">
      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div 
            key={idx} 
            className={`stat-card stat-${stat.color}`}
            style={{ animationDelay: `${idx * 0.1}s` }}
          >
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-content">
              <p className="stat-label">{stat.label}</p>
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-change">
                <span className="change-icon">📈</span>
                {stat.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Activities */}
      <div className="dashboard-grid">
        {/* Revenue Chart */}
        <div className="chart-card slide-in-left">
          <div className="card-header">
            <h3>Revenue Trend</h3>
            <select className="chart-period">
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
          </div>
          <div className="chart-placeholder">
            <div className="chart-bars">
              <div className="bar" style={{ height: '60%' }}></div>
              <div className="bar" style={{ height: '75%' }}></div>
              <div className="bar" style={{ height: '55%' }}></div>
              <div className="bar" style={{ height: '85%' }}></div>
              <div className="bar" style={{ height: '70%' }}></div>
              <div className="bar" style={{ height: '90%' }}></div>
              <div className="bar" style={{ height: '80%' }}></div>
            </div>
            <div className="chart-info">
              <p className="chart-total">Total: $315,840</p>
              <p className="chart-avg">Average: $45,120</p>
            </div>
          </div>
        </div>

        {/* Bookings by Status */}
        <div className="chart-card slide-in-right">
          <div className="card-header">
            <h3>Bookings by Status</h3>
          </div>
          <div className="status-breakdown">
            <div className="status-item">
              <div className="status-bar confirmed"></div>
              <span className="status-label">Confirmed</span>
              <span className="status-count">1,847</span>
            </div>
            <div className="status-item">
              <div className="status-bar pending"></div>
              <span className="status-label">Pending</span>
              <span className="status-count">342</span>
            </div>
            <div className="status-item">
              <div className="status-bar completed"></div>
              <span className="status-label">Completed</span>
              <span className="status-count">328</span>
            </div>
            <div className="status-item">
              <div className="status-bar cancelled"></div>
              <span className="status-label">Cancelled</span>
              <span className="status-count">30</span>
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="chart-card slide-in-up">
          <div className="card-header">
            <h3>Recent Bookings</h3>
            <a href="/bookings" className="view-all">View All →</a>
          </div>
          <div className="recent-list">
            {recentBookings.map((booking, idx) => (
              <div 
                key={idx} 
                className="recent-item"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="recent-info">
                  <p className="recent-ref">{booking.ref}</p>
                  <p className="recent-name">{booking.name}</p>
                  <p className="recent-flight">{booking.flight}</p>
                </div>
                <div className="recent-status">
                  <span className={`badge badge-${booking.status}`}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                  <p className="recent-time">{booking.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Routes */}
        <div className="chart-card slide-in-down">
          <div className="card-header">
            <h3>Top Routes</h3>
          </div>
          <div className="routes-list">
            <div className="route-item">
              <span className="route-name">Juba → Cairo</span>
              <div className="route-bar"><div style={{ width: '95%' }}></div></div>
              <span className="route-count">1,245</span>
            </div>
            <div className="route-item">
              <span className="route-name">Juba → Addis Ababa</span>
              <div className="route-bar"><div style={{ width: '78%' }}></div></div>
              <span className="route-count">1,024</span>
            </div>
            <div className="route-item">
              <span className="route-name">Cairo → London</span>
              <div className="route-bar"><div style={{ width: '65%' }}></div></div>
              <span className="route-count">845</span>
            </div>
            <div className="route-item">
              <span className="route-name">Juba → Nairobi</span>
              <div className="route-bar"><div style={{ width: '52%' }}></div></div>
              <span className="route-count">678</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions fade-in" style={{ animationDelay: '0.5s' }}>
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <button className="action-btn">
            <span className="action-icon">➕</span>
            <span>Create Flight</span>
          </button>
          <button className="action-btn">
            <span className="action-icon">📝</span>
            <span>Create Booking</span>
          </button>
          <button className="action-btn">
            <span className="action-icon">👤</span>
            <span>Add User</span>
          </button>
          <button className="action-btn">
            <span className="action-icon">📊</span>
            <span>View Reports</span>
          </button>
        </div>
      </div>
    </div>
  )
}
