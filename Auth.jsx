import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { signInWithGoogle } from '../services/supabase'
import { Photo } from '../components/ui'
import Logo from '../components/Logo'
import { recipes } from '../data/recipes'
export default function Auth({ mode }) {
  const { user, signIn } = useStore(), go = useNavigate(), [msg,setMsg] = useState('')
  const [error,setError] = useState(()=>new URLSearchParams(location.search).get('error_description') || '')
  const google = async () => { setError(''); const { error } = await signInWithGoogle(); if (error) setError(error.message) }
  const enter = name => { signIn({name}); go('/') }
  const submit = e => { e.preventDefault()
    if (mode==='forgot') return setMsg('Demo only: no email was sent. Password reset needs Supabase.')
    const f = new FormData(e.target); enter(f.get('name') || f.get('email').split('@')[0]) }
  const title = { welcome:'Discover. Create. Cook.', login:'Log in', signup:'Create your account', forgot:'Reset your password' }[mode]
  if (user) return <Navigate to="/" replace/>
  return <div className="grid min-h-screen md:grid-cols-2">
    <Photo src={recipes[2].image} alt="Paneer curry" className="h-56 w-full md:h-screen"/>
    <div className="m-auto w-full max-w-md p-8">
      <Logo className="text-3xl"/>
      <h1 className="my-4 text-4xl md:text-5xl">{title}</h1>
      {mode==='welcome' ? <><p className="mb-2 font-medium">Your Intelligent Kitchen Companion.</p><p className="mb-6">Find dishes from around the world, or cook with what you already have.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn" to="/signup">Sign up</Link><Link className="chip !py-2.5" to="/login">Log in</Link></div></>
      : <form key={mode} onSubmit={submit} className="space-y-3">
          {mode==='signup' && <input className="field" name="name" placeholder="Name" aria-label="Name" required/>}
          <input className="field" name="email" type="email" placeholder="Email" aria-label="Email" required/>
          {mode!=='forgot' && <input className="field" type="password" placeholder="Password (not stored)" aria-label="Password" minLength={6} required/>}
          <button className="btn w-full">{mode==='forgot'?'Send reset link':title}</button>
          {msg && <p role="status">{msg}</p>}
          <p className="flex gap-4 text-sm underline"><Link to="/login">Log in</Link><Link to="/signup">Sign up</Link><Link to="/forgot">Forgot password</Link></p>
        </form>}
      {mode!=='forgot' && <button type="button" onClick={google} className="chip mt-4 block w-full !py-2.5 font-medium">Continue with Google</button>}
      {error && <p role="alert" className="mt-2 text-sm text-clay">Google sign-in failed: {error}</p>}
      <button onClick={()=>enter('Guest')} className="mt-5 cursor-pointer underline">Continue as guest</button>
      <p className="mt-6 text-sm opacity-60">Prototype: only Google sign-in is real. Email sign-in is simulated on this device.</p>
    </div>
  </div>
}
