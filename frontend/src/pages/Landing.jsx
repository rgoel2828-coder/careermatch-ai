import { Link } from 'react-router-dom'
import Breakdown from './Breakdown.jsx'
import { job, categories, points, score } from '../sampleData.js'

const sample = { title: job, score, categories: categories.map((c) => ({ ...c, points: points(c) })) }

export default function Landing() {
  return (
    <section className="split">
      <div>
        <h1>See why you match a job, skill by skill</h1>
        <p>Upload your resume, paste a job description, and find out what you have, what is missing and what to learn next.</p>
        <Link className="button" to="/login">Create your account</Link>
      </div>
      <div>
        <p className="muted">Example result with sample data</p>
        <Breakdown result={sample} />
      </div>
    </section>
  )
}
