import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root = path.resolve(import.meta.dirname, '..');
const stamp = process.argv[2];
if (!/^\d{8}T\d{6}Z$/.test(stamp ?? '')) throw Error('Expected UTC release stamp');
const output = process.argv[3] ? path.resolve(process.argv[3]) : path.resolve(root, '../server_backups');
const archive = path.join(output, `g1-selfhost-${stamp}.tar.gz`);
const manifestPath = path.join(output, `g1-selfhost-${stamp}.json`);
if (fs.existsSync(archive) || fs.existsSync(manifestPath)) throw Error('Do not overwrite release artifacts');
const dist = path.join(root, 'dist');
const entries = fs.readdirSync(dist).filter(name => !name.startsWith('.'));
const files = [];
function visit(relative) {
  const full = path.join(dist, relative);
  const info = fs.lstatSync(full);
  if (info.isSymbolicLink()) throw Error('Symlink not allowed');
  if (info.isDirectory()) for (const name of fs.readdirSync(full)) {
    if (name.startsWith('.')) throw Error('Hidden file in public asset tree');
    visit(`${relative}/${name}`);
  } else if (info.isFile()) files.push({path:relative.replaceAll('\\','/'), bytes:info.size, sha256:crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex')});
  else throw Error('Non-file asset');
}
for (const entry of entries) visit(entry);
fs.mkdirSync(output, {recursive:true});
execFileSync('tar', ['-czf', archive, '-C', dist, ...entries]);
const manifest = {release:stamp, archive, archiveSha256:crypto.createHash('sha256').update(fs.readFileSync(archive)).digest('hex'), files};
fs.writeFileSync(manifestPath, JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({archive, manifestPath, archiveSha256:manifest.archiveSha256, files:files.length}));
