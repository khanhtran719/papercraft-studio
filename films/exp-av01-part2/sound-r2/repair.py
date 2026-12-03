"""One sound-only revision of the exact r1 picture; no capture, no time stretching."""
from pathlib import Path
from datetime import datetime, timezone
import array, fcntl, json, math, subprocess, sys, time, wave
ROOT=Path(__file__).resolve().parents[3]
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from runtime.audio.production import write_pcm, mix_stems
from runtime.capture.receipts import sha
from runtime.capture.session import save_new, publish_new
from runtime.validation.media import verify_media

MEDIA=Path('/Users/trankhanh/Movies/Papercraft/exp-av01-part2-20261203')
R1=MEDIA/'workspace/films/exp-av01-part2/media/pilot-r1'
OLD_SHA='d2c41f945c8129ac9e097ded3dd34db6586d20f89d41ed5e98492696813c21be'
def read(p):return json.loads(p.read_text())
def run(cmd):return subprocess.run(cmd,check=True,capture_output=True,timeout=45).stdout
def video_hash(p):return run(['ffmpeg','-v','error','-xerror','-i',str(p),'-map','0:v:0','-f','hash','-hash','sha256','-']).decode().strip()
def size():return sum(p.stat().st_size for p in MEDIA.rglob('*') if p.is_file())
def main():
    ledger=MEDIA/'operations';identity='pilot-sound-remix-r2';out=MEDIA/'sound-r2'
    with (MEDIA/'.single-writer.lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        if (ledger/(identity+'.start.json')).exists() or out.exists():raise FileExistsError('sound revision already launched; no retry')
        auth=read(MEDIA/'execution-authorization.json');used=0
        for p in ledger.glob('*.start.json'):
            end=p.with_name(p.name.replace('.start.','.end.'))
            if not end.exists():raise RuntimeError('unresolved operation '+p.name)
            a,b=read(p),read(end)
            used+=max(b['elapsed_seconds'],(datetime.fromisoformat(b['utc'])-datetime.fromisoformat(a['utc'])).total_seconds())
        now=datetime.now(timezone.utc)
        if (datetime.fromisoformat(auth['clock']['deadline_utc'])-now).total_seconds()<120:raise RuntimeError('elapsed cap reserve')
        if used+120>auth['caps']['render_wall_minutes']*60 or size()+80*1024**2>auth['caps']['media_bytes']:raise RuntimeError('post/media cap reserve')
        movie=R1/'segments/pilot.mp4'
        if sha(movie)!=OLD_SHA:raise ValueError('r1 input drift')
        start=time.monotonic();save_new(ledger/(identity+'.start.json'),dict(utc=now.isoformat(),stage='sound-only post',primary_launch=False,revision_capture=False,original_sha256=OLD_SHA,bytes_before=size()))
        status='FAIL';error=None
        try:
            out.mkdir();tl=read(R1/'timeline.json')
            save_new(out/'input-manifest.json',dict(video_sha256=OLD_SHA,files={str(p):sha(p) for p in [HERE/'audio.mjs',Path(__file__).resolve(),R1/'audio/events.json',R1/'timeline.json']},picture_change=False,normalization='NONE',feedback=str(ROOT/'docs/kids-production/phase-01.3.2B-part2/user-feedback-r1.json')))
            run(['node',str(HERE/'audio.mjs'),str(R1/'audio/events.json'),str(out)])
            stems={}
            for name in ['voice','music','ambience','sfx']:
                if name in ['voice','music']:stems[name]=R1/'audio'/(name+'.wav')
                else:
                    stems[name]=out/(name+'.wav');write_pcm(stems[name],(out/(name+'.pcm')).read_bytes(),sample_rate=48000,channels=2)
            mix_stems(stems,out/'master.wav',total_samples=tl['total_samples'])
            with wave.open(str(out/'master.wav'),'rb') as w:samples=array.array('h',w.readframes(w.getnframes()))
            peak=max(abs(v)/32768 for v in samples);peak_db=20*math.log10(peak)
            if peak_db>-18:raise ValueError('quiet foley peak exceeded')
            partial=out/'pilot-sound-r2.partial.mp4';final=MEDIA/'delivery/pilot-a7-a9-sound-r2.mp4'
            if final.exists():raise FileExistsError(final)
            run(['ffmpeg','-n','-v','error','-i',str(movie),'-i',str(out/'master.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-metadata:s:a:0','language=eng','-metadata','title=AV01 A7-A9 sound repair r2','-video_track_timescale','15360','-movie_timescale','3000','-movflags','+faststart',str(partial)])
            report=verify_media(partial,tl,out/'master.wav')
            before,after=video_hash(movie),video_hash(partial)
            if before!=after or sha(movie)!=OLD_SHA:raise ValueError('picture changed')
            report.update(original_sha256=OLD_SHA,decoded_video_hash=after,picture_identical=True,peak_dbfs=peak_db,normalization_gain_db=0,creative_capture_launches=0,listening='PENDING',pacing='UNCHANGED')
            publish_new(partial,final);report['delivery']=str(final);save_new(out/'technical-qa.json',report)
            status='PASS';print(json.dumps(report))
        except BaseException as exc:error=str(exc);raise
        finally:save_new(ledger/(identity+'.end.json'),dict(utc=datetime.now(timezone.utc).isoformat(),status=status,error=error,elapsed_seconds=time.monotonic()-start,bytes_after=size()))
if __name__=='__main__':main()
