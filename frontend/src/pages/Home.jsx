import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getHomepageData } from '../api/f1Api'
import NewsCard from '../components/NewsCard'
import NextRace from '../components/NextRace'
import Spinner from '../components/Spinner'
import './Home.css'
import PageTitle from '../components/PageTitle'

const Home = () => {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    getHomepageData()
      .then(res => setData(res.data))
      .catch(err => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error)   return <div className="page-container"><p className="text-f1-red">{error}</p></div>

  return (
    <div className="home">
     <PageTitle title="Home" />
      {/* ── Hero Banner ── */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <p className="hero-eyebrow">2026 Formula 1 Season</p>
          <h1 className="hero-title">The Chase<br />Begins</h1>
          <div className="hero-buttons">
            <Link to="/schedule" className="btn-f1">View Schedule</Link>
            <Link to="/drivers" className="btn-f1-outline">Meet the Drivers</Link>
          </div>
        </div>
      </section>

      <div className="home-body">

        {/* ── Latest News + Next Race ── */}
        <section className="home-section">
          <div className="section-header">
            <div className="section-header-line"></div>
            <h2>Latest News</h2>
            <Link to="/news" className="section-more">View All →</Link>
          </div>

          <div className="home-main-grid">
            {/* News cards */}
            <div className="news-grid">
              {data.latest_news && data.latest_news.length > 0 ? (
                data.latest_news.map(article => (
                  <NewsCard key={article.id} article={article} />
                ))
              ) : (
                <p className="no-data">No news articles yet. Add some in the admin panel.</p>
              )}
            </div>

            {/* Sidebar — Next Race */}
            <div className="home-sidebar">
              <div className="section-header">
                <div className="section-header-line"></div>
                <h2>Next Race</h2>
              </div>
              {data.next_race ? (
                <NextRace race={data.next_race} />
              ) : (
                <p className="no-data">No upcoming races scheduled.</p>
              )}
            </div>
          </div>
        </section>

        {/* ── Driver Standings Widget ── */}
        <section className="home-section">
          <div className="section-header">
            <div className="section-header-line"></div>
            <h2>Driver Standings</h2>
            <Link to="/results" className="section-more">Full Standings →</Link>
          </div>

          <div className="standings-widget">
            {data.top_drivers && data.top_drivers.length > 0 ? (
              <>
                <div className="standings-table">
                  <div className="standings-thead">
                    <span>Pos</span>
                    <span>Driver</span>
                    <span>Team</span>
                    <span>Pts</span>
                  </div>
                  {data.top_drivers.map((driver, index) => (
                    <div className="standings-row" key={driver.driver__id}>
                      <span className="standings-pos">{index + 1}</span>
                      <span className="standings-driver">
                        <span
                          className="standings-color-bar"
                          style={{ backgroundColor: driver.driver__team__team_color || '#e10600' }}
                        ></span>
                        <Link to={`/drivers/${driver.driver__id}`}>
                          {driver.driver__first_name} {driver.driver__last_name}
                        </Link>
                      </span>
                      <span className="standings-team">{driver.driver__team__name}</span>
                      <span className="standings-pts">{driver.total_points}</span>
                    </div>
                  ))}
                </div>
                <Link to="/results" className="btn-f1 standings-btn">Full Standings</Link>
              </>
            ) : (
              <p className="no-data">
                No standings yet — add race results in the admin panel.
              </p>
            )}
          </div>
        </section>

        {/* ── Quick Links Banner ── */}
        <section className="home-section">
          <div className="quick-links">
            <Link to="/drivers" className="quick-link-card">
              <span className="quick-link-icon">🏎️</span>
              <span className="quick-link-label">Drivers</span>
            </Link>
            <Link to="/teams" className="quick-link-card">
              <span className="quick-link-icon">🔧</span>
              <span className="quick-link-label">Teams</span>
            </Link>
            <Link to="/schedule" className="quick-link-card">
              <span className="quick-link-icon">📅</span>
              <span className="quick-link-label">Schedule</span>
            </Link>
            <Link to="/results" className="quick-link-card">
              <span className="quick-link-icon">🏆</span>
              <span className="quick-link-label">Results</span>
            </Link>
            <Link to="/news" className="quick-link-card">
              <span className="quick-link-icon">📰</span>
              <span className="quick-link-label">News</span>
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}

export default Home