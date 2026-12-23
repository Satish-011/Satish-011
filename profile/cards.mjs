import {createHash} from 'node:crypto'
import {esc,anim,icon,title,arrow,line,rect,repeat,text,wrap} from './draw.mjs'
import {isoDay,shares,streak} from './stats.mjs'
import {header} from './header.mjs'

const stamp=(date,year=false)=>new Date(date).toLocaleDateString('en-GB',{day:'2-digit',month:'short',...(year?{year:'numeric'}:{}),timeZone:'UTC'})
function about(t,c) {
  let svg=title(t,1280,'About me','git log --graph')
  svg+=anim(line(45,106,45,106+56*(c.about.length-1),t.strong,5),0,'trail')
  c.about.forEach(([message,date],i)=>{
    const y=114+i*56
    const key=createHash('sha256').update(message).digest('hex').slice(0,7)
    const mark=i===0?'(HEAD -> main) ':''
    svg+=anim(rect(34,y-20,22,22,i===0?t.accent:t.strong,5)+
      text(80,y,23,t.accent,key)+text(209,y,24,t.text,mark+message)+
      text(1244,y,22,t.muted,date,'end'),i*215)
  })
  return svg
}
function stack(t,c){
  let svg=title(t,1280,'Tech stack','tools & languages')
  c.stack.forEach(([name,slug],i)=>{
    const x=34+(i%8)*153,y=83+Math.floor(i/8)*145
    svg+=anim(rect(x,y,141,132,t.panel,13)+icon(slug,x+45,y+20,51,t)+
      text(x+70.5,y+109,Math.min(22,Math.floor(212/name.length)),t.text,name,'middle'),i*65,'flip')
  })
  return svg
}
function stats(t,d) {
  const vals=[d.commits,d.prs,d.issues,d.stars,d.repos]
  const labels=['Commits','PRs','Issues','Stars','Repos']
  let svg=title(t,630,'GitHub stats','public')
  const max=Math.max(...vals,1)
  vals.forEach((n,i)=>{
    const x=84+i*115
    const height=n ? 1+Math.round(9*Math.log1p(n)/Math.log1p(max)) : 0
    svg+=repeat(10,j=>rect(x-32,247-16*j,64,12,t.panel,2))
    svg+=repeat(height,j=>anim(rect(x-32,247-16*j,64,12,t.shade[Math.min(4,2+Math.floor(3*j/height))],2),
      i*115+j*60,'pop'))
    svg+=anim(text(x,245-16*height,27,t.text,n,'middle'),i*115+80)
    svg+=text(x,300,22,t.text,labels[i],'middle')
  })
  return svg+line(33,322,598,322,t.edge)+text(33,355,19,t.muted,'Activity over 365 days')+
    text(33,380,19,t.muted,'Stars and repos exclude forks.')
}
function languages(t,d,dark) {
  const palette=dark?['#ff525b','#ff9c86','#d58ba5','#71c5c2','#b6a8ff']:['#c01729','#f67954','#9d447a','#19837a','#7760c9']
  let svg=title(t,630,'Languages','by size')
  const rows=shares(d.languages)
  const units=rows.flatMap((row,i)=>Array(row.units).fill(palette[i]))
  svg+=repeat(100,i=>anim(rect(34+i%10*25,95+Math.floor(i/10)*25,21,21,units[i]||t.panel,4),i*13,'pop'))
  rows.forEach(({name,exact},i)=>{
    const y=128+i*48
    svg+=rect(310,y-17,16,16,palette[i],3)+text(339,y,22,t.text,name)+
      text(598,y,22,t.muted,exact<.1?'<0.1%':exact.toFixed(1)+'%','end')
  })
  if (!rows.length) svg+=text(315,210,22,t.muted,'No language data')
  return svg+text(34,380,19,t.muted,'Each square represents about 1% of code.')
}
function activity(t,d) {
  const s=streak(d.counts)
  const firstDay=new Date(d.start).getUTCDay()
  let svg=title(t,1280,'Contributions',stamp(d.start,true)+' - '+stamp(d.end,true))
  const pitch=22,x0=53,top=124
  const cols=Math.ceil((d.counts.length+firstDay)/7)
  const lastActive=d.counts.at(-1)>0?364:363
  let prev=-3
  for(let col=0;col<cols;col++){
    const date=isoDay(d.start,7*col-firstDay)
    if(Number(date.slice(-2))<=7 && col-prev>=3 && col<cols-1){
      svg+=text(x0+col*pitch,103,19,t.muted,new Date(date).toLocaleString('en-US',{month:'short',timeZone:'UTC'}))
      prev=col
    }
  }
  d.counts.forEach((value,i)=>{
    const col=Math.floor((firstDay+i)/7), x=x0+col*pitch, y=top+(firstDay+i)%7*pitch
    const level=value>6?4:value>3?3:value>1?2:value?1:0
    const best=i>=s.first && i<s.first+s.best
    svg+=anim(rect(x,y,18,18,best?t.accent:t.shade[level],4,best?'stroke="'+t.text+'" stroke-width="1.5"':''),
      best?1050+(i-s.first)*Math.min(115,1350/s.best):col*17,best?'shine':'pop')
  })
  const range=(a,b)=>stamp(isoDay(d.start,a))+(a===b?'':' - '+stamp(isoDay(d.start,b)))
  const label=(n)=>n+(n===1?' day':' days')
  const data=[['Total',s.total,'Past 365 days'],['Current streak',label(s.current),s.current?range(lastActive-s.current+1,lastActive):'No active run'],
    ['Longest streak',label(s.best),s.best?range(s.first,s.first+s.best-1):'No activity']]
  data.forEach(([name,val,detail],i)=>{
    const x=54+i*410
    svg+=text(x,336,37,i===2?t.accent:t.text,val)+text(x,370,23,t.muted,name)+text(x,402,20,t.muted,detail)
    if(i>0) svg+=line(x-38,307,x-38,405,t.edge)
  })
  return svg
}
function project(t,p){
  let svg=anim(rect(33,34,15,15,t.strong,3)+text(66,53,32,t.text,p.name)+arrow(565,53,t.accent))
  const desc=wrap(p.description,38)
  if(desc.length>3) throw Error('Shorten description for '+p.name)
  desc.forEach((v,i)=>{svg+=anim(text(33,110+i*33,24,t.text,v),140+i*85)})
  let x=33
  for(const tag of p.tags){
    const w=tag.length*12+26
    svg+=rect(x,206,w,38,t.panel,8)+text(x+13,232,20,t.muted,tag)
    x+=w+12
  }
  return svg+rect(34,273,16,16,p.language==='JavaScript'?'#d6af32':'#4887d9',4)+text(64,290,22,t.muted,p.language)
}
function footer(t) {
  return text(34,59,24,t.accent,'$')+text(64,59,24,t.text,'git push origin main')+
   repeat(28,i=>anim(rect(403+i*19,39,15,19,t.shade[2+Math.floor(i/10)],3),i*47,'pop'))+
   anim(text(1246,59,23,t.text,'Everything up-to-date','end'),1400)
}
export function compose(t,config,d,pixels,dark) {
  const rows=[]
  const card=(id,w,h,alt,body,href)=>({id,w,h,alt,body,href})
  const full=(id,h,alt,body)=>rows.push([card(id,1280,h,alt,body)])
  full('header',446,config.name+' | '+config.role+' | '+config.subtitle+' | '+config.status,header(t,config,pixels))
  full('about',110+config.about.length*56,config.about.map(a=>a[0]).join(' '),about(t,config))
  full('stack',101+145*Math.ceil(config.stack.length/8),'Stack: '+config.stack.map(s=>s[0]).join(', '),stack(t,config))
  rows.push([card('stats',630,405,`${d.commits} commits, ${d.prs} pull requests and ${d.issues} issues over 365 days. ${d.stars} star${d.stars===1?'':'s'}, ${d.repos} original public repositories.`,stats(t,d)),
    card('languages',630,405,shares(d.languages).map(r=>r.name+' '+r.exact.toFixed(1)+'%').join(', '),languages(t,d,dark))])
  const s=streak(d.counts)
  full('contributions',436,`${s.total} contributions through ${d.end}. Current streak ${s.current} day${s.current===1?'':'s'}. Longest ${s.best} days.`,activity(t,d))
  full('projects',84,'Selected projects',title(t,1280,'Selected projects','open a repository'))
  const projects=config.projects.map((p,i)=>card('project-'+(i+1),630,324,p.name+' | '+p.description,project(t,p),'https://github.com/'+config.username+'/'+p.repo))
  for(let i=0;i<projects.length;i+=2) rows.push(projects.slice(i,i+2))
  const links=config.links.filter(l=>l[2]).map(([name,slug,url],i)=>card('link-'+(i+1),412,96,name,
    anim(icon(slug,32,27,42,t)+text(97,58,29,t.text,name)+arrow(355,60,t.muted),i*85),url))
  for(let i=0;i<links.length;i+=3) rows.push(links.slice(i,i+3))
  full('footer',96,'git push origin main. Everything up-to-date.',footer(t))
  return rows
}
