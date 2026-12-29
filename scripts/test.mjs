import assert from 'node:assert/strict';
import fs from 'node:fs';
import {tokenize,normalizeWord,safeState,episodeState,migrateEpisodeProgress,filterLines,pageBounds,toggleItem,escapeHtml,faction} from '../dist/core.js';
import {character,knownCharacters} from '../dist/characters.js';
import {portraitMarkup} from '../dist/portraits.js';
import {portraitSources} from '../dist/portrait-sources.js';
import {createHash} from 'node:crypto';
const sample='“We’re back,” said Wheeljack. Optimus Prime\'s well-known plan!';
assert.equal(tokenize(sample).map(item=>item.text).join(''),sample);
assert(tokenize(sample).some(item=>item.text==='We’re'&&item.word));
assert.equal(normalizeWord('Wheeljack’s'),"wheeljack's");
assert.equal(escapeHtml('<script>"&'), '&lt;script&gt;&quot;&amp;');
assert.deepEqual(safeState('broken'),safeState(null));
assert.equal(safeState(JSON.stringify({schemaVersion:1,episode:'s1e99',episodes:{},words:[]})).episode,'s1e01');
assert.equal(episodeState(safeState(null),'s1e01').cursor,'');
const splitState={cursor:'s1e04-0206',read:['s1e04-0206'],bookmarks:['s1e04-0206'],notes:{'s1e04-0206':'已译'} };
const splitEpisode={id:'s1e04',contentReview:{progressMigrations:[{tag:'e4-split-v1',mappings:[{from:'s1e04-0206',to:'s1e04-0218',copy:true}]}]},dialogue:[{id:'s1e04-0206'},{id:'s1e04-0218'}]};
assert.deepEqual(migrateEpisodeProgress(splitState,splitEpisode),{...splitState,read:['s1e04-0206','s1e04-0218'],bookmarks:['s1e04-0206','s1e04-0218'],notes:{'s1e04-0206':'已译','s1e04-0218':'已译'},contentMigrations:['e4-split-v1']});
const recheckSplitState={cursor:'s1e07-0069',read:['s1e07-0069'],bookmarks:['s1e07-0069'],notes:{'s1e07-0069':'帮助！'}};
const recheckSplitEpisode={id:'s1e07',contentReview:{progressMigrations:[{tag:'e7-split-v2',mappings:[{from:'s1e07-0069',to:'s1e07-0182',copy:true}]}]},dialogue:[{id:'s1e07-0069'},{id:'s1e07-0182'}]};
assert.deepEqual(migrateEpisodeProgress(recheckSplitState,recheckSplitEpisode),{...recheckSplitState,read:['s1e07-0069','s1e07-0182'],bookmarks:['s1e07-0069','s1e07-0182'],notes:{'s1e07-0069':'帮助！','s1e07-0182':'帮助！'},contentMigrations:['e7-split-v2']});
const duplicateState={cursor:'s1e05-0004',read:['s1e05-0004'],bookmarks:['s1e05-0004'],notes:{'s1e05-0004':'草稿'}};
const duplicateEpisode={id:'s1e05',contentReview:{progressMigrations:[{tag:'e5-dedupe-v1',mappings:[{from:'s1e05-0004',to:'s1e05-0014'}]}]},dialogue:[{id:'s1e05-0014'}]};
assert.deepEqual(migrateEpisodeProgress(duplicateState,duplicateEpisode),{cursor:'s1e05-0014',read:['s1e05-0014'],bookmarks:['s1e05-0014'],notes:{'s1e05-0014':'草稿'},contentMigrations:['e5-dedupe-v1']});
assert.deepEqual(pageBounds(25,99),{page:2,pages:3,start:24,end:25});
assert.deepEqual(toggleItem(['one'],'one'),[]);
assert.equal(faction('MEGATRON'),'decepticon');assert.equal(faction('SPIKE'),'human');
assert.equal(faction('SHOCKWAVE'),'decepticon');assert.equal(faction('SCRAPPER'),'decepticon');
assert.equal(faction('DECEPTICON #2'),'decepticon');assert.equal(faction('ALL'),'narrator');
assert.equal(character("PRIME'S VOICE").key,'optimus-prime');
assert.equal(character('JETFIRE').key,'skyfire');assert.equal(character('THUNDER').kind,'generic');
assert.equal(character('WORKER #1').kind,'generic');assert.equal(character('TELETRAAN I').kind,'computer');
for(const name of knownCharacters){
 const item=character(name);const markup=portraitMarkup(name);
 assert(markup.includes(`data-character="${item.key}"`));assert(!markup.includes('undefined'));
 if(['autobot','decepticon'].includes(item.faction))assert(portraitSources[item.key],`Missing named robot portrait: ${name}`);
}
for(const [key,source] of Object.entries(portraitSources)){
 assert(/^[a-z0-9-]+\.(jpg|png)$/.test(source.file));assert(/^https:\/\//.test(source.source));
 const bytes=fs.readFileSync(`dist/portraits/${source.file}`);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),source.sha256,key);
 const [x,y,size]=source.crop;assert(x>=0&&y>=0&&size>=50&&x+size<=source.width&&y+size<=source.height);
}
const catalog=JSON.parse(fs.readFileSync('dist/data/catalog.json','utf8'));assert(catalog.episodes.length>=17);
for(const [i,item] of catalog.episodes.entries()){
 assert.equal(item.number,i+1);
 assert.equal(item.id,'s'+(i<16?1:item.season)+'e'+String(i+1).padStart(2,'0'));
 assert.equal(safeState(JSON.stringify({schemaVersion:1,episode:item.id,episodes:{},words:[]})).episode,item.id);
}
let count=0;const allTokens=new Set();
for(const item of catalog.episodes){
 const episode=JSON.parse(fs.readFileSync(`dist/${item.file}`,'utf8'));
 const reference=JSON.parse(fs.readFileSync(`dist/data/translations/${item.id}.json`,'utf8'));
 assert.equal(episode.id,item.id);assert.equal(episode.dialogue.length,item.lines);assert(item.lines>=35);
 assert.equal(reference.episode,item.id);assert.equal(reference.kind,item.number<=16?'reviewed-reference':'script-reference');
 assert.deepEqual(Object.keys(reference.lines).sort(),episode.dialogue.map(line=>line.id).sort());
 assert.equal(new Set(episode.dialogue.map(line=>line.id)).size,item.lines);
 for(const line of episode.dialogue){assert(line.en.trim());assert(line.speaker.trim().length>1);assert(!/^ACT\s/.test(line.speaker),'Do not import act headings as speakers');assert(line.page>=1&&line.page<=item.pages);assert(reference.lines[line.id]?.trim());assert(!/⟦\d{6}⟧/.test(reference.lines[line.id]));assert.equal(tokenize(line.en).map(part=>part.text).join(''),line.en);for(const part of tokenize(line.en))if(part.word)allTokens.add(normalizeWord(part.text));}
 assert(filterLines(episode.dialogue,'Cybertron',false).every(line=>/cybertron/i.test(line.en+' '+line.speaker)));
 assert.deepEqual(filterLines(episode.dialogue,'',true,[]),[]);
 assert.equal(filterLines(episode.dialogue,'',true,[episode.dialogue[0].id]).length,1);
 count+=item.lines;
}
let covered=0;for(const letter of 'abcdefghijklmnopqrstuvwxyz'){
 const file=`dist/data/dictionary/${letter}.json`;assert(fs.statSync(file).size<180000);
 const words=JSON.parse(fs.readFileSync(file,'utf8'));
 for(const [word,entry] of Object.entries(words)){assert.equal(word[0],letter);assert(entry.meanings.length>0&&entry.meanings.length<=3);assert(entry.meanings.every(text=>typeof text==='string'&&text.length<200));if(allTokens.has(word))covered++;}
}
assert(covered/allTokens.size>.93);
const html=fs.readFileSync('dist/index.html','utf8'),app=fs.readFileSync('dist/app.js','utf8');
assert(!html.includes('<audio'));assert(!app.includes('speechSynthesis'));assert(!app.includes('translate.googleapis.com'),'No live third-party translation requests');assert(app.includes('reference=null'),'Translations must not be pre-revealed');
assert(!html.includes('Many millions of years ago'),'No script text injected into the static shell without runtime state');
assert(fs.existsSync('dist/data/dictionary/LICENSE.txt'));
console.log(`PASS: ${catalog.episodes.length} episodes / ${count} dialogue turns; all aligned translations; ${covered}/${allTokens.size} dictionary forms; original punctuation; local state recovery; search/bookmark pagination; no audio or live translation API`);
console.log(`PASS: ${Object.keys(portraitSources).length} reviewed character captures; named robots covered; speaker aliases and fallback groups; unchanged storage schema`);
