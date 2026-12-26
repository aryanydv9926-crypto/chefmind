import { NavLink, Link, Outlet, useLocation, Navigate } from 'react-router-dom'
import { Home, Globe, Search, Refrigerator, BookHeart, Leaf, ChefHat, LogOut } from 'lucide-react'
import { useStore } from '../store'
import { ErrorBoundary } from './ui'
import Logo from './Logo'
const nav = [['/','Home',Home],['/explore','Explore',Globe],['/finder','Finder',Search],['/kitchen','My Kitchen',Refrigerator],['/cookbook','Cookbook',BookHeart],['/healthy','Healthy',Leaf],['/chef','AI Chef',ChefHat]]
const Item = ([to,label,Icon]) => <NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`flex shrink-0 flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs transition lg:flex-row lg:gap-3 lg:text-base ${isActive?'bg-clay text-white':'hover:bg-clay/10'}`}><Icon size={20}/>{label}</NavLink>
export default function Layout() {
  const { user, signOut } = useStore(), { pathname } = useLocation()
  if (!user) return <Navigate to="/welcome" replace/>
  if (user.supabase && new URLSearchParams(window.location.search).has('reset')) return <Navigate to="/reset" replace/>
  return <div className="lg:pl-60">
    <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col gap-1 border-r border-clay/15 bg-white p-4 lg:flex">
      <Link to="/" className="mb-6 px-3"><Logo/></Link>
      {nav.map(Item)}
      <button onClick={signOut} className="mt-auto flex cursor-pointer gap-3 px-3 py-2"><LogOut size={20}/>Sign out</button>
    </aside>
    <header className="flex justify-between p-4 lg:hidden"><Link to="/" ><Logo className="text-xl"/></Link><button aria-label="Sign out" onClick={signOut}><LogOut size={20}/></button></header>
    <main className="mx-auto max-w-6xl px-4 pb-28 lg:p-10"><ErrorBoundary key={pathname}><Outlet/></ErrorBoundary>
      <footer className="mt-16 border-t border-ink/10 pt-6 text-sm"><Logo className="text-lg"/><p className="mt-2 font-medium">Discover. Create. Cook.</p><p className="opacity-70">Your Intelligent Kitchen Companion.</p></footer></main>
    <nav className="fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto bg-white p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] shadow-lg lg:hidden">{nav.map(Item)}</nav>
  </div>
}
