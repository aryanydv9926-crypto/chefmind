import { createClient } from '@supabase/supabase-js'

// Only the public values go here: Project URL and anon / publishable key
const url = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

// "Remember me": localStorage keeps the login, sessionStorage ends it with the tab.
// The code verifier must stay in localStorage because email links open a new tab.
const storage = {
  getItem: k => sessionStorage.getItem(k) ?? localStorage.getItem(k),
  setItem: (k, v) => {
    const temp = localStorage.getItem('chefmind-remember') === 'no' && !k.endsWith('code-verifier')
    ;(temp ? sessionStorage : localStorage).setItem(k, v)
    ;(temp ? localStorage : sessionStorage).removeItem(k)
  },
  removeItem: k => { sessionStorage.removeItem(k); localStorage.removeItem(k) },
}
export const setRemember = yes => localStorage.setItem('chefmind-remember', yes ? 'yes' : 'no')

// null when .env is not set up, so the app falls back to demo login
export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce', storage } }) : null

// Where email links bring the user back to (works with HashRouter and GitHub Pages)
export const siteUrl = () => window.location.origin + window.location.pathname
