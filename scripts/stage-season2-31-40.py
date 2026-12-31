"""Stage G1 dialogue scans for review. Run with Python 3 and Poppler installed.
Only writes under work/. Does not change catalog, published content or progress.
"""
from pathlib import Path
import sys
import hashlib
import json
import subprocess
import tempfile
from urllib.parse import parse_qs, urlsplit
from urllib.request import urlopen

root = Path(__file__).resolve().parents[1]
rows = json.loads((root / 'review/season2-31-40.json').read_text(encoding='utf8'))['episodes']
if [r['number'] for r in rows] != list(range(31, 41)):
    raise ValueError('Expected episodes 31 through 40 in order')
out = root / 'work' / 'season2-31-40'
out.mkdir(exist_ok=True, parents=True)
failed = []
review = out / 'review'
review.mkdir(exist_ok=True)
selected = set(map(int,sys.argv[1:])) or set(range(31,41))
if not selected <= set(range(31,41)):
    raise SystemExit('Invalid episode selection')
for row in rows:
    if row['number'] not in selected:
        continue
    n = row['number']
    try:
        if int(row['script']) != n - 1:
            raise ValueError('Unexpected script number')
        key = parse_qs(urlsplit(row['url']).query)['id'][0]
        if not key.replace('_','').replace('-','').isalnum():
            raise ValueError('Invalid file ID')
        dest = out / (str(n) + ' ' + row['title'] + ' - Dialogue script.pdf')
        with tempfile.TemporaryDirectory(dir=out) as folder:
            pdf = dest
            if not dest.exists():
                pdf = Path(folder) / 'scan.pdf'
                with urlopen('https://drive.usercontent.google.com/download?export=download&id=' + key, timeout=60) as response:
                    data = response.read(67108865)
                if not data.startswith(b'%PDF-') or len(data) > 67108864 or b'%%EOF' not in data[-4096:]:
                    raise ValueError('No complete PDF within 64 MiB. Check source link.')
                pdf.write_bytes(data)
            info = subprocess.check_output(['pdfinfo',str(pdf)],timeout=30)
            pages = int(next(line.split(b':')[1] for line in info.splitlines() if line.startswith(b'Pages:')))
            if pages < 1:
                raise ValueError('Empty PDF')
            digest = hashlib.sha256(pdf.read_bytes()).hexdigest()
            if pdf != dest:
                dest.hardlink_to(pdf)
            print(n, row['title'], pages, digest)
            if pages > 100:
                raise ValueError('Unexpected page count')
            texts = []
            for page in range(1, pages + 1):
                image = subprocess.check_output(['pdftoppm','-f',str(page),'-l',str(page),'-singlefile','-gray','-scale-to','2400',str(dest)],timeout=40)
                text = subprocess.run(['tesseract','stdin','stdout','-l','eng','--psm','6','-c','preserve_interword_spaces=1'],input=image,stdout=subprocess.PIPE,check=True,timeout=60).stdout.decode()
                texts.append(text)
                print('Page',page,'words',len(text.split()))
            if sum(len(t.split()) for t in texts) < 100:
                raise ValueError('Insufficient text')
            result = dict(row, sha256=digest, bytes=dest.stat().st_size, pages=texts)
            (review / f'{n}.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    except Exception as err:
        print(n, err)
        failed.append(n)
if failed:
    raise SystemExit('Not staged: ' + str(failed))
