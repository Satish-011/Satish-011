import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import {XMLValidator} from 'fast-xml-parser'
const md=fs.readFileSync('README.md','utf8')
const files=[...md.matchAll(/ (?:src|srcset)="([^"]+)"/g)].map(m=>m[1])
assert.ok(files.length>=12 && new Set(files).size===files.length)
assert.equal(files.length,2*(md.match(/alt="[^"]+"/g)||[]).length)
for(const file of files){
  assert.match(file,/^profile\/cards\/[a-z0-9-]+-(light|dark)\.svg$/)
  const svg=fs.readFileSync(file,'utf8')
  assert.equal(XMLValidator.validate(svg),true,file)
  assert.match(svg,/prefers-reduced-motion/)
  assert.doesNotMatch(svg.replace(/base64,[^)]+/g,""),/\bNaN\b|\bundefined\b|<script|<foreignObject|https?:\/\/(?!www.w3.org\/2000\/svg)/i,file)
  assert.ok(files.includes(file.replace(/-(dark|light)\.svg$/,(_,a)=>a==='light'?'-dark.svg':'-light.svg')))
}
const links=[...md.matchAll(/<a href="([^"]+)"/g)].map(m=>new URL(m[1]))
assert.ok(links.every(url=>url.protocol==='https:'))
console.log(`Validated ${files.length} SVGs and ${links.length} link targets.`)
