import { useState } from 'react'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const emptyCredentials = { username: '', password: '' }

export default function Login({ isSignedIn, onLogin }) {
  const [credentials, setCredentials] = useState(emptyCredentials)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function logIn(event) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/auth/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      })

      if (response.status === 401) {
        setError('Invalid username or password.')
        return
      }
      if (!response.ok) {
        throw new Error('Token request failed.')
      }

      const { access } = await response.json()
      const profileResponse = await fetch(`${API_URL}/users/me/`, {
        headers: { Authorization: `Bearer ${access}` },
      })
      if (!profileResponse.ok) {
        throw new Error('Profile request failed.')
      }

      const profile = await profileResponse.json()
      onLogin({ username: profile.username, accessToken: access })
      setCredentials(emptyCredentials)
    } catch {
      setError('Could not log in. Try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section>
      <h2>Log in</h2>
      {isSignedIn ? (
        <Link to="/">Continue to the shop</Link>
      ) : (
        <form className="login-form" onSubmit={logIn}>
          <label>
            Username
            <input name="username" autoComplete="username" value={credentials.username}
              onChange={(event) => setCredentials({ ...credentials, username: event.target.value })} required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" value={credentials.password}
              onChange={(event) => setCredentials({ ...credentials, password: event.target.value })} required />
          </label>
          <button type="submit" disabled={isSubmitting}>Log in</button>
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </section>
  )
}
