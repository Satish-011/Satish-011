import fs from 'node:fs'
import sharp from 'sharp'

// Only the 40x40 palette indices are committed. The source photo stays local.
export async function portrait() {
  const source='profile/avatar.jpg', output='profile/portrait.json'
  if (!fs.existsSync(source)) return fs.existsSync(output)? JSON.parse(fs.readFileSync(output)) : null
  const input=sharp(source).rotate()
  const {width,height}=await input.metadata()
  const original=width===460 && height===460 && fs.statSync(source).size===45352
  const area=original ? input.extract({left:187,top:92,width:116,height:116}) : input
  const pixels=await area.resize(40,40,{fit:'cover',position:'attention'}).removeAlpha().toColourspace('srgb').raw().toBuffer()
  // Crop around the head, sunglasses and shoulders in the current public avatar.
  const mask=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 580" width="40" height="40">
    <path fill="white" d="M85 580L166 545L197 495L191 431L165 390L144 389Q91 271 140 279L149 246Q123 164 225 89Q262 55 355 83L414 130L438 254Q479 239 451 356L427 386L409 450L418 467L468 525L580 566V580Z"/></svg>`)
  const alpha=await sharp(mask).extractChannel('alpha').raw().toBuffer()
  const grid=Array.from({length:40},(_,y)=>Array.from({length:40},(_,x)=>{
    const i=y*40+x, [r,g,b]=pixels.subarray(i*3,i*3+3)
    const light=.32*r+.56*g+.12*b
    if (original ? alpha[i]<108 : Math.min(r,g,b)>228) return 0
    return Math.max(1,Math.min(7,1+Math.round((light-26)/33)))
  }).join(''))
  fs.writeFileSync(output,JSON.stringify(grid,null,2)+'\n')
  return grid
}
