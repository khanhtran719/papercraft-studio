"""Bounded localhost canvas-to-FFmpeg capture. Frames are piped, never accumulated on disk."""
from pathlib import Path
from http.server import ThreadingHTTPServer
from urllib.parse import urlparse
import json,re,subprocess,threading,time,hashlib
from serve import Handler as StaticHandler,ROOT,WORK
OUT=ROOT/'feature';CACHE=WORK/'full-film';SEG=Path('/private/tmp/cho-trong-film-20261201/segments');SEG.mkdir(parents=True,exist_ok=True)
FF='/opt/homebrew/bin/ffmpeg';FP='/opt/homebrew/bin/ffprobe';LOCK=threading.Lock();ACTIVE=None
_jobs_cache=None;_jobs_stamp=None;_revision_cache=None;_revision_stamp=None
def jobs():
    global _jobs_cache,_jobs_stamp
    p=OUT/'timeline.json';stamp=(p.stat().st_mtime_ns,p.stat().st_size) if p.exists() else None
    if _jobs_cache is not None and stamp==_jobs_stamp:return _jobs_cache
    result={'benchmark':{'id':'benchmark','frames':150,'startFrame':0,'kind':'render'},'probe':{'id':'probe','frames':3,'startFrame':0,'kind':'test'}}
    if p.exists():result.update({s['id']:s for s in json.loads(p.read_text())['segments'] if s['kind']=='render'})
    _jobs_cache=result;_jobs_stamp=stamp
    return result
def target(name):
    if name not in jobs():raise ValueError('Unknown fixed capture job')
    return SEG/f'{name}.mp4'
def probe(path):return json.loads(subprocess.check_output([FP,'-v','error','-show_streams','-of','json',str(path)]))['streams'][0]
def revision():
    global _revision_cache,_revision_stamp
    files=sorted(list((ROOT/'src').glob('*.js'))+[ROOT/'feature.html',ROOT/'tools/feature-capture.js',OUT/'timeline.json'])
    stamp=tuple((str(p),p.stat().st_mtime_ns,p.stat().st_size) for p in files)
    if _revision_cache is not None and stamp==_revision_stamp:return _revision_cache
    digest=hashlib.sha256()
    for p in files:digest.update(str(p.relative_to(ROOT)).encode());digest.update(p.read_bytes())
    _revision_cache=digest.hexdigest();_revision_stamp=stamp
    return _revision_cache
def completed():
    result=[]
    rev=revision()
    for name in jobs():
        media=SEG/f'{name}.mp4';receipt=SEG/f'{name}.json'
        if media.exists() and receipt.exists():
            try:
                r=json.loads(receipt.read_text());spec=jobs()[name]
                if r.get('sourceRevision')==rev and r['frames']==spec['frames'] and r.get('bytes')==media.stat().st_size:result.append(name)
            except (ValueError,KeyError):pass
    return result
