"""Reproduce the verified LitBuy VIP static release without external downloads."""
from pathlib import Path
import hashlib, io, json, shutil, tarfile
ROOT = Path(__file__).resolve().parent
manifest = json.loads((ROOT / 'release' / 'release.json').read_text())
parts = []
for entry in manifest['parts']:
    content = (ROOT / 'release' / entry['name']).read_bytes()
    if len(content) != entry['size'] or hashlib.sha256(content).hexdigest() != entry['sha256']:
        raise SystemExit('Release part checksum mismatch: ' + entry['name'])
    parts.append(content)
archive = b''.join(parts)
if len(archive) != manifest['bytes'] or hashlib.sha256(archive).hexdigest() != manifest['sha256']:
    raise SystemExit('Release archive checksum mismatch')
out = ROOT / 'dist'
stage = ROOT / '.release-stage'
if stage.exists():
    shutil.rmtree(stage)
stage.mkdir()
with tarfile.open(fileobj=io.BytesIO(archive), mode='r:gz') as bundle:
    for member in bundle:
        target = stage / member.name
        if not member.isfile() or not target.resolve().is_relative_to(stage.resolve()):
            raise SystemExit('Unexpected release member: ' + member.name)
        target.parent.mkdir(parents=True, exist_ok=True)
        with bundle.extractfile(member) as source:
            target.write_bytes(source.read())
if sum(path.is_file() for path in stage.rglob('*')) != manifest['files']:
    raise SystemExit('Unexpected extracted file count')
catalog = json.loads((stage / 'catalog.json').read_text())
if len(catalog) != manifest['products']:
    raise SystemExit('Unexpected catalog count')
for name in ['index.html','app.js','faq/index.html','guide/index.html','sitemap.xml','robots.txt','119fb29ea6f206f0ebde650e9eaed4e6.txt']:
    if not (stage / name).is_file():
        raise SystemExit('Missing production file: ' + name)
overrides = ROOT / 'overrides'
if (overrides / 'manifest.json').is_file():
    patch_manifest = json.loads((overrides / 'manifest.json').read_text())
    for entry in patch_manifest['files']:
        source = overrides / entry['path']
        target = stage / entry['path']
        if not source.resolve().is_relative_to(overrides.resolve()) or not target.resolve().is_relative_to(stage.resolve()):
            raise SystemExit('Invalid override path')
        content = source.read_bytes()
        if hashlib.sha256(content).hexdigest() != entry['sha256']:
            raise SystemExit('Override checksum mismatch: ' + entry['path'])
        if not target.is_file():
            raise SystemExit('Override target missing: ' + entry['path'])
        target.write_bytes(content)
    print('Verified overrides: ' + ', '.join(entry['path'] for entry in patch_manifest['files']))
app_version = hashlib.sha256((stage / 'app.js').read_bytes()).hexdigest()[:12]
for page in stage.rglob('*.html'):
    text = page.read_text()
    updated = text.replace('src="/app.js"', 'src="/app.js?v=' + app_version + '"')
    if updated != text:
        page.write_text(updated)
print('Versioned application script: ' + app_version)
if out.exists():
    shutil.rmtree(out)
stage.rename(out)
print(f"Verified release: {len(catalog)} products; {manifest['files']} files; {manifest['sha256']}")
