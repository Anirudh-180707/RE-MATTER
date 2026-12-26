import { useState } from 'react'
import { ArrowRight, Recycle } from 'lucide-react'
import { api } from '../services/api'

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = mode === 'register'
        ? await api.register({ name: name.trim(), email: email.trim(), password })
        : await api.login({ email: email.trim(), password })
      onAuthenticated(result)
    } catch (err) {
      setError(err.message || 'Unable to authenticate. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-panel">
        <div className="auth-brand"><span className="auth-brand-mark"><Recycle size={21} /></span><span>RE:MATTER</span></div>
        <div className="auth-eyebrow">CIRCULAR CONSTRUCTION NETWORK</div>
        <h1>{mode === 'login' ? 'Welcome back.' : 'Build a better cycle.'}</h1>
        <p className="auth-description">Connect construction materials, surface opportunities and keep useful resources in circulation.</p>
        <div className="auth-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>Sign in</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>Create account</button>
        </div>
        <form onSubmit={submit} className="auth-form">
          {mode === 'register' && <label>Full name<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required maxLength={120} /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required maxLength={255} /></label>
          <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} required minLength={mode === 'register' ? 8 : 1} maxLength={128} /></label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17} /></button>
        </form>
        <p className="auth-footnote">One account. Both sides of the exchange. Supplier and seeker capabilities are available to every standard account.</p>
      </section>
      <aside className="auth-visual" aria-hidden="true">
        <div className="auth-visual-grid" />
        <div className="auth-orbit auth-orbit-one" /><div className="auth-orbit auth-orbit-two" />
        <div className="auth-visual-copy"><span>RESOURCES SHOULD MOVE.</span><h2>Waste is a design flaw.<br /><em>Reuse is the system.</em></h2><p>Make the next material connection count.</p></div>
        <div className="auth-visual-index">RM / NETWORK ACCESS / 001</div>
      </aside>
    </main>
  )
}
