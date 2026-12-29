"""Independent Episode 1 source check. Writes evidence only, never site files."""
from pathlib import Path
from pypdf import PdfReader
import hashlib
import json
import re
import urllib.request

root = Path(__file__).resolve().parents[1]
sources = root.parent / 'output/Transformers_G1_English_Scripts/Season_1'
source = next(sources.glob('01*Dialogue script.pdf'))
episode_path = root / 'dist/data/episodes/s1e01.json'
translation_path = root / 'dist/data/translations/s1e01.json'
site = json.loads(episode_path.read_text(encoding='utf-8'))
sha = lambda data: hashlib.sha256(data).hexdigest()
turns = []
for page_number, page in enumerate(PdfReader(source).pages, 1):
    if page_number == 1:
        continue
    text = page.extract_text()
    text = re.sub(r'^TRANSFORMERS DIALOGUE SCRIPT\s*\nMP#4023\s*\n', '', text)
    text = re.sub(r'DECEPT\.\s+(Autobots!\s*Stop them!)\s*\nLEADER:', r'DECEPT.LEADER: \1', text)
    for row in text.splitlines():
        row = row.strip()
        if not row or row == 'ADLIB FIGHTING':
            continue
        label = re.match(r'^([A-Z][A-Z0-9 .#]*):\s*(.*)$', row)
        if label:
            turns.append({'sourceSpeaker': label[1], 'en': label[2], 'page': page_number})
        else:
            if not turns:
                raise ValueError(('Unexpected leading source text', page_number, row))
            turns[-1]['en'] += ' ' + row

def normalize(text):
    return re.sub(r'\s+', ' ', text.translate(str.maketrans({'’': "'", '‘': "'", '“': '"', '”': '"', '…': '...'}))).strip()

differences = []
for index, (original, web) in enumerate(zip(turns, site['dialogue']), 1):
    if normalize(original['en']) != normalize(web['en']):
        differences.append({'index': index, 'source': original, 'web': web})
assert len(turns) == len(site['dialogue']) == 181
assert len({turn['id'] for turn in site['dialogue']}) == 181
assert [x['id'] for x in site['dialogue']] == [f's1e01-{i:04d}' for i in range(1, 182)]
speaker_changes = [{'index': i, 'source': original['sourceSpeaker'], 'web': web['speaker'], 'sourceSpeakerOnWeb': web.get('sourceSpeaker')} for i, (original, web) in enumerate(zip(turns, site['dialogue']), 1) if original['sourceSpeaker'] != web['speaker']]
evidence = {
    'method': 'Fresh pypdf extraction; line-start speaker parser independent of the site importer; manually handles wrapped DECEPT. LEADER and non-spoken ADLIB FIGHTING; quote/ellipsis/whitespace normalization only.',
    'sourceSha256': sha(source.read_bytes()),
    'sourceTurnCount': len(turns),
    'webTurnCount': len(site['dialogue']),
    'englishDifferences': differences,
    'speakerDifferences': speaker_changes,
    'pageStartCounts': {str(p): sum(x['page'] == p for x in turns) for p in range(1, 10)},
    'uniqueOrderedIds': True,
    'publicChecks': [],
}
for path, relative in [(episode_path, 'episodes'), (translation_path, 'translations')]:
    url = f'https://api.cassetteeeeee.top/g1-english/data/{relative}/s1e01.json'
    try:
        request = urllib.request.Request(url, headers={'Cache-Control': 'no-cache'})
        with urllib.request.urlopen(request, timeout=25) as response:
            body = response.read()
            evidence['publicChecks'].append({'url': url, 'status': response.status, 'sha256': sha(body), 'matchesLocal': body == path.read_bytes()})
    except Exception as error:
        evidence['publicChecks'].append({'url': url, 'error': str(error)})
(root / 'review/episode-01-evidence-v2.json').write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(evidence, ensure_ascii=False, indent=2))
