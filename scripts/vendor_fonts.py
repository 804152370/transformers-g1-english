"""Vendor the Latin OFL webfonts so mobile readers do not depend on Google fonts."""
import hashlib
import re
import urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'dist/fonts'
root.mkdir(exist_ok=True)
url='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap'
request=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'})
css=urllib.request.urlopen(request,timeout=25).read().decode()
faces=re.findall(r'/\* latin \*/\s*(@font-face\s*\{.*?\})',css,re.S)
assert faces, 'Latin font blocks not found'
downloaded={};output=[]
for face in faces:
 address=re.search(r'url\((https://[^)]+)\)',face).group(1)
 if address not in downloaded:
  data=urllib.request.urlopen(address,timeout=25).read()
  name=hashlib.sha256(data).hexdigest()[:16]+'.woff2'
  (root/name).write_bytes(data);downloaded[address]=name
 output.append(face.replace(address,'./'+downloaded[address]))
(root/'fonts.css').write_text('\n'.join(output)+'\n',encoding='utf-8')
for family in ('barlowcondensed','dmsans','ibmplexmono'):
 data=urllib.request.urlopen(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{family}/OFL.txt',timeout=25).read()
 (root/f'{family}-OFL.txt').write_bytes(data)
print(f'Vendored {len(downloaded)} Latin font files with OFL licenses')
