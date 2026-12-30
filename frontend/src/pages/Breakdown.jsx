const label = (v) => (v === 1 ? 'match' : v === 0 ? 'missing' : 'partial')

export default function Breakdown({ result }) {
  return (
    <div className="card">
      <h2>{result.score}% match for {result.title}</h2>
      {result.categories.map((c) => (
        <div key={c.name} className="row">
          <div className="between"><strong>{c.name}</strong><span>{c.points} / {c.weight}</span></div>
          <progress value={c.points} max={c.weight} aria-label={c.name} />
          {c.items.map(([name, v]) => (
            <span key={name} className={'badge ' + label(v)}>{name}: {label(v)}</span>
          ))}
        </div>
      ))}
    </div>
  )
}
