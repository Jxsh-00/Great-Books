import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {gzipSync} from 'node:zlib'

const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp'}
const port = Number(process.env.PORT || 8744)
createServer(async (req,res)=>{
  try {
    const path = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html'
    if(!/^(?:(?:src|fonts|stills|node_modules\/three\/build)\/)?[a-zA-Z0-9_.-]+$/.test(path) || !mime[extname(path)]) throw Error()
    const data=await readFile(new URL(path,import.meta.url))
    const type=mime[extname(path)]
    const gzip=type.startsWith('text') && /\bgzip\b/.test(req.headers['accept-encoding']||'')
    const bytes=gzip?gzipSync(data):data
    res.writeHead(200,{'Content-Type':type+(type.startsWith('text')?'; charset=utf-8':''),'Cache-Control':'no-cache','Content-Length':bytes.length,'Vary':'Accept-Encoding',...(gzip?{'Content-Encoding':'gzip'}:{})})
    res.end(bytes)
  } catch {res.writeHead(404).end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log('Open sea on http://127.0.0.1:'+port+'/'))
