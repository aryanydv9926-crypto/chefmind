import { createContext, useContext, useEffect, useState } from 'react'
const Ctx = createContext()
const initial = { user:null, favorites:[], collections:{}, history:[], recent:[] }
// A session cookie lasts until the browser is closed. Used when "Remember me" is unticked.
const inSession = () => document.cookie.includes('chefmind_session=1')
const load = () => { try {
  const saved = { ...initial, ...JSON.parse(localStorage.getItem('chefmind') || localStorage.getItem('tastetrail')) }
  if (saved.user?.remember === false && !inSession()) saved.user = null
  return saved
} catch { return initial } }
const toggle = (list,id) => list.includes(id) ? list.filter(x=>x!==id) : [...list,id]
export function StoreProvider({ children }) {
  const [s,set] = useState(load)
  useEffect(()=>{ try { localStorage.setItem('chefmind',JSON.stringify(s)) } catch {} },[s])
  const actions = {
    signIn: user => { document.cookie = 'chefmind_session=1; path=/; SameSite=Lax'; set(p=>({...p,user})) },
    signOut: () => set(p=>({...p,user:null})),
    favorite: id => set(p=>({...p,favorites:toggle(p.favorites,id)})),
    addCollection: n => set(p=>({...p,collections:{[n]:[],...p.collections}})),
    collect: (n,id) => set(p=>({...p,collections:{...p.collections,[n]:toggle(p.collections[n],id)}})),
    viewed: id => set(p=>({...p,recent:[id,...p.recent.filter(x=>x!==id)].slice(0,4)})),
    cooked: id => set(p=>({...p,history:[{id,at:Date.now()},...p.history]})),
  }
  return <Ctx.Provider value={{...s,...actions}}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
