// Local server with the same addresses as Vercel (vercel.json): /ru/ and /ru/quiz.html serve the English
// files, and js/i18n.js swaps the text in. No dependencies:  node tools/serve.mjs  →  http://localhost:8000
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const port=+process.env.PORT||8000;
const cfg=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
const langs=new RegExp('^/(?:'+cfg.rewrites[0].source.match(/\(([^)]+)\)/)[1]+')(/quiz\\.html|/)?$');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json',
  '.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4'};

http.createServer((req,res)=>{
  let p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(p==='/en'||p.startsWith('/en/')){res.writeHead(307,{Location:p.slice(3)||'/'});return res.end()}
  const m=p.match(langs);if(m)p=m[1]==='/quiz.html'?'/quiz.html':'/index.html';
  if(p.endsWith('/'))p+='index.html';
  const f=path.join(root,path.normalize(p));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
  const size=fs.statSync(f).size,type=types[path.extname(f)]||'application/octet-stream',range=req.headers.range;
  // video needs byte ranges in Safari
  if(range){const [a,b]=range.replace('bytes=','').split('-');const s=+a,e=b?+b:size-1;
    res.writeHead(206,{'Content-Type':type,'Content-Range':`bytes ${s}-${e}/${size}`,'Accept-Ranges':'bytes','Content-Length':e-s+1});
    return fs.createReadStream(f,{start:s,end:e}).pipe(res)}
  res.writeHead(200,{'Content-Type':type,'Content-Length':size,'Accept-Ranges':'bytes'});fs.createReadStream(f).pipe(res);
}).listen(port,()=>console.log(`http://localhost:${port}  (try /ru/, /ar/, /es-419/quiz.html)`));
