import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {once} from 'node:events';

const root=path.resolve(import.meta.dirname,'..');
process.env.HOST='0.0.0.0';
process.env.PORT='0';
process.env.PREVIEW_REVIEW='0';
const {startPreview}=await import('./preview.mjs');
const server=startPreview();
try{
  await once(server,'listening');
  assert.equal(server.address().address,'0.0.0.0');
  const port=server.address().port;
  const request=pathname=>new Promise((resolve,reject)=>{
    http.get({host:'127.0.0.1',port,path:pathname,timeout:5000},response=>{
      const chunks=[];
      response.on('data',chunk=>chunks.push(chunk));
      response.on('end',()=>resolve({status:response.statusCode,headers:response.headers,body:Buffer.concat(chunks)}));
      response.on('error',reject);
    }).on('error',reject).on('timeout',function(){this.destroy(Error('Preview request timed out'));});
  });
  for(const [url,file,type] of [
    ['/','dist/index.html','text/html'],
    ['/app.js','dist/app.js','text/javascript'],
    ['/data/catalog.json','dist/data/catalog.json','application/json']
  ]){
    const response=await request(url);
    assert.equal(response.status,200,url);
    assert(response.headers['content-type'].startsWith(type),url);
    assert.deepEqual(response.body,fs.readFileSync(path.join(root,file)),url);
  }
  for(const url of ['/missing-file','/%E0%A4%A','/..%2fpackage.json','/__portrait-review','/__portrait-heads']){
    assert.equal((await request(url)).status,404,url);
  }
  assert.equal((await request('/')).status,200,'Preview must survive invalid requests');
  console.log('PASS: cloud host binding, static bytes/MIME, invalid paths, and private review routes');
}finally{
  await new Promise(resolve=>server.close(resolve));
}
