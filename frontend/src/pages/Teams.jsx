import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllTeams } from '../api/f1Api'
import Spinner from '../components/Spinner'
import './Teams.css'
import PageTitle from '../components/PageTitle'

const Teams = () => {
  const [teams, setTeams]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    getAllTeams()
      .then(res => setTeams(res.data))
      .catch(() => setError('Failed to load teams'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error)   return <div className="page-container"><p className="text-f1-red">{error}</p></div>

  return (
    <div className="teams-page">
      <PageTitle title="Teams" />

      {/* Page Hero */}
      <div className="teams-hero">
        <div className="teams-hero-content">
          <p className="teams-hero-eyebrow">2026 Season</p>
          <h1 className="teams-hero-title">Teams</h1>
          <p className="teams-hero-sub">
            {teams.length} constructors competing for the World Championship
          </p>
        </div>
      </div>

      {/* Teams List */}
      <div className="teams-body">
        {teams.length > 0 ? (
          <div className="teams-list">
            {teams.map((team, index) => (
              <Link to={`/teams/${team.id}`} key={team.id} className="team-row-link">
                <div
                  className="team-row"
                  style={{ borderLeft: `5px solid ${team.team_color || '#e10600'}` }}
                >
                  {/* Position number */}
                  <span className="team-row-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* Logo */}
                  <div className="team-row-logo-wrap">
                    {team.logo ? (
                      <img
                        src={team.logo}
                        alt={team.name}
                        className="team-row-logo"
                      />
                    ) : (
                      <div
                        className="team-row-logo-placeholder"
                        style={{ color: team.team_color || '#e10600' }}
                      >
                        {team.short_name || team.name.slice(0, 3).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Name & Base */}
                  <div className="team-row-info">
                    <h2 className="team-row-name">{team.name}</h2>
                    {team.base && (
                      <p className="team-row-base">📍 {team.base}</p>
                    )}
                  </div>

                  {/* Drivers count */}
                  <div className="team-row-drivers">
                    <span className="team-row-drivers-count">{team.driver_count}</span>
                    <span className="team-row-drivers-label">Drivers</span>
                  </div>

                  {/* Car image */}
                  {team.car_image && (
                    <div className="team-row-car-wrap">
                      <img
                        src={team.car_image}
                        alt={`${team.name} car`}
                        className="team-row-car"
                      />
                    </div>
                  )}

                  {/* Arrow */}
                  <span className="team-row-arrow">→</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="teams-empty">
            <p>No teams found. Add teams in the admin panel.</p>
            
             <a href="http://127.0.0.1:8000/admin/f1app/team/add/"
              target="_blank"
              rel="noreferrer"
              className="btn-f1"
            >
              Add Team in Admin
            </a>
          </div>
        )}
      </div>

    </div>
  )
}

export default Teams