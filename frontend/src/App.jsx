import { useState } from 'react'
import { Routes, Route, Navigate, NavLink, Link } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Analyze from './pages/Analyze.jsx'

export default function App() {
  // Demo sign-in only. Amazon Cognito replaces this in Phase 5.
  const [user, setUser] = useState(null)
  const [history, setHistory] = useState([])
  const key = user && 'history:' + user.email
  function login(u) {
    let saved = []
    try { saved = JSON.parse(localStorage.getItem('history:' + u.email)) || [] } catch { /* start empty */ }
    setHistory(saved)
    setUser(u)
  }
  function save(next) {
    setHistory(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* storage unavailable */ }
  }
  const update = (r) => save(history.map((h) => (h.date === r.date ? r : h)))
  const guard = (page) => (user ? page : <Navigate to="/login" replace />)
  return (
    <>
      <header>
        <Link to="/" className="brand">CareerMatch AI</Link>
        <nav>
          {user ? (
            <>
              <NavLink to="/app" end>Dashboard</NavLink>
              <NavLink to="/app/analyze">Analyse resume</NavLink>
              <button className="link" onClick={() => setUser(null)}>Log out</button>
            </>
          ) : <NavLink to="/login">Log in</NavLink>}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login onLogin={login} />} />
          <Route path="/app" element={guard(<Dashboard user={user} history={history} onClear={() => save([])} onUpdate={update} />)} />
          <Route path="/app/analyze" element={guard(<Analyze onResult={(r) => save([r, ...history].slice(0, 20))} onUpdate={update} />)} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  )
}
