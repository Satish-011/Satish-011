import {anim,rect,text,repeat} from './draw.mjs'

const letters={
 A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15], H:[17,17,17,31,17,17,17], I:[31,4,4,4,4,4,31],
 J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17], O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31]
}
export function header(t,config,pixels){
  const name=config.display.toUpperCase()
  if (!/^[A-Z]{1,8}$/.test(name)) throw Error('Use 1-8 letters for display')
  const blocks=repeat(40,y=>anim(repeat(40,x=>{
    const tone=Number(pixels?.[y]?.[x]) || 0
    const fallback=!pixels && x>=4 && x<37 && y>=9 && y<30 &&
       ((letters[x<22?'S':'K'][Math.floor((y-9)/3)]>>(4-Math.floor((x-(x<22?4:22))/3)))&1)
    const fill=tone?t.portrait[tone-1]:fallback?t.accent:t.panel
    return rect(x*9+38,y*9+43,tone?8.4:7.9,tone?8.4:7.9,fill,1.6)
  }),y*19,'fade'))
  const length=name.length*6-1
  const size=Math.min(22,Math.floor(792/length))
  const start=448,top=175-3.5*size
  let grid='',word='',path=''
  for(let i=0;i<length;i++){
    const group=Math.floor(i/6), col=i%6
    let strip=''
    for(let j=0;j<7;j++){
      const x=start+i*size, y=top+j*size
      const lit=col<5 && (letters[name[group]][j]&(1<<(4-col)))
      const shade=(i*17+j*23+i*j*7)%17
      grid+=rect(x,y,size-3,size-3,t.shade[shade===3||shade===8?1:0],3)
      if(lit) {
        strip+=rect(x,y,size-3,size-3,j===0?t.accent:t.strong,3)
        path+=`M${x} ${y}h${size-3}v${size-3}h-${size-3}Z`
      }
    }
    if(strip) word+=anim(strip,120+i*33,'shine')
  }
  return blocks+text(448,62,24,t.muted,'@'+config.username)+
    rect(881,43,12,12,t.strong,3)+text(907,59,23,t.text,config.status)+
    grid+word+`<defs><clipPath id="letters"><path d="${path}"/></clipPath></defs>`+
    `<g clip-path="url(#letters)">${anim(rect(367,90,76,177,'#fff',0),1300,'sweep')}</g>`+
    anim(text(446,322,41,t.text,config.role)+text(448,374,29,t.muted,config.subtitle),350)
}
