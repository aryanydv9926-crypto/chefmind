import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Eye, EyeOff, ChefHat, Refrigerator, BookHeart } from 'lucide-react'
import { useStore } from '../store'
import { Photo } from '../components/ui'
import Logo from '../components/Logo'
import { recipes } from '../data/recipes'
import './Auth.css'

const text = {
  welcome: ['Discover. Create. Cook.', 'Your intelligent kitchen companion.'],
  login: ['Welcome back', 'Log in to pick up where you left off.'],
  signup: ['Create your account', 'Start saving the recipes you love.'],
  forgot: ['Reset your password', 'Enter the email for your account.'],
}
const action = { login: 'Log in', signup: 'Create account', forgot: 'Send reset link' }
const perks = [[ChefHat, 'AI Chef ideas'], [Refrigerator, 'Cook from your kitchen'], [BookHeart, 'Your own cookbook']]

function validate(mode, v) {
  const e = {}
  if (mode === 'signup' && !v.name.trim()) e.name = 'Enter your name.'
  if (!v.email.trim()) e.email = 'Enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter a valid email, like you@example.com.'
  if (mode !== 'forgot') {
    if (!v.password) e.password = 'Enter your password.'
    else if (v.password.length < 6) e.password = 'Use at least 6 characters.'
  }
  return e
}

function Field({ label, name, icon: Icon, error, children, ...props }) {
  return <div className="auth-group">
    <label htmlFor={name}>{label}</label>
    <div className={`auth-input ${error ? 'has-error' : ''}`}>
      <Icon size={18} aria-hidden="true" />
      <input id={name} name={name} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} {...props} />
      {children}
    </div>
    {error && <p id={`${name}-error`} className="auth-error" role="alert">{error}</p>}
  </div>
}

export default function Auth({ mode }) {
  const { signIn } = useStore(), go = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const enter = (name, keep = true) => { signIn({ name, remember: keep }); go('/') }
  const bind = name => ({
    name, value: values[name], error: errors[name],
    onChange: e => {
      setValues(v => ({ ...v, [name]: e.target.value }))
      setErrors(er => ({ ...er, [name]: undefined }))
      setMsg('')
    },
  })
  const submit = e => {
    e.preventDefault()
    const found = validate(mode, values)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return e.target.elements[first].focus()
    if (mode === 'forgot') return setMsg('Demo only: no email was sent. Password reset needs Supabase.')
    setBusy(true) // simulated delay: there is no auth server yet
    timer.current = setTimeout(() =>
      enter(values.name.trim() || values.email.trim().split('@')[0], mode === 'login' ? remember : true), 800)
  }
  const [title, subtitle] = text[mode]

  return <div className="auth">
    <aside className="auth-hero">
      <Photo src={recipes[2].image.replace('w=900', 'w=1600')} alt="Paneer curry" className="auth-photo" />
      <div className="auth-shade" />
      <div className="auth-story">
        <p className="auth-headline">Turn what's in your kitchen into something special.</p>
        <ul>{perks.map(([Icon, label]) => <li key={label}><Icon size={16} aria-hidden="true" />{label}</li>)}</ul>
      </div>
    </aside>

    <main className="auth-side">
      <div className="auth-card">
        <Logo className="text-3xl" />
        <h1>{title}</h1>
        <p className="auth-sub">{subtitle}</p>

        {mode === 'welcome' ? <div className="auth-stack">
          <Link className="auth-button" to="/signup">Sign up</Link>
          <Link className="auth-ghost" to="/login">Log in</Link>
        </div> : <form onSubmit={submit} noValidate>
          {mode === 'signup' && <Field label="Name" icon={User} autoComplete="name" placeholder="Your name" {...bind('name')} />}
          <Field label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" {...bind('email')} />
          {mode !== 'forgot' && <Field label="Password" icon={Lock} type={show ? 'text' : 'password'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="At least 6 characters" {...bind('password')}>
            <button type="button" className="auth-eye" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </Field>}

          {mode === 'login' && <div className="auth-row">
            <label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Remember me</label>
            <Link to="/forgot">Forgot password?</Link>
          </div>}

          <button className="auth-button" disabled={busy}>
            {busy && <span className="auth-spinner" aria-hidden="true" />}
            {busy ? 'Please wait…' : action[mode]}
          </button>
          {msg && <p className="auth-note" role="status">{msg}</p>}

          <p className="auth-switch">
            {mode === 'login' ? <>New to ChefMind? <Link to="/signup">Create an account</Link></>
              : <>{mode === 'signup' ? 'Already have an account?' : 'Remembered it?'} <Link to="/login">Log in</Link></>}
          </p>
        </form>}

        <button type="button" className="auth-guest" disabled={busy} onClick={() => enter('Guest')}>Continue as guest</button>
        <p className="auth-small">Demo sign-in: your password is not stored or checked.</p>
      </div>
    </main>
  </div>
}
