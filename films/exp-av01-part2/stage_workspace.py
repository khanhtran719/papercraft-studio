"""Copy exact existing runtime into authorized local media root; never render here."""
from pathlib import Path
import hashlib, json, shutil, subprocess, sys

def stage():
    here=Path(__file__).resolve().parent;root=here.parents[1]
    config=json.loads((here/'authorization.json').read_text());media=Path(config['media_directory'])
    from budget import remaining,bytes_used
    auth=json.loads(Path(config['record']).read_text())
    cost=auth['previous_render_seconds']
    remaining(auth,cost,bytes_used(media))
    if shutil.disk_usage(media).free<3*1024**3:raise RuntimeError('less than 3 GiB free (1 GiB task + 2 GiB reserve) before staging')
    target=media/'workspace';target.mkdir(exist_ok=False)
    selected=[here.relative_to(root),Path('runtime'),Path('profiles/schemas'),Path('vendor/papercraft'),Path('examples/cho-trong-tren-chuyen/source/vendor/three')]
    hashes={}
    for relative in selected:
        for source in (root/relative).rglob('*'):
            if not source.is_file() or any(p in ('media','__pycache__','.DS_Store') for p in source.parts):continue
            name=source.relative_to(root);dest=target/name;dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(source,dest);hashes[str(name)]=hashlib.sha256(source.read_bytes()).hexdigest()
    if json.loads((media/'execution-authorization.json').read_text())!=auth:raise ValueError('authorization drift')
    (media/'development-cost.json').write_text(json.dumps(dict(render_seconds=cost,scope='Initial Part 2 staging; numeric/browser precheck accounted by operation ledger'),indent=2))
    adapter=target/here.relative_to(root)/'production.py'
    for trial in ('pilot',):
        subprocess.run([sys.executable,str(adapter),'prepare','--trial',trial],cwd=target,check=True)
    (media/'workspace-binding.json').write_text(json.dumps(dict(source_root=str(root),render_root=str(target),files=hashes,preparation='Pilot entry, timeline and audio prepared before capture manifests'),indent=2))
    print(target)

if __name__=='__main__':stage()
