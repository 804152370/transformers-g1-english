import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const root=path.resolve(import.meta.dirname,'..');
function run(args){
  const result=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}
for(const directory of ['dist','scripts']){
  for(const name of fs.readdirSync(path.join(root,directory)).sort()){
    if(/\.(?:mjs|js)$/.test(name))run(['--check',`${directory}/${name}`]);
  }
}
for(const name of ['test.mjs','test-episode01-review.mjs','test-episode02-review.mjs','test-recheck-20261215.mjs','test-preview.mjs']){
  run([`scripts/${name}`]);
}
console.log('PASS: all syntax, content regression, and HTTP preview checks');
