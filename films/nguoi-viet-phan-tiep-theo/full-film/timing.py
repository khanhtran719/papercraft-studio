"""Build final frame clock from all measured, identity-checked WAVs; never estimates."""
import math
import wave
import subprocess
from array import array
from prepare import HERE,FILM,ROOT,load,save,sha,validate
from runtime.audio.production import measure_pcm,assemble_pcm,subtitles
from runtime.timeline.compiler import compile_timeline,sample_frames

def edge_silence(path):
    with wave.open(str(path),'rb') as w:
        pcm=array('h',w.readframes(w.getnframes()));rate=w.getframerate()
    # Conservative -50dBFS detector only tops up existing pauses; no trimming.
    active=[i for i,x in enumerate(pcm) if abs(x)>104]
    if not active:raise ValueError('silent voice '+str(path))
    return active[0]/rate,(len(pcm)-1-active[-1])/rate

def compile_measured():
    mapping=load(HERE/'source-map.json');validate(mapping)
    index=load(FILM/'media/full-r1/voice/index.json')
    if index['source_map_sha256']!=sha(HERE/'source-map.json'):raise ValueError('voice source stale')
    rows=[]
    for cue in mapping['cues']:
        row=index['cues'].get(cue['id'])
        if not row:raise ValueError('missing voice '+cue['id'])
        path=ROOT/row['file'];meta=measure_pcm(path)
        if row['key']!=cue['key'] or meta!=row['audio'] or sha(ROOT/row['receipt'])!=row['receipt_sha256']:
            raise ValueError('stale voice '+cue['id'])
        raw_sha=meta['sha256']
        if meta['sample_rate']!=48000 or meta['channels']!=1:
            dest=FILM/'media/full-r1/voice/normalized';dest.mkdir(exist_ok=True)
            converted=dest/(cue['id']+'.wav');receipt=dest/(cue['id']+'.json')
            if not converted.exists():
                subprocess.run(['ffmpeg','-n','-v','error','-i',str(path),'-ar','48000','-ac','1','-c:a','pcm_s16le',str(converted)],check=True)
                save(receipt,{'input_sha256':raw_sha,'output':measure_pcm(converted),'processing':'sample rate/channel conversion only; no time stretch'})
            record=load(receipt)
            if record['input_sha256']!=raw_sha or record['output']!=measure_pcm(converted):raise ValueError('normalized audio stale')
            path=converted;meta=record['output']
        lead,tail=edge_silence(path)
        rows.append({**cue,'audio':str(path.relative_to(ROOT)),'samples':meta['samples'],'audio_sha256':meta['sha256'],'raw_audio_sha256':raw_sha,
                     'leading_silence_seconds':lead,'trailing_silence_seconds':tail})
    for i,c in enumerate(rows):
        next_lead=rows[i+1]['leading_silence_seconds'] if i+1<len(rows) else 0
        pause=max(0,c['desired_pause_seconds']-c['trailing_silence_seconds']-next_lead)
        c['pause_after_frames']=math.ceil(pause*30)
        c['timing_status']='MEASURED'
    return compile_frames(rows,mapping,load(HERE/'sequence-plan.json'))

def compile_frames(rows,mapping,plan):
    """One absolute clock; sequence performances include the picture tail."""
    rows=[dict(c) for c in rows]
    cursor=18
    for c in rows:
        c['start_frame']=cursor;c['end_frame']=cursor+sample_frames(c['samples'],48000,30)
        cursor=c['end_frame']+c['pause_after_frames']
    total=cursor+45
    seqs=[];shots=[]
    lookup={c['id']:c for c in rows}
    for s in plan['sequences']:
        own=[c for c in rows if c['source_unit_ids'][0] in s['source_unit_ids']]
        seq={**s,'start_frame':0 if not seqs else own[0]['start_frame']-3,
             'end_frame':own[-1]['end_frame']+own[-1]['pause_after_frames']}
        for i,ss in enumerate(s['shots']):
            shots.append({**ss,'sequence_id':s['id'],'start_frame':seq['start_frame'] if i==0 else lookup[ss['trigger_cue']]['start_frame']-3})
        seqs.append(seq)
    for i,s in enumerate(seqs):s['end_frame']=seqs[i+1]['start_frame'] if i+1<len(seqs) else total
    for i,s in enumerate(shots):s['end_frame']=shots[i+1]['start_frame'] if i+1<len(shots) else total
    actions=[dict(id=s['id']+'-performance',clock='sequence-absolute',start_frame=s['start_frame'],end_frame=s['end_frame']) for s in seqs]
    units=[dict(id=d['source_unit_id'],text=d['text'],read=d['disposition']=='read') for d in mapping['dispositions']]
    # Actions/last shot already own the 45-frame settling tail. The shared
    # compiler must not append it a second time after the action endpoint.
    timeline=compile_timeline(source_units=units,cues=rows,shots=shots,actions=actions,fps=30,sample_rate=48000,lead_frames=18,tail_frames=0,total_frames=total)
    timeline.update(sequences=seqs,width=1920,height=1080,source_sha256=mapping['source_sha256'],duration_seconds=total/30,
                    picture_tail_frames=45,
                    voice_speed_policy='provider speed=1; no time stretching; pauses top up measured silence only')
    return timeline

if __name__=='__main__':
    t=compile_measured()
    if (HERE/'timeline.json').exists():raise SystemExit('Existing timeline: inspect before revision')
    save(HERE/'timeline.json',t)
    (HERE/'subtitle.srt').write_text(subtitles(t['cues'],30))
    out=FILM/'media/full-r1'
    m=assemble_pcm(t['cues'],t['total_frames'],fps=30,sample_rate=48000,channels=1,root=ROOT,output=out/'voice.wav')
    save(out/'voice-measurement.json',m)
    print('MEASURED',len(t['cues']),'cues',len(t['shots']),'shots',t['total_frames'],'frames',t['duration_seconds'],'seconds')
