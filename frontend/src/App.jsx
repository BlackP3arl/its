import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import CreateDocument from './pages/CreateDocument'
import EditDocument from './pages/EditDocument'
import ViewDocument from './pages/ViewDocument'
import Features from './pages/Features'
import Templates from './pages/Templates'
import CreateTemplate from './pages/CreateTemplate'
import EditTemplate from './pages/EditTemplate'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="container">
            <Link to="/" className="navbar-brand">
              ITS Document Manager
            </Link>
            <div className="navbar-nav">
              <Link to="/" className="nav-link">Dashboard</Link>
              <Link to="/create" className="nav-link">Create New</Link>
              <Link to="/features" className="nav-link">Features</Link>
              <Link to="/templates" className="nav-link">Templates</Link>
            </div>
          </div>
        </nav>
        <main className="main-content">
          <div className="container">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/create" element={<CreateDocument />} />
              <Route path="/view/:id" element={<ViewDocument />} />
              <Route path="/edit/:id" element={<EditDocument />} />
              <Route path="/features" element={<Features />} />
              <Route path="/templates" element={<Templates />} />
              <Route path="/templates/create" element={<CreateTemplate />} />
              <Route path="/templates/edit/:id" element={<EditTemplate />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  )
}

export default App

