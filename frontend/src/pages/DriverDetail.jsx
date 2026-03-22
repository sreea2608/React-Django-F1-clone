import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getDriverById } from '../api/f1Api'
import Spinner from '../components/Spinner'
import './DriverDetail.css'
import PageTitle from '../components/PageTitle'

const DriverDetail = () => {
  const { id } = useParams()
  const [driver, setDriver] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    getDriverById(id)
      .then(res => setDriver(res.data))
      .catch(() => setError('Driver not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (error)   return (
    <div className="page-container">
      <p className="text-f1-red">{error}</p>
      <Link to="/drivers" className="btn-f1" style={{display:'inline-block', marginTop:'16px'}}>
        ← Back to Drivers
      </Link>
    </div>
  )

  const teamColor = driver.team?.team_color || '#e10600'

  const formatDate = (d) => {
    if (!d) return 'N/A'
    return new Date(d).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'long', year: 'numeric'
    })
  }

  const calculateAge = (dob) => {
    if (!dob) return 'N/A'
    const today = new Date()
    const birth = new Date(dob)
    const age = today.getFullYear() - birth.getFullYear()
    return age
  }

  return (
    <div className="driver-detail">
      <PageTitle title={`${driver.first_name} ${driver.last_name}`} />

      {/* Hero Banner */}
      <div
        className="driver-detail-hero"
        style={{ borderBottom: `4px solid ${teamColor}` }}
      >
        {/* Background glow */}
        <div
          className="driver-detail-glow"
          style={{ background: `radial-gradient(circle, ${teamColor}22 0%, transparent 70%)` }}
        ></div>

        <div className="driver-detail-hero-inner">

          {/* Left — Info */}
          <div className="driver-detail-info">
            <Link to="/drivers" className="driver-detail-back">← All Drivers</Link>

            {/* Driver number */}
            <div
              className="driver-detail-number"
              style={{ color: teamColor }}
            >
              {driver.driver_number}
            </div>

            <p className="driver-detail-firstname">{driver.first_name}</p>
            <h1 className="driver-detail-lastname">{driver.last_name}</h1>

            {/* Abbreviation badge */}
            <div
              className="driver-detail-abbr"
              style={{ backgroundColor: teamColor }}
            >
              {driver.abbreviation}
            </div>

            {/* Team link */}
            {driver.team && (
              <Link to={`/teams/${driver.team.id}`} className="driver-detail-team">
                <span
                  className="driver-detail-team-dot"
                  style={{ backgroundColor: teamColor }}
                ></span>
                {driver.team.name}
              </Link>
            )}
          </div>

          {/* Right — Image */}
          <div className="driver-detail-img-wrap">
            {driver.image ? (
              <img
                src={driver.image}
                alt={`${driver.first_name} ${driver.last_name}`}
                className="driver-detail-img"
              />
            ) : (
              <div className="driver-detail-img-placeholder">
                {driver.abbreviation}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Stats Section */}
      <div className="driver-detail-body">

        {/* Quick Stats */}
        <div className="driver-stats-grid">
          <div className="driver-stat-card">
            <span className="driver-stat-label">Nationality</span>
            <span className="driver-stat-value">{driver.nationality || 'N/A'}</span>
          </div>
          <div className="driver-stat-card">
            <span className="driver-stat-label">Date of Birth</span>
            <span className="driver-stat-value">{formatDate(driver.date_of_birth)}</span>
          </div>
          <div className="driver-stat-card">
            <span className="driver-stat-label">Age</span>
            <span className="driver-stat-value">{calculateAge(driver.date_of_birth)}</span>
          </div>
          <div className="driver-stat-card">
            <span className="driver-stat-label">Team</span>
            <span className="driver-stat-value" style={{ color: teamColor }}>
              {driver.team?.name || 'N/A'}
            </span>
          </div>
          <div className="driver-stat-card">
            <span className="driver-stat-label">Car Number</span>
            <span className="driver-stat-value">#{driver.driver_number}</span>
          </div>
          <div className="driver-stat-card">
            <span className="driver-stat-label">Abbreviation</span>
            <span className="driver-stat-value">{driver.abbreviation}</span>
          </div>
        </div>

        {/* Bio */}
        {driver.bio && (
          <div className="driver-bio">
            <div className="section-header">
              <div className="section-header-line"></div>
              <h2>Biography</h2>
            </div>
            <p className="driver-bio-text">{driver.bio}</p>
          </div>
        )}

        {/* Team Card */}
        {driver.team && (
          <div className="driver-team-section">
            <div className="section-header">
              <div className="section-header-line"></div>
              <h2>Team</h2>
            </div>
            <Link to={`/teams/${driver.team.id}`} className="driver-team-card"
              style={{ borderLeft: `4px solid ${teamColor}` }}
            >
              {driver.team.logo && (
                <img src={driver.team.logo} alt={driver.team.name} className="driver-team-logo" />
              )}
              <div>
                <h3 className="driver-team-name">{driver.team.name}</h3>
                <p className="driver-team-base">📍 {driver.team.base}</p>
              </div>
              <span className="driver-team-arrow">→</span>
            </Link>
          </div>
        )}

      </div>
    </div>
  )
}

export default DriverDetail