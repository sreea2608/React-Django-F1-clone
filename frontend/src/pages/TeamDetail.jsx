import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getTeamById } from '../api/f1Api'
import Spinner from '../components/Spinner'
import DriverCard from '../components/DriverCard'
import './TeamDetail.css'
import PageTitle from '../components/PageTitle'

const TeamDetail = () => {
  const { id } = useParams()
  const [team, setTeam]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    getTeamById(id)
      .then(res => setTeam(res.data))
      .catch(() => setError('Team not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner />
  if (error) return (
    <div className="page-container">
      <p className="text-f1-red">{error}</p>
      <Link to="/teams" className="btn-f1" style={{ display: 'inline-block', marginTop: '16px' }}>
        ← Back to Teams
      </Link>
    </div>
  )

  const color = team.team_color || '#e10600'

  return (
    <div className="team-detail">
      <PageTitle title={team.name} />


      {/* Hero */}
      <div
        className="team-detail-hero"
        style={{ borderBottom: `4px solid ${color}` }}
      >
        {/* Color glow */}
        <div
          className="team-detail-glow"
          style={{ background: `radial-gradient(circle, ${color}18 0%, transparent 70%)` }}
        ></div>

        <div className="team-detail-hero-inner">

          {/* Left info */}
          <div className="team-detail-info">
            <Link to="/teams" className="team-detail-back">← All Teams</Link>

            {/* Logo */}
            {team.logo ? (
              <img
                src={team.logo}
                alt={team.name}
                className="team-detail-logo"
              />
            ) : (
              <div
                className="team-detail-logo-placeholder"
                style={{ color }}
              >
                {team.short_name}
              </div>
            )}

            <h1
              className="team-detail-name"
              style={{ borderLeft: `5px solid ${color}`, paddingLeft: '16px' }}
            >
              {team.name}
            </h1>

            {team.base && (
              <p className="team-detail-base">📍 {team.base}</p>
            )}
          </div>

          {/* Right — Car image */}
          {team.car_image && (
            <div className="team-detail-car-wrap">
              <img
                src={team.car_image}
                alt={`${team.name} car`}
                className="team-detail-car"
              />
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="team-detail-body">

        {/* Stats row */}
        <div className="team-stats-grid">
          <div className="team-stat-card">
            <span className="team-stat-label">Full Name</span>
            <span className="team-stat-value">{team.name}</span>
          </div>
          <div className="team-stat-card">
            <span className="team-stat-label">Base</span>
            <span className="team-stat-value">{team.base || 'N/A'}</span>
          </div>
          <div className="team-stat-card">
            <span className="team-stat-label">Founded</span>
            <span className="team-stat-value">{team.founded || 'N/A'}</span>
          </div>
          <div className="team-stat-card">
            <span className="team-stat-label">Drivers</span>
            <span className="team-stat-value" style={{ color }}>
              {team.driver_count}
            </span>
          </div>
        </div>

        {/* Description */}
        {team.description && (
          <div className="team-description">
            <div className="section-header">
              <div className="section-header-line"></div>
              <h2>About</h2>
            </div>
            <p className="team-description-text">{team.description}</p>
          </div>
        )}

        {/* Drivers */}
        {team.drivers && team.drivers.length > 0 && (
          <div className="team-drivers-section">
            <div className="section-header">
              <div className="section-header-line"></div>
              <h2>2026 Drivers</h2>
            </div>
            <div className="team-drivers-grid">
              {team.drivers.map(driver => (
                <DriverCard key={driver.id} driver={driver} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default TeamDetail