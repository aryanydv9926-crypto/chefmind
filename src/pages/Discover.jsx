import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { recipes, cuisines, diets } from '../data/recipes'
import { searchRecipes, matchByIngredients } from '../services/api'
import { Grid, Photo, Card, Empty } from '../components/ui'
export function Explore() {
  return <><h1 className="mb-6 text-4xl">Explore by country</h1><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cuisines.map(c=>{
    const list = recipes.filter(r=>r.cuisine===c)
    return <Link key={c} to={'/finder?cuisine='+c} className="group relative overflow-hidden rounded-3xl"><Photo src={list[0].image} alt={c} className="h-64 w-full transition duration-500 group-hover:scale-105"/>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 p-5 text-white"><h2 className="text-2xl">{c}</h2><p>{list.length} {list.length>1?'recipes':'recipe'}</p></div></Link>})}</div></>
}
export function Finder() {
  const [params,setParams] = useSearchParams(), f = Object.fromEntries(params)
  const [loading,setLoading] = useState(true)
  useEffect(()=>{ setLoading(true); const t=setTimeout(()=>setLoading(false),250); return ()=>clearTimeout(t) },[params])
  const set = (k,v) => { const p = new URLSearchParams(params); v ? p.set(k,v) : p.delete(k); setParams(p,{replace:true}) }
  const select = (k,label,opts) => <select aria-label={label} className="field" value={f[k]||''} onChange={e=>set(k,e.target.value)}><option value="">{label}</option>{opts.map(o=><option key={o} value={o}>{k==='maxTime'?`Up to ${o} min`:o}</option>)}</select>
  return <><h1 className="mb-5 text-4xl">Recipe finder</h1><div className="mb-4 grid gap-3 md:grid-cols-3">
    <input className="field" aria-label="Recipe name" placeholder="Recipe name" value={f.q||''} onChange={e=>set('q',e.target.value)}/>
    <input className="field" aria-label="Ingredient" placeholder="Ingredient" value={f.ingredient||''} onChange={e=>set('ingredient',e.target.value)}/>
    {select('cuisine','Any cuisine',cuisines)}{select('category','Any category',[...new Set(recipes.map(r=>r.category))])}{select('maxTime','Any time',[20,30,45])}{select('diet','Any diet',diets)}
  </div><button className="chip mb-6" onClick={()=>setParams({})}>Clear filters</button>
  {loading ? <p role="status" className="animate-pulse">ChefMind is finding recipes…</p> : <Grid list={searchRecipes(f)}/>}</>
}
export function Kitchen() {
  const [have,setHave] = useState([]), [text,setText] = useState('')
  const add = v => { const items = v.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean); setHave(h=>[...new Set([...h,...items])]); setText('') }
  const found = matchByIngredients(have)
  return <><h1 className="text-4xl">My Kitchen</h1><p className="mb-4">Add what you have. Separate several with commas.</p>
    <form className="flex gap-2" onSubmit={e=>{e.preventDefault();add(text)}}><input className="field" aria-label="Ingredients" placeholder="tomato, garlic, paneer" value={text} onChange={e=>setText(e.target.value)}/><button className="btn">Add</button></form>
    <div className="my-4 flex flex-wrap gap-2">{['tomato','onion','garlic','egg','lemon'].filter(x=>!have.includes(x)).map(x=><button className="chip" key={x} onClick={()=>add(x)}>+ {x}</button>)}
      {have.map(x=><button className="chip chip-on flex items-center gap-1" key={x} onClick={()=>setHave(have.filter(y=>y!==x))}>{x}<X size={14}/></button>)}</div>
    {found.length ? <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{found.map(r=><Card key={r.id} r={r} note={`You have ${r.hit} of ${r.ingredients.length}. Need: ${r.missing.join(', ')||'nothing'}`}/>)}</div>
      : <Empty>{have.length?'No matches yet. Try another ingredient.':'Your matches will appear here.'}</Empty>}</>
}
export function Healthy() {
  const [diet,setDiet] = useState(diets[0])
  return <><h1 className="mb-5 text-4xl">Healthy Kitchen</h1><div className="mb-6 flex flex-wrap gap-2">{diets.map(d=><button key={d} aria-pressed={d===diet} className={`chip capitalize ${d===diet?'chip-on':''}`} onClick={()=>setDiet(d)}>{d}</button>)}</div>
    <Grid list={searchRecipes({diet})}/><p className="mt-6 text-sm opacity-70">Diet labels and nutrition are sample estimates. Check ingredient labels for allergies or coeliac disease.</p></>
}
