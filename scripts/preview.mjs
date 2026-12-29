import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../dist/',import.meta.url)).replace(/[\\/]$/,'');
const review=path.resolve(root,'../work/portrait-candidates');
const host=process.env.HOST||'127.0.0.1';
const port=Number(process.env.PORT??4186);
if(!Number.isInteger(port)||port<0||port>65535)throw Error('PORT must be an integer between 0 and 65535');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((request,response)=>{
  if(request.url.startsWith('/__portrait-')&&process.env.PREVIEW_REVIEW!=='1'){
    response.writeHead(404);response.end('Not found');return;
  }
  if(request.url==='/__portrait-heads'){
    response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});response.end(fs.readFileSync(path.resolve(root,'../scripts/portrait-review.html')));return;
  }
  if(request.url.startsWith('/__portrait-review')){
    if(!fs.existsSync(review)||!fs.existsSync(path.join(review,'extras.json'))){response.writeHead(404);response.end('Optional review assets are not installed');return;}
    const extraFiles=new Set(JSON.parse(fs.readFileSync(path.join(review,'extras.json'),'utf8')).filter(x=>x.file).map(x=>x.file));
    const files=fs.readdirSync(review).filter(file=>request.url.endsWith('?extra')?extraFiles.has(file):/\.jpg$/.test(file));
    response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    response.end('<style>body{margin:12px;background:#182733;color:white;font:14px monospace}.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}figure{margin:0}img{width:100%;aspect-ratio:4/3;object-fit:contain}figcaption{margin:6px 0}</style><div class="grid">'+files.map(file=>`<figure><img src="/__portrait-asset/${file}"><figcaption>${file}</figcaption></figure>`).join('')+'</div>');return;
  }
  if(request.url.startsWith('/__portrait-asset/')){
    const name=request.url.slice('/__portrait-asset/'.length);
    if(!/^[a-z0-9-]+\.jpg$/.test(name)||!fs.existsSync(path.join(review,name))){response.writeHead(404);response.end();return;}
    response.writeHead(200,{'Content-Type':'image/jpeg'});fs.createReadStream(path.join(review,name)).pipe(response);return;
  }
  let file;
  try {const url=new URL(request.url,'http://127.0.0.1');file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(file!==root&&!file.startsWith(root+path.sep))throw Error();if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');}
  catch{response.writeHead(404);response.end('Not found');return;}
  response.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(response);
});
export function startPreview(){
  return server.listen(port,host,()=>console.log(`G1 English preview: http://${host}:${server.address().port}/`));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))startPreview();
