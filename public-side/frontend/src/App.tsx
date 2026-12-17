import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/common/Header'
import Footer from './components/common/Footer'
import HomePage from './pages/HomePage'
import './styles/global.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/flights" element={<div>Flight Search - Coming Soon</div>} />
            <Route path="/booking" element={<div>Booking Page - Coming Soon</div>} />
            <Route path="/my-bookings" element={<div>My Bookings - Coming Soon</div>} />
            <Route path="/about" element={<div>About Us - Coming Soon</div>} />
            <Route path="/contact" element={<div>Contact - Coming Soon</div>} />
            <Route path="/login" element={<div>Login - Coming Soon</div>} />
            <Route path="/register" element={<div>Register - Coming Soon</div>} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

export default App
