"""Task-local launch ledger; failed starts consume the one permitted trial slot."""
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
import fcntl, json, os, signal, threading, time

def save_new(path, value):
    with Path(path).open('x') as stream:
        json.dump(value, stream, indent=2);stream.flush();os.fsync(stream.fileno())

def bytes_used(root):
    return sum(p.stat().st_size for p in Path(root).rglob('*') if p.is_file())

def remaining(auth, used_seconds, used_bytes, now=None):
    now=now or datetime.now(timezone.utc)
    deadline=datetime.fromisoformat(auth['clock']['deadline_utc'])
    if used_bytes>=auth['caps']['media_bytes']-64*1024*1024:
        raise RuntimeError('media cap safety margin reached')
    seconds=min((deadline-now).total_seconds(),auth['caps']['render_wall_minutes']*60-used_seconds)
    if seconds<=0:raise RuntimeError('elapsed/render hard cap reached')
    return seconds

@contextmanager
def operation(media, trial, revision, stage):
    media=Path(media)
    if trial!='pilot' or revision!='r1' or stage not in ('precheck','precheck-final','capture','finish'):raise ValueError('only pilot r1 precheck/capture/finish authorized')
    auth=json.loads((media/'execution-authorization.json').read_text())
    ledger=media/'operations';ledger.mkdir(exist_ok=True)
    with (media/'.single-writer.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        # Any unresolved start is reconciled by a person/source inspection, never retried.
        starts=list(ledger.glob('*.start.json'))
        for p in starts:
            if not p.with_name(p.name.replace('.start.','.end.')).exists():
                raise RuntimeError('unresolved prior operation: '+p.name)
        used=float(json.loads((media/'development-cost.json').read_text())['render_seconds'])
        used+=sum(json.loads(p.read_text())['elapsed_seconds'] for p in ledger.glob('*.end.json'))
        allowance=remaining(auth,used,bytes_used(media))
        identity=f'{trial}-{stage}'
        # No automatic recapture, re-finish or overwrite. Each operation has one identity.
        start_path=ledger/(identity+'.start.json')
        if start_path.exists():raise FileExistsError('operation already launched: '+identity)
        started=time.monotonic();stop=threading.Event();problem=[]
        old_handler=signal.getsignal(signal.SIGALRM)
        def expired(signum,frame):raise TimeoutError(problem[0] if problem else 'task time cap')
        def watch():
            while not stop.wait(2):
                if bytes_used(media)>=auth['caps']['media_bytes']-64*1024*1024:
                    problem.append('media cap safety margin');os.kill(os.getpid(),signal.SIGALRM);return
        save_new(start_path,dict(trial=trial,stage=stage,revision=revision,pid=os.getpid(),utc=datetime.now(timezone.utc).isoformat(),remaining_seconds=allowance,bytes_before=bytes_used(media),primary_launch=stage=='capture',revision_launch=False))
        signal.signal(signal.SIGALRM,expired);signal.setitimer(signal.ITIMER_REAL,allowance)
        watcher=threading.Thread(target=watch,daemon=True);watcher.start()
        status='FAIL';error=None
        try:
            yield
            status='PASS'
        except BaseException as exc:
            error=f'{type(exc).__name__}: {exc}';raise
        finally:
            stop.set();watcher.join(timeout=3);signal.setitimer(signal.ITIMER_REAL,0);signal.signal(signal.SIGALRM,old_handler)
            save_new(ledger/(identity+'.end.json'),dict(status=status,error=error,elapsed_seconds=time.monotonic()-started,utc=datetime.now(timezone.utc).isoformat(),bytes_after=bytes_used(media)))
