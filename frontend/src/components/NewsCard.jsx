import { Link } from 'react-router-dom'
import './NewsCard.css'

const NewsCard = ({ article }) => {
  // Format date nicely e.g. "25 FEB 2026"
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).toUpperCase()
  }

  const categoryColors = {
    race_report: '#e10600',
    analysis:    '#0067ff',
    feature:     '#00a550',
    news:        '#ff8000',
    video:       '#9b27af',
  }

  return (
    <Link to={`/news/${article.slug}`} className="news-card-link">
      <div className="news-card">
        {/* Image */}
        <div className="news-card-img-wrap">
          {article.image ? (
            <img src={article.image} alt={article.title} className="news-card-img" />
          ) : (
            <div className="news-card-img-placeholder">
              <span>F1</span>
            </div>
          )}
          {/* Category badge */}
          <span
            className="news-card-category"
            style={{ backgroundColor: categoryColors[article.category] || '#e10600' }}
          >
            {article.category.replace('_', ' ')}
          </span>
        </div>

        {/* Content */}
        <div className="news-card-body">
          <h3 className="news-card-title">{article.title}</h3>
          {article.excerpt && (
            <p className="news-card-excerpt">{article.excerpt}</p>
          )}
          <div className="news-card-meta">
            <span className="news-card-author">{article.author}</span>
            <span className="news-card-date">{formatDate(article.published_at)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default NewsCard