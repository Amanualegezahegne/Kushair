import { useState } from 'react'
import '../styles/login.css'

interface LoginPageProps {
  onLogin: (token: string) => void
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Simulate API call - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      if (email && password) {
        const token = 'mock-token-' + Date.now()
        onLogin(token)
      } else {
        setError('Please enter email and password')
      }
    } catch (err) {
      setError('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>
        <div className="bg-shape shape-3"></div>
      </div>

      <div className="login-card fade-in">
        <div className="login-header">
          <div className="login-logo">
            <span className="logo-icon">✈️</span>
            <span className="logo-text">Kush Airlines</span>
          </div>
          <h1>Admin Dashboard</h1>
          <p className="login-subtitle">Sign in to manage your airline operations</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="admin@kushair.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          {error && (
            <div className="error-message slide-in-down">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary btn-login"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span>
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="login-footer">
          <a href="#forgot" className="forgot-link">Forgot your password?</a>
          <span className="separator">•</span>
          <a href="#support" className="support-link">Need help?</a>
        </div>

        <div className="demo-credentials">
          <p className="demo-label">Demo Credentials:</p>
          <p className="demo-text">admin@kushair.com / password123</p>
        </div>
      </div>
    </div>
  )
}
