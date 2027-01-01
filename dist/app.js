import { STORAGE_KEY,tokenize,normalizeWord,escapeHtml as e,safeState,episodeState,migrateEpisodeProgress,filterLines,pageBounds,faction,toggleItem } from './core.js?v=20261229-season';
import {portraitMarkup,emblem} from './portraits.js';

const $=selector=>document.querySelector(selector);
let storageWarning=false;
let state;
try {state=safeState(localStorage.getItem(STORAGE_KEY));}catch{state=safeState(null);storageWarning=true;}
let catalog=[],episode=null,progress=null,page=0,query='',onlyBookmarks=false,expanded=new Set(),reference=null,referencePromise=null;
let requestId=0,selectedWord=null,wordRequest=0,toastTimer,saveTimer,searchTimer;
const dictionaryCache=new Map(),dictionaryPending=new Map();
const icons={bookmark:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',close:'×'};

function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,2500);}
function persist(){
  if(progress&&episode)state.episodes[episode.id]=progress;
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));$('#save-status').textContent='阅读位置与译文草稿已保存在此浏览器';}
  catch{storageWarning=true;$('#save-status').textContent='浏览器存储不可用，本次仍可阅读；刷新后可能丢失位置';}
}
async function json(path){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);try{const response=await fetch(new URL(path,import.meta.url),{signal:controller.signal,credentials:'same-origin'});if(!response.ok)throw Error('档案暂时无法载入');return await response.json();}finally{clearTimeout(timer);}}
function renderEpisodes(){
  const search=$('#episode-search').value.trim().toLowerCase();
  const matches=catalog.filter(item=>`${item.number} ${item.title}`.toLowerCase().includes(search));
  $('#episode-list').innerHTML=matches.map(item=>`<button type="button" class="episode-link ${state.episode===item.id?'active':''}" data-episode="${item.id}" ${state.episode===item.id?'aria-current="page"':''}><span class="episode-number">${String(item.number).padStart(2,'0')}</span><span class="episode-link-title" lang="en">${e(item.title)}<small>${item.lines} LINES${episodeState(state,item.id).read.length?' · '+episodeState(state,item.id).read.length+' READ':''}</small></span></button>`).join('')||'<p class="empty-state">没有匹配的剧集</p>';
}
function menu(open){$('#sidebar').classList.toggle('open',open);$('#sidebar-scrim').hidden=!open;$('#menu-button').setAttribute('aria-expanded',String(open));}
function clearWord(){selectedWord=null;wordRequest++;$('.lexicon-panel').classList.remove('has-word');document.querySelectorAll('.word-token.selected').forEach(button=>{button.classList.remove('selected');button.setAttribute('aria-expanded','false');});$('#dictionary-content').innerHTML='<div class="empty-lexicon"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 12h17l3 5 3-5h17v38H36l-4 4-4-4H12zM32 17v37M18 23h8m-8 7h8m12-7h8m-8 7h8"/></svg><h3>让陌生词停留片刻</h3><p>释义会显示在这里，<br>不打断正在读的故事。</p></div>';}
async function openEpisode(id){
  if(episode?.id===id){menu(false);return;}
  clearTimeout(saveTimer);persist();
  const ticket=++requestId;clearWord();expanded=new Set();reference=null;referencePromise=null;page=0;query='';onlyBookmarks=false;
  $('#line-search').value='';$('#bookmark-filter').setAttribute('aria-pressed','false');
  state.episode=id;renderEpisodes();menu(false);
  $('#reader-content').innerHTML='<div class="loading-state"><i class="loader"></i><p>正在调取档案</p></div>';$('#pagination').hidden=true;
  const item=catalog.find(entry=>entry.id===id);
  $('#episode-title').textContent=item.title;$('#episode-code').textContent=`SEASON ${String(item.season||1).padStart(2,"0")} / EPISODE ${String(item.number).padStart(2,'0')}`;
  $('#dictionary-content').innerHTML='<div class="empty-lexicon"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 12h17l3 5 3-5h17v38H36l-4 4-4-4H12zM32 17v37M18 23h8m-8 7h8m12-7h8m-8 7h8"/></svg><h3>让陌生词停留片刻</h3><p>释义会显示在这里，<br>不打断正在读的故事。</p></div>';
  try{
    const data=await json(item.file);if(ticket!==requestId)return;
    if(data.id!==id||!Array.isArray(data.dialogue)||data.dialogue.some(line=>typeof line.en!=='string'||typeof line.id!=='string'))throw Error('台词文件格式不正确');
    if(data.contentReview?.sourceCompleteness==='incomplete')$('#episode-title').textContent=item.title+' · 台词源不完整';
    episode=data;progress=migrateEpisodeProgress(episodeState(state,id),data);
    if(!data.dialogue.some(line=>line.id===progress.cursor))progress.cursor=data.dialogue[0]?.id||'';
    const index=data.dialogue.findIndex(line=>line.id===progress.cursor);page=Math.floor(Math.max(0,index)/12);
    renderReader();updateMeta();persist();
  }catch(error){if(ticket!==requestId)return;episode=null;$('#reader-content').innerHTML=`<div class="empty-state error-state"><p>${e(error.message)}。请检查网络后重试。</p><button type="button" data-action="retry-episode">重新载入</button></div>`;}
}
function updateMeta(){if(!episode)return;const read=new Set(progress.read.filter(id=>episode.dialogue.some(line=>line.id===id))).size;$('#episode-meta').textContent=`${episode.dialogue.length} 段对白 · 已读 ${read} 段 · 英文原稿`;$('#episode-progress-bar').style.width=`${Math.round(read/episode.dialogue.length*100)}%`;$('#resume-button').hidden=!progress.cursor||progress.cursor===episode.dialogue[0]?.id;$('#wordbook-count').textContent=state.words.length;renderEpisodes();}
function words(text){return tokenize(text).map(token=>token.word?`<button type="button" class="word-token" data-word="${e(token.text)}" aria-label="查看 ${e(token.text)} 的释义" aria-expanded="false">${e(token.text)}</button>`:e(token.text)).join('');}
function speaker(line,index){return `<div class="speaker-tag ${faction(line.speaker)}"><span class="speaker-identity"><span lang="en">${e(line.speaker)}</span>${portraitMarkup(line.speaker)}</span><span class="line-number">${String(index+1).padStart(3,'0')}</span></div>`;}
function referenceMarkup(id){const label=!reference?'参考译文 · 非官方字幕':reference.translationStatus==='draft'?'机器辅助初稿 · 待精校':reference.kind==='reviewed-reference'?'复核参考译文 · 非官方字幕' :reference.kind==='script-reference'?'剧本参考译文 · 非官方字幕':'机器参考译文 · 非官方字幕';const note=reference?.lineNotes?.[id];return `<small class="translation-meta">${label}</small><p>${reference?e(reference.lines[id]||'该句暂无参考译文'):'正在读取参考译文…'}</p>${note?`<p class="dictionary-note">注：${e(note)}</p>`:''}`;}
function dialogueText(line){return line.lineType==='vocalization'?`<em>[${words(line.en)}]</em>`:words(line.en);}
function translationBox(line){if(!expanded.has(line.id))return '';return `<div class="translation-box" data-translation="${line.id}">${referenceMarkup(line.id)}</div>`;}
function mode(){const practice=state.mode==='practice';$('#read-mode').classList.toggle('active',!practice);$('#practice-mode').classList.toggle('active',practice);$('#read-mode').setAttribute('aria-pressed',String(!practice));$('#practice-mode').setAttribute('aria-pressed',String(practice));$('#reader-heading').textContent=practice?'先写出你的理解':'原文阅读';$('#bookmark-filter').hidden=practice;$('.line-search').hidden=practice;}
function renderReader(){
  if(!episode)return;mode();
  if(state.mode==='practice'){renderPractice();return;}
  const lines=filterLines(episode.dialogue,query,onlyBookmarks,progress.bookmarks);const bounds=pageBounds(lines.length,page);page=bounds.page;
  $('#reader-content').innerHTML=lines.length?lines.slice(bounds.start,bounds.end).map(line=>{
    const index=episode.dialogue.findIndex(item=>item.id===line.id);return `<article class="line-row ${line.id===progress.cursor?'selected':''}" data-line="${line.id}"><div class="line-top">${speaker(line,index)}<div class="line-actions"><button type="button" data-action="read" class="${progress.read.includes(line.id)?'saved':''}" aria-label="${progress.read.includes(line.id)?'取消已读':'标为已读'}" aria-pressed="${progress.read.includes(line.id)}">${icons.check}</button><button type="button" data-action="bookmark" class="${progress.bookmarks.includes(line.id)?'saved':''}" aria-label="${progress.bookmarks.includes(line.id)?'取消收藏这句':'收藏这句'}" aria-pressed="${progress.bookmarks.includes(line.id)}">${icons.bookmark}</button><button type="button" data-action="translate" class="${expanded.has(line.id)?'translated':''}" aria-label="${expanded.has(line.id)?'隐藏':'显示'}整句翻译" aria-expanded="${expanded.has(line.id)}">译</button></div></div><div class="line-body" lang="en">${dialogueText(line)}</div>${translationBox(line)}</article>`;
  }).join(''):`<div class="empty-state"><p>${onlyBookmarks?'本集还没有收藏的台词':'没有找到匹配的英文台词'}</p></div>`;
  $('#pagination').hidden=!lines.length;$('#pagination').innerHTML=`<button type="button" data-page="${page-1}" ${page===0?'disabled':''}>上一页</button><span>${bounds.start+1}–${bounds.end} / ${lines.length}</span><button type="button" data-page="${page+1}" ${page>=bounds.pages-1?'disabled':''}>下一页</button>`;
}
function currentLine(){return episode?.dialogue.find(line=>line.id===progress.cursor)||episode?.dialogue[0];}
function renderPractice(){const line=currentLine();if(!line)return;const index=episode.dialogue.indexOf(line);
  $('#pagination').hidden=true;
  $('#reader-content').innerHTML=`<article class="practice-card" data-line="${line.id}"><div class="line-top">${speaker(line,index)}<div class="line-actions"><button type="button" data-action="bookmark" class="${progress.bookmarks.includes(line.id)?'saved':''}" aria-label="收藏这句" aria-pressed="${progress.bookmarks.includes(line.id)}">${icons.bookmark}</button></div></div><div class="line-body" lang="en">${dialogueText(line)}</div><label for="translation-draft">我的中文理解</label><textarea id="translation-draft" maxlength="2000" placeholder="先用自己的话翻译，不必逐字对应。">${e(typeof progress.notes[line.id]==='string'?progress.notes[line.id]:'')}</textarea><p class="practice-draft-meta">草稿自动保存在此浏览器 · 不自动评分</p><div class="practice-controls"><button type="button" class="reveal" data-action="translate" aria-expanded="${expanded.has(line.id)}">${expanded.has(line.id)?'收起参考译文':'核对参考译文'}</button><button type="button" class="primary" data-action="complete">完成这句</button></div>${translationBox(line)}<div class="practice-navigation"><button type="button" data-action="previous" ${index===0?'disabled':''}>上一段</button><span>${index+1} / ${episode.dialogue.length}</span><button type="button" data-action="next" ${index===episode.dialogue.length-1?'disabled':''}>下一段</button></div></article>`;
}
async function reveal(line){
  if(expanded.has(line.id)){expanded.delete(line.id);renderReader();return;}
  expanded.add(line.id);renderReader();if(reference)return;
  const id=episode.id;
  referencePromise??=json(`data/translations/${id}.json`);
  try{const data=await referencePromise;if(episode?.id!==id)return;if(data.episode!==id||!data.lines)throw Error('译文格式错误');reference=data;for(const box of document.querySelectorAll('[data-translation]'))box.innerHTML=referenceMarkup(box.dataset.translation);}
  catch{if(episode?.id!==id)return;referencePromise=null;for(const box of document.querySelectorAll('[data-translation]'))box.innerHTML='<small class="translation-meta">参考译文暂时无法载入</small><p>请检查网络后重试。英文台词和已保存的草稿不受影响。</p><button type="button" data-action="retry-translation">重新载入译文</button>';}
}
function moveCursor(delta,complete=false){const line=currentLine();if(!line)return;if(complete&&!progress.read.includes(line.id))progress.read.push(line.id);const index=episode.dialogue.indexOf(line),next=Math.min(episode.dialogue.length-1,Math.max(0,index+delta));progress.cursor=episode.dialogue[next].id;clearTimeout(saveTimer);persist();clearWord();renderReader();updateMeta();if(complete&&index===next)toast('本集最后一段已标为已读');}
async function lookup(word,button){
  const normalized=normalizeWord(word);if(!/^[a-z]+(?:'[a-z]+)*(?:-[a-z]+(?:'[a-z]+)*)*$/.test(normalized)||normalized.length>80)return;
  const ticket=++wordRequest;selectedWord={word:normalized,meanings:[]};
  document.querySelectorAll('.word-token.selected').forEach(item=>{item.classList.remove('selected');item.setAttribute('aria-expanded','false');});
  if(button){button.classList.add('selected');button.setAttribute('aria-expanded','true');}
  $('.lexicon-panel').classList.add('has-word');$('#dictionary-content').innerHTML=`<div class="dictionary-entry"><header><h3 lang="en">${e(word)}</h3><button type="button" class="icon-button" data-dictionary-close aria-label="关闭单词释义">×</button></header><p class="dictionary-note">正在查询…</p></div>`;
  const letter=normalized[0];
  try{
    let dictionary=dictionaryCache.get(letter);
    if(dictionary){dictionaryCache.delete(letter);dictionaryCache.set(letter,dictionary);}
    else{let pending=dictionaryPending.get(letter);if(!pending){pending=json(`data/dictionary/${letter}.json`).then(data=>{dictionaryCache.set(letter,data);while(dictionaryCache.size>4)dictionaryCache.delete(dictionaryCache.keys().next().value);return data;}).finally(()=>dictionaryPending.delete(letter));dictionaryPending.set(letter,pending);}dictionary=await pending;}
    if(ticket!==wordRequest)return;
    const entry=dictionary[normalized]||dictionary[normalized.replace(/'s$/,'')];
    selectedWord=entry?{...entry,word:normalized}:{word:normalized,meanings:[]};renderDefinition(word);
  }catch{if(ticket!==wordRequest)return;$('#dictionary-content').innerHTML=`<div class="dictionary-entry"><header><h3>${e(word)}</h3><button type="button" class="icon-button" data-dictionary-close aria-label="关闭单词释义">×</button></header><p>词典暂时无法载入。</p><button type="button" class="save-word" data-dictionary-retry="${e(word)}">重试</button></div>`;}
}
function renderDefinition(displayWord){const entry=selectedWord,saved=state.words.some(item=>item.word===entry.word);$('#dictionary-content').innerHTML=`<div class="dictionary-entry"><header><div><h3 lang="en">${e(displayWord||entry.word)}</h3>${entry.phonetic?`<span class="phonetic">/${e(entry.phonetic)}/</span>`:''}</div><button type="button" class="icon-button" data-dictionary-close aria-label="关闭单词释义">×</button></header>${entry.base?`<p class="lemma">原形：${e(entry.base)}</p>`:''}<ul class="dictionary-meanings">${entry.meanings.length?entry.meanings.map(item=>`<li>${e(item)}</li>`).join(''):'<li>暂未收录，可能是特殊名称或原稿中的特殊拼写。</li>'}</ul>${entry.meanings.length?`<button type="button" class="save-word ${saved?'saved':''}" data-save-word>${saved?'已加入生词本 · 点击移出':'加入生词本'}</button>`:''}<p class="dictionary-note">常用释义，需结合整句理解。</p></div>`;}
function renderWordbook(){const content=$('#wordbook-list');content.innerHTML=state.words.length?state.words.map(item=>`<div class="wordbook-item"><div><b lang="en">${e(item.word)}</b><p>${e(item.meanings.slice(0,2).join('；'))}</p></div><button type="button" data-remove-word="${e(item.word)}" aria-label="将 ${e(item.word)} 移出生词本">移出</button></div>`).join(''):'<div class="empty-state">还没有生词。在词义终端中可保存想记住的词。</div>';}
function info(type){const source=type==='source';$('#info-title').textContent=source?'剧集资料说明':'阅读使用说明';$('#info-body').innerHTML=source?`<p>收录 ${catalog.length} 集对白稿，按全剧连续编号。资料中同时存在的完整剧本作为参考版本登记，不重复混入对白顺序。前三集共用第 1 集文件夹中的完整剧本。</p><p>旧扫描稿使用英文 OCR 整理，可能残留识别或原稿拼写问题；角色标签和台词不保证与动画成片完全相同。第一、二集已按 PDF 复核，其他集仍为机器参考译文；均非官方中文字幕。不确定的术语保留原文及说明。</p><p>不含音频。单词词典仅提取台词中所需的词形，包含角色名称补充释义。位置、收藏、生词和草稿存储在当前浏览器，不跨设备同步。</p>${episode?`<h3>本集来源</h3><div class="source-file">${episode.sources.map(item=>e(item.filename)).join('<br>')}</div><p>英文台词保留 PDF 页码记录，便于回原文件核对。</p>`:''}`:`<h3>把理解留给自己</h3><ul><li>连续阅读默认只显示英文。点击单词，在词义终端查看释义；点每段右上角“译”，才展开整段参考翻译。</li><li>“翻译练习”中先写下自己的理解，再核对参考译文；不会因同义表达自动判错。</li><li>勾选可标为已读，书签可收藏台词；“生词本”单独保留想记的词。</li><li>剧集按需加载。所有阅读记录仅保存在此浏览器，清理网站数据会丢失记录。</li><li>按 Esc 收起词义；手机可从左上角打开剧集目录。</li></ul>`;$('#info-dialog').showModal();}

$('#episode-list').addEventListener('click',event=>{const button=event.target.closest('[data-episode]');if(button)openEpisode(button.dataset.episode);});
$('#episode-search').addEventListener('input',renderEpisodes);
$('#menu-button').addEventListener('click',()=>menu(!$('#sidebar').classList.contains('open')));
$('#sidebar-scrim').addEventListener('click',()=>menu(false));
$('#read-mode').addEventListener('click',()=>{state.mode='read';page=Math.floor(Math.max(0,episode?.dialogue.findIndex(line=>line.id===progress.cursor)||0)/12);persist();clearWord();renderReader();});
$('#practice-mode').addEventListener('click',()=>{state.mode='practice';expanded=new Set();persist();clearWord();renderReader();});
$('#line-search').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{query=$('#line-search').value;page=0;renderReader();},160);});
$('#bookmark-filter').addEventListener('click',()=>{onlyBookmarks=!onlyBookmarks;page=0;$('#bookmark-filter').setAttribute('aria-pressed',String(onlyBookmarks));renderReader();});
$('#resume-button').addEventListener('click',()=>{query='';onlyBookmarks=false;$('#line-search').value='';$('#bookmark-filter').setAttribute('aria-pressed','false');page=Math.floor(Math.max(0,episode.dialogue.findIndex(line=>line.id===progress.cursor))/12);renderReader();$(`[data-line="${progress.cursor}"]`)?.scrollIntoView({block:'center',behavior:'smooth'});});
$('#reader-content').addEventListener('click',event=>{
  const retry=event.target.closest('[data-action="retry-episode"]');if(retry){episode=null;openEpisode(state.episode);return;}
  const article=event.target.closest('[data-line]');if(!article||!episode)return;const line=episode.dialogue.find(item=>item.id===article.dataset.line);if(!line)return;
  const word=event.target.closest('[data-word]');if(word){progress.cursor=line.id;persist();lookup(word.dataset.word,word);return;}
  const button=event.target.closest('[data-action]');if(!button)return;const action=button.dataset.action;progress.cursor=line.id;
  if(action==='translate')reveal(line);
  if(action==='retry-translation'){expanded.delete(line.id);reveal(line);}
  if(action==='bookmark'){progress.bookmarks=toggleItem(progress.bookmarks,line.id);persist();renderReader();toast(progress.bookmarks.includes(line.id)?'已收藏这段台词':'已取消收藏');}
  if(action==='read'){progress.read=toggleItem(progress.read,line.id);persist();renderReader();updateMeta();}
  if(action==='previous')moveCursor(-1);
  if(action==='next')moveCursor(1);
  if(action==='complete')moveCursor(1,true);
});
$('#reader-content').addEventListener('input',event=>{if(event.target.id==='translation-draft'){const id=event.target.closest('[data-line]').dataset.line;progress.notes[id]=event.target.value.slice(0,2000);clearTimeout(saveTimer);saveTimer=setTimeout(persist,350);}});
$('#pagination').addEventListener('click',event=>{const button=event.target.closest('[data-page]');if(button&&!button.disabled){page=Number(button.dataset.page);clearWord();renderReader();const first=filterLines(episode.dialogue,query,onlyBookmarks,progress.bookmarks)[page*12];if(first){progress.cursor=first.id;persist();}$('.reader-panel').scrollIntoView({block:'start',behavior:'smooth'});}});
$('#dictionary-content').addEventListener('click',event=>{if(event.target.closest('[data-dictionary-close]'))clearWord();const retry=event.target.closest('[data-dictionary-retry]');if(retry)lookup(retry.dataset.dictionaryRetry);if(event.target.closest('[data-save-word]')&&selectedWord){const found=state.words.some(item=>item.word===selectedWord.word);if(found)state.words=state.words.filter(item=>item.word!==selectedWord.word);else{if(state.words.length>=400){toast('生词本已达 400 词，可先移出已熟悉的词');return;}state.words.push({...selectedWord});}persist();renderDefinition();$('#wordbook-count').textContent=state.words.length;}});
$('#wordbook-button').addEventListener('click',()=>{renderWordbook();$('#word-dialog').showModal();});
$('#wordbook-list').addEventListener('click',event=>{const button=event.target.closest('[data-remove-word]');if(button){state.words=state.words.filter(item=>item.word!==button.dataset.removeWord);persist();renderWordbook();$('#wordbook-count').textContent=state.words.length;if(selectedWord)renderDefinition();}});
$('#source-button').addEventListener('click',()=>info('source'));$('#help-button').addEventListener('click',()=>info('help'));
document.querySelectorAll('.dialog-close').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}}));
document.addEventListener('keydown',event=>{if(event.key==='Escape'){clearWord();menu(false);}});
window.addEventListener('pagehide',persist);
async function start(){try{const data=await json('data/catalog.json');if(!Array.isArray(data.episodes)||data.episodes.length<16)throw Error('剧集目录不完整');catalog=data.episodes;renderEpisodes();$('#wordbook-count').textContent=state.words.length;await openEpisode(catalog.some(x=>x.id===state.episode)?state.episode:catalog[0].id);if(storageWarning)toast('浏览器存储不可用，记录将无法长期保存');}catch{$('#reader-content').innerHTML='<div class="empty-state error-state"><p>剧集目录暂时无法载入，请联网后刷新页面。</p></div>';}}
$('.episode-header').insertAdjacentHTML('afterbegin','<div class="g1-masthead"><span class="g1-wordmark" lang="en">TRANSFORMERS</span><span class="g1-edition">G1<small>1984</small></span></div>');
$('.episode-header').insertAdjacentHTML('beforeend',`<div class="faction-rails" aria-hidden="true"><span>${emblem('autobot')}</span><b>/</b><span>${emblem('decepticon')}</span></div>`);
$('.mission-note').insertAdjacentHTML('afterbegin',`<div class="mission-factions" aria-hidden="true"><span>${emblem('autobot')}AUTOBOTS</span><span>${emblem('decepticon')}DECEPTICONS</span></div>`);
start();
