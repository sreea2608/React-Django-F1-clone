import { useState, useEffect } from 'react'
import './NextRace.css'

const NextRace = ({ race }) => {
  const [timeLeft, setTimeLeft] = useState({})

  useEffect(() => {
    if (!race) return

    const calculateTimeLeft = () => {
      const raceTime = new Date(race.race_date)
      const now = new Date()
      const diff = raceTime - now

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      setTimeLeft({
        days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours:   Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      })
    }

    calculateTimeLeft()
    const timer = setInterval(calculateTimeLeft, 1000)
    return () => clearInterval(timer) // cleanup on unmount

  }, [race])

  if (!race) return null

  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  }).toUpperCase()

  return (
    <div className="next-race">
      <div className="next-race-header">
        <span className="next-race-label">Next Race</span>
        <span className="next-race-round">Round {race.round_number}</span>
      </div>

      <div className="next-race-info">
        <h2 className="next-race-name">{race.name}</h2>
        <p className="next-race-location">
          📍 {race.circuit_city}, {race.circuit_country}
        </p>
        <p className="next-race-date">🗓 {formatDate(race.race_date)}</p>
      </div>

      {/* Countdown */}
      <div className="next-race-countdown">
        {['days', 'hours', 'minutes', 'seconds'].map((unit) => (
          <div className="countdown-block" key={unit}>
            <span className="countdown-number">
              {String(timeLeft[unit] ?? 0).padStart(2, '0')}
            </span>
            <span className="countdown-label">{unit}</span>
          </div>
        ))}
      </div>

      {/* Schedule details */}
      <div className="next-race-schedule">
        {race.practice1_date && (
          <div className="schedule-row">
            <span>Practice 1</span>
            <span>{formatDate(race.practice1_date)}</span>
          </div>
        )}
        {race.qualifying_date && (
          <div className="schedule-row">
            <span>Qualifying</span>
            <span>{formatDate(race.qualifying_date)}</span>
          </div>
        )}
        <div className="schedule-row highlight">
          <span>Race</span>
          <span>{formatDate(race.race_date)}</span>
        </div>
      </div>
    </div>
  )
}

export default NextRace