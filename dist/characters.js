// Display metadata only: never rewrite source speakers, dialogue IDs or saved records.
const autobots='OPTIMUS PRIME|WHEELJACK|BUMBLEBEE|JAZZ|PROWL|IRONHIDE|MIRAGE|HOUND|CLIFFJUMPER|RATCHET|BRAWN|HUFFER|TRAILBREAKER|GEARS|SUNSTREAKER|SIDESWIPE|BLUESTREAK|SKYFIRE|WINDCHARGER|SLAG|GRIMLOCK|SLUDGE|SNARL|SWOOP'.split('|');
const decepticons='MEGATRON|STARSCREAM|SOUNDWAVE|SHOCKWAVE|SKYWARP|RUMBLE|FRENZY|THUNDERCRACKER|LASERBEAK|REFLECTOR|RAVAGE|SHRAPNEL|BOMBSHELL|KICKBACK|SCRAPPER|SCAVENGER|HOOK|MIXMASTER|DEVASTATOR'.split('|');
const humans='SPIKE|SPARKPLUG|CHIP CHASE|DR. ARKEVILLE|DR. ALCAZAR|LUISA|MAHARAJAH|JEFF'.split('|');
const aliases={"PRIME'S VOICE":'OPTIMUS PRIME',"SPIKE'S VOICE":'SPIKE',"JAZZ'S VOICE":'JAZZ',"RAVAGE'S VOICE":'RAVAGE','JETFIRE':'SKYFIRE','SUNSTREAK':'SUNSTREAKER','ARKEVILLE':'DR. ARKEVILLE','ALCAZAR':'DR. ALCAZAR','MAHA RAJAH':'MAHARAJAH','TELETRAAN':'TELETRAAN I'};
const groups={AUTOBOTS:'autobot',DINOBOTS:'autobot','OLD DINOBOTS':'autobot',DECEPTICON:'decepticon',DECEPTICONS:'decepticon','DECEPT.LEADER':'decepticon',INSECTICONS:'decepticon',HUMANS:'human',PEOPLE:'human',WORKERS:'human',TOWNSPEOPLE:'human',VILLAGERS:'human',ALL:'narrator'};
export const knownCharacters=[...autobots,...decepticons,...humans,'TELETRAAN I'];
export function character(speaker) {
  const original=String(speaker??'').trim().toUpperCase();
  const name=aliases[original]??original;
  const key=name.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(autobots.includes(name))return {key,name,faction:'autobot',kind:'character'};
  if(decepticons.includes(name))return {key,name,faction:'decepticon',kind:'character'};
  if(humans.includes(name))return {key,name,faction:'human',kind:'character'};
  if(name==='TELETRAAN I')return {key,name,faction:'computer',kind:'computer'};
  if(groups[name])return {key:groups[name],name,faction:groups[name],kind:'group'};
  if(/^DECEPTICON\s*#?\d+$/.test(name))return {key:'decepticon',name,faction:'decepticon',kind:'group'};
  if(/WORKMAN|CREWMAN|WORKER|BOATMAN|GUARD|OFFICER|RADAR MAN|OPERATOR|FOREMAN|FARMER|WOMAN|TEENAGE BOY|INCAN MAN|^BOY$/.test(name))return {key:'human',name,faction:'human',kind:'generic'};
  // Ambiguous OCR/pre-production labels (THUNDER, SPIRE, WING, LAS...) stay neutral.
  return {key:'narrator',name,faction:'narrator',kind:'generic'};
}
