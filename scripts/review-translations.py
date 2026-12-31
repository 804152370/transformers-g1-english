"""Prepare review candidates only. No website writes."""
from pathlib import Path
import csv, json, re, time, urllib.request, urllib.error, urllib.parse, io
from build_dictionary import PATTERN, meanings

root = Path(__file__).resolve().parents[1]
out = root/'work/candidates'
out.mkdir(exist_ok=True, parents=True)
def save(n,data):
    (out/f'{n}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
def read(p):
    return json.loads(p.read_text(encoding='utf8'))
drafts = {n:read(root/f'review/drafts/{n}.json') for n in range(31,41)}
known = set()
for p in (root/'dist/data/dictionary').glob('?.json'):
    known.update(read(p))
wanted = {w.lower().replace('’',"'") for rows in drafts.values() for row in rows for w in PATTERN.findall(row[2])} - known
words = {}
try:
    with urllib.request.urlopen('https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv',timeout=90) as stream:
        for entry in csv.DictReader(io.TextIOWrapper(stream,encoding='utf-8-sig',newline='')):
            w = entry['word'].lower()
            if w in wanted and w not in words:
                m = meanings(entry['translation'])
                if m:
                    words[w] = dict(word=w, meanings=m, phonetic=entry['phonetic'])
    print('New dictionary entries',len(words),'of',len(wanted))
    save('words',words)
except Exception as e:
    print('Dictionary lookup failed:',type(e).__name__)

def translate(lines):
    query = '\n'.join(f'⟦{i:06}⟧ {line}' for i,line in enumerate(lines))
    url = 'https://translate.googleapis.com/translate_a/single?' + urllib.parse.urlencode({'client':'gtx','sl':'en','tl':'zh-CN','dt':'t','q':query})
    time.sleep(0.65)
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}), timeout=35) as response:
        payload = json.load(response)
    s = ''.join(part[0] or '' for part in payload[0])
    matches = list(re.finditer(r'[⟦\[]\s*(\d{6})\s*[⟧\]]',s))
    if [int(m[1]) for m in matches] == list(range(len(lines))):
        vals = [s[m.end():matches[i+1].start() if i+1<len(lines) else None].strip() for i,m in enumerate(matches)]
        if all(vals):
            return vals
    if len(lines)==1:
        return ['']
    mid=len(lines)//2
    return translate(lines[:mid])+translate(lines[mid:])

for n,rows in drafts.items():
    data = {}
    for i in range(0,len(rows),12):
        batch = [r[2] for r in rows[i:i+12]]
        try:
            data.update(zip(batch,translate(batch)))
        except urllib.error.HTTPError as e:
            print('Translation service status',e.code)
            raise SystemExit(1)
        save(n,data)
    print('Review draft',n,len(data))
