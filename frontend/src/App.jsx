import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

// Layout
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Pages
import Home from './pages/Home'
import Drivers from './pages/Drivers'
import DriverDetail from './pages/DriverDetail'
import Teams from './pages/Teams'
import TeamDetail from './pages/TeamDetail'
import Schedule from './pages/Schedule'
import Results from './pages/Results'
import News from './pages/News'
import ArticleDetail from './pages/ArticleDetail'
import Circuits from './pages/Circuits' 
import CircuitDetail from './pages/CircuitDetail'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        {/* Main content grows to fill space */}
        <main className="flex-grow-1">
          <Routes>
            <Route path="/"                    element={<Home />} />
            <Route path="/drivers"             element={<Drivers />} />
            <Route path="/drivers/:id"         element={<DriverDetail />} />
            <Route path="/teams"               element={<Teams />} />
            <Route path="/teams/:id"           element={<TeamDetail />} />
            <Route path="/schedule"            element={<Schedule />} />
            <Route path="/results"             element={<Results />} />
            <Route path="/news"                element={<News />} />
            <Route path="/news/:slug"          element={<ArticleDetail />} />
            <Route path="/circuits"            element={<Circuits />} />
            <Route path="/circuits/:id"        element={<CircuitDetail />} />
            <Route path="*"                    element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  )
}

export default App