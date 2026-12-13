import { useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const emptyAccount = { username: '', email: '', password: '' }

export default function Signup() {
  const [account, setAccount] = useState(emptyAccount)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function signUp(event) {
    event.preventDefault()
    setErrors({})
    setMessage('')
    setIsSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/signup/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(account),
      })

      if (!response.ok) {
        setErrors(await response.json())
        return
      }

      setAccount(emptyAccount)
      setMessage('Account created.')
    } catch {
      setErrors({ detail: 'Could not create account. Try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section>
      <h2>Sign up</h2>
      <form className="login-form" onSubmit={signUp}>
        <label>
          Username
          <input name="username" autoComplete="username" value={account.username}
            onChange={(event) => setAccount({ ...account, username: event.target.value })} required />
        </label>
        {errors.username && <p role="alert">{errors.username[0]}</p>}
        <label>
          Email
          <input name="email" autoComplete="email" value={account.email}
            onChange={(event) => setAccount({ ...account, email: event.target.value })} required />
        </label>
        {errors.email && <p role="alert">{errors.email[0]}</p>}
        <label>
          Password
          <input name="password" type="password" autoComplete="new-password" value={account.password}
            onChange={(event) => setAccount({ ...account, password: event.target.value })} required />
        </label>
        {errors.password && <p role="alert">{errors.password[0]}</p>}
        <button type="submit" disabled={isSubmitting}>Create account</button>
        {errors.detail && <p role="alert">{errors.detail}</p>}
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  )
}
