"""First install only. Run as root with pinned config/archive hashes, never touch profiles."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import time

stamp, archive_name, archive_hash, config_hash, snippet_name = sys.argv[1:]
assert re.fullmatch(r'\d{8}T\d{6}Z', stamp)
assert re.fullmatch(r'[a-f0-9]{64}', archive_hash)
assert re.fullmatch(r'[a-f0-9]{64}', config_hash)
assert os.geteuid() == 0
base = Path('/srv/g1-english')
config = Path('/etc/nginx/sites-available/sub2api-domain')
snippet = Path('/etc/nginx/snippets/g1-english.conf')
archive = Path(archive_name)
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert not snippet.exists(), 'Refuses an existing active deployment snippet'
assert sha(config) == config_hash, 'Nginx configuration changed; inspect before retry'
assert sha(archive) == archive_hash, 'Archive hash mismatch'
old = config.read_bytes()
anchor = b'    include /etc/nginx/snippets/reading-prefix.conf;\n'
assert old.count(anchor) == 1
new = old.replace(anchor, anchor + b'    include /etc/nginx/snippets/g1-english.conf;\n')
protected = [Path('/srv/learn-english/current'), Path('/srv/learn-english/api/current')]
before = [str(p.resolve(strict=True)) for p in protected]
api_hash = sha(protected[1] / 'profile_server.py')
release = base / 'releases' / stamp
backup = base / 'backups' / stamp
with tarfile.open(archive, 'r:gz') as package:
    members = package.getmembers()
    assert len(members) < 300
    for member in members:
        parts = Path(member.name).parts
        assert parts and not Path(member.name).is_absolute()
        assert all(p not in ('..', '.') and not p.startswith('.') for p in parts)
        assert member.isfile() or member.isdir(), 'No links or devices allowed'
    assert any(m.name == 'index.html' for m in members)
    if base.exists():
        # Resume only this exact, verified release after an automatic config rollback.
        assert release.is_dir() and backup.is_dir()
        assert sha(backup / 'sub2api-domain.before.conf') == config_hash
        assert (base / 'current').resolve() == release
        assert (base / 'web-root/g1-english').resolve() == release
        for member in members:
            if member.isfile():
                assert sha(release / member.name) == hashlib.sha256(package.extractfile(member).read()).hexdigest()
    else:
        release.mkdir(parents=True)
        package.extractall(release, members=members, filter='data')
for p in [release, *release.rglob('*')]:
    p.chmod(0o755 if p.is_dir() else 0o644)
backup.mkdir(parents=True, exist_ok=True)
if not (backup / 'sub2api-domain.before.conf').exists():
    shutil.copy2(config, backup / 'sub2api-domain.before.conf')
assert sha(backup / 'sub2api-domain.before.conf') == config_hash
if not (base / 'current').exists():
    (base / 'current').symlink_to(release, target_is_directory=True)
(base / 'web-root').mkdir(exist_ok=True)
if not (base / 'web-root/g1-english').exists():
    (base / 'web-root/g1-english').symlink_to(base / 'current', target_is_directory=True)
shutil.copyfile(snippet_name, snippet)
snippet.chmod(0o644)
changed = False
try:
    assert sha(config) == config_hash
    config.write_bytes(new)
    changed = True
    subprocess.run(['nginx','-t'],check=True)
    subprocess.run(['systemctl','reload','nginx'],check=True)
    url = 'https://api.cassetteeeeee.top/g1-english/'
    # Reload is graceful/asynchronous: old workers may still serve the first request.
    for attempt in range(10):
        body = subprocess.check_output(['curl','-fsS','--max-time','10','--resolve','api.cassetteeeeee.top:443:127.0.0.1',url])
        if hashlib.sha256(body).hexdigest() == sha(release / 'index.html'):
            break
        time.sleep(0.5)
    else:
        raise RuntimeError('New route did not become active; rolling back')
    assert before == [str(p.resolve(strict=True)) for p in protected]
    assert api_hash == sha(protected[1] / 'profile_server.py')
    subprocess.run(['curl','-fsS','--max-time','10','http://127.0.0.1:3001/api/health'],check=True)
except BaseException:
    if changed:
        config.write_bytes(old)
    snippet.unlink(missing_ok=True)
    subprocess.run(['nginx','-t'],check=True)
    subprocess.run(['systemctl','reload','nginx'],check=True)
    raise
audit = {'url':url,'release':str(release),'archiveSha256':archive_hash,'configBeforeSha256':config_hash,'configAfterSha256':sha(config),'configBackup':str(backup / 'sub2api-domain.before.conf'),'protectedReleases':before,'apiSha256':api_hash}
(backup / 'deployment.json').write_text(json.dumps(audit,indent=2)+'\n')
print('\n'+json.dumps(audit))
