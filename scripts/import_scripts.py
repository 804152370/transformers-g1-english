"""Import 16 dialogue PDFs, OCR the unreliable scan text layers, keep source provenance."""
from __future__ import annotations
import csv
import hashlib
import io
import json
import os
import re
import subprocess
import threading
import unicodedata
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from pypdf import PdfReader
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / 'output/Transformers_G1_English_Scripts/Season_1'
WORK = ROOT / 'work'
TESSERACT = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
PDF_LOCK = threading.Lock()
CHARACTERS = 'NARRATOR|OPTIMUS PRIME|PRIME|MEGATRON|STARSCREAM|SOUNDWAVE|WHEELJACK|BUMBLEBEE|IRONHIDE|CLIFFJUMPER|HOUND|MIRAGE|SIDESWIPE|SUNSTREAKER|PROWL|JAZZ|RATCHET|BRAWN|HUFFER|BLUESTREAK|TRAILBREAKER|GEARS|WINDCHARGER|THUNDERCRACKER|SKYWARP|RUMBLE|FRENZY|REFLECTOR|RAVAGE|LASERBEAK|SKYFIRE|JETFIRE|GRIMLOCK|SLAG|SLUDGE|SNARL|SWOOP|BOMBSHELL|SHRAPNEL|KICKBACK|SPIKE|SPARKPLUG|CHIP CHASE|CHIP|CARLY|HAUSER|DR. ARKEVILLE|ARKEVILLE|DR. HARDING|DR. ALCazar|TORQ III|TELTRAN I|TELETRAAN I|TELETRAN I|TELETRAAN ONE|FACTORY WORKER|WORKER|SCIENTIST|SCIENTISTS|TEENAGE BOY|BOY|GIRL|MAN|WOMAN|DRIVER|PILOT|CAPTAIN|POLICEMAN|POLICE|REPORTER|ANNOUNCER|PRESIDENT|GENERAL|OFFICER|GUARD|SOLDIER|COMPUTER|ALL'.split('|')
SPEAKER = re.compile(r'^(' + '|'.join(re.escape(v) for v in sorted(CHARACTERS, key=len, reverse=True)) + r')(?::|\s|$)\s*(.*)$')
HEADER = re.compile(r'^(?:TRANSFORMERS(?: DIALOGUE.*)?|DIALOGUE (?:SCRIPT|TRANSCRIPTION)|MP\s*[#:]?\s*\d+.*|(?:PAGE\s*)?\d+[A-Z]?|CONTINUED[:.)]?|\(?CONT[\'’]?D\)?|ACT\s+(?:[IVX]+|\d+)|END OF.*|FADE (?:IN|OUT).*|SCENE.*|APRIL.*|MAY.*|JUNE.*)$', re.I)
NAMES = {'PRIME':'OPTIMUS PRIME','OPTIMUS':'OPTIMUS PRIME','CHIP':'CHIP CHASE','TELTRAN I':'TELETRAAN I','TELETRAN I':'TELETRAAN I','TELETRAAN ONE':'TELETRAAN I','CLIFEJUMPER':'CLIFFJUMPER','TRONHIDE':'IRONHIDE'}
NAMES.update({alias:proper for proper,aliases in {
    'JAZZ':['JAZZZ','JAZ2ZZ'], 'BLUESTREAK':['BLUE STREAK'], 'SOUNDWAVE':['SOUND WAVE'],
    'MEGATRON':['MEGARTON','MEAGTRON','MEGA TRON'], 'SKYWARP':['SK YWARP','SKY WRAP','SKYWRAP','SKY WARP'],
    'SIDESWIPE':['SIDESWI PE','SIDEWIPE','SIDESWIPER'], 'REFLECTOR':['REPLECTOR'],
    'RATCHET':['RATCHETT'], 'CLIFFJUMPER':['CLIFFIJUMPER','C. JUMPER'],
    'LASERBEAK':['LASERBREAK','LAZERBEAK','LASEERBEAK'], 'SHRAPNEL':['SHRAPENL','SHARPNEL'],
    'IRONHIDE':['ITRONHIDE','IROHNIDE'], 'SLUDGE':['SLUGE'], 'WHEELJACK':['WHEEL JACK'],
    'SPARKPLUG':['SPARKPLGUG'], 'SHOCKWAVE':['SKOCKWAVE'], 'MIRAGE':['MIRAGAE'],
    'BUMBLEBEE':['BUMBLEEBEE'], 'TELETRAAN I':['TELETRON I'],
}.items() for alias in aliases})
NAMES.update({"JAZZZ'S VOICE":"JAZZ'S VOICE",'DECEPT.':'DECEPTICON'})
SPEAKER = re.compile(r'^(' + '|'.join(re.escape(v) for v in sorted(set(CHARACTERS) | set(NAMES) | {"JAZZZ'S VOICE","JAZZ'S VOICE","PRIME'S VOICE","SPIKE'S VOICE","RAVAGE'S VOICE",'DECEPTICONS','AUTOBOTS','SHOCKWAVE','FOREMAN','SCRAPPER','HOOK','SCAVENGER','DEVASTATOR','MIXMASTER'},key=len,reverse=True)) + r')(?::|\s|$)\s*(.*)$')

def clean(value):
    value = unicodedata.normalize('NFKC', value).replace('\u00ad','').replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
    return re.sub(r'\s+', ' ', value).strip()

