import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../store'
import { recipes, cuisines } from '../data/recipes'
import { getRecipe } from '../services/api'
import { Section, Grid, Photo } from '../components/ui'
export default function Home() {
  const { user, recent, favorites } = useStore(), go = useNavigate()
  const liked = favorites.map(getRecipe).filter(Boolean)
  const rec = recipes.filter(r=>!favorites.includes(r.id) && (!liked.length || liked.some(l=>l.cuisine===r.cuisine || r.tags.some(t=>l.tags.includes(t))))).slice(0,3)
  return <>
    <div className="relative overflow-hidden rounded-[2rem]">
      <Photo src={recipes[0].image} alt="Margherita pizza" className="h-80 w-full"/>
      <div className="absolute inset-0 flex flex-col justify-end bg-black/45 p-6 text-white md:p-10">
        <h1 className="text-3xl md:text-5xl">Welcome to ChefMind, {user.name}</h1>
        <form className="mt-5 flex max-w-xl gap-2" onSubmit={e=>{e.preventDefault();go('/finder?q='+encodeURIComponent(e.target.q.value))}}>
          <input name="q" aria-label="Search recipes" placeholder="Search recipes" className="field text-ink"/><button className="btn">Search</button>
        </form>
      </div>
    </div>
    <Section title="Cuisines"><div className="flex flex-wrap gap-2">{cuisines.map(c=><Link className="chip" key={c} to={'/finder?cuisine='+c}>{c}</Link>)}</div></Section>
    <Section title="Trending now"><Grid list={[recipes[5],recipes[3],recipes[4]]}/></Section>
    <Section title="Popular dishes"><Grid list={[recipes[0],recipes[2],recipes[8]]}/></Section>
    <Section title="Recommended for you"><Grid list={rec}/></Section>
    <Section title="Recently viewed"><Grid list={recent.map(getRecipe).filter(Boolean)} empty="Open a recipe and it will appear here."/></Section>
  </>
}
