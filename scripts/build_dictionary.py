"""Build only the vocabulary needed by imported dialogue, with bounded shards."""
import csv
import json
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
PATTERN=re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+(?:['’][A-Za-z]+)*)*")
CHARACTERS={
 'optimus':['Optimus Prime：擎天柱（汽车人领袖）'], 'prime':['这里常指 Optimus Prime：擎天柱','adj. 主要的；最好的'],
 'megatron':['威震天（霸天虎领袖）'],'starscream':['红蜘蛛（霸天虎成员）'],'bumblebee':['大黄蜂（汽车人成员）','n. 熊蜂'],
 'wheeljack':['千斤顶（汽车人成员）'],'ironhide':['铁皮（汽车人成员）'],'jazz':['爵士（汽车人成员）','n. 爵士乐'],
 'ratchet':['救护车（汽车人成员）','n. 棘轮；棘齿装置'],'cliffjumper':['飞过山（汽车人成员）'],'hound':['探长（汽车人成员）','n. 猎犬'],
 'soundwave':['声波（霸天虎成员）'],'shockwave':['震荡波（霸天虎成员）'],'skywarp':['闹翻天（霸天虎成员）'],
 'thundercracker':['惊天雷（霸天虎成员）'],'rumble':['轰隆隆（霸天虎成员）','n. 隆隆声'],'laserbeak':['激光鸟（霸天虎侦察成员）'],
 'ravage':['机器狗（霸天虎成员）','v. 毁坏；蹂躏'],'reflector':['照相机（霸天虎成员）','n. 反射器'],
 'grimlock':['钢锁（机器恐龙成员）'],'slag':['铁渣（机器恐龙成员）','n. 炉渣'],'sludge':['淤泥（机器恐龙成员）','n. 污泥'],
 'skyfire':['天火（角色名）'],'jetfire':['天火（角色名，原稿也用此名称）'],'spike':['斯派克（人类角色）','n. 尖状物；尖峰'],
 'sparkplug':['斯帕克普拉格（人类角色）','n. 火花塞'],'cybertron':['赛博坦（变形金刚的母星）'],
 'autobot':['汽车人（阵营名称）'],'autobots':['汽车人（Autobot 的复数）'],'decepticon':['霸天虎（阵营名称）'],'decepticons':['霸天虎（Decepticon 的复数）'],
 'energon':['能量（剧中使用的一种能源物质）'],'iacon':['铁堡（赛博坦地名）'],'teletraan':['显像一号（计算机名称的一部分）'],
 'dinobots':['机器恐龙（小队名称）'],'constructicons':['挖地虎（小队名称）'],'insecticons':['机器昆虫（小队名称）'],
 'dinobot':['机器恐龙（小队成员称呼）'],'bluestreak':['蓝霹雳（汽车人成员）'],'brawn':['大汉（汽车人成员）','n. 肌肉；体力'],
 'huffer':['鲁莽（汽车人成员）'],'gears':['变速箱（汽车人成员）','n. 齿轮；装备（gear 的复数）'],
 'prowl':['警车（汽车人成员）','v. 潜行；徘徊'],'mirage':['幻影（汽车人成员）','n. 海市蜃楼'],
 'sideswipe':['横炮（汽车人成员）'],'sunstreaker':['飞毛腿（汽车人成员）'],'trailbreaker':['开路先锋（汽车人成员）'],
 'scrapper':['铲土机（挖地虎成员）'],'bonecrusher':['推土机（挖地虎成员）'],'longhaul':['拖斗（挖地虎成员）'],
 'mixmaster':['搅拌机（挖地虎成员）'],'scavenger':['清扫机（挖地虎成员）','n. 食腐动物；拾荒者'],
 'arkeville':['阿基维尔博士（人类角色）'],'cybertronic':['赛博坦的（Cybertron 的形容词形式）'],
 'forcefield':['n. 力场；防护力场'],
 'quartex':['剧中虚构的时间单位；此处可按“一段时间”理解，保留原稿拼写'],
 'megamile':['mega-（百万）与 mile（英里）的组合；剧中距离用语'],
}
COMMON={"i'm":['I am 的缩写：我是；我正在'],"it's":['it is 或 it has 的缩写，具体看上下文'],"that's":['that is 或 that has 的缩写，具体看上下文'],"let's":['let us 的缩写：让我们……'],"can't":['cannot：不能；不可能'],"won't":['will not：将不；不愿'],"don't":['do not：不（否定助动词）'],"didn't":['did not：没有（过去时）'],"isn't":['is not：不是；没有'],"doesn't":['does not：不（第三人称单数）'],"ain't":['非正式否定缩写，可对应 am not/is not/are not/have not/has not'],"gonna":['口语：going to，将要'],"wanna":['口语：want to，想要'],"gotta":['口语：got to / have got to，必须'],"are":['v. 是；在（be 的现在式）'],"is":['v. 是；在（be 的第三人称单数现在式）'],"was":['v. 是；在（be 的过去式）'],"were":['v. 是；在（be 的过去式）'],"am":['v. 是；在（be 的第一人称单数现在式）']}
for subject in ('i','you','he','she','we','they','it','who','there'):
 for ending,explanation in [('ll','will：将要；愿意'),('d','had 或 would，需结合上下文'),('re','are：是；正在'),('ve','have：常用于完成时'),('s','is 或 has，需结合上下文')]:
  if subject not in ('i','you','we','they') and ending in ('re','ve'):continue
  COMMON.setdefault(f"{subject}'{ending}",[f'{subject} {explanation} 的缩写'])

def meanings(text):
 result=[]
 for line in text.replace('\\n','\n').splitlines():
  if line.startswith('[网络]') or not re.search('[\u4e00-\u9fff]',line):continue
  line='；'.join(re.split('[,，;；]',line)[:3]).strip()
  if line:result.append(line[:140]+('…' if len(line)>140 else ''))
 return result[:3]

def main():
 rows={}
 with (ROOT.parent/'tmp/dictionary/ecdict.csv').open(encoding='utf-8-sig',newline='') as handle:
  for row in csv.DictReader(handle):rows.setdefault(row['word'].lower(),row)
 episodes=[json.loads(path.read_text(encoding='utf-8')) for path in sorted((ROOT/'dist/data/episodes').glob('*.json'))]
 tokens={word.replace('’',"'").lower() for episode in episodes for line in episode['dialogue'] for word in PATTERN.findall(line['en'])}
 # Explicit dictionary exchanges, not guessed suffixes.
 reverse={}
 for base,row in rows.items():
  for exchange in row['exchange'].split('/'):
   kind,_,forms=exchange.partition(':')
   if kind in ('p','d','i','3','s','r','t'):
    for form in forms.split(','):
     if form in tokens:reverse.setdefault(form,[]).append(base)
 def lookup(word):
  if word in CHARACTERS:return {'word':word,'meanings':CHARACTERS[word]}
  if word in COMMON:return {'word':word,'meanings':COMMON[word]}
  row=rows.get(word);defs=meanings(row['translation']) if row else []
  base=''
  if not defs or all(re.search('过去式|过去分词|现在分词|第三人称|复数',line) for line in defs):
   candidates=[]
   if row:
    for exchange in row['exchange'].split('/'):
     if exchange.startswith('0:'):candidates+=exchange[2:].split(',')
   candidates+=sorted(reverse.get(word,[]),key=lambda b:int(rows[b]['frq'] or rows[b]['bnc'] or 999999))
   for candidate in candidates:
    if candidate==word or candidate not in rows:continue
    found=meanings(rows[candidate]['translation'])
    if found:base=candidate;defs=found;break
  if not defs and word.endswith("'s"):
   entry=lookup(word[:-2])
   if entry:return {**entry,'word':word,'base':word[:-2]}
  if not defs and '-' in word:
   parts=word.split('-')
   if len(parts)<=4 and all(len(part)>1 for part in parts):
    entries=[lookup(part) for part in parts]
    if all(entries):
     return {'word':word,'kind':'compound','meanings':['复合词分解（不等同于整词释义）']+[f'{part}：{entry["meanings"][0][:50]}' for part,entry in zip(parts,entries)][:2]}
  if not defs:return None
  return {'word':word,'meanings':defs,**({'base':base} if base else {}),**({'phonetic':row['phonetic']} if row and row['phonetic'] else {})}
 shards={letter:{} for letter in 'abcdefghijklmnopqrstuvwxyz'};missing=[]
 for word in sorted(tokens):
  entry=lookup(word)
  if entry:shards[word[0]][word]=entry
  else:missing.append(word)
 target=ROOT/'dist/data/dictionary';target.mkdir(exist_ok=True)
 for letter,data in shards.items():(target/f'{letter}.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
 (ROOT/'work/dictionary-coverage.json').write_text(json.dumps({'tokens':len(tokens),'covered':len(tokens)-len(missing),'missing':missing},ensure_ascii=False,indent=2),encoding='utf-8')
 print(f'Dictionary: {len(tokens)-len(missing)}/{len(tokens)} word forms')

if __name__=='__main__':main()