def page_text(job):
    number, page_index, page, source = job
    cache = WORK / 'ocr-v2' / f'{number:02}-{page_index+1:03}.txt'
    if cache.exists(): return page_index, cache.read_text(encoding='utf-8')
    if number in (1, 2, 3, 6):
        text = page.extract_text() or ''
    else:
        # These PDFs contain individual scanned strips, not one page bitmap.
        # Render the complete page before OCR so no dialogue strip is omitted.
        image_dir = WORK / 'rendered'; image_dir.mkdir(exist_ok=True)
        prefix = image_dir / f'{number:02}-{page_index+1:03}'
        image_file = prefix.with_suffix('.png')
        if not image_file.exists():
            subprocess.run(['pdftoppm', '-f', str(page_index+1), '-l', str(page_index+1), '-scale-to', '2000', '-png', '-singlefile', str(source), str(prefix)], capture_output=True, check=True, timeout=90)
        env = {**os.environ, 'OMP_THREAD_LIMIT':'1'}
        result = subprocess.run([TESSERACT, str(image_file), 'stdout', '-l', 'eng', '--psm', '6', '-c', 'preserve_interword_spaces=1'], capture_output=True, check=True, env=env, timeout=90)
        text = result.stdout.decode('utf-8').replace('\x0c','')
    cache.parent.mkdir(parents=True, exist_ok=True)
    cache.write_text(text, encoding='utf-8')
    return page_index, text

def parse(pages, number):
    turns = []
    speaker = None
    current = None
    for page_number, text in enumerate(pages, 1):
        for raw in text.splitlines():
            raw = re.sub(r'^\s*\d{1,4}[A-Z]?\s+', '', raw)
            line = clean(raw)
            if not line or HEADER.fullmatch(line) or re.match(r'^\d{3,4}[-/]\d+.*(?:PAGE|PG)\s*\d+',line): continue
            # The first 3 PDFs have a typeset cover; scanned covers similarly
            # contain no speaker labels and are ignored until dialogue begins.
            match = re.match(r"^([A-Z][A-Z0-9 .#'’-]{1,36}?)(?::\s*|\s{2,})(\S.*)?$", raw.strip())
            if not match:
                # Original scripts also have line numbers and less frequent
                # named roles. Preserve those names, rather than merging their
                # speech into the previous character's paragraph.
                match = SPEAKER.match(line)
            if match:
                who, fragment = match.groups()
                who = clean(who)
                if len(who)<2 or HEADER.fullmatch(who) or re.fullmatch(r'ACT (?:ONE|TWO|THREE|FOUR|FIVE)',who):continue
                fragment = fragment or ''
                speaker = NAMES.get(who, who)
                current = {'speaker':speaker,'text':fragment,'page':page_number, 'sourceSpeaker':who}
                turns.append(current)
            elif current is not None:
                if line.isupper() and len(line) < 110 and not any(c in line for c in '.!?'):
                    continue  # stage/action heading rather than spoken words
                current['text'] = clean(current['text'] + ' ' + line)
    lines = []
    for turn in turns:
        text = clean(turn['text'])
        if not text or not re.search('[A-Za-z]',text): continue
        # Keep a speaking turn intact: punctuation-heavy performance directions
        # and ellipses are not reliable automatic sentence boundaries.
        lines.append({'id':f's1e{number:02}-{len(lines)+1:04}', 'speaker':turn['speaker'], 'en':text, 'page':turn['page'], **({'sourceSpeaker':turn['sourceSpeaker']} if turn['speaker']!=turn['sourceSpeaker'] else {})})
    return lines

def main():
    WORK.mkdir(exist_ok=True)
    output = ROOT / 'dist/data/episodes'; output.mkdir(parents=True, exist_ok=True)
    catalog = []
    for source in sorted(SOURCE.glob('*Dialogue script.pdf')):
        number = int(source.name[:2]); reader = PdfReader(source)
        pages = [''] * len(reader.pages)
        with ThreadPoolExecutor(max_workers=4) as pool:
            futures = [pool.submit(page_text, (number, index, page, source)) for index, page in enumerate(reader.pages)]
            for future in as_completed(futures):
                index, text = future.result(); pages[index] = text
        lines = parse(pages, number)
        if len(lines) < 35: raise RuntimeError(f'Insufficient dialogue in episode {number}: {len(lines)}')
        title = source.name[3:].split(' - Dialogue')[0]
        title = re.sub(r' \(Mini-Series.*?\)', '', title).replace(' (The Heavy Metal War)','')
        entry = {'id':f's1e{number:02}', 'number':number, 'title':title, 'lines':len(lines), 'pages':len(pages), 'file':f'data/episodes/s1e{number:02}.json'}
        sources = [{'filename':p.name, 'bytes':p.stat().st_size, 'sha256':hashlib.sha256(p.read_bytes()).hexdigest(), 'role':'dialogue' if 'Dialogue' in p.name else 'full-script-reference'} for p in sorted(SOURCE.glob(f'{number:02} *.pdf'))]
        episode = {**entry, 'source':source.name, 'sources':sources, 'extraction':'native-text' if number in (1,2,3,6) else 'tesseract-english', 'dialogue':lines}
        (output / f's1e{number:02}.json').write_text(json.dumps(episode, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
        catalog.append(entry)
        print(f'Episode {number:02}: {len(lines)} speaking turns, {len(pages)} pages', flush=True)
    assert len(catalog) == 16
    (ROOT / 'dist/data/catalog.json').write_text(json.dumps({'schemaVersion':1,'season':1,'episodes':catalog},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'Imported {sum(v["lines"] for v in catalog)} speaking turns',flush=True)

if __name__ == '__main__': main()
