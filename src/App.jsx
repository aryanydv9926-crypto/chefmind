import { useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Auth from './pages/Auth'
import Home from './pages/Home'
import { Explore, Finder, Kitchen, Healthy } from './pages/Discover'
import { Details, Cook } from './pages/Recipe'
import Cookbook from './pages/Cookbook'
import Chef from './pages/Chef'
import { Empty } from './components/ui'
export default function App() {
  const { pathname } = useLocation()
  useEffect(()=>{ window.scrollTo(0,0) },[pathname])
  return <Routes>
    {['welcome','login','signup','forgot','reset'].map(m=><Route key={m} path={'/'+m} element={<Auth key={m} mode={m}/>}/>)}
    <Route element={<Layout/>}>
      <Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/><Route path="/finder" element={<Finder/>}/>
      <Route path="/kitchen" element={<Kitchen/>}/><Route path="/healthy" element={<Healthy/>}/><Route path="/cookbook" element={<Cookbook/>}/>
      <Route path="/chef" element={<Chef/>}/><Route path="/recipe/:id" element={<Details/>}/><Route path="/cook/:id" element={<Cook/>}/>
      <Route path="*" element={<Empty>Page not found. <Link className="underline" to="/">Go home</Link></Empty>}/>
    </Route>
  </Routes>
}
