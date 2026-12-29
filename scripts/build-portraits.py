"""Vendor selected source bytes unchanged. Framing is CSS, not a modified source image."""
import hashlib
import json
import re
from pathlib import Path
import shutil
import struct
root=Path(__file__).resolve().parents[1]
work=root/'work/portrait-candidates'
selection=json.loads((root/'deploy/portrait-selection.json').read_text())
manifest=json.loads((work/'manifest.json').read_text())
sources={c['file']:{**c,'page':item['page']} for item in manifest for c in item.get('candidates',[])}
sources.update({item['file']:{**item,'page':'https://www2.unicron.com/1984-transformers.html'} for item in json.loads((work/'extras.json').read_text()) if 'file' in item})
out=root/'dist/portraits'
out.mkdir(exist_ok=True)
def dimensions(data):
    if data[:8]==b'\x89PNG\r\n\x1a\n':return struct.unpack('>II',data[16:24])
    assert data[:2]==b'\xff\xd8'
    offset=2
    while offset<len(data):
        assert data[offset]==255
        while data[offset]==255:offset+=1
        marker=data[offset];offset+=1
        size=struct.unpack('>H',data[offset:offset+2])[0]
        if marker in (0xC0,0xC1,0xC2):
            h,w=struct.unpack('>HH',data[offset+3:offset+7]);return w,h
        offset+=size
    raise ValueError('No JPEG dimensions')
result={}
for key,item in selection.items():
    origin=work/item['file']
    data=origin.read_bytes()
    w,h=dimensions(data)
    x,y,size=item['crop']
    assert x>=0 and y>=0 and x+size<=w and y+size<=h,(key,w,h,item['crop'])
    digest=hashlib.sha256(data).hexdigest()
    filename=f'{key}-{digest[:10]}{origin.suffix}'
    shutil.copyfile(origin,out/filename)
    result[key]={'file':filename,'width':w,'height':h,'crop':item['crop'],'source':sources[item['file']]['url'],'sourcePage':sources[item['file']]['page'],'sha256':digest}
(root/'dist/portrait-sources.js').write_text('// Reviewed G1 capture identity + CSS framing; see portraits/CREDITS.txt.\nexport const portraitSources='+json.dumps(result,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
assert out.resolve()==(root/'dist/portraits').resolve()
retained={item['file'] for item in result.values()}
for old in out.iterdir():
    if re.fullmatch(r'[a-z0-9-]+-[a-f0-9]{10}\.(?:jpg|png)',old.name) and old.name not in retained:
        # Only this generator's superseded derived copies; original bytes remain in work/.
        old.unlink()
print(json.dumps({'portraits':len(result),'bytes':sum((out/v['file']).stat().st_size for v in result.values())}))
