const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..'),data=path.join(root,'dist/data');
const e4Path=path.join(data,'episodes/s1e04.json'),t4Path=path.join(data,'translations/s1e04.json');
const e4=JSON.parse(fs.readFileSync(e4Path,'utf8')),t4=JSON.parse(fs.readFileSync(t4Path,'utf8'));
if(!e4.dialogue.some(line=>line.id==='s1e04-0218')){
  const source=e4.dialogue.find(line=>line.id==='s1e04-0206');
  if(!source||!source.en.includes("I'll get him out!"))throw new Error('Expected corrected Bumblebee line not found.');
  source.en="I got him into this mess – I'll get him out!";
  e4.dialogue.splice(e4.dialogue.findIndex(line=>line.id==='s1e04-0207'),0,{id:'s1e04-0218',speaker:'OPTIMUS PRIME',en:"I'll assist you, Bumblebee.",page:source.page,sourceSpeaker:'OPTIMUS'});
  t4.lines['s1e04-0206']='是我把他害成这样，我会把他救出来！';
  t4.lines['s1e04-0218']='我来帮你，大黄蜂。';
  e4.contentReview.progressMigrations=[{tag:'s1e04-split-0206-v1',mappings:[{from:'s1e04-0206',to:'s1e04-0218',copy:true}]}];
  fs.writeFileSync(e4Path,JSON.stringify(e4,null,2)+'\n');fs.writeFileSync(t4Path,JSON.stringify(t4,null,2)+'\n');
}
if(e4.dialogue.some(line=>line.id==='s1e04-0149')){
 const duplicate=e4.dialogue.find(line=>line.id==='s1e04-0149'),canonical=e4.dialogue.find(line=>line.id==='s1e04-0145');
 if(!canonical||duplicate.en!==canonical.en||duplicate.speaker!==canonical.speaker)throw new Error('Unexpected Episode 4 duplicate; refusing to remove it.');
 e4.dialogue=e4.dialogue.filter(line=>line.id!=='s1e04-0149');delete t4.lines['s1e04-0149'];
 e4.contentReview.progressMigrations=e4.contentReview.progressMigrations??[];
 e4.contentReview.progressMigrations.push({tag:'s1e04-remove-duplicate-0149-v1',mappings:[{from:'s1e04-0149',to:'s1e04-0145'}]});
 fs.writeFileSync(e4Path,JSON.stringify(e4,null,2)+'\n');fs.writeFileSync(t4Path,JSON.stringify(t4,null,2)+'\n');
}
const catalogPath=path.join(data,'catalog.json'),catalog=JSON.parse(fs.readFileSync(catalogPath,'utf8'));
for(const number of [4,5]){
 const id=`s1e${String(number).padStart(2,'0')}`,episode=JSON.parse(fs.readFileSync(path.join(data,`episodes/${id}.json`),'utf8'));
 catalog.episodes.find(item=>item.id===id).lines=episode.dialogue.length;
}
fs.writeFileSync(catalogPath,JSON.stringify(catalog,null,2)+'\n');
const e5Path=path.join(data,'episodes/s1e05.json'),e5=JSON.parse(fs.readFileSync(e5Path,'utf8'));
e5.contentReview.englishCorrections=e5.contentReview.englishCorrections.filter(item=>!['s1e05-0127','s1e05-0128'].includes(item.id));
fs.writeFileSync(e5Path,JSON.stringify(e5,null,2)+'\n');
console.log('Added the recovered Optimus Prime turn, updated chapter counts, and removed review entries belonging to duplicate rows.');
