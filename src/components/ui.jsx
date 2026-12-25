import { Component, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Clock, UtensilsCrossed } from 'lucide-react'
import { useStore } from '../store'
export function Photo({ src, alt, className='' }) {
  const [state,set] = useState('loading')
  if (state==='error') return <div role="img" aria-label={alt} className={`grid place-items-center bg-clay/15 ${className}`}><UtensilsCrossed className="text-clay"/></div>
  return <img src={src} alt={alt} onLoad={()=>set('ok')} onError={()=>set('error')} className={`object-cover ${state==='loading'?'animate-pulse bg-clay/15':''} ${className}`}/>
}
export function Heartbtn({ id }) {
  const { favorites, favorite } = useStore(), on = favorites.includes(id)
  return <button aria-label={on?'Remove favorite':'Save favorite'} aria-pressed={on} onClick={()=>favorite(id)} className="rounded-full bg-white p-2.5 shadow cursor-pointer"><Heart size={18} className={on?'fill-clay text-clay':''}/></button>
}
export const Card = ({ r, note }) => (
  <article className="group relative">
    <Link to={`/recipe/${r.id}`}>
      <div className="overflow-hidden rounded-3xl"><Photo src={r.image} alt={r.name} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-105"/></div>
      <h3 className="mt-3 text-lg">{r.name}</h3>
      <p className="flex items-center gap-1.5 text-sm opacity-70"><Clock size={14}/>{r.time} min, {r.cuisine}, {r.difficulty}</p>
      {note && <p className="text-sm text-leaf">{note}</p>}
    </Link>
    <div className="absolute right-3 top-3"><Heartbtn id={r.id}/></div>
  </article>)
export const Empty = ({ children }) => <div className="rounded-3xl border-2 border-dashed border-clay/30 p-10 text-center">{children}</div>
export const Grid = ({ list, empty='No recipes match. Try removing a filter.' }) => list.length
  ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{list.map(r=><Card key={r.id} r={r}/>)}</div> : <Empty>{empty}</Empty>
export const Section = ({ title, children }) => <section className="mt-10"><h2 className="mb-4 text-2xl">{title}</h2>{children}</section>
export class ErrorBoundary extends Component {
  state = { error:false }
  static getDerivedStateFromError() { return { error:true } }
  render() { return this.state.error ? <Empty>Something went wrong on this page. <button className="btn" onClick={()=>location.reload()}>Reload</button></Empty> : this.props.children }
}
