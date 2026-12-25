import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './services/supabase'
const Ctx = createContext()
const initial = { user:null, favorites:[], collections:{}, history:[], recent:[] }
const load = () => { try { return { ...initial, ...JSON.parse(localStorage.getItem('chefmind') || localStorage.getItem('tastetrail')) } } catch { return initial } }
const toggle = (list,id) => list.includes(id) ? list.filter(x=>x!==id) : [...list,id]
export function StoreProvider({ children }) {
  const [s,set] = useState(load)
  useEffect(()=>{ try { localStorage.setItem('chefmind',JSON.stringify(s)) } catch {} },[s])
  useEffect(()=>{
    const { data } = supabase.auth.onAuthStateChange((event,session) => {
      const u = session?.user
      if (u) {
        set(p=>({...p,user:{name:u.user_metadata?.full_name || u.email?.split('@')[0] || 'Chef', google:true}}))
        // remove the one-time ?code= from the address bar
        if (location.search.includes('code=')) history.replaceState(null,'',location.pathname+location.hash)
      } else if (event==='SIGNED_OUT' || event==='INITIAL_SESSION') {
        set(p=>p.user?.google ? {...p,user:null} : p)
      }
    })
    return () => data.subscription.unsubscribe()
  },[])
  const actions = {
    signIn: user => set(p=>({...p,user})),
    signOut: () => { supabase.auth.signOut({ scope:'local' }); set(p=>({...p,user:null})) },
    favorite: id => set(p=>({...p,favorites:toggle(p.favorites,id)})),
    addCollection: n => set(p=>({...p,collections:{[n]:[],...p.collections}})),
    collect: (n,id) => set(p=>({...p,collections:{...p.collections,[n]:toggle(p.collections[n],id)}})),
    viewed: id => set(p=>({...p,recent:[id,...p.recent.filter(x=>x!==id)].slice(0,4)})),
    cooked: id => set(p=>({...p,history:[{id,at:Date.now()},...p.history]})),
  }
  return <Ctx.Provider value={{...s,...actions}}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
