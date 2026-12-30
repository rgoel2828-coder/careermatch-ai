import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false)
  const navigate = useNavigate()
  function submit(e) {
    e.preventDefault()
    const email = new FormData(e.target).get('email')
    onLogin({ email })
    navigate('/app')
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      <p className="muted">Demo mode: any email and 8+ character password works. Nothing is saved.</p>
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input type="password" minLength={8} required /></label>
      <button className="button">{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'I need an account'}
      </button>
    </form>
  )
}
