import fs from 'node:fs'
import subsetFont from 'subset-font'
import * as icons from 'simple-icons'

const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const cache=new Map()
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export const rect=(x,y,w,h,c,r=3,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attr}/>`
export const text=(x,y,size,c,v,anchor='start',attr='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${attr}>${esc(v)}</text>`
export const line=(x,y,x2,y2,color,w=2)=>`<path d="M${x} ${y}L${x2} ${y2}" stroke="${color}" stroke-width="${w}"/>`
export const anim=(v,ms=0,cls='rise')=>`<g class="${cls}" style="animation-delay:${Math.round(ms)}ms">${v}</g>`
export function title(t,w,label,right='') {
  return rect(34,33,14,14,t.strong,3)+text(63,51,30,t.text,label)+text(w-34,49,21,t.muted,right,'end')
}
export function arrow(x,y,c) {
  return `<path d="M${x} ${y}l22 -22m-20 0h20v20" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
}
export function icon(slug,x,y,size,t,color) {
  const icon=icons['si'+slug]
  const custom={
    Linkedin:'<rect x="1" y="1" width="22" height="22" rx="3"/><text x="12" y="19" fill="'+t.bg+'" font-size="17" text-anchor="middle">in</text>',
    Queue:'<path d="M0 3h15v4H0zm0 7h12v4H0zm0 7h15v4H0zm16-9 7 4-7 4z"/>',
    Web:'<g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></g>'
  }
  let fill=color || (icon?'#'+icon.hex:t.accent)
  if(!color) {
    if(['Express','Nextdotjs','Prisma','Github','Codechef'].includes(slug)) fill=t.text
    if(slug==='Drizzle') fill=t.bg[1]==='1'?'#c5ed73':'#588200'
    if(t.bg[1]==='1' && ['Postgresql','Cplusplus','Zod','Typescript'].includes(slug)) fill='#72baff'
    if(t.bg[1]==='f' && slug==='React') fill='#037fa7'
    if(slug==='Linkedin') fill=t.bg[1]==='1'?'#6fb1ff':'#1164b4'
  }
  const contents=icon?`<path d="${icon.path}"/>`:custom[slug]||'<path d="M9 5 2 12l7 7 2-2-5-5 5-5zm6 0-2 2 5 5-5 5 2 2 7-7z"/>'
  return `<g transform="translate(${x} ${y}) scale(${(size/24).toFixed(4)})" color="${fill}" fill="${fill}">${contents}</g>`
}
const css=`
text{white-space:pre;font-family:PixelMono,'JetBrains Mono',monospace;font-weight:600}
.rise,.flip,.pop,.shine,.trail,.sweep,.fade{transform-box:fill-box;transform-origin:center;animation:rise 12s infinite both}
.flip{animation-name:flip}.pop{animation-name:pop}.shine{animation-name:shine}
.trail{transform-origin:top;animation-name:trail}.sweep{animation-name:sweep}
.fade{animation-name:fade}
@keyframes rise{0%,96%,100%{opacity:0;transform:translateY(9px)}5%,89%{opacity:1;transform:translateY(0)}}
@keyframes flip{0%,96%,100%{opacity:.08;transform:scaleX(.04)}5%,90%{opacity:1;transform:scaleX(1)}}
@keyframes pop{0%,96%,100%{opacity:.08;transform:scale(.45)}4%,90%{opacity:1;transform:scale(1)}}
@keyframes shine{0%,96%,100%{opacity:.08}4%{opacity:1;filter:brightness(1.55)}9%,89%{opacity:1;filter:none}}
@keyframes trail{0%,97%,100%{transform:scaleY(0)}12%,90%{transform:scaleY(1)}}
@keyframes sweep{0%,1%{opacity:0;transform:translateX(0)}5%{opacity:.4}18%,100%{opacity:0;transform:translateX(800px)}}
@keyframes fade{0%,96%,100%{opacity:.12}7%,90%{opacity:1}}
@media (prefers-reduced-motion: reduce){g{animation:none!important}.sweep{display:none}}
`
export async function frame(t,w,h,description,body){
  const chars=[...new Set(Array.from(body.replace(/<[^>]*>/g,'')+' &<>'))].sort().join('')
  if(!cache.has(chars)) cache.set(chars,(await subsetFont(font,chars,{targetFormat:'woff2'})).toString('base64'))
  const data=cache.get(chars)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(description)}">
<title>${esc(description)}</title>
<style>@font-face{font-family:PixelMono;src:url(data:font/woff2;base64,${data}) format('woff2');font-weight:600}${css}</style>
${rect(1,1,w-2,h-2,t.bg,22,'stroke="'+t.edge+'" stroke-width="2"')}
${body}
</svg>\n`
}
export function wrap(s,n) {
  const rows=['']
  for(const word of s.split(' ')) {
    const row=rows.at(-1)
    if(row && row.length+word.length>=n) rows.push(word)
    else rows[rows.length-1]=row?row+' '+word:word
  }
  return rows
}
