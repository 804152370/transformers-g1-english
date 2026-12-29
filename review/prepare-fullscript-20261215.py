from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess,os,sys
from pypdf import PdfReader
root=Path(__file__).resolve().parents[1]
src=root.parent/'output/Transformers_G1_English_Scripts/Season_1'
out=root/'work/fullscript-20261215';out.mkdir(exist_ok=True)
jobs=[]
for n in (range(7,17) if '--tails' in sys.argv else [int(a) for a in sys.argv[1:] if a.isdigit()] or [5,6]):
    pdf=next(src.glob(f'{n:02} *Full Script.pdf'))
    count=len(PdfReader(pdf).pages)
    pages=range(max(1,count-3),count+1) if '--tails' in sys.argv else range(1,count+1)
    for p in pages:jobs.append((n,p,pdf))
def run(job):
    n,p,pdf=job;stem=out/f'{n:02}-{p:03}';txt=stem.with_suffix('.txt');png=stem.with_suffix('.png')
    if txt.exists():return
    if not png.exists():subprocess.run(['pdftoppm','-f',str(p),'-l',str(p),'-scale-to','1900','-png','-singlefile',str(pdf),str(stem)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
    result=subprocess.run([r'C:\Program Files\Tesseract-OCR\tesseract.exe',str(png),'stdout','-l','eng','--psm','6'],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,env={**os.environ,'OMP_THREAD_LIMIT':'1'})
    txt.write_bytes(result.stdout)
with ThreadPoolExecutor(max_workers=3)as pool:list(pool.map(run,jobs))
print('Prepared full-script evidence pages:',len(jobs))
