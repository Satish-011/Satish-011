import fs from 'node:fs'
import {frame, esc} from './draw.mjs'
import {compose} from './cards.mjs'
import {portrait} from './portrait.mjs'
import {validate} from './stats.mjs'
const json=p=>JSON.parse(fs.readFileSync('profile/'+p+'.json','utf8'))
const c=json('config')
const live=fs.existsSync('profile/data/github.json')
if(process.env.GITHUB_ACTIONS==='true' && !live) throw Error('Missing freshly fetched statistics')
const d=validate(json(live?'data/github':'snapshot'),c.username)
const portraitGrid=await portrait()
const output='profile/cards'
const write=(p,body)=>fs.writeFileSync(p,body)
fs.mkdirSync(output,{recursive:true})
let rows
for(const mode of ['light','dark']){
  rows=compose(c.colors[mode],c,d,portraitGrid,mode==='dark')
  for(const item of rows.flat()){
    const svg=await frame(c.colors[mode],item.w,item.h,item.alt,item.body)
    write(`${output}/${item.id}-${mode}.svg`,svg)
  }
}
function markup(item) {
  const {id,w,alt,href}=item
  const width=w===1280?'100%':w===630?'49%':'32%'
  if(href&&!/^https:\/\/[a-z0-9.-]+\//i.test(href))throw Error('Invalid project or contact URL')
  const picture=`<picture><source media="(prefers-color-scheme: dark)" srcset="${output}/${id}-dark.svg"><img src="${output}/${id}-light.svg" alt="${esc(alt)}" width="${width}"></picture>`
  return href?`<a href="${esc(href)}">${picture}</a>`:picture
}
const readme=rows.map(row=>'<p align="center">\n'+row.map(markup).join('\n')+'\n</p>').join('\n\n')+'\n'
if(fs.existsSync('README.md')&&!fs.existsSync('profile/backup/previous.md')){
  fs.mkdirSync('profile/backup',{recursive:true})
  fs.copyFileSync('README.md','profile/backup/previous.md')
}
write('README.md',readme)
write('preview.html',`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8">
<title>${esc(c.name)} | GitHub</title>
<style>body{margin:0;background:#fff;color:#24292f;font:14px system-ui}main{max-width:880px;margin:18px auto;padding:20px;border:1px solid #8885;border-radius:8px}p{margin:0 0 12px}p:last-child{margin:0}img{vertical-align:middle}header{margin:auto;max-width:880px;padding:20px 15px 0;display:flex;align-items:center;justify-content:space-between}button{font:inherit;background:transparent;color:inherit;padding:8px 12px;cursor:pointer;border-radius:6px;border:1px solid #8887}body.dark{background:#0d1117;color:#f0f6fc}@media(max-width:520px){main{padding:6px;margin:8px 0}p{margin-bottom:5px}}</style>
<header><strong>${esc(c.username)} / README.md</strong><button>Change theme</button></header>
<main>${readme}</main>
<script>
function show(dark){
  document.body.classList.toggle('dark',dark);
  document.querySelectorAll('source').forEach(el=>el.media=dark?'all':'not all');
  document.querySelector('button').textContent=dark?'Light mode':'Dark mode'
}
show(location.hash!=='#light')
document.querySelector('button').onclick=()=>show(!document.body.classList.contains('dark'))
</script></html>`)
console.log('Built '+rows.flat().length+' cards in two themes using '+d.source+' through '+d.end)
