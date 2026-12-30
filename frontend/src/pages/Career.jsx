import { useState } from 'react'

const enc = encodeURIComponent
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const portals = (role, city) => [
  ['LinkedIn', `https://www.linkedin.com/jobs/search/?keywords=${enc(role)}&location=${enc(city)}`],
  ['Naukri', `https://www.naukri.com/${slug(role)}-jobs-in-${slug(city)}`],
  ['Indeed', `https://in.indeed.com/jobs?q=${enc(role)}&l=${enc(city)}`],
]

export default function Career({ result, onChange }) {
  const [city, setCity] = useState('India')
  if (!result.ats) return null // analyses saved before this update
  const applied = result.applied || []
  const toggle = (role) => onChange({ ...result, applied: applied.includes(role) ? applied.filter((r) => r !== role) : [...applied, role] })
  return (
    <>
      <div className="card row">
        <h2>ATS readiness: {result.ats.score} / 100</h2>
        <p className="muted">An estimate from a fixed checklist. Each company’s ATS works differently.</p>
        {result.ats.checks.map((c) => (
          <div key={c.name} className="row">
            <div className="between"><strong>{c.name}</strong><span>{c.points} / {c.max}</span></div>
            {c.tip && <span className="muted">{c.tip}</span>}
          </div>
        ))}
        {result.ats.weak.length > 0 && <h3>Lines to rewrite</h3>}
        {result.ats.weak.map((line) => (
          <p key={line}>“{line}”<br /><span className="muted">Rewrite as: action verb + what you did + tool + true result.</span></p>
        ))}
      </div>

      <div className="card row">
        <h2>Roles to apply for</h2>
        <label>City<input value={city} onChange={(e) => setCity(e.target.value)} /></label>
        {result.roles.map((r) => (
          <div key={r.role} className="row">
            <strong>{r.role}</strong> ({r.fit}% of core skills: {r.skills.join(', ')})
            <div className="between">
              {portals(r.role, city || 'India').map(([name, url]) => (
                <a key={name} className="button" href={url} target="_blank" rel="noreferrer">Search on {name}</a>
              ))}
              <label className="check"><input type="checkbox" checked={applied.includes(r.role)} onChange={() => toggle(r.role)} />Applied</label>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
