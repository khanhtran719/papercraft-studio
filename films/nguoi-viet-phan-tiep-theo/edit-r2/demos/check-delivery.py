"""Readback of current demo outputs plus independent original-PCM/cue oracles."""
from production import *
from post import read_pcm,finish
import numpy as np
from runtime.capture.receipts import verify_browser

def main():
 dest=OUT/'delivery';scope=timeline();segments=OUT/'segments'
 frozen=load(segments/'input-manifest.json');verify_inputs(ROOT,frozen,BINDING)
 verify_segments(segments,scope['shots'],load(segments/'segment-receipts.json'),sha(segments/'input-manifest.json'),BINDING)
 browser=load(segments/'browser-checks.json');verify_browser(browser,sha(segments/'input-manifest.json'),BINDING,frames(scope));contacts(browser['anchors'])
 post=load(dest/'post-input-manifest.json');verify_inputs(ROOT,post,BINDING)
 for path,digest in post['font_sha256'].items():assert sha(path)==digest
 tl=load(dest/'timeline.json');assert tl['total_frames']==1235
 original=load(OLD/'timeline.json');old_cues={c['id']:c for c in original['cues']}
 assert [c['id'] for c in tl['cues']]==['f014-c0003','f014-c0004',*[f'f014-c{i:04}' for i in range(40,48)]]
 old_master=FILM/'media/full-r1/r1-full/segments/master.wav'
 for c in tl['cues']:
  before=old_cues[c['id']]
  assert c['text']==before['text'] and c['audio_sha256']==before['audio_sha256']
  a=read_pcm(old_master,before['start_frame']*1600,before['samples'])
  b=read_pcm(dest/'master.wav',c['start_frame']*1600,before['samples'])
  assert np.array_equal(a,b),c['id']
 assert tl['cues'][0]['start_frame']==183
 assert np.max(np.abs(read_pcm(dest/'master.wav',413*1600,30*1600).astype(int)))==0
 for variant in ['A','B']:
  qa=load(dest/f'{variant}-qa.json');assert qa['status']=='PASS' and qa['sha256']==sha(dest/f'Demo-{variant}.mp4')
  assert qa['frames']==1235 and qa['dimensions']==[1920,1080] and qa['full_decode']=='PASS' and qa['subtitle_cues']==10
  assert qa['audio_content']['status']=='PASS'
 # Exclusive post endpoint must reject an existing verified delivery before any write.
 fingerprints={p:sha(p) for p in dest.iterdir() if p.is_file()}
 try:finish()
 except FileExistsError:pass
 else:raise AssertionError('existing delivery was not refused')
 assert all(sha(p)==h for p,h in fingerprints.items())
 print('PASS current input/segment/browser/post hashes, 10 exact original PCM cues, selected source text, silent separator and no-overwrite failure path')

if __name__=='__main__':main()
