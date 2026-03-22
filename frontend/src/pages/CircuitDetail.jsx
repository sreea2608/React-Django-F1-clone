import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getCircuitById, getRaces } from '../api/f1Api'
import Spinner from '../components/Spinner'
import PageTitle from '../components/PageTitle'
import './CircuitDetail.css'

const CircuitDetail = () => {
  const { id } = useParams()
  const [circuit, setCircuit] = useState(null)
  const [races, setRaces]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    getCircuitById(id)
      .then(res => {
        setCircuit(res.data)
        // Find races held at this circuit
        return getRaces(2026)
      })
      .then(res => {
        const circuitRaces = res.data.filter(
          r => r.circuit_name === circuit?.name ||
               r.circuit_id   === parseInt(id)
        )
        setRaces(circuitRaces)
      })
      .catch(() => setError('Circuit not found'))
      .finally(() => setLoading(false))
  }, [id])

  const formatDate = (d) => {
    if (!d) return 'TBC'
    return new Date(d).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    }).toUpperCase()
  }

  if (loading) return <Spinner />
  if (error) return (
    <div className="page-container">
      <p className="text-f1-red">{error}</p>
      <Link to="/circuits" className="btn-f1" style={{ display: 'inline-block', marginTop: '16px' }}>
        ← Back to Circuits
      </Link>
    </div>
  )

  return (
    <div className="circuit-detail">
      <PageTitle title={circuit.name} />

      {/* Hero */}
      <div className="circuit-detail-hero">
        {circuit.image && (
          <div className="circuit-detail-hero-bg">
            <img src={circuit.image} alt={circuit.name} />
            <div className="circuit-detail-hero-overlay"></div>
          </div>
        )}

        <div className="circuit-detail-hero-inner">
          <Link to="/circuits" className="circuit-detail-back">← All Circuits</Link>

          <div className="circuit-detail-location">
            <span className="circuit-detail-flag">🏁</span>
            <span>{circuit.city}, {circuit.country}</span>
          </div>

          <h1 className="circuit-detail-name">{circuit.name}</h1>
        </div>
      </div>

      {/* Body */}
      <div className="circuit-detail-body">

        {/* Stats Grid */}
        <div className="circuit-stats-section">
          <div className="section-header">
            <div className="section-header-line"></div>
            <h2>Circuit Stats</h2>
          </div>

          <div className="circuit-detail-stats">
            <div className="circuit-detail-stat">
              <span className="cds-icon">📍</span>
              <span className="cds-label">Location</span>
              <span className="cds-value">{circuit.city}, {circuit.country}</span>
            </div>

            {circuit.circuit_length && (
              <div className="circuit-detail-stat">
                <span className="cds-icon">📏</span>
                <span className="cds-label">Circuit Length</span>
                <span className="cds-value">{circuit.circuit_length} km</span>
              </div>
            )}

            {circuit.number_of_laps && (
              <div className="circuit-detail-stat">
                <span className="cds-icon">🔄</span>
                <span className="cds-label">Race Laps</span>
                <span className="cds-value">{circuit.number_of_laps} laps</span>
              </div>
            )}

            {circuit.number_of_laps && circuit.circuit_length && (
              <div className="circuit-detail-stat">
                <span className="cds-icon">🏁</span>
                <span className="cds-label">Race Distance</span>
                <span className="cds-value">
                  {(circuit.number_of_laps * circuit.circuit_length).toFixed(3)} km
                </span>
              </div>
            )}

            {circuit.lap_record && (
              <div className="circuit-detail-stat highlight">
                <span className="cds-icon">⚡</span>
                <span className="cds-label">Lap Record</span>
                <span className="cds-value">{circuit.lap_record}</span>
              </div>
            )}

            {circuit.lap_record_holder && (
              <div className="circuit-detail-stat">
                <span className="cds-icon">🏆</span>
                <span className="cds-label">Record Holder</span>
                <span className="cds-value">{circuit.lap_record_holder}</span>
              </div>
            )}
          </div>
        </div>

        {/* Circuit Image — full width */}
        {circuit.image && (
          <div className="circuit-detail-image-section">
            <div className="section-header">
              <div className="section-header-line"></div>
              <h2>Circuit Layout</h2>
            </div>
            <div className="circuit-detail-img-wrap">
              <img
                src={circuit.image}
                alt={`${circuit.name} layout`}
                className="circuit-detail-img"
              />
            </div>
          </div>
        )}

        {/* Races at this Circuit */}
        <div className="circuit-races-section">
          <div className="section-header">
            <div className="section-header-line"></div>
            <h2>2026 Race Weekend</h2>
          </div>

          {races.length > 0 ? (
            <div className="circuit-races-list">
              {races.map(race => (
                <div key={race.id} className="circuit-race-card">
                  <div className="circuit-race-header">
                    <span className="circuit-race-round">Round {race.round_number}</span>
                    <span className={`circuit-race-status ${race.is_completed ? 'done' : 'upcoming'}`}>
                      {race.is_completed ? '✅ Completed' : '🔜 Upcoming'}
                    </span>
                  </div>

                  <h3 className="circuit-race-name">{race.name}</h3>

                  {/* Session schedule */}
                  <div className="circuit-race-schedule">
                    {race.practice1_date && (
                      <div className="crs-row">
                        <span>Practice 1</span>
                        <span>{formatDate(race.practice1_date)}</span>
                      </div>
                    )}
                    {race.practice2_date && (
                      <div className="crs-row">
                        <span>Practice 2</span>
                        <span>{formatDate(race.practice2_date)}</span>
                      </div>
                    )}
                    {race.practice3_date && (
                      <div className="crs-row">
                        <span>Practice 3</span>
                        <span>{formatDate(race.practice3_date)}</span>
                      </div>
                    )}
                    {race.sprint_date && (
                      <div className="crs-row sprint">
                        <span>⚡ Sprint</span>
                        <span>{formatDate(race.sprint_date)}</span>
                      </div>
                    )}
                    {race.qualifying_date && (
                      <div className="crs-row">
                        <span>Qualifying</span>
                        <span>{formatDate(race.qualifying_date)}</span>
                      </div>
                    )}
                    <div className="crs-row race-day">
                      <span>🏆 Race Day</span>
                      <span>{formatDate(race.race_date)}</span>
                    </div>
                  </div>

                  {/* Link to results if completed */}
                  {race.is_completed && (
                    <Link to="/results" className="circuit-race-results-btn">
                      View Race Results →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data-circuit">
              No 2026 race scheduled at this circuit yet.
            </p>
          )}
        </div>

      </div>
    </div>
  )
}

export default CircuitDetail