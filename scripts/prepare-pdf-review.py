"""Read-only source inventory and local review copies. Never rewrites site data."""
from pathlib import Path
import json
import subprocess
from pypdf import PdfReader
root=Path(__file__).resolve().parents[1]
sources=root.parent/'output/Transformers_G1_English_Scripts/Season_1'
target=root/'work/pdf-review'
target.mkdir(parents=True,exist_ok=True)
inventory=[]
for file in sorted(sources.glob('*Dialogue script.pdf')):
    number=int(file.name[:2]);pdf=PdfReader(file)
    site=json.loads((root/f'dist/data/episodes/s1e{number:02}.json').read_text(encoding='utf-8'))
    pages=[]
    for p in range(1,len(pdf.pages)+1):
        current=[line for line in site['dialogue'] if line['page']==p]
        cache=root/f'work/ocr-v2/{number:02}-{p:03}.txt'
        text=cache.read_text(encoding='utf-8') if cache.exists() else pdf.pages[p-1].extract_text()
        parts=[f'===== EPISODE {number:02} / PDF PAGE {p} =====', 'SOURCE TEXT (not visual proof)',text,'WEB TURNS STARTING ON THIS PAGE']
        parts += [f'{line["id"]} [{line["speaker"]}] {line["en"]}' for line in current]
        (target/f'{number:02}-{p:03}.txt').write_text('\n'.join(parts)+'\n',encoding='utf-8')
        pages.append({'page':p,'sourceTextChars':len(text),'turns':len(current)})
    inventory.append({'episode':number,'file':str(file),'pages':pages,'lines':len(site['dialogue'])})
(target/'inventory.json').write_text(json.dumps(inventory,indent=2)+'\n',encoding='utf-8')
for number in (1,2,3):
    entry=inventory[number-1]
    out=target/f'{number:02}'
    out.mkdir(exist_ok=True)
    if not (out/'page-01.png').exists():
        subprocess.run(['pdftoppm','-scale-to','1900','-png',entry['file'],str(out/'page')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
print(json.dumps([{'episode':v['episode'],'pages':len(v['pages']),'turns':v['lines']} for v in inventory]))
