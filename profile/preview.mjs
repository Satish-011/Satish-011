import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  const home=path==='/' || path==='/preview.html'
  if(!home && !/^\/profile\/cards\/[a-z0-9-]+\.svg$/.test(path)){res.writeHead(404).end();return}
  try{
    const body=await readFile(home?'preview.html':path.slice(1))
    res.writeHead(200,{'Content-Type':home?'text/html; charset=utf-8':'image/svg+xml','Cache-Control':'no-store'})
    res.end(body)
  }catch{res.writeHead(404).end('Run npm run render first')}
})
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
