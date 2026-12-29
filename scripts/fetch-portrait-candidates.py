"""Download small G1 screen captures with explicit character tags and provenance."""
from concurrent.futures import ThreadPoolExecutor
from html import unescape
import json
import hashlib
from pathlib import Path
import re
import urllib.request
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / 'work/portrait-candidates'
WORK.mkdir(parents=True, exist_ok=True)
def get(url):
    cache=WORK/('download-'+hashlib.sha256(url.encode()).hexdigest())
    if cache.exists():return cache.read_bytes()
    for attempt in range(3):
        try:
            data=urllib.request.urlopen(url,timeout=15).read()
            cache.write_bytes(data)
            return data
        except Exception:
            if attempt==2:raise
pages = {}
for year in (1984,1985):
    index = f'https://www2.unicron.com/{year}-transformers.html'
    text = get(index).decode()
    for _,href,name in re.findall(r'<a\b[^>]*href=([\'\"])(.*?)\1[^>]*>([^<]+)</a>',text):
        if '/generation-1/' in href or '/1985-g1/' in href:
            pages.setdefault(unescape(name.strip()).upper(),urljoin(index,href).replace('http://','https://'))
wanted = ['OPTIMUS PRIME','MEGATRON','BUMBLEBEE','STARSCREAM','SOUNDWAVE','WHEELJACK','JAZZ','SHOCKWAVE','IRONHIDE','RATCHET','PROWL','HOUND','CLIFFJUMPER','MIRAGE','SIDESWIPE','SUNSTREAKER','BRAWN','HUFFER','TRAILBREAKER','GEARS','BLUESTREAK','WINDCHARGER','JETFIRE','THUNDERCRACKER','SKYWARP','RUMBLE','FRENZY','REFLECTOR','LASERBEAK','RAVAGE','GRIMLOCK','SLAG','SLUDGE','SNARL','SWOOP','SHRAPNEL','BOMBSHELL','KICKBACK','SCRAPPER','SCAVENGER','HOOK','MIXMASTER','DEVASTATOR']
pages['DEVASTATOR']='https://www2.unicron.com/1985-transformers/1985-g1/1985-g1-constructicons/454-devastator.html'
def fetch(name):
    page=pages.get(name)
    if not page:
        page=next((v for k,v in pages.items() if name in k),None)
    if not page:return {'name':name,'missing':True}
    text=get(page).decode()
    text=text[text.find('Show Gallery:'):]
    candidates=[]
    for li in re.findall(r'<li\b[^>]*class="ig-slideshow-item[^>]*>(.*?)</li>',text,re.S):
        tags=[unescape(t).strip() for t in re.findall(r'class="ig-tags-link"[^>]*>(.*?)</a>',li,re.S)]
        # Single-character frames only; multi-character captures would misidentify speakers.
        expected='SKYFIRE' if name=='JETFIRE' else name
        if len(tags)!=1 or expected.lower().replace(' ','') not in tags[0].lower().replace(' ',''):continue
        images=re.findall(r'<img\b[^>]*(?:data-src|src)="([^"]+)"',li)
        for src in images:
            if '/images/' in src or 'igallery' in src:
                url=urljoin(page,unescape(src))
                if url not in candidates:candidates.append(url)
    result={'name':name,'page':page,'candidates':[]}
    for i,url in enumerate(candidates[:2]):
        data=get(url)
        if len(data)>500000:continue
        slug=name.lower().replace(' ','-')
        filename=f'{slug}-{i}.jpg'
        (WORK/filename).write_bytes(data)
        result['candidates'].append({'url':url,'file':filename,'bytes':len(data)})
    return result
def safe(name):
    try:return fetch(name)
    except Exception as error:return {'name':name,'error':type(error).__name__}
with ThreadPoolExecutor(max_workers=4) as pool:
    result=list(pool.map(safe,wanted))
(WORK/'manifest.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
