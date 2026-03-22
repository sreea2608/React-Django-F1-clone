import { useState, useEffect } from 'react'
import { getRaces } from '../api/f1Api'
import Spinner from '../components/Spinner'
import './Schedule.css'
import PageTitle from '../components/PageTitle'
import { Link } from 'react-router-dom'

const Schedule = () => {
  const [races, setRaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [season, setSeason] = useState(2026)

  useEffect(() => {
    setLoading(true)
    getRaces(season)
      .then(res => setRaces(res.data))
      .catch(() => setError('Failed to load schedule'))
      .finally(() => setLoading(false))
  }, [season])

  const formatDate = (d) => {
    if (!d) return ''
    return new Date(d).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short'
    }).toUpperCase()
  }

  const formatFullDate = (d) => {
    if (!d) return 'TBC'
    return new Date(d).toLocaleDateString('en-GB', {
      weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
    }).toUpperCase()
  }

  // Split races into completed and upcoming
  const today = new Date()
  const completed = races.filter(r => r.is_completed)
  const upcoming = races.filter(r => !r.is_completed)
  const nextRace = upcoming[0]

  if (loading) return <Spinner />
  if (error) return <div className="page-container"><p className="text-f1-red">{error}</p></div>

  return (
    <div className="schedule-page">
      <PageTitle title="Race Calendar" />


      {/* Hero */}
      <div className="schedule-hero">
        <div className="schedule-hero-content">
          <p className="schedule-hero-eyebrow">Formula 1</p>
          <h1 className="schedule-hero-title">Race Calendar</h1>
          <p className="schedule-hero-sub">
            {races.length} Grands Prix · {season} Season
          </p>

          {/* Season selector */}
          <div className="season-selector">
            {[2024, 2025, 2026].map(y => (
              <button
                key={y}
                className={`season-btn ${season === y ? 'active' : ''}`}
                onClick={() => setSeason(y)}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="schedule-body">

        {races.length === 0 ? (
          <div className="schedule-empty">
            <p>No races scheduled for {season}.</p>
            <p>Add races in the admin panel.</p>
          </div>
        ) : (
          <>
            {/* Upcoming Races */}
            {upcoming.length > 0 && (
              <section className="schedule-section">
                <div className="section-header">
                  <div className="section-header-line"></div>
                  <h2>Upcoming Races</h2>
                  <span className="schedule-badge">{upcoming.length}</span>
                </div>

                <div className="race-cards-grid">
                  {upcoming.map((race, i) => (
                    <div
                      key={race.id}
                      className={`race-card ${race.id === nextRace?.id ? 'next' : ''}`}
                    >
                      {race.id === nextRace?.id && (
                        <div className="race-card-next-label">Next Race</div>
                      )}

                      {/* Round + Country */}
                      <div className="race-card-header">
                        <span className="race-card-round">Round {race.round_number}</span>
                        <span className="race-card-country">{race.circuit_country}</span>
                      </div>

                      {/* Race name */}
                      <h3 className="race-card-name">{race.name}</h3>

                      {/* Circuit */}
                      <Link
                        to={`/circuits/${race.circuit_id}`}
                        className="race-card-circuit-link"
                        onClick={e => e.stopPropagation()}
                      >
                        🏁 {race.circuit_name} →
                      </Link>
                      <p className="race-card-city">
                        📍 {race.circuit_city}, {race.circuit_country}
                      </p>

                      {/* Schedule breakdown */}
                      <div className="race-card-schedule">
                        {race.practice1_date && (
                          <div className="race-schedule-row">
                            <span>Practice 1</span>
                            <span>{formatFullDate(race.practice1_date)}</span>
                          </div>
                        )}
                        {race.practice2_date && (
                          <div className="race-schedule-row">
                            <span>Practice 2</span>
                            <span>{formatFullDate(race.practice2_date)}</span>
                          </div>
                        )}
                        {race.practice3_date && (
                          <div className="race-schedule-row">
                            <span>Practice 3</span>
                            <span>{formatFullDate(race.practice3_date)}</span>
                          </div>
                        )}
                        {race.sprint_date && (
                          <div className="race-schedule-row sprint">
                            <span>⚡ Sprint</span>
                            <span>{formatFullDate(race.sprint_date)}</span>
                          </div>
                        )}
                        {race.qualifying_date && (
                          <div className="race-schedule-row">
                            <span>Qualifying</span>
                            <span>{formatFullDate(race.qualifying_date)}</span>
                          </div>
                        )}
                        <div className="race-schedule-row race-day">
                          <span>🏆 Race</span>
                          <span>{formatFullDate(race.race_date)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Completed Races */}
            {completed.length > 0 && (
              <section className="schedule-section">
                <div className="section-header">
                  <div className="section-header-line"></div>
                  <h2>Completed Races</h2>
                  <span className="schedule-badge">{completed.length}</span>
                </div>

                <div className="completed-races-list">
                  {completed.map(race => (
                    <div key={race.id} className="completed-race-row">
                      <span className="completed-race-round">
                        Round {race.round_number}
                      </span>
                      <div className="completed-race-info">
                        <span className="completed-race-name">{race.name}</span>
                        <span className="completed-race-circuit">
                          {race.circuit_name} · {race.circuit_city}
                        </span>
                      </div>
                      <span className="completed-race-date">
                        {formatDate(race.race_date)}
                      </span>
                      <span className="completed-race-status">✅ Completed</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Schedule