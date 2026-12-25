import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { getRecipe } from '../services/api'
import { Grid, Section, Empty } from '../components/ui'
export default function Cookbook() {
  const { favorites, collections, history, addCollection } = useStore(), [name,setName] = useState('')
  const list = ids => ids.map(getRecipe).filter(Boolean)
  return <><h1 className="text-4xl">My Cookbook</h1>
    <Section title="Favorites"><Grid list={list(favorites)} empty="Tap a heart on any recipe to save it."/></Section>
    <Section title="Collections"><form className="mb-4 flex gap-2" onSubmit={e=>{e.preventDefault(); if(name.trim()){addCollection(name.trim());setName('')}}}><input className="field" aria-label="Collection name" placeholder="Weeknight dinners" value={name} onChange={e=>setName(e.target.value)}/><button className="btn">Create</button></form>
      <p className="mb-4 text-sm">Add recipes from their detail pages.</p>
      {Object.entries(collections).map(([n,ids])=><div key={n} className="mb-6"><h3 className="mb-3 text-xl">{n}</h3><Grid list={list(ids)} empty="This collection is empty."/></div>)}</Section>
    <Section title="Cooking history">{history.length ? history.map(h=><p key={h.at} className="border-b border-clay/15 py-3"><Link className="underline" to={'/recipe/'+h.id}>{getRecipe(h.id)?.name}</Link>, {new Date(h.at).toLocaleString()}</p>) : <Empty>Finish a recipe in cooking mode to record it.</Empty>}</Section></>
}
