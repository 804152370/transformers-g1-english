"""Public HTTPS byte checks; no account login, writes only the derived local report."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import sys
import urllib.request
import urllib.error

manifest = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
base = 'https://api.cassetteeeeee.top/g1-english/'
def request(url):
    for attempt in range(3):
        try:return urllib.request.urlopen(url,timeout=20)
        except urllib.error.HTTPError:raise
        except (urllib.error.URLError,TimeoutError):
            if attempt==2:raise
def asset(item):
    with request(base + item['path']) as response:
        body = response.read()
        assert response.status == 200
        assert len(body) == item['bytes'], item['path']
        assert hashlib.sha256(body).hexdigest() == item['sha256'], item['path']
        mime = response.headers.get_content_type()
        if item['path'].endswith('.js'):
            assert mime in ('application/javascript', 'text/javascript'), mime
        if item['path'].endswith('.json'):
            assert mime == 'application/json', mime
        if item['path'].endswith('.jpg'):
            assert mime == 'image/jpeg', mime
        return {'path':item['path'],'ok':True,'mime':mime}
with ThreadPoolExecutor(max_workers=2) as pool:
    results = list(pool.map(asset,manifest['files']))
for missing in ['missing.json', '.openai/hosting.json', '.git/config', 'data/episodes/nonexistent.json']:
    try:
        request(base + missing)
        raise AssertionError('Expected 404: ' + missing)
    except urllib.error.HTTPError as error:
        assert error.code == 404, (missing,error.code)
health = {}
for route in ['english/', 'reading/', 'rotor-lab/', 'api', 'english/api/health']:
    with request('https://api.cassetteeeeee.top/' + route) as response:
        body = response.read()
        assert response.status == 200, route
        health[route] = response.status
        if route.endswith('/health'):
            assert json.loads(body)['ok'] is True
with request(base.rstrip('/')) as response:
    assert response.url == base
report = {'url':base,'release':manifest['release'],'verifiedAssets':len(results),'allAssetsMatch':True,'missingAndHiddenPaths404':True,'slashRedirect':True,'otherSites':health,'files':results}
Path(sys.argv[2]).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k != 'files'}))
