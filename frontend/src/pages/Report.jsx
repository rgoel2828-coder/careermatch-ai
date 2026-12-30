import Breakdown from './Breakdown.jsx'
import Career from './Career.jsx'

// Score if every ticked skill were also on the resume
function projected(result, done) {
  return Math.round(result.categories.reduce((sum, c) => {
    const earned = c.items.reduce((s, [name, v]) => s + (done.includes(name) ? 1 : v), 0)
    return sum + (c.weight * earned) / c.items.length
  }, 0))
}

export default function Report({ result, onChange }) {
  const done = result.done || []
  const toggle = (skill) => onChange({ ...result, done: done.includes(skill) ? done.filter((s) => s !== skill) : [...done, skill] })
  const later = done.length ? projected(result, done) : result.score
  return (
    <div className="row">
      <div className="card center">
        <div className="ring" style={{ '--p': result.score }}><span>{result.score}%</span></div>
        <p>Match today</p>
      </div>
      <div className="row"><Breakdown result={result} /></div>

      <Career result={result} onChange={onChange} />

      <div className="card row">
        <h2>Learning tracker</h2>
        {result.missing.length === 0 ? <p>No missing skills were detected.</p> : (
          <>
            <p>{done.length} of {result.missing.length} learned. Possible score once they are on your resume: <strong>{later}%</strong></p>
            <progress value={done.length} max={result.missing.length} aria-label="Learning progress" />
            {result.missing.map((m) => (
              <label key={m.skill} className="check">
                <input type="checkbox" checked={done.includes(m.skill)} onChange={() => toggle(m.skill)} />
                <span><strong>{m.skill}</strong> ({m.level}, {m.days}): {m.project}</span>
              </label>
            ))}
          </>
        )}
      </div>

      <div className="card row">
        <h2>Interview practice</h2>
        {result.strengths.slice(0, 5).map((s) => (
          <details key={s}>
            <summary>Tell me about a time you used {s}.</summary>
            <p>Answer in four parts: the situation, your task, what you did, and the result.</p>
          </details>
        ))}
        {result.missing.slice(0, 3).map((m) => (
          <details key={m.skill}>
            <summary>This role uses {m.skill}. How would you get up to speed?</summary>
            <p>Be honest about your current level, then describe your plan: {m.project.toLowerCase()}.</p>
          </details>
        ))}
      </div>
    </div>
  )
}
