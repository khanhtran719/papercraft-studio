"""Bounded whole-film voice adapter; shared Lucy client owns requests/recovery.

Token is read once from hidden terminal input and never persisted. Reuse only
same-film completed audio whose full cache key and actual WAV match receipts.
"""
from pathlib import Path
import argparse
import json
import os
import sys
import time
from prepare import ROOT, HERE, FILM, load, save, validate, sha
from scripts.lucylab_voice import make_plan, run_trial, LucyClient, TrialError, hidden_token
from runtime.audio.production import measure_pcm

WORK=FILM/'media/full-r1/voice'
CACHE_DIRS=[FILM/'media/narrative-r1/voice', FILM/'media/lucylab-trial-20261202']

def index_cache():
    cache={}
    # Known film directories only; no filesystem/account credential discovery.
    dirs=CACHE_DIRS+list((FILM/'media').glob('*dialogue*/voice'))+list((FILM/'media').glob('*dialogue*'))
    for directory in dirs:
        path=directory/'trial.json'
        if not path.is_file(): continue
        state=load(path)
        for expected,cue in zip(state['plan']['cues'],state['cues']):
            if cue.get('status')!='COMPLETE' or any(cue.get(k)!=v for k,v in expected.items()): continue
            audio=directory/(expected['id']+'.wav')
            if measure_pcm(audio)!=cue['audio']: raise ValueError('Historical cache changed')
            cache[cue['key']]={'file':str(audio.relative_to(ROOT)), 'audio':cue['audio'],
                               'receipt':str(path.relative_to(ROOT)), 'receipt_sha256':sha(path)}
    return cache

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--run',action='store_true');p.add_argument('--speaker',choices=['all','thao','narrator','minh','an'],default='all')
    p.add_argument('--limit',type=int);a=p.parse_args()
    data=load(HERE/'source-map.json');validate(data)
    rows=[c for c in data['cues'] if a.speaker=='all' or c['speaker']==a.speaker]
    if a.limit is not None:
        if a.limit<1: raise ValueError('positive limit required')
        rows=rows[:a.limit]
    cache=index_cache()
    print(json.dumps({'mode':'RUN' if a.run else 'DRY_RUN','selected_cues':len(rows),
        'verified_reuse_candidates':sum(c['key'] in cache for c in rows),
        'speaker':a.speaker,'source_sha256':data['source_sha256']},ensure_ascii=False),flush=True)
    if not a.run: return
    WORK.mkdir(parents=True,exist_ok=True)
    token=os.environ.get('LUCYLAB_TOKEN') or hidden_token()
    client=LucyClient(token);started=time.monotonic()
    result_path=WORK/'index.json'
    result=load(result_path) if result_path.exists() else {'source_map_sha256':sha(HERE/'source-map.json'),'cues':{}}
    if result['source_map_sha256']!=sha(HERE/'source-map.json'): raise ValueError('stale voice map')
    for i,c in enumerate(rows,1):
        if c['id'] in result['cues']:
            old=result['cues'][c['id']]
            if old['key']!=c['key'] or measure_pcm(ROOT/old['file'])!=old['audio']: raise ValueError('completed voice changed')
            continue
        if c['key'] in cache:
            row={**cache[c['key']], 'key':c['key'],'reused':True}
        else:
            plan=make_plan(c['text'],voice_id=c['voice_id'],speed=c['speed'],limit=1000)
            if len(plan['cues'])!=1 or plan['cues'][0]['key']!=c['key']: raise ValueError('sentence changed')
            directory=WORK/c['id']
            state=run_trial(plan,directory,client)
            audio=directory/'c0001.wav'
            row={'key':c['key'],'file':str(audio.relative_to(ROOT)), 'audio':state['cues'][0]['audio'],
                 'receipt':str((directory/'trial.json').relative_to(ROOT)),
                 'receipt_sha256':sha(directory/'trial.json'),'reused':False}
        result['cues'][c['id']]=row
        result['elapsed_this_run_seconds']=time.monotonic()-started
        # Atomic index update; ambiguous requests remain in shared trial receipts.
        from scripts.lucylab_voice import save_state
        save_state(result_path,result)
        print(f"COMPLETE {i}/{len(rows)} {c['id']} {c['speaker']} {row['audio']['samples']/row['audio']['sample_rate']:.3f}s reused={row['reused']}",flush=True)
    print('VOICE_BATCH_COMPLETE',len(rows),flush=True)

if __name__=='__main__':
    try: main()
    except TrialError as exc:
        print(str(exc),file=sys.stderr);sys.exit(2)
