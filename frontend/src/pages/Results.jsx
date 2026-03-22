import { useState, useEffect } from 'react'
import { getDriverStandings, getTeamStandings, getRaces, getRaceResults } from '../api/f1Api'
import Spinner from '../components/Spinner'
import './Results.css'
import PageTitle from '../components/PageTitle'

const Results = () => {
  const [activeTab, setActiveTab]           = useState('drivers')
  const [season, setSeason]                 = useState(2026)
  const [driverStandings, setDriverStandings] = useState([])
  const [teamStandings, setTeamStandings]   = useState([])
  const [races, setRaces]                   = useState([])
  const [selectedRace, setSelectedRace]     = useState(null)
  const [raceResults, setRaceResults]       = useState(null)
  const [loading, setLoading]               = useState(true)
  const [resultsLoading, setResultsLoading] = useState(false)
  const [error, setError]                   = useState(null)

  // Load standings + races on season change
  useEffect(() => {
    setLoading(true)
    Promise.all([
      getDriverStandings(season),
      getTeamStandings(season),
      getRaces(season)
    ])
      .then(([driversRes, teamsRes, racesRes]) => {
        setDriverStandings(driversRes.data)
        setTeamStandings(teamsRes.data)
        const completed = racesRes.data.filter(r => r.is_completed)
        setRaces(completed)
        setSelectedRace(null)
        setRaceResults(null)
      })
      .catch(() => setError('Failed to load results'))
      .finally(() => setLoading(false))
  }, [season])

  // Load race results when a race is selected
  const handleRaceSelect = (race) => {
    setSelectedRace(race)
    setResultsLoading(true)
    getRaceResults(race.id)
      .then(res => setRaceResults(res.data))
      .catch(() => setRaceResults(null))
      .finally(() => setResultsLoading(false))
  }

  const tabs = [
    { key: 'drivers',  label: 'Driver Standings' },
    { key: 'teams',    label: 'Constructor Standings' },
    { key: 'race',     label: 'Race Results' },
  ]

  if (loading) return <Spinner />
  if (error)   return <div className="page-container"><p className="text-f1-red">{error}</p></div>

  return (
    <div className="results-page">
      <PageTitle title="Results & Standings" />


      {/* Hero */}
      <div className="results-hero">
        <div className="results-hero-content">
          <p className="results-hero-eyebrow">Formula 1</p>
          <h1 className="results-hero-title">Results &amp; Standings</h1>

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

      <div className="results-body">

        {/* Tabs */}
        <div className="results-tabs">
          {tabs.map(tab => (
            <button
              key={tab.key}
              className={`results-tab ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Driver Standings ── */}
        {activeTab === 'drivers' && (
          <div className="standings-section">
            {driverStandings.length === 0 ? (
              <p className="no-data">No standings available for {season}. Add race results in admin.</p>
            ) : (
              <div className="standings-table-wrap">
                <div className="standings-thead">
                  <span>Pos</span>
                  <span>Driver</span>
                  <span>Nationality</span>
                  <span>Team</span>
                  <span>Wins</span>
                  <span>Pts</span>
                </div>
                {driverStandings.map((d, i) => (
                  <div
                    key={d.driver_id}
                    className={`standings-row ${i < 3 ? 'top-three' : ''}`}
                  >
                    <span className="s-pos">
                      {i < 3 ? ['🥇','🥈','🥉'][i] : d.position}
                    </span>
                    <span className="s-driver">
                      <span
                        className="s-color-bar"
                        style={{ backgroundColor: d.team_color || '#e10600' }}
                      ></span>
                      <span className="s-driver-name">{d.driver_name}</span>
                      <span className="s-driver-abbr">{d.driver_abbreviation}</span>
                    </span>
                    <span className="s-nationality">{d.nationality}</span>
                    <span className="s-team">{d.team_name}</span>
                    <span className="s-wins">{d.wins}</span>
                    <span className="s-pts">{d.points}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Constructor Standings ── */}
        {activeTab === 'teams' && (
          <div className="standings-section">
            {teamStandings.length === 0 ? (
              <p className="no-data">No standings available for {season}. Add race results in admin.</p>
            ) : (
              <div className="standings-table-wrap">
                <div className="standings-thead">
                  <span>Pos</span>
                  <span>Team</span>
                  <span>Wins</span>
                  <span>Pts</span>
                </div>
                {teamStandings.map((t, i) => (
                  <div
                    key={t.team_id}
                    className={`standings-row ${i < 3 ? 'top-three' : ''}`}
                  >
                    <span className="s-pos">
                      {i < 3 ? ['🥇','🥈','🥉'][i] : t.position}
                    </span>
                    <span className="s-driver">
                      <span
                        className="s-color-bar"
                        style={{ backgroundColor: t.team_color || '#e10600' }}
                      ></span>
                      <span className="s-driver-name">{t.team_name}</span>
                    </span>
                    <span className="s-wins">{t.wins}</span>
                    <span className="s-pts">{t.points}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Race Results ── */}
        {activeTab === 'race' && (
          <div className="race-results-section">

            {races.length === 0 ? (
              <p className="no-data">No completed races for {season} yet.</p>
            ) : (
              <>
                {/* Race selector */}
                <div className="race-selector">
                  <p className="race-selector-label">Select a race:</p>
                  <div className="race-selector-list">
                    {races.map(race => (
                      <button
                        key={race.id}
                        className={`race-selector-btn ${selectedRace?.id === race.id ? 'active' : ''}`}
                        onClick={() => handleRaceSelect(race)}
                      >
                        <span className="race-selector-round">R{race.round_number}</span>
                        <span className="race-selector-name">{race.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Results table */}
                {resultsLoading && <Spinner />}

                {!resultsLoading && raceResults && (
                  <div className="race-results-wrap">
                    <div className="race-results-header">
                      <h3>{raceResults.race_name}</h3>
                      <span>{new Date(raceResults.race_date).toLocaleDateString('en-GB', {
                        day:'2-digit', month:'long', year:'numeric'
                      }).toUpperCase()}</span>
                    </div>

                    <div className="standings-table-wrap">
                      <div className="standings-thead">
                        <span>Pos</span>
                        <span>Driver</span>
                        <span>Team</span>
                        <span>Grid</span>
                        <span>Laps</span>
                        <span>Time</span>
                        <span>Pts</span>
                      </div>
                      {raceResults.results.map((r, i) => (
                        <div
                          key={r.id}
                          className={`standings-row ${r.dnf ? 'dnf' : ''} ${i < 3 ? 'top-three' : ''}`}
                        >
                          <span className="s-pos">
                            {r.dnf ? 'DNF' : (i < 3 ? ['🥇','🥈','🥉'][i] : r.position)}
                          </span>
                          <span className="s-driver">
                            <span
                              className="s-color-bar"
                              style={{ backgroundColor: r.team_color || '#e10600' }}
                            ></span>
                            <span className="s-driver-name">{r.driver_name}</span>
                            <span className="s-driver-abbr">{r.driver_abbreviation}</span>
                            {r.fastest_lap && <span className="fastest-lap">⚡</span>}
                          </span>
                          <span className="s-team">{r.team_name}</span>
                          <span className="s-nationality">{r.grid_position || '—'}</span>
                          <span className="s-wins">{r.laps_completed || '—'}</span>
                          <span className="s-nationality">{r.race_time || '—'}</span>
                          <span className="s-pts">{r.points}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!resultsLoading && !raceResults && selectedRace && (
                  <p className="no-data">No results found for this race.</p>
                )}

                {!selectedRace && (
                  <p className="no-data">👆 Select a race above to view results.</p>
                )}
              </>
            )}
          </div>
        )}

      </div>
    </div>
  )
}

export default Results