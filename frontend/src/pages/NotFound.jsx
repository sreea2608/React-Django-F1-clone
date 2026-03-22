import { Link } from 'react-router-dom'
import './NotFound.css'
import PageTitle from '../components/PageTitle'


const NotFound = () => {
  return (
    <div className="notfound-page">
      <div className="notfound-content">
        <PageTitle title="404 Not Found" />


        {/* Big 404 */}
        <div className="notfound-number">
          <span className="notfound-4">4</span>
          <span className="notfound-0">0</span>
          <span className="notfound-4">4</span>
        </div>

        <h1 className="notfound-title">Chequered Flag</h1>
        <p className="notfound-sub">
          Looks like this page has retired from the race.<br />
          It doesn't exist or has been moved.
        </p>

        <div className="notfound-buttons">
          <Link to="/" className="btn-f1">Back to Home</Link>
          <Link to="/schedule" className="btn-f1-outline-404">View Schedule</Link>
        </div>

        {/* Decorative chequered pattern */}
        <div className="notfound-chequered"></div>
      </div>
    </div>
  )
}

export default NotFound