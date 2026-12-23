export const isoDay = (start, i) => new Date(Date.parse(start) + i*86400000).toISOString().slice(0,10)

export function validate(d, user) {
  if (d.user !== user || !Array.isArray(d.counts) || d.counts.length !== 365 ||
      isoDay(d.start,364) !== d.end || !d.languages ||
      ![...d.counts, d.commits,d.issues,d.prs,d.stars,d.repos, ...Object.values(d.languages)]
        .every(n=>Number.isSafeInteger(n)&&n>=0)) throw Error('Incomplete profile dataset')
  return d
}

export function streak(counts) {
  let best=0, current=0, first=-1, total=0
  counts.forEach((n,i)=>{
    total+=n
    current=n ? current+1 : 0
    if (current>best) {best=current; first=i-current+1}
  })
  // An unfinished day with no commits still leaves yesterday's run active.
  if (!counts.at(-1)) {
    for(let i=counts.length-2; i>=0 && counts[i]>0; i--) current++
  }
  return {total,best,first,current}
}

export function shares(languages) {
  let entries=Object.entries(languages).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))
  if (!entries.length) return []
  if(entries.length>5) entries=[...entries.slice(0,4),['Other',entries.slice(4).reduce((s,[,v])=>s+v,0)]]
  const total=entries.reduce((s,[,v])=>s+v,0)
  const rows=entries.map(([name,v])=>({name,exact:v*100/total,units:Math.floor(v*100/total)}))
  const left=100-rows.reduce((s,r)=>s+r.units,0)
  const byFraction=[...rows].sort((a,b)=>(b.exact-b.units)-(a.exact-a.units))
  for(let i=0;i<left;i++) byFraction[i].units++
  return rows
}
