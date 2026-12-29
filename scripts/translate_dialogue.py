"""Prepare cached machine reference translations; never needed by the live reader.

Uses a public web translation endpoint best-effort, not a supported Cloud API.
Never bypass quotas or authentication. Stop/retry normally on service errors.
Source text is public television dialogue, no account or personal information.
"""
from __future__ import annotations
import hashlib
import json
import re
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'work/translations'; CACHE.mkdir(parents=True, exist_ok=True)
OUT = ROOT / 'dist/data/translations'; OUT.mkdir(parents=True, exist_ok=True)

def key(text): return hashlib.sha256(text.encode()).hexdigest()

def request_batch(batch):
    query = '\n'.join(f'⟦{index:06}⟧ {item["en"]}' for index,item in enumerate(batch))
    url = 'https://translate.googleapis.com/translate_a/single?' + urllib.parse.urlencode({'client':'gtx','sl':'en','tl':'zh-CN','dt':'t','q':query})
    error = None
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
            with urllib.request.urlopen(request, timeout=35) as response:
                payload = json.load(response)
            combined = ''.join(segment[0] or '' for segment in payload[0])
            matches = list(re.finditer(r'[⟦\[]\s*(\d{6})\s*[⟧\]]', combined))
            if [int(m.group(1)) for m in matches] != list(range(len(batch))):
                raise ValueError('Translation batch markers did not align')
            translations = [combined[m.end():matches[i+1].start() if i+1<len(matches) else len(combined)].strip() for i,m in enumerate(matches)]
            if not all(re.search('[\u4e00-\u9fff]', text) for text in translations):
                if len(batch) > 1: raise ValueError('A reference contains no Chinese')
                # Interjections/names may legitimately remain unchanged.
            for item, text in zip(batch, translations):
                data = {'en':item['en'], 'zh':text, 'kind':'machine-reference'}
                (CACHE / f'{key(item["en"])}.json').write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8')
            return
        except Exception as caught:
            error = caught
            time.sleep(2 * (attempt+1))
    if len(batch) > 1:
        midpoint = len(batch)//2
        request_batch(batch[:midpoint]); request_batch(batch[midpoint:]); return
    raise RuntimeError(f'Translation unavailable for cached text hash {key(batch[0]["en"])}: {type(error).__name__}')

def translate_episode(path):
    episode = json.loads(path.read_text(encoding='utf-8'))
    unique = {key(line['en']):line for line in episode['dialogue']}
    missing = [line for digest,line in unique.items() if not (CACHE / f'{digest}.json').exists()]
    batches=[]; batch=[]; length=0
    for line in missing:
        if batch and (length+len(line['en'])>1800 or len(batch)>=12): batches.append(batch); batch=[]; length=0
        batch.append(line); length+=len(line['en'])+15
    if batch:batches.append(batch)
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(request_batch,batches))
    translations={line['id']:json.loads((CACHE / f'{key(line["en"])}.json').read_text(encoding='utf-8'))['zh'] for line in episode['dialogue']}
    (OUT / path.name).write_text(json.dumps({'episode':episode['id'],'kind':'machine-reference','lines':translations},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'Translated {episode["id"]}: {len(translations)} reference translations',flush=True)

def main():
    done=set()
    while len(done)<16:
        for path in sorted((ROOT / 'dist/data/episodes').glob('s1e*.json')):
            if path.name not in done:
                translate_episode(path); done.add(path.name)
        if len(done)<16: time.sleep(3)

if __name__=='__main__':main()
