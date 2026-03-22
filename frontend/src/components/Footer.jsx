import { Link } from 'react-router-dom'
import './Footer.css'

const Footer = () => {
  return (
    <footer className="f1-footer">
      <div className="f1-footer-inner">

        {/* Logo & tagline */}
        <div className="f1-footer-brand">
          <span className="f1-footer-logo">F1<sup>®</sup></span>
          <p>The Official Home of Formula 1® Racing</p>
        </div>

        {/* Links */}
        <div className="f1-footer-links">
          <div className="f1-footer-col">
            <h6>Racing</h6>
            <Link to="/schedule">Schedule</Link>
            <Link to="/results">Results</Link>
          </div>
          <div className="f1-footer-col">
            <h6>Championship</h6>
            <Link to="/drivers">Drivers</Link>
            <Link to="/teams">Teams</Link>
            <Link to="/circuits">Circuits</Link>
          </div>
          <div className="f1-footer-col">
            <h6>Media</h6>
            <Link to="/news">News</Link>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="f1-footer-bottom">
        <p>© 2026 Formula One  — Built by SREE</p>
      </div>
    </footer>
  )
}

export default Footer