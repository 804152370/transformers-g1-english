"""Guarded static release update. No nginx edits, reloads, services or profile writes."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tarfile
stamp,archive_name,expected_hash,expected_previous=sys.argv[1:]
assert os.geteuid()==0 and re.fullmatch(r'\d{8}T\d{6}Z',stamp)
base=Path('/srv/g1-english')
current=base/'current'
previous=current.resolve(strict=True)
assert str(previous)==expected_previous
assert previous.parent==base/'releases'
release=base/'releases'/stamp
assert not release.exists()
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
assert sha(archive_name)==expected_hash
config=Path('/etc/nginx/sites-available/sub2api-domain')
config_hash=sha(config)
protected=[Path('/srv/learn-english/current'),Path('/srv/learn-english/api/current')]
protected_releases=[str(p.resolve()) for p in protected]
api_hash=sha(protected[1]/'profile_server.py')
with tarfile.open(archive_name,'r:gz') as package:
    members=package.getmembers()
    assert len(members)<500
    for member in members:
        p=Path(member.name)
        assert not p.is_absolute() and p.parts
        assert all(not part.startswith('.') for part in p.parts)
        assert member.isfile() or member.isdir()
    assert any(m.name=='index.html' for m in members)
    release.mkdir()
    package.extractall(release,members=members,filter='data')
for p in [release,*release.rglob('*')]:p.chmod(0o755 if p.is_dir() else 0o644)
# Revalidate the predecessor immediately before the atomic pointer replacement.
assert current.resolve()==previous
pending=base/('current-'+stamp)
assert not pending.exists() and not pending.is_symlink()
pending.symlink_to(release,target_is_directory=True)
os.replace(pending,current)
try:
    url='https://api.cassetteeeeee.top/g1-english/'
    for name in ['index.html','app.js','core.js','characters.js','portraits.js','portrait-sources.js','g1-theme.css']:
        body=subprocess.check_output(['curl','-fsS','--max-time','15','--resolve','api.cassetteeeeee.top:443:127.0.0.1',url+name])
        assert hashlib.sha256(body).hexdigest()==sha(release/name),name
    assert sha(config)==config_hash
    assert protected_releases==[str(p.resolve()) for p in protected]
    assert sha(protected[1]/'profile_server.py')==api_hash
except BaseException:
    pending.symlink_to(previous,target_is_directory=True)
    os.replace(pending,current)
    raise
backup=base/'backups'/stamp
backup.mkdir()
audit={'url':url,'release':str(release),'previous':str(previous),'archiveSha256':expected_hash,'unchangedNginxSha256':config_hash,'protectedReleases':protected_releases,'apiSha256':api_hash}
(backup/'deployment.json').write_text(json.dumps(audit,indent=2)+'\n')
print(json.dumps(audit))
