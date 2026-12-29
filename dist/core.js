import {character} from './characters.js';
export const STORAGE_KEY = 'cybertron-g1-reader.v1';
export const tokenPattern = /[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+(?:['’][A-Za-z]+)*)*/g;
export const normalizeWord = value => value.replaceAll('’', "'").toLowerCase();
export const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export function tokenize(text) {
  const pieces=[]; let end=0;
  for (const match of text.matchAll(tokenPattern)) {
    if (match.index>end) pieces.push({text:text.slice(end,match.index),word:false});
    pieces.push({text:match[0],word:true}); end=match.index+match[0].length;
  }
  if (end<text.length) pieces.push({text:text.slice(end),word:false});
  return pieces;
}
export function safeState(raw) {
  try {
    const data=JSON.parse(raw);
    if (!data || data.schemaVersion!==1 || !Array.isArray(data.words) || typeof data.episodes!=='object' || !data.episodes || Array.isArray(data.episodes)) throw Error();
    return {schemaVersion:1,episode:/^(?:s1e(?:0[1-9]|1[0-6])|s[2-4]e[0-9]{2,3})$/.test(data.episode)?data.episode:'s1e01',mode:data.mode==='practice'?'practice':'read',episodes:data.episodes,words:data.words.filter(item=>typeof item?.word==='string' && item.word.length<80 && Array.isArray(item.meanings)).slice(0,400)};
  } catch { return {schemaVersion:1,episode:'s1e01',mode:'read',episodes:{},words:[]}; }
}
export function episodeState(state,id) {
  const item=state.episodes[id] || {};
  const ids=value=>Array.isArray(value)?value.filter(v=>typeof v==='string'&&new RegExp(`^${id}-\\d{4}$`).test(v)):[];
  const result={cursor:typeof item.cursor==='string'?item.cursor:'',read:ids(item.read),bookmarks:ids(item.bookmarks),notes:item.notes && typeof item.notes==='object'&&!Array.isArray(item.notes)?item.notes:{}};
  if(Array.isArray(item.contentMigrations))result.contentMigrations=item.contentMigrations.filter(value=>typeof value==='string'&&/^[a-z0-9-]{1,80}$/.test(value)).slice(0,32);
  return result;
}
export function migrateEpisodeProgress(progress,episode){
  const tag='s1e02-split-0111-v1',from='s1e02-0111',to='s1e02-0192';
  if(episode.id==='s1e02'&&episode.contentReview?.progressMigration===tag&&episode.dialogue.some(line=>line.id===to)&&!(progress.contentMigrations??[]).includes(tag)){
    const copyItems=items=>items.includes(from)&&!items.includes(to)?[...items,to]:[...items];
    const notes={...progress.notes};
    if(typeof notes[from]==='string'&&!Object.prototype.hasOwnProperty.call(notes,to))notes[to]=notes[from];
    progress={...progress,read:copyItems(progress.read),bookmarks:copyItems(progress.bookmarks),notes,contentMigrations:[...(progress.contentMigrations??[]),tag]};
  }
  for(const migration of episode.contentReview?.progressMigrations??[]){
    if(typeof migration.tag!=='string'||!(progress.contentMigrations??[]).includes(migration.tag)){
      const surviving=new Set(episode.dialogue.map(line=>line.id));
      const mappings=Array.isArray(migration.mappings)?migration.mappings.filter(item=>surviving.has(item.to)&&(item.copy===true||!surviving.has(item.from))):[];
      if(!mappings.length)continue;
      const targets=new Map(mappings.filter(item=>item.copy!==true).map(item=>[item.from,item.to]));
      const copies=new Map();
      for(const item of mappings.filter(item=>item.copy===true))copies.set(item.from,[...(copies.get(item.from)??[]),item.to]);
      const copyItems=items=>[...new Set(items.flatMap(id=>[targets.get(id)??id,...(copies.get(id)??[])]))];
      const notes={...progress.notes};
      for(const {from,to,copy} of mappings)if(typeof notes[from]==='string'&&!Object.prototype.hasOwnProperty.call(notes,to))notes[to]=notes[from];
      for(const {from,copy} of mappings)if(copy!==true)delete notes[from];
      const cursor=targets.get(progress.cursor)||progress.cursor;
      progress={...progress,cursor,read:copyItems(progress.read),bookmarks:copyItems(progress.bookmarks),notes,contentMigrations:[...(progress.contentMigrations??[]),migration.tag]};
    }
  }
  return progress;
}
export function filterLines(lines,query,bookmarksOnly,bookmarks=[]) {
  const normalized=query.trim().toLowerCase();
  return lines.filter(line=>(!bookmarksOnly||bookmarks.includes(line.id))&&(!normalized||`${line.en} ${line.speaker}`.toLowerCase().includes(normalized)));
}
export function pageBounds(count,page,size=12) {
  const pages=Math.max(1,Math.ceil(count/size));const current=Math.min(Math.max(0,page),pages-1);
  return {page:current,pages,start:current*size,end:Math.min((current+1)*size,count)};
}
export function faction(speaker) {
  return character(speaker).faction;
}
export function toggleItem(items,id) {return items.includes(id)?items.filter(item=>item!==id):[...items,id];}
