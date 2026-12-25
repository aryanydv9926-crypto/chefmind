// Swap these mocks for a recipe API / Supabase later; pages only use these functions.
import { recipes } from '../data/recipes'
export const getRecipe = id => recipes.find(r => r.id === id)

export function searchRecipes({ q='', ingredient='', cuisine='', category='', maxTime='', diet='' }) {
  const has = (a,b) => a.toLowerCase().includes(b.trim().toLowerCase())
  return recipes.filter(r => has(r.name,q) && (!ingredient || r.ingredients.some(i=>has(i.item,ingredient)))
    && (!cuisine || r.cuisine===cuisine) && (!category || r.category===category)
    && (!maxTime || r.time<=+maxTime) && (!diet || r.tags.includes(diet)))
}
export const matchByIngredients = have => recipes.map(r => {
  const hit = r.ingredients.filter(i => have.some(h => (' '+i.item).toLowerCase().includes(' '+h)))
  return { ...r, hit: hit.length, missing: r.ingredients.filter(i=>!hit.includes(i)).map(i=>i.item) }
}).filter(r=>r.hit).sort((a,b)=>b.hit/b.ingredients.length - a.hit/a.ingredients.length)

// Future: call a Supabase Edge Function that holds the OpenAI key.
export async function askChef(text) {
  await new Promise(res=>setTimeout(res,600))
  const words = text.toLowerCase().split(/[^a-z-]+/).filter(w=>w.length>2)
  const found = recipes.filter(r => words.some(w => [r.name,r.cuisine,...r.tags,...r.ingredients.map(i=>i.item)].join(' ').toLowerCase().split(' ').includes(w))).slice(0,3)
  return { text: found.length ? 'These sample recipes match your words:' : 'No sample match. Try an ingredient like tomato, or a cuisine like Thai.', found }
}
