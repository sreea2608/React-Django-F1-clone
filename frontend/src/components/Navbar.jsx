import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import './Navbar.css'

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="f1-navbar">
      {/* Top red bar */}
      <div className="f1-navbar-top">
        <div className="f1-navbar-inner">

          {/* Logo */}
          <Link to="/" className="f1-logo">
            <span className="f1-logo-text">F1</span>
            <span className="f1-logo-sup">®</span>
          </Link>

          {/* Desktop Nav Links */}
          <ul className="f1-nav-links">
            <li><NavLink to="/schedule">Schedule</NavLink></li>
            <li><NavLink to="/results">Results</NavLink></li>
            <li><NavLink to="/drivers">Drivers</NavLink></li>
            <li><NavLink to="/teams">Teams</NavLink></li>
            <li><NavLink to="/circuits">Circuits</NavLink></li>
            <li><NavLink to="/news">News</NavLink></li>
          </ul>

          {/* Mobile hamburger */}
          <button
            className="f1-hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="f1-mobile-menu">
          <NavLink to="/schedule" onClick={() => setMenuOpen(false)}>Schedule</NavLink>
          <NavLink to="/results"  onClick={() => setMenuOpen(false)}>Results</NavLink>
          <NavLink to="/drivers"  onClick={() => setMenuOpen(false)}>Drivers</NavLink>
          <NavLink to="/teams"    onClick={() => setMenuOpen(false)}>Teams</NavLink>
          <NavLink to="/circuits"  onClick={() => setMenuOpen(false)}>Circuits</NavLink>
          <NavLink to="/news"     onClick={() => setMenuOpen(false)}>News</NavLink>
        </div>
      )}
    </nav>
  )
}

export default Navbar