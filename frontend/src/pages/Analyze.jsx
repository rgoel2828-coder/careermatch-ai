
import { useRef, useState } from 'react'
import Report from './Report.jsx'

export default function Analyze({ onResult, onUpdate }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [fileName, setFileName] = useState('')

  const fileInput = useRef(null)

  function drop(e) {
    e.preventDefault()

    const file = e.dataTransfer.files[0]

    if (!file) return

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('PDF must be smaller than 5 MB.')
      return
    }

    const transfer = new DataTransfer()
    transfer.items.add(file)
    fileInput.current.files = transfer.files

    setFileName(file.name)
    setError('')
  }

  async function submit(e) {
    e.preventDefault()

    const form = new FormData(e.currentTarget)

    const file = form.get('resume')
    const title = form.get('title')
    const job = form.get('job')

    if (!(file instanceof File) || !file.name) {
      setError('Please upload your resume PDF.')
      return
    }

    if (file.type !== 'application/pdf' || file.size > 5 * 1024 * 1024) {
      setError('Please upload a valid PDF under 5 MB.')
      return
    }

    if (job.trim().length < 30 || job.trim().length > 10000) {
      setError('Job description must contain 30 to 10,000 characters.')
      return
    }

    setBusy(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch(
  import.meta.env.DEV ? 'http://localhost:8000/analyze' : '/analyze',
  {
    method: 'POST',
    body: form
  }
)

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || 'Analysis failed.')
      }

      const full = {
        ...data,
        title,
        id: Date.now(),
        date: new Date().toLocaleString()
      }

      setResult(full)
      onResult(full)

    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Cannot connect to backend. Please check whether FastAPI is running on port 8000.'
          : err.message
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <form className="card form" onSubmit={submit}>
        <h2>Check Your Match</h2>

        <label
          className="drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={drop}
        >
          {fileName ||
            'Drag your resume PDF here, or choose a file (up to 5 MB)'}

          <input
            ref={fileInput}
            name="resume"
            type="file"
            accept="application/pdf,.pdf"
            required
            onChange={(e) => {
              setFileName(e.target.files[0]?.name || '')
              setError('')
            }}
          />
        </label>

        <label>
          Job Title
          <input
            name="title"
            type="text"
            placeholder="e.g. Python Developer"
            required
          />
        </label>

        <label>
          Job Description
          <textarea
            name="job"
            rows="10"
            placeholder="Paste the complete job description here..."
            minLength={30}
            maxLength={10000}
            required
          />
        </label>

        <button className="button" disabled={busy}>
          {busy ? 'Analysing Resume...' : 'Analyse Match'}
        </button>

        {error && (
          <p role="alert" className="bad">
            {error}
          </p>
        )}
      </form>

      {result && (
        <Report
          result={result}
          onChange={(r) => {
            setResult(r)
            onUpdate(r)
          }}
        />
      )}
    </>
  )
}
