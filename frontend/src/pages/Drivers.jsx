import { useState, useEffect } from 'react'
import { getAllDrivers } from '../api/f1Api'
import DriverCard from '../components/DriverCard'
import Spinner from '../components/Spinner'
import PageTitle from '../components/PageTitle'
import './Drivers.css'

const Drivers = () => {
  const [drivers, setDrivers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [search, setSearch]   = useState('')
  const [groupByTeam, setGroupByTeam] = useState(true)  // ← new toggle

  useEffect(() => {
    getAllDrivers()
      .then(res => setDrivers(res.data))
      .catch(() => setError('Failed to load drivers'))
      .finally(() => setLoading(false))
  }, [])

  // Filter drivers by search
  const filtered = drivers.filter(d =>
    `${d.first_name} ${d.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    d.team_name?.toLowerCase().includes(search.toLowerCase()) ||
    d.nationality?.toLowerCase().includes(search.toLowerCase())
  )

  // Group drivers by team
  const groupedByTeam = filtered.reduce((groups, driver) => {
    const teamName = driver.team_name || 'No Team'
    if (!groups[teamName]) {
      groups[teamName] = {
        team_name:  teamName,
        team_color: driver.team_color || '#e10600',
        drivers:    []
      }
    }
    groups[teamName].drivers.push(driver)
    return groups
  }, {})

  // Convert to sorted array — sort teams alphabetically
  const teamGroups = Object.values(groupedByTeam).sort((a, b) =>
    a.team_name.localeCompare(b.team_name)
  )

  if (loading) return <Spinner />
  if (error)   return <div className="page-container"><p className="text-f1-red">{error}</p></div>

  return (
    <div className="drivers-page">
      <PageTitle title="Drivers" />

      {/* Page Header */}
      <div className="drivers-hero">
        <div className="drivers-hero-content">
          <p className="drivers-hero-eyebrow">2026 Season</p>
          <h1 className="drivers-hero-title">Drivers</h1>
          <p className="drivers-hero-sub">
            {drivers.length} drivers competing for the World Championship
          </p>
        </div>
      </div>

      <div className="drivers-body">

        {/* Controls Row */}
        <div className="drivers-controls">
          {/* Search Bar */}
          <div className="drivers-search-wrap">
            <input
              type="text"
              className="drivers-search"
              placeholder="Search drivers, teams, nationality..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="drivers-search-clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>

          {/* View toggle */}
          <div className="drivers-view-toggle">
            <button
              className={`toggle-btn ${groupByTeam ? 'active' : ''}`}
              onClick={() => setGroupByTeam(true)}
            >
              By Team
            </button>
            <button
              className={`toggle-btn ${!groupByTeam ? 'active' : ''}`}
              onClick={() => setGroupByTeam(false)}
            >
              All Drivers
            </button>
          </div>
        </div>

        {/* Results count */}
        <p className="drivers-count">
          Showing <span>{filtered.length}</span> of {drivers.length} drivers
        </p>

        {filtered.length === 0 ? (
          <div className="drivers-empty">
            <p>No drivers found for "<strong>{search}</strong>"</p>
            <button className="btn-f1" onClick={() => setSearch('')}>Clear Search</button>
          </div>
        ) : (
          <>
            {/* ── GROUP BY TEAM VIEW ── */}
            {groupByTeam && (
              <div className="drivers-by-team">
                {teamGroups.map(group => (
                  <div key={group.team_name} className="team-group">

                    {/* Team header */}
                    <div
                      className="team-group-header"
                      style={{ borderLeft: `5px solid ${group.team_color}` }}
                    >
                      <div
                        className="team-group-color-dot"
                        style={{ backgroundColor: group.team_color }}
                      ></div>
                      <h2 className="team-group-name">{group.team_name}</h2>
                      <span className="team-group-count">
                        {group.drivers.length} driver{group.drivers.length !== 1 ? 's' : ''}
                      </span>
                    </div>

                    {/* Drivers in this team */}
                    <div className="team-group-drivers">
                      {group.drivers.map(driver => (
                        <DriverCard key={driver.id} driver={driver} />
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            )}

            {/* ── ALL DRIVERS VIEW ── */}
            {!groupByTeam && (
              <div className="drivers-grid">
                {filtered.map(driver => (
                  <DriverCard key={driver.id} driver={driver} />
                ))}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  )
}

export default Drivers