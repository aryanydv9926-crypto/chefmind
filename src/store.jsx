import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './services/supabase'
const Ctx = createContext()
const initial = { user:null, favorites:[], collections:{}, history:[], recent:[] }
// A session cookie lasts until the browser is closed. Used when "Remember me" is unticked.
const inSession = () => document.cookie.includes('chefmind_session=1')
const load = () => { try {
  const saved = { ...initial, ...JSON.parse(localStorage.getItem('chefmind') || localStorage.getItem('tastetrail')) }
  if (supabase) { if (saved.user?.name !== 'Guest') saved.user = null } // real users are restored by Supabase
  else if (saved.user?.remember === false && !inSession()) saved.user = null
  return saved
} catch { return initial } }
const toggle = (list,id) => list.includes(id) ? list.filter(x=>x!==id) : [...list,id]
export function StoreProvider({ children }) {
  const [s,set] = useState(load)
  useEffect(()=>{ try { localStorage.setItem('chefmind',JSON.stringify(s)) } catch {} },[s])
  const [ready,setReady] = useState(!supabase)
  useEffect(()=>{
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user
      set(p => u ? { ...p, user:{ name:u.user_metadata?.name || u.user_metadata?.full_name || u.email.split('@')[0], supabase:true } }
        : p.user?.supabase ? { ...p, user:null } : p)
      setReady(true)
    })
    return () => data.subscription.unsubscribe()
  },[])
  const actions = {
    signIn: user => { document.cookie = 'chefmind_session=1; path=/; SameSite=Lax'; set(p=>({...p,user})) },
    signOut: () => { supabase?.auth.signOut({ scope:'local' }); set(p=>({...p,user:null})) },
    favorite: id => set(p=>({...p,favorites:toggle(p.favorites,id)})),
    addCollection: n => set(p=>({...p,collections:{[n]:[],...p.collections}})),
    collect: (n,id) => set(p=>({...p,collections:{...p.collections,[n]:toggle(p.collections[n],id)}})),
    viewed: id => set(p=>({...p,recent:[id,...p.recent.filter(x=>x!==id)].slice(0,4)})),
    cooked: id => set(p=>({...p,history:[{id,at:Date.now()},...p.history]})),
  }
  return <Ctx.Provider value={{...s,...actions}}>{ready ? children : null}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
