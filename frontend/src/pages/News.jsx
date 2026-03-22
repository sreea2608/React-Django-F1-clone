import { useState, useEffect } from 'react'
import { getAllNews } from '../api/f1Api'
import NewsCard from '../components/NewsCard'
import Spinner from '../components/Spinner'
import './News.css'
import PageTitle from '../components/PageTitle'

const CATEGORIES = [
  { key: 'all',         label: 'All' },
  { key: 'news',        label: 'News' },
  { key: 'race_report', label: 'Race Reports' },
  { key: 'analysis',    label: 'Analysis' },
  { key: 'feature',     label: 'Features' },
  { key: 'video',       label: 'Video' },
]

const News = () => {
  const [articles, setArticles]   = useState([])
  const [filtered, setFiltered]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch]       = useState('')

  useEffect(() => {
    getAllNews()
      .then(res => {
        setArticles(res.data)
        setFiltered(res.data)
      })
      .catch(() => setError('Failed to load news'))
      .finally(() => setLoading(false))
  }, [])

  // Filter whenever category or search changes
  useEffect(() => {
    let result = articles

    if (activeCategory !== 'all') {
      result = result.filter(a => a.category === activeCategory)
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt?.toLowerCase().includes(q) ||
        a.author?.toLowerCase().includes(q)
      )
    }

    setFiltered(result)
  }, [activeCategory, search, articles])

  if (loading) return <Spinner />
  if (error)   return <div className="page-container"><p className="text-f1-red">{error}</p></div>

  // Featured article = first article
  const featured  = filtered[0]
  const rest       = filtered.slice(1)

  return (
    <div className="news-page">
      <PageTitle title="Latest News" />

      {/* Hero */}
      <div className="news-hero">
        <div className="news-hero-content">
          <p className="news-hero-eyebrow">Formula 1</p>
          <h1 className="news-hero-title">Latest News</h1>
          <p className="news-hero-sub">{articles.length} articles</p>
        </div>
      </div>

      <div className="news-body">

        {/* Filters Row */}
        <div className="news-filters">
          {/* Category tabs */}
          <div className="news-categories">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                className={`news-cat-btn ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="news-search-wrap">
            <input
              type="text"
              className="news-search"
              placeholder="Search articles..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="news-search-clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
        </div>

        {/* Results count */}
        {(search || activeCategory !== 'all') && (
          <p className="news-results-count">
            Showing <span>{filtered.length}</span> article{filtered.length !== 1 ? 's' : ''}
            {activeCategory !== 'all' && ` in "${CATEGORIES.find(c => c.key === activeCategory)?.label}"`}
            {search && ` matching "${search}"`}
          </p>
        )}

        {filtered.length === 0 ? (
          <div className="news-empty">
            <p>No articles found.</p>
            <button
              className="btn-f1"
              onClick={() => { setActiveCategory('all'); setSearch('') }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* Featured Article (big card) */}
            {featured && activeCategory === 'all' && !search && (
              <div className="news-featured">
                <div className="section-header">
                  <div className="section-header-line"></div>
                  <h2>Featured</h2>
                </div>
                <FeaturedCard article={featured} />
              </div>
            )}

            {/* Article Grid */}
            <div className="news-section">
              {(activeCategory !== 'all' || search) ? (
                // Show all filtered results in grid
                <div className="news-grid">
                  {filtered.map(article => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                </div>
              ) : (
                // Show rest (skip featured)
                <>
                  <div className="section-header">
                    <div className="section-header-line"></div>
                    <h2>All Articles</h2>
                  </div>
                  <div className="news-grid">
                    {rest.map(article => (
                      <NewsCard key={article.id} article={article} />
                    ))}
                  </div>
                </>
              )}
            </div>
          </>
        )}

      </div>
    </div>
  )
}

// ── Featured Card (big hero card) ──
const FeaturedCard = ({ article }) => {
  const categoryColors = {
    race_report: '#e10600',
    analysis:    '#0067ff',
    feature:     '#00a550',
    news:        '#ff8000',
    video:       '#9b27af',
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  }).toUpperCase()

  return (
    <a href={`/news/${article.slug}`} className="featured-card-link">
      <div className="featured-card">
        {/* Image */}
        <div className="featured-card-img-wrap">
          {article.image ? (
            <img src={article.image} alt={article.title} className="featured-card-img" />
          ) : (
            <div className="featured-card-img-placeholder">
              <span>F1</span>
            </div>
          )}
          <div className="featured-card-overlay"></div>
        </div>

        {/* Content overlay */}
        <div className="featured-card-content">
          <span
            className="featured-card-category"
            style={{ backgroundColor: categoryColors[article.category] || '#e10600' }}
          >
            {article.category.replace('_', ' ')}
          </span>
          <h2 className="featured-card-title">{article.title}</h2>
          {article.excerpt && (
            <p className="featured-card-excerpt">{article.excerpt}</p>
          )}
          <div className="featured-card-meta">
            <span className="featured-card-author">{article.author}</span>
            <span className="featured-card-date">{formatDate(article.published_at)}</span>
          </div>
        </div>
      </div>
    </a>
  )
}

export default News