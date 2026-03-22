import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllCircuits } from '../api/f1Api'
import Spinner from '../components/Spinner'
import PageTitle from '../components/PageTitle'
import './Circuits.css'

const Circuits = () => {
  const [circuits, setCircuits] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [search, setSearch]     = useState('')

  useEffect(() => {
    getAllCircuits()
      .then(res => setCircuits(res.data))
      .catch(() => setError('Failed to load circuits'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = circuits.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.country.toLowerCase().includes(search.toLowerCase()) ||
    c.city.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <Spinner />
  if (error)   return <div className="page-container"><p className="text-f1-red">{error}</p></div>

  return (
    <div className="circuits-page">
      <PageTitle title="Circuits" />

      {/* Hero */}
      <div className="circuits-hero">
        <div className="circuits-hero-content">
          <p className="circuits-hero-eyebrow">Formula 1</p>
          <h1 className="circuits-hero-title">Circuits</h1>
          <p className="circuits-hero-sub">
            {circuits.length} circuits on the 2026 calendar
          </p>
        </div>
      </div>

      <div className="circuits-body">

        {/* Search */}
        <div className="circuits-search-wrap">
          <input
            type="text"
            className="circuits-search"
            placeholder="Search by circuit, country or city..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="circuits-search-clear" onClick={() => setSearch('')}>✕</button>
          )}
        </div>

        {/* Count */}
        <p className="circuits-count">
          Showing <span>{filtered.length}</span> of {circuits.length} circuits
        </p>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="circuits-grid">
            {filtered.map((circuit, index) => (
              <Link
                to={`/circuits/${circuit.id}`}
                key={circuit.id}
                className="circuit-card-link"
              >
                <div className="circuit-card">

                  {/* Image or placeholder */}
                  <div className="circuit-card-img-wrap">
                    {circuit.image ? (
                      <img
                        src={circuit.image}
                        alt={circuit.name}
                        className="circuit-card-img"
                      />
                    ) : (
                      <div className="circuit-card-img-placeholder">
                        <span className="circuit-card-number">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="circuit-card-placeholder-text">
                          {circuit.country}
                        </span>
                      </div>
                    )}

                    {/* Country badge */}
                    <span className="circuit-card-country-badge">
                      {circuit.country}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="circuit-card-body">
                    <h3 className="circuit-card-name">{circuit.name}</h3>
                    <p className="circuit-card-city">
                      📍 {circuit.city}, {circuit.country}
                    </p>

                    {/* Stats row */}
                    <div className="circuit-card-stats">
                      {circuit.number_of_laps && (
                        <div className="circuit-stat">
                          <span className="circuit-stat-value">
                            {circuit.number_of_laps}
                          </span>
                          <span className="circuit-stat-label">Laps</span>
                        </div>
                      )}
                      {circuit.circuit_length && (
                        <div className="circuit-stat">
                          <span className="circuit-stat-value">
                            {circuit.circuit_length}km
                          </span>
                          <span className="circuit-stat-label">Length</span>
                        </div>
                      )}
                      {circuit.lap_record && (
                        <div className="circuit-stat">
                          <span className="circuit-stat-value">
                            {circuit.lap_record}
                          </span>
                          <span className="circuit-stat-label">Lap Record</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Hover arrow */}
                  <div className="circuit-card-arrow">→</div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="circuits-empty">
            <p>No circuits found for "<strong>{search}</strong>"</p>
            <button className="btn-f1" onClick={() => setSearch('')}>
              Clear Search
            </button>
          </div>
        )}

      </div>
    </div>
  )
}

export default Circuits