class Handler(StaticHandler):
    def log_message(self,*args):pass
    def answer(self,code,obj):
        b=json.dumps(obj).encode();self.send_response(code);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_GET(self):
        if urlparse(self.path).path=='/film/status':
            return self.answer(200,{'complete':completed(),'active':None if ACTIVE is None else {'id':ACTIVE['id'],'count':ACTIVE['count']}})
        return super().do_GET()
    def do_POST(self):
        global ACTIVE
        if self.headers.get('Origin') not in ['http://127.0.0.1:8767','http://localhost:8767']:return self.answer(403,{'error':'Origin rejected'})
        route=urlparse(self.path).path
        try:size=int(self.headers.get('Content-Length',0))
        except ValueError:return self.answer(400,{'error':'Bad length'})
        if size<1 or size>6000000:return self.answer(413,{'error':'Body out of range'})
        data=self.rfile.read(size)
        still=re.fullmatch(r'/film/still/(\d{3})',route)
        if still:
            if int(still[1])>=120 or not data.startswith(b'\x89PNG\r\n\x1a\n'):return self.answer(400,{'error':'Invalid still'})
            (OUT/'keyframes').mkdir(exist_ok=True);(OUT/f'keyframes/{still[1]}.png').write_bytes(data);return self.answer(201,{'saved':True})
        report=re.fullmatch(r'/film/report/(benchmark|stills|full)',route)
        if report:
            try:obj=json.loads(data)
            except ValueError:return self.answer(400,{'error':'Invalid JSON'})
            (CACHE/f'{report[1]}-browser.json').write_text(json.dumps(obj,ensure_ascii=False,indent=2));return self.answer(201,{'saved':True})
        match=re.fullmatch(r'/film/(probe|benchmark|c\d{2}-(?:title|s\d{2}))/(start|finish|abort|frame/\d{5})',route)
        if not match or match[1] not in jobs():return self.answer(400,{'error':'Invalid job/route'})
        name,op=match.groups();spec=jobs()[name]
        with LOCK:
            if op=='start':
                if name in completed():return self.answer(200,{'cached':True})
                if ACTIVE is not None:return self.answer(409,{'error':'A capture is already active'})
                tmp=SEG/f'{name}.partial.mp4';log=open(CACHE/f'{name}-encoder.log','wb')
                cmd=[FF,'-v','warning','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-crf','21','-r','30','-video_track_timescale','15360','-movflags','+faststart',str(tmp)]
                process=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=log)
                ACTIVE={'id':name,'process':process,'log':log,'tmp':tmp,'count':0,'started':time.time(),'firstHash':None,'lastHash':None,'sourceRevision':revision()};return self.answer(201,{'started':name})
            if ACTIVE is None or ACTIVE['id']!=name:return self.answer(409,{'error':'No matching active capture'})
            a=ACTIVE
            if op=='abort':
                a['process'].stdin.close();a['process'].terminate();a['process'].wait(timeout=10);a['log'].close();ACTIVE=None
                return self.answer(200,{'aborted':name,'incompleteNeverPublished':True})
            if op.startswith('frame/'):
                index=int(op[6:])
                if index!=a['count'] or index>=spec['frames']:return self.answer(409,{'error':'Out-of-order or excess frame'})
                if not data.startswith(b'\xff\xd8\xff') or not data.endswith(b'\xff\xd9'):return self.answer(415,{'error':'JPEG signature required'})
                try:a['process'].stdin.write(data)
                except BrokenPipeError:return self.answer(500,{'error':'Encoder pipe failed; inspect local log'})
                digest=hashlib.sha256(data).hexdigest();a['firstHash']=a['firstHash'] or digest;a['lastHash']=digest;a['count']+=1
                return self.answer(201,{'frame':index})
            if a['count']!=spec['frames']:return self.answer(409,{'error':'Incomplete segment'})
            a['process'].stdin.close()
            try:rc=a['process'].wait(timeout=60)
            except subprocess.TimeoutExpired:return self.answer(500,{'error':'Encoder finish timed out'})
            a['log'].close();ACTIVE=None
            if rc!=0:return self.answer(500,{'error':'Encoder failed'})
            if a['sourceRevision']!=revision():return self.answer(409,{'error':'Source changed during capture; rerender segment'})
            try:
                v=probe(a['tmp']);assert int(v['nb_frames'])==spec['frames'] and v['width']==1920 and v['height']==1080 and v['r_frame_rate']=='30/1'
            except Exception:return self.answer(500,{'error':'Encoded segment validation failed'})
            a['tmp'].replace(target(name));receipt={'id':name,'frames':a['count'],'seconds':a['count']/30,'wallSeconds':time.time()-a['started'],'firstJpegSha256':a['firstHash'],'lastJpegSha256':a['lastHash'],'size':[1920,1080],'fps':30,'input':'canvas JPEG quality 0.96','codec':'libx264 CRF21','startFrame':spec['startFrame']}
            receipt.update(sourceRevision=a['sourceRevision'],bytes=target(name).stat().st_size)
            (SEG/f'{name}.json').write_text(json.dumps(receipt,indent=2));return self.answer(201,receipt)
if __name__=='__main__':
    print('Feature capture: http://127.0.0.1:8767/feature-capture.html',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8767),Handler).serve_forever()
