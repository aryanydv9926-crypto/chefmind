import { useState } from 'react'
import { Link } from 'react-router-dom'
import { askChef } from '../services/api'
export default function Chef() {
  const [chat,setChat] = useState([{text:'Tell me an ingredient, cuisine or diet. I am a demo that searches sample recipes, not a connected AI.'}])
  const [text,setText] = useState(''), [busy,setBusy] = useState(false)
  const send = async q => { if(!q.trim()||busy) return; setText(''); setBusy(true); setChat(c=>[...c,{me:true,text:q}])
    try { const a = await askChef(q); setChat(c=>[...c,a]) } catch { setChat(c=>[...c,{text:'Could not get a reply. Send it again.'}]) } finally { setBusy(false) } }
  return <><h1 className="mb-4 text-4xl">AI Chef</h1>
    <div aria-live="polite" className="space-y-3 rounded-3xl bg-white p-4">{chat.map((m,i)=><div key={i} className={`w-fit max-w-[85%] rounded-2xl p-3 ${m.me?'ml-auto bg-clay text-white':'bg-cream'}`}>{m.text}{m.found?.map(r=><Link key={r.id} className="block underline" to={'/recipe/'+r.id}>{r.name}</Link>)}</div>)}{busy&&<p className="animate-pulse">Searching…</p>}</div>
    <div className="my-3 flex flex-wrap gap-2">{['Something with paneer','Vegan dinner','Thai food'].map(s=><button className="chip" key={s} onClick={()=>send(s)}>{s}</button>)}</div>
    <form className="flex gap-2" onSubmit={e=>{e.preventDefault();send(text)}}><input className="field" aria-label="Message" value={text} onChange={e=>setText(e.target.value)} placeholder="Ask for a dish"/><button className="btn" disabled={busy}>Send</button></form></>
}
