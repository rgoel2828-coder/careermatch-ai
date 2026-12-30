import { useState } from 'react'
import { Link } from 'react-router-dom'
import Report from './Report.jsx'

export default function Dashboard({ user, history, onClear, onUpdate }) {
  const [open, setOpen] = useState(null)
  const selected = history.find((h) => h.date === open)
  if (!history.length) {
    return (
      <div className="card narrow">
        <h2>No analyses yet</h2>
        <p>Signed in as {user.email}.</p>
        <Link className="button" to="/app/analyze">Analyse your resume</Link>
      </div>
    )
  }
  const average = Math.round(history.reduce((s, h) => s + h.score, 0) / history.length)
  const best = history.reduce((a, b) => (b.score > a.score ? b : a))
  const stats = [['Analyses', history.length], ['Average score', average + '%'], ['Best role', best.title]]
  return (
    <>
      <h1>Your dashboard</h1>
      <div className="stats">
        {stats.map(([k, v]) => <div className="card" key={k}><b>{v}</b><span>{k}</span></div>)}
      </div>
      <div className="card">
        <h2>History</h2>
        {history.map((h, i) => (
          <p key={i}><button className="link" onClick={() => setOpen(h.date)}>{h.title}, {h.score}%</button> <span className="muted">{h.date}</span></p>
        ))}
        <button className="link" onClick={() => { onClear(); setOpen(null) }}>Clear history</button>
      </div>
      {selected && <Report result={selected} onChange={onUpdate} />}
    </>
  )
}
