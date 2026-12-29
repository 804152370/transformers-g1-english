"""Find additional explicitly tagged frames in already downloaded gallery pages."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
from html import unescape
import json
from pathlib import Path
import re
import urllib.request
from urllib.parse import urljoin
root=Path(__file__).resolve().parents[1]
work=root/'work/portrait-candidates'
targets={'BLUESTREAK':'Bluestreak','MEGATRON':'Megatron','SKYWARP':'Skywarp','SCRAPPER':'Scrapper','SNARL':'Snarl','GEARS':'Gears','FRENZY':'Frenzy','REFLECTOR':'Reflector','DEVASTATOR':'Devastator','SUNSTREAKER':'Sunstreaker','SPIKE':'Spike Witwicky','SPARKPLUG':'Sparkplug Witwicky','CHIP CHASE':'Chip Chase','DR. ARKEVILLE':'Dr. Arkeville','LUISA':'Luisa','DR. ALCAZAR':'Alcazar','TELETRAAN I':'Teletraan I'}
manifest=json.loads((work/'manifest.json').read_text())
used={x['url'] for item in manifest for x in item.get('candidates',[])}
found={k:{} for k in targets}
for file in work.glob('download-*'):
    try:text=file.read_text(encoding='utf-8')
    except UnicodeDecodeError:continue
    if 'Show Gallery:' not in text:continue
    text=text[text.find('Show Gallery:'):]
    for li in re.findall(r'<li\b[^>]*class="ig-slideshow-item[^>]*>(.*?)</li>',text,re.S):
        tags=[unescape(t).strip() for t in re.findall(r'class="ig-tags-link"[^>]*>(.*?)</a>',li,re.S)]
        images=re.findall(r'<img\b[^>]*(?:data-src|src)="([^"]+)"',li)
        urls=[urljoin('https://www2.unicron.com/',unescape(u)) for u in images if '/images/' in u or 'igallery' in u]
        if not urls:continue
        for name,tag in targets.items():
            if tag.lower() not in [t.lower() for t in tags]:continue
            url=urls[0]
            if url not in used:found[name][url]={'url':url,'tags':tags}
jobs=[]
for name,items in found.items():
    options=sorted(items.values(),key=lambda x:len(x['tags']))
    for i,item in enumerate(options[:5]):
        jobs.append({**item,'name':name,'file':re.sub('[^a-z0-9]+','-',name.lower()).strip('-')+f'-extra{i}.jpg'})
def fetch(item):
    try:
        file=work/item['file']
        cache=work/('download-'+hashlib.sha256(item['url'].encode()).hexdigest())
        data=cache.read_bytes() if cache.exists() else urllib.request.urlopen(item['url'],timeout=15).read()
        assert len(data)<500000
        cache.write_bytes(data)
        file.write_bytes(data)
        item['bytes']=file.stat().st_size
        return item
    except Exception as e:return {'name':item['name'],'error':type(e).__name__}
with ThreadPoolExecutor(max_workers=4) as pool:result=list(pool.map(fetch,jobs))
(work/'extras.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps({'downloaded':sum('file'in x for x in result),'missing':[k for k,v in found.items() if not v]}))
