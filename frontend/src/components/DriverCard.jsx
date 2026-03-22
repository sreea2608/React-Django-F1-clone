import { Link } from 'react-router-dom'
import './DriverCard.css'

const DriverCard = ({ driver }) => {
  return (
    <Link to={`/drivers/${driver.id}`} className="driver-card-link">
      <div
        className="driver-card"
        style={{ borderBottom: `4px solid ${driver.team_color || '#e10600'}` }}
      >
        {/* Driver number */}
        <span className="driver-card-number">{driver.driver_number}</span>

        {/* Driver image */}
        <div className="driver-card-img-wrap">
          {driver.image ? (
            <img src={driver.image} alt={driver.full_name} className="driver-card-img" />
          ) : (
            <div className="driver-card-img-placeholder">
              {driver.abbreviation}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="driver-card-info">
          <p className="driver-card-firstname">{driver.first_name}</p>
          <p className="driver-card-lastname">{driver.last_name}</p>
          <p className="driver-card-team">{driver.team_name}</p>
        </div>
      </div>
    </Link>
  )
}

export default DriverCard