const fs=require('node:fs');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n');
const changesPath='review/recheck-20261215-changes.json',changes=read(changesPath);
for(let n=5;n<=16;n++){
 const id=`s1e${String(n).padStart(2,'0')}`,epPath=`dist/data/episodes/${id}.json`,trPath=`dist/data/translations/${id}.json`,e=read(epPath),t=read(trPath);
 if(e.contentReview.recheck20261215.finalized)continue;
 const patch=(k,en,zh)=>{const l=e.dialogue.find(l=>l.id===`${id}-${String(k).padStart(4,'0')}`),before={...l,zh:t.lines[l.id]};if(en!==null&&en!==l.en){l.sourceEn??=l.en;l.en=en;}if(zh!==null)t.lines[l.id]=zh;changes.push({id:l.id,before,after:{...l,zh:t.lines[l.id]}});};
 if(n===12){patch(171,null,'没事！');patch(176,null,'得赶紧把情报告诉千斤顶！呼叫千斤顶，请回答！（画外音，无线电音效）千斤顶，听得到吗？');}
 if(n===16){
  // Full Script pp27–28: aerial power demonstration precedes teleportation.
  const moved=[144,145,78].map(k=>e.dialogue.find(l=>l.id===`${id}-${String(k).padStart(4,'0')}`));
  e.dialogue=e.dialogue.filter(l=>!moved.includes(l));e.dialogue.splice(e.dialogue.findIndex(l=>l.id===`${id}-0080`),0,...moved);
  changes.push({id:'s1e16-order-aerial',before:'Cheers/Ratchet after Skywarp',after:'Full Script pp27–28: cheers, Ratchet, Sparkplug before Skywarp'});
  patch(42,"I'm not concerned with technicalities -- only victory interests me!",null);
  patch(63,'You were good, Optimus Prime, but not good enough to fight Megatron! And so, the battle ends! (VO) (triumphant) It is over! Optimus Prime has been defeated! All Autobots must exile themselves to deepest space!',null);
 }
 e.contentReview.date='2026-12-15';e.contentReview.status='reviewed-reference';
 e.contentReview.scope='All Dialogue PDF pages visually checked against English, speaker, scene order and Chinese learning references; ambiguous/missing portions cross-checked with corresponding Full Script. No animation/audio comparison.';
 e.contentReview.recheck20261215.finalized=true;
 t.kind='reviewed-reference';t.review={date:'2026-12-15',scope:'PDF-based English/Chinese reference review; not official subtitles or animation-audio transcription',evidence:'review/recheck-20261215-changes.json'};
 write(epPath,e);write(trPath,t);
}
write(changesPath,changes);
