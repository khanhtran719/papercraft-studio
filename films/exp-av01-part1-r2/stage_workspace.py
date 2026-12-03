"""Copy exact existing runtime into authorized local media root; never render here."""
from pathlib import Path
import hashlib, json, shutil, subprocess, sys

def stage():
    here=Path(__file__).resolve().parent;root=here.parents[1]
    config=json.loads((here/'authorization.json').read_text());media=Path(config['media_directory'])
    from budget import remaining,bytes_used
    auth=json.loads(Path(config['record']).read_text())
    cost=auth['previous_render_seconds']+sum(json.loads(p.read_text()).get('seconds',0) for p in media.glob('preflight-*/report.json'))+30
    remaining(auth,cost,bytes_used(media))
    if shutil.disk_usage(media).free<1024**3:raise RuntimeError('less than 1 GiB free before staging')
    target=media/'workspace';target.mkdir(exist_ok=False)
    selected=[here.relative_to(root),Path('runtime'),Path('profiles/schemas'),Path('vendor/papercraft'),Path('examples/cho-trong-tren-chuyen/source/vendor/three')]
    hashes={}
    for relative in selected:
        for source in (root/relative).rglob('*'):
            if not source.is_file() or any(p in ('media','__pycache__','.DS_Store') for p in source.parts):continue
            name=source.relative_to(root);dest=target/name;dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(source,dest);hashes[str(name)]=hashlib.sha256(source.read_bytes()).hexdigest()
    shutil.copy2(config['record'],media/'execution-authorization.json')
    (media/'development-cost.json').write_text(json.dumps(dict(render_seconds=cost,scope='static development browser preflights including failed camera readiness, plus conservative 30s reserve for real mux fixtures; baseline tests not render'),indent=2))
    adapter=target/here.relative_to(root)/'production.py'
    for trial in ('mt1','mt2'):
        subprocess.run([sys.executable,str(adapter),'prepare','--trial',trial],cwd=target,check=True)
    (media/'workspace-binding.json').write_text(json.dumps(dict(source_root=str(root),render_root=str(target),files=hashes,preparation='Both entry wrappers, timelines and audio prepared before capture manifests'),indent=2))
    print(target)

if __name__=='__main__':stage()
