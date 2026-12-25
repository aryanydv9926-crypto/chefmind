import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../store'
import { getRecipe } from '../services/api'
import { Photo, Heartbtn, Empty, Section } from '../components/ui'
const Missing = () => <Empty>Recipe not found. <Link className="underline" to="/finder">Browse recipes</Link></Empty>
export function Details() {
  const r = getRecipe(useParams().id), { viewed, collections, collect } = useStore()
  useEffect(()=>{ if(r) viewed(r.id) },[r?.id])
  if (!r) return <Missing/>
  return <><Photo src={r.image} alt={r.name} className="h-72 w-full rounded-[2rem] md:h-96"/>
    <div className="mt-6 flex items-start justify-between gap-4"><h1 className="text-4xl">{r.name}</h1><Heartbtn id={r.id}/></div>
    <p className="my-2">{r.description}</p><p className="mb-4 opacity-70">{r.time} min, serves {r.servings}, {r.difficulty}</p>
    <Link className="btn" to={`/cook/${r.id}`}>Start cooking</Link>
    <div className="mt-4 flex flex-wrap gap-2">{Object.keys(collections).map(n=><button key={n} className={`chip ${collections[n].includes(r.id)?'chip-on':''}`} onClick={()=>collect(n,r.id)}>{n}</button>)}<Link className="chip" to="/cookbook">Manage collections</Link></div>
    <div className="grid gap-x-10 md:grid-cols-2">
      <Section title="Ingredients">{r.ingredients.map(i=><p key={i.item} className="flex justify-between border-b border-clay/15 py-2"><span className="capitalize">{i.item}</span><b>{i.qty}</b></p>)}</Section>
      <Section title="Method"><ol className="list-decimal space-y-3 pl-5">{r.steps.map(s=><li key={s}>{s}</li>)}</ol></Section>
    </div>
    <Section title="Nutrition per serving (estimate)"><div className="grid grid-cols-4 gap-3 text-center">{Object.entries(r.nutrition).map(([k,v])=><div key={k} className="rounded-2xl bg-white p-3"><b className="text-xl">{v}{k!=='calories'&&'g'}</b><p className="text-sm capitalize">{k}</p></div>)}</div></Section></>
}
function Timer() {
  const [mins,setMins] = useState(5), [left,setLeft] = useState(300), [end,setEnd] = useState(null)
  useEffect(()=>{ if(!end) return; const t=setInterval(()=>{ const s=Math.max(0,Math.ceil((end-Date.now())/1000)); setLeft(s); if(!s) setEnd(null) },250); return ()=>clearInterval(t) },[end])
  return <div className="rounded-3xl bg-ink p-5 text-center text-white">
    <p role="timer" className="font-display text-5xl tabular-nums">{Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</p>
    {!left && <p role="alert">Time is up</p>}
    <label className="my-3 block">Minutes <input type="number" min="1" max="180" value={mins} onChange={e=>{const m=Math.min(180,Math.max(1,+e.target.value||1));setMins(m);setLeft(m*60);setEnd(null)}} className="w-20 rounded-lg bg-white px-2 text-ink"/></label>
    <button className="btn mr-2" disabled={!left} onClick={()=>setEnd(end?null:Date.now()+left*1000)}>{end?'Pause':'Start'}</button>
    <button className="btn" onClick={()=>{setEnd(null);setLeft(mins*60)}}>Reset</button></div>
}
export function Cook() {
  const r = getRecipe(useParams().id), { cooked } = useStore()
  const [step,setStep] = useState(0), [done,setDone] = useState([]), [finished,setFinished] = useState(false)
  if (!r) return <Missing/>
  if (finished) return <Empty><h1 className="mb-3 text-3xl">{r.name} is ready</h1><Link className="btn" to="/cookbook">See cooking history</Link></Empty>
  const last = step===r.steps.length-1
  return <><Link to={`/recipe/${r.id}`} className="underline">Exit cooking mode</Link><h1 className="my-3 text-3xl">{r.name}</h1>
    <progress className="w-full accent-clay" max={r.steps.length} value={step+1}/>
    <div className="mt-4 grid gap-5 md:grid-cols-[2fr_1fr]"><div>
      <p>Step {step+1} of {r.steps.length}</p><p className="my-6 min-h-32 font-display text-3xl">{r.steps[step]}</p>
      <div className="flex gap-3"><button className="btn" disabled={!step} onClick={()=>setStep(step-1)}>Previous</button>
        <button className="btn" onClick={()=>{ if(last){cooked(r.id);setFinished(true)} else setStep(step+1) }}>{last?'Finish cooking':'Next'}</button></div></div>
      <div className="space-y-5"><Timer/><div>{r.ingredients.map(i=><label key={i.item} className="flex gap-3 py-1.5"><input type="checkbox" className="accent-clay" checked={done.includes(i.item)} onChange={()=>setDone(done.includes(i.item)?done.filter(x=>x!==i.item):[...done,i.item])}/><span className={done.includes(i.item)?'line-through opacity-50':''}>{i.qty} {i.item}</span></label>)}</div></div></div></>
}
