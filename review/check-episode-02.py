"""Fresh Episode 2 source extraction. Evidence only; does not rewrite site data."""
from pathlib import Path
from pypdf import PdfReader
import hashlib
import json
import re
import urllib.request

root = Path(__file__).resolve().parents[1]
source = next((root.parent / 'output/Transformers_G1_English_Scripts/Season_1').glob('02*Dialogue script.pdf'))
site_path = root / 'dist/data/episodes/s1e02.json'
translation_path = root / 'dist/data/translations/s1e02.json'
site = json.loads(site_path.read_text(encoding='utf-8'))
turns = []
for number, page in enumerate(PdfReader(source).pages, 1):
    if number == 1:
        continue
    text = page.extract_text()
    text = re.sub(r'^TRANSFORMERS DIALOGUE SCRIPT\s*\nDAY 2\s*\n', '', text)
    # The source label wraps while its dialogue starts on the label's first row.
    text = re.sub(r'ELECTRONIC\s+(Sherman Dam is the largest in the Western)\s*\nVOICE:', r'ELECTRONIC VOICE: \1', text)
    for row in text.splitlines():
        row = row.strip()
        if not row:
            continue
        match = re.match(r'^([A-Za-z][A-Za-z0-9 .#]*):\s*(.*)$', row)
        if match:
            turns.append({'speaker': match[1].upper(), 'en': match[2], 'page': number})
        elif turns:
            turns[-1]['en'] += ' ' + row
        else:
            raise ValueError((number, row))

def normalize(value):
    return re.sub(r'\s+', ' ', value.translate(str.maketrans({'’': "'", '‘': "'", '“': '"', '”': '"', '…': '...'}))).strip()

assert len(turns) == 192, len(turns)
# A recovered turn gets a new stable ID; no old ID is reassigned or renumbered.
ids = [f's1e02-{number:04d}' for number in range(1, 112)] + ['s1e02-0192'] + [f's1e02-{number:04d}' for number in range(112, 192)]
for turn, turn_id in zip(turns, ids):
    turn['id'] = turn_id
by_id = {turn['id']: turn for turn in site['dialogue']}
differences = [{'id': turn['id'], 'page': turn['page'], 'sourceEn': normalize(turn['en']), 'webEn': by_id.get(turn['id'], {}).get('en'), 'sourceSpeaker': turn['speaker'], 'webSpeaker': by_id.get(turn['id'], {}).get('speaker')} for turn in turns if normalize(turn['en']) != normalize(by_id.get(turn['id'], {}).get('en', ''))]
sha = lambda body: hashlib.sha256(body).hexdigest()
public = []
for file, group in [(site_path, 'episodes'), (translation_path, 'translations')]:
    url = f'https://api.cassetteeeeee.top/g1-english/data/{group}/s1e02.json'
    with urllib.request.urlopen(urllib.request.Request(url, headers={'Cache-Control': 'no-cache'}), timeout=25) as response:
        body = response.read()
        public.append({'url': url, 'status': response.status, 'sha256': sha(body), 'matchesLocal': body == file.read_bytes()})
evidence = {'scope':'Episode 2 only', 'method':'Fresh pypdf extraction, accepts source mixed-case speaker labels; explicitly joins the wrapped ELECTRONIC VOICE label; no website importer reused.', 'source':str(source), 'sourceSha256':sha(source.read_bytes()), 'sourcePages':10, 'sourceTurns':len(turns), 'oldWebTurns':len(site['dialogue']), 'sourcePageCounts':{str(p):sum(turn['page']==p for turn in turns) for p in range(1,11)}, 'boundaryDifferences':differences, 'publicChecks':public, 'turns':turns}
(root / 'review/episode-02-evidence.json').write_text(json.dumps(evidence, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(json.dumps({key:value for key,value in evidence.items() if key!='turns'},ensure_ascii=False,indent=2))
