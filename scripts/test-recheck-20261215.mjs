import assert from 'node:assert/strict';
import fs from 'node:fs';
import {migrateEpisodeProgress} from '../dist/core.js';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
let added=0,removed=0,english=0,translation=0,speakers=0;const rows=[];
for(let n=5;n<=16;n++){
 const id=`s1e${String(n).padStart(2,'0')}`,e=read(`dist/data/episodes/${id}.json`),t=read(`dist/data/translations/${id}.json`),old=read(`review/before-recheck-20261215/${id}.json`),ot=read(`review/before-recheck-20261215/${id}-translation.json`);
 const gone=old.dialogue.filter(l=>!e.dialogue.some(v=>l.id===v.id));
 assert.deepEqual(gone.map(l=>l.id),n===14?Array.from({length:8},(_,i)=>`${id}-${String(i+135).padStart(4,'0')}`):[]);
 const newLines=e.dialogue.filter(l=>!old.dialogue.some(v=>v.id===l.id));
 assert(newLines.every(l=>+l.id.slice(-4)>Math.max(...old.dialogue.map(v=>+v.id.slice(-4)))),'Never reuse removed IDs');
 assert.equal(e.contentReview.recheck20261215.finalized,true);
 assert.equal(e.contentReview.status,'reviewed-reference');assert.equal(t.kind,'reviewed-reference');
 const valid=new Set(e.dialogue.map(l=>l.id));
 for(const m of e.contentReview.progressMigrations??[])for(const item of m.mappings)assert(valid.has(item.to),`${id}: invalid migration target`);
 const row={episode:id,before:old.dialogue.length,after:e.dialogue.length,added:newLines.length,removed:gone.length,english:0,translation:0,speakers:0};
 for(const l of e.dialogue){assert(!(l.en.replace(/\([^)]*\)/g,'').length>90&&t.lines[l.id].length<18),`${l.id}: translation unexpectedly truncated`);const b=old.dialogue.find(v=>v.id===l.id);if(b){row.english+=l.en!==b.en;row.translation+=t.lines[l.id]!==ot.lines[l.id];row.speakers+=l.speaker!==b.speaker;}}
 added+=row.added;removed+=row.removed;english+=row.english;translation+=row.translation;speakers+=row.speakers;rows.push(row);
 const pos=k=>e.dialogue.findIndex(l=>l.id===`${id}-${String(k).padStart(4,'0')}`);
 if(n===10)assert(pos(118)<pos(124)&&pos(134)<pos(119));
 if(n===12)assert(pos(165)<pos(59)&&pos(69)<pos(166)&&pos(183)<pos(98));
 if(n===14)assert(pos(74)<pos(61)&&pos(75)<pos(60)&&pos(60)<pos(68));
 if(n===16)assert(pos(74)<pos(63)&&pos(90)<pos(110)&&pos(119)<pos(91)&&pos(145)<pos(80));
}
const e=read('dist/data/episodes/s1e06.json'),from='s1e06-0004',targets=e.contentReview.progressMigrations.find(m=>m.tag==='s1e06-recheck-20261215').mappings.filter(m=>m.from===from).map(m=>m.to);
assert.equal(targets.length,2);
const source={cursor:from,read:[from],bookmarks:[from],notes:{[from]:'我的笔记',[targets[0]]:'保留我的编辑'}};
const migrated=migrateEpisodeProgress(source,e);
for(const target of targets){assert(migrated.read.includes(target));assert(migrated.bookmarks.includes(target));}
assert.equal(migrated.cursor,from);assert.equal(migrated.notes[targets[0]],'保留我的编辑');assert.equal(migrated.notes[targets[1]],'我的笔记');
const edited={...migrated,read:[from],bookmarks:[],notes:{[from]:'更新笔记'}};
assert.deepEqual(migrateEpisodeProgress(edited,e),edited,'One-time migration must not overwrite later user edits');
console.log(JSON.stringify({added,removed,english,translation,speakers,rows},null,2));
console.log('PASS: E5–16 stable IDs, full translation coverage, scene order, foreign page exclusion, one-to-many and one-time progress preservation');
