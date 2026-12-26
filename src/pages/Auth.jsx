import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Eye, EyeOff, ChefHat, Refrigerator, BookHeart, ArrowRight, Clock, Sparkles } from 'lucide-react'
import { useStore } from '../store'
import { supabase, setRemember as saveRemember, siteUrl } from '../services/supabase'
import Logo from '../components/Logo'
import { recipes } from '../data/recipes'
import './Auth.css'

const text = {
  welcome: ['Discover. Create. Cook.', 'Your intelligent kitchen companion.'],
  login: ['Welcome back', 'Log in to pick up where you left off.'],
  signup: ['Create your account', 'Start saving the recipes you love.'],
  forgot: ['Reset your password', 'Enter the email for your account.'],
  reset: ['Set a new password', 'Choose a password with at least 6 characters.'],
}
const action = { login: 'Log in', signup: 'Create account', forgot: 'Send reset link', reset: 'Save new password' }
const perks = [[ChefHat, 'AI Chef ideas'], [Refrigerator, 'Cook from your kitchen'], [BookHeart, 'Your own cookbook']]

// Dishes shown in the background slideshow
const slides = [recipes[2], recipes[0], recipes[1]]
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning, chef' : h < 17 ? 'Good afternoon, chef' : 'Good evening, chef' }
const strength = p => !p ? 0 : [p.length >= 6, p.length >= 10, /[A-Z]/.test(p) && /[a-z]/.test(p), /\d|[^A-Za-z0-9]/.test(p)].filter(Boolean).length
const levels = ['', 'Weak', 'Fair', 'Good', 'Strong']

function validate(mode, v) {
  const e = {}
  if (mode === 'signup' && !v.name.trim()) e.name = 'Enter your name.'
  if (mode === 'reset') { if (v.password.length < 6) e.password = 'Use at least 6 characters.'; return e }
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
  const { user, signIn } = useStore(), go = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(true)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const timer = useRef()
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setSlide(i => (i + 1) % slides.length), 6000)
    return () => clearInterval(id)
  }, [])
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
  const real = async () => {
    const email = values.email.trim(), password = values.password
    setBusy(true); setMsg('')
    try {
      if (mode === 'login') {
        saveRemember(remember)
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        go('/')
      } else if (mode === 'signup') {
        saveRemember(true)
        const { data, error } = await supabase.auth.signUp({ email, password,
          options: { data: { name: values.name.trim() }, emailRedirectTo: siteUrl() } })
        if (error) throw error
        if (data.session) go('/')
        else setMsg('Check your email and click the confirmation link. If you already have an account, log in.')
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: siteUrl() + '?reset=1' })
        if (error) throw error
        setMsg('If that email has an account, a reset link is on its way. Open it in this same browser.')
      } else {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        window.location.replace(siteUrl())
      }
    } catch (err) {
      setMsg(err.message || 'Something went wrong. Try again.')
    }
    setBusy(false)
  }
  const submit = e => {
    e.preventDefault()
    const found = validate(mode, values)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return e.target.elements[first].focus()
    if (supabase) return real()
    if (mode === 'forgot') return setMsg('Demo only: no email was sent. Password reset needs Supabase.')
    setBusy(true) // simulated delay: there is no auth server yet
    timer.current = setTimeout(() =>
      enter(values.name.trim() || values.email.trim().split('@')[0], mode === 'login' ? remember : true), 800)
  }
  // A reset-password email link comes back with ?reset=1
  const resetting = new URLSearchParams(window.location.search).has('reset')
  if (user?.supabase && resetting && mode !== 'reset') return <Navigate to="/reset" replace />
  if (user?.supabase && !resetting && !busy) return <Navigate to="/" replace />
  const [heading, subtitle] = text[mode]
  const title = mode === 'login' ? greeting() : heading
  const dish = slides[slide], score = strength(values.password)

  return <div className="auth">
    <div className="auth-bg" aria-hidden="true">
      {slides.map((r, i) => <img key={r.id} src={r.image.replace('w=900', 'w=1800')} alt="" className={i === slide ? 'on' : ''}
        onError={e => { e.currentTarget.style.display = 'none' }} />)}
    </div>

    <aside className="auth-hero">
      <p className="auth-badge"><Sparkles size={15} aria-hidden="true" />Your AI kitchen companion</p>
      <p className="auth-headline">Cook something <em>brilliant</em> tonight.</p>
      <p className="auth-lead">Find dishes from around the world, or cook with what you already have.</p>
      <ul>{perks.map(([Icon, label]) => <li key={label}><Icon size={16} aria-hidden="true" />{label}</li>)}</ul>
      <div className="auth-dish" key={dish.id}>
        <ChefHat size={22} aria-hidden="true" />
        <div><strong>{dish.name}</strong><span><Clock size={13} aria-hidden="true" />{dish.time} min · {dish.cuisine} · {dish.difficulty}</span></div>
      </div>
    </aside>

    <main className="auth-side">
      <div className="auth-card">
        <Logo className="text-3xl" />
        {(mode === 'login' || mode === 'signup') && <nav className="auth-tabs" aria-label="Account">
          <Link to="/login" aria-current={mode === 'login' ? 'page' : undefined}>Log in</Link>
          <Link to="/signup" aria-current={mode === 'signup' ? 'page' : undefined}>Sign up</Link>
        </nav>}
        <h1>{title}</h1>
        <p className="auth-sub">{subtitle}</p>

        {mode === 'welcome' ? <div className="auth-stack">
          <Link className="auth-button" to="/signup">Sign up</Link>
          <Link className="auth-ghost" to="/login">Log in</Link>
        </div> : <form onSubmit={submit} noValidate>
          {mode === 'signup' && <Field label="Name" icon={User} autoComplete="name" placeholder="Your name" {...bind('name')} />}
          {mode !== 'reset' && <Field label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" {...bind('email')} />}
          {mode !== 'forgot' && <Field label="Password" icon={Lock} type={show ? 'text' : 'password'}
            autoComplete={mode === 'signup' || mode === 'reset' ? 'new-password' : 'current-password'} placeholder="At least 6 characters" {...bind('password')}>
            <button type="button" className="auth-eye" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </Field>}
          {mode === 'signup' && values.password && <div className={`auth-meter level-${score}`}>
            {[1, 2, 3, 4].map(n => <i key={n} className={n <= score ? 'on' : ''} />)}
            <span>{levels[score] || 'Too short'}</span>
          </div>}

          {mode === 'login' && <div className="auth-row">
            <label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Remember me</label>
            <Link to="/forgot">Forgot password?</Link>
          </div>}

          <button className="auth-button" disabled={busy}>
            {busy && <span className="auth-spinner" aria-hidden="true" />}
            {busy ? 'Please wait…' : action[mode]}
            {!busy && <ArrowRight size={18} aria-hidden="true" />}
          </button>
          {msg && <p className="auth-note" role="status">{msg}</p>}

          {mode !== 'reset' && <p className="auth-switch">
            {mode === 'login' ? <>New to ChefMind? <Link to="/signup">Create an account</Link></>
              : <>{mode === 'signup' ? 'Already have an account?' : 'Remembered it?'} <Link to="/login">Log in</Link></>}
          </p>}
        </form>}

        {mode !== 'reset' && <button type="button" className="auth-guest" disabled={busy} onClick={() => enter('Guest')}>Continue as guest</button>}
        <p className="auth-small">{supabase ? 'Secure sign-in powered by Supabase.' : 'Demo sign-in: your password is not stored or checked.'}</p>
      </div>
    </main>
  </div>
}
