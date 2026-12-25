export default function Logo({ iconOnly=false, className='text-2xl' }) {
  return <span className={`inline-flex items-center gap-2 font-display ${className}`}>
    <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt={iconOnly?'ChefMind':''} className="h-[1.5em] w-[1.5em]"/>
    {!iconOnly && <span className="text-ink">Chef<span className="text-clay">Mind</span></span>}
  </span>
}
