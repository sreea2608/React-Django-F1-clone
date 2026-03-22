import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getNewsBySlug, getAllNews } from '../api/f1Api'
import NewsCard from '../components/NewsCard'
import Spinner from '../components/Spinner'
import './ArticleDetail.css'
import PageTitle from '../components/PageTitle'

const ArticleDetail = () => {
  const { slug } = useParams()
  const [article, setArticle]   = useState(null)
  const [related, setRelated]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  useEffect(() => {
    setLoading(true)
    window.scrollTo(0, 0)

    getNewsBySlug(slug)
      .then(res => {
        setArticle(res.data)
        // Load related articles (same category, exclude current)
        return getAllNews(res.data.category, 4)
      })
      .then(res => {
        setRelated(res.data.filter(a => a.slug !== slug).slice(0, 3))
      })
      .catch(() => setError('Article not found'))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <Spinner />
  if (error) return (
    <div className="page-container">
      <p className="text-f1-red">{error}</p>
      <Link to="/news" className="btn-f1" style={{ display: 'inline-block', marginTop: '16px' }}>
        ← Back to News
      </Link>
    </div>
  )

  const categoryColors = {
    race_report: '#e10600',
    analysis:    '#0067ff',
    feature:     '#00a550',
    news:        '#ff8000',
    video:       '#9b27af',
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  })

  const categoryColor = categoryColors[article.category] || '#e10600'

  return (
    <div className="article-page">
      <PageTitle title={article.title} />


      {/* Hero */}
      <div className="article-hero">
        {/* Background image */}
        {article.image && (
          <div className="article-hero-bg">
            <img src={article.image} alt={article.title} />
            <div className="article-hero-bg-overlay"></div>
          </div>
        )}

        <div className="article-hero-content">
          {/* Breadcrumb */}
          <div className="article-breadcrumb">
            <Link to="/news">News</Link>
            <span>›</span>
            <span
              className="article-breadcrumb-category"
              style={{ color: categoryColor }}
            >
              {article.category.replace('_', ' ')}
            </span>
          </div>

          {/* Category badge */}
          <span
            className="article-category-badge"
            style={{ backgroundColor: categoryColor }}
          >
            {article.category.replace('_', ' ')}
          </span>

          {/* Title */}
          <h1 className="article-title">{article.title}</h1>

          {/* Excerpt */}
          {article.excerpt && (
            <p className="article-excerpt">{article.excerpt}</p>
          )}

          {/* Meta */}
          <div className="article-meta">
            <div className="article-meta-author">
              <div className="article-author-avatar">
                {article.author?.charAt(0)}
              </div>
              <div>
                <p className="article-author-name">{article.author}</p>
                <p className="article-publish-date">{formatDate(article.published_at)}</p>
              </div>
            </div>

            {/* Related tags */}
            <div className="article-tags">
              {article.related_driver && (
                <Link
                  to={`/drivers/${article.related_driver.id}`}
                  className="article-tag driver-tag"
                >
                  🏎️ {article.related_driver.first_name} {article.related_driver.last_name}
                </Link>
              )}
              {article.related_team && (
                <Link
                  to={`/teams/${article.related_team.id}`}
                  className="article-tag team-tag"
                  style={{ borderColor: article.related_team.team_color }}
                >
                  🔧 {article.related_team.name}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Article Body */}
      <div className="article-body-wrap">
        <div className="article-body">

          {/* Main image */}
          {article.image && (
            <div className="article-main-image">
              <img src={article.image} alt={article.title} />
            </div>
          )}

          {/* Content */}
          <div className="article-content">
            {article.content.split('\n').map((para, i) =>
              para.trim() ? <p key={i}>{para}</p> : <br key={i} />
            )}
          </div>

          {/* Updated at */}
          {article.updated_at !== article.published_at && (
            <p className="article-updated">
              Last updated: {formatDate(article.updated_at)}
            </p>
          )}

          {/* Back button */}
          <div className="article-back">
            <Link to="/news" className="btn-f1-outline-sm">← Back to News</Link>
          </div>

        </div>

        {/* Sidebar */}
        <aside className="article-sidebar">

          {/* Related Driver */}
          {article.related_driver && (
            <div className="sidebar-widget">
              <h4 className="sidebar-widget-title">Related Driver</h4>
              <Link
                to={`/drivers/${article.related_driver.id}`}
                className="sidebar-driver-card"
                style={{ borderLeft: `4px solid ${article.related_driver.team?.team_color || '#e10600'}` }}
              >
                {article.related_driver.image && (
                  <img
                    src={article.related_driver.image}
                    alt={article.related_driver.first_name}
                    className="sidebar-driver-img"
                  />
                )}
                <div>
                  <p className="sidebar-driver-name">
                    {article.related_driver.first_name} {article.related_driver.last_name}
                  </p>
                  <p className="sidebar-driver-team">
                    {article.related_driver.team_name}
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Related Team */}
          {article.related_team && (
            <div className="sidebar-widget">
              <h4 className="sidebar-widget-title">Related Team</h4>
              <Link
                to={`/teams/${article.related_team.id}`}
                className="sidebar-team-card"
                style={{ borderLeft: `4px solid ${article.related_team.team_color || '#e10600'}` }}
              >
                <p className="sidebar-team-name">{article.related_team.name}</p>
                <p className="sidebar-team-base">{article.related_team.base}</p>
              </Link>
            </div>
          )}

        </aside>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <div className="article-related">
          <div className="article-related-inner">
            <div className="section-header">
              <div className="section-header-line"></div>
              <h2>Related Articles</h2>
            </div>
            <div className="related-grid">
              {related.map(a => (
                <NewsCard key={a.id} article={a} />
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default ArticleDetail