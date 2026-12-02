"""Audit this concrete delivery against frozen inputs and raw voice samples.

Does not re-render, call a voice provider or claim a listening review.
"""
from pathlib import Path
import importlib.util
import json
import re
import subprocess
import sys
import wave

ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT))
from runtime.capture.receipts import sha,verify_inputs,verify_segments,verify_browser

HERE=Path(__file__).resolve().parent
FILM=ROOT/'films/nguoi-viet-phan-tiep-theo'
SOURCE=FILM/'narrative-pilot'
WORK=FILM/'media/narrative-r1'
OUT=WORK/'segments'


def pcm(path):
    with wave.open(str(path),'rb') as stream:return stream.readframes(stream.getnframes())


def main():
    qa=json.loads((OUT/'technical-qa.json').read_text())
    timeline=json.loads((SOURCE/'timeline.json').read_text())
    binding=qa['binding']
    manifest=json.loads((OUT/'input-manifest.json').read_text())
    post=json.loads((OUT/'post-input-manifest.json').read_text())
    verify_inputs(ROOT,manifest,binding);verify_inputs(ROOT,post,binding)
    assert qa['input_manifest_sha256']==sha(OUT/'input-manifest.json')
    assert qa['post_input_manifest_sha256']==sha(OUT/'post-input-manifest.json')
    assert qa['sha256']==sha(OUT/'pilot.mp4')
    assert qa['master_sha256']==sha(OUT/'master.wav')
    assert manifest['capture']['timeline']==timeline
    receipts=json.loads((OUT/'segment-receipts.json').read_text())
    verify_segments(OUT,timeline['shots'],receipts,qa['input_manifest_sha256'],binding)
    browser=json.loads((OUT/'browser-checks.json').read_text())
    verify_browser(browser,qa['input_manifest_sha256'],binding,list(range(timeline['total_frames'])))
    spec=importlib.util.spec_from_file_location('revision_production',SOURCE/'production.py')
    production=importlib.util.module_from_spec(spec);spec.loader.exec_module(production)
    rows=production.measured_rows(WORK/'voice',(FILM/'pilot/source-excerpt.txt').read_text())
    expected=production.build_timeline(production.scoped_units(),rows)
    expected['source_sha256']=sha(FILM/'source.txt')
    assert expected==timeline
    voice=pcm(WORK/'voice.wav');cursor=0;measured=[]
    for cue in timeline['cues']:
        raw=pcm(WORK/cue['audio']);start=cue['start_frame']*1600*2
        assert not any(voice[cursor:start]), 'unexpected signal in declared pause'
        assert voice[start:start+len(raw)]==raw,'source voice stretched/changed'
        cursor=start+len(raw)
        measured.append(dict(id=cue['id'],source_unit_ids=cue['source_unit_ids'],text=cue['text'],
            samples=cue['samples'],duration_seconds=cue['samples']/48000,
            start_frame=cue['start_frame'],end_frame=cue['end_frame'],
            pause_after_frames=cue['pause_after_frames'],sha256=cue['audio_sha256']))
    assert len(voice)==timeline['total_frames']*1600*2 and not any(voice[cursor:])
    for i in range(1,4):
        assert sha(WORK/f'voice/c{i:04}.wav')==sha(FILM/f'media/lucylab-trial-20261202/c{i:04}.wav')
    prep=json.loads((WORK/'preparation.json').read_text())
    assert prep['historical_delivery_sha256']==sha(FILM/'pilot/media/pilot.mp4')
    diff=subprocess.run(['git','diff','bbd1f8b','--','films/nguoi-viet-phan-tiep-theo/pilot',
        'films/nguoi-viet-phan-tiep-theo/runtime-pilot','vendor','runtime','examples'],cwd=ROOT,check=True,capture_output=True)
    assert not diff.stdout,'historical/shared source changed'
    review=json.loads((WORK/'review/index.json').read_text())
    assert review['movie_sha256']==qa['sha256']
    assert review['timeline_sha256']==sha(SOURCE/'timeline.json')
    assert len(list((WORK/'review').glob('f*.png')))==len(review['frames'])==35
    result=subprocess.run(['ffmpeg','-hide_banner','-i',str(OUT/'pilot.mp4'),
        '-af','loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json','-f','null','-'],check=True,capture_output=True)
    levels=json.loads(re.findall(r'\{[^{}]+"input_i"[^{}]+\}',result.stderr.decode(),re.S)[-1])
    # input_* measure the actual AAC. output_* would describe a hypothetical filter, not this delivery.
    loudness={k:levels[k] for k in ['input_i','input_tp','input_lra','input_thresh']}
    assert -19<=float(loudness['input_i'])<=-17 and float(loudness['input_tp'])<=-1.5
    delivery=dict(status='PASS',binding=binding,media=str((OUT/'pilot.mp4').relative_to(ROOT)),
        sha256=qa['sha256'],bytes=(OUT/'pilot.mp4').stat().st_size,
        duration_seconds=timeline['total_frames']/30,frames=timeline['total_frames'],fps=30,
        dimensions=[1920,1080],narration_cues=measured,
        original_voice_samples=sum(c['samples'] for c in measured),voice_assembly_exact=True,
        accepted_three_cues_identical=True,declared_pauses_silent_in_voice_stem=True,
        capture_contact=browser['contact'],pixel_seek=browser['pixel_seek_repeat'],
        source_manifest_sha256=qa['input_manifest_sha256'],post_manifest_sha256=qa['post_input_manifest_sha256'],
        segment_receipts=len(receipts),encoded_stills=len(review['frames']),
        measured_aac_loudness=loudness,historical_pilot_sha256=prep['historical_delivery_sha256'],
        historical_shared_source_unchanged=True,source_commit='655d25809ea8f25909c46ab104c44267a4858970',
        limits=['No full-speed audiovisual viewing/listening','Self-review only; no independent reviewer execution',
                'No human acceptance of this delivery','System fonts not portable across machines'])
    with (HERE/'delivery.json').open('x') as stream:json.dump(delivery,stream,ensure_ascii=False,indent=2);stream.write('\n')
    print('PASS delivery input binding, exact raw voice assembly, 35 encoded stills and measured AAC loudness')


if __name__=='__main__':main()
