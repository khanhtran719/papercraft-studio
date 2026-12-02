"""FLAGSHIP-014 LucyLab revision, using shared timeline/audio/capture helpers.

No network, provider calls or historical writes. Run from repository root.
"""
from pathlib import Path
import argparse
import importlib.util
import json
import sys
import time

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from runtime.audio.production import measure_pcm, assemble_pcm, subtitles
from runtime.timeline.compiler import compile_timeline, sample_frames
from runtime.profiles.resolver import resolve, freeze, load_snapshot
from runtime.capture.receipts import sha, need
from runtime.capture.session import save_new
from runtime.capture.driver import capture
from runtime.capture.finish import finish
from scripts.lucylab_voice import make_plan

FILM = ROOT / 'films/nguoi-viet-phan-tiep-theo'
SOURCE = FILM / 'narrative-pilot'
WORK = FILM / 'media/narrative-r1'
UNIT_IDS = [f'u{i:03}' for i in range(63, 69)]
REFS = ['u063'] * 3 + ['u064', 'u065'] + ['u066'] * 2 + ['u067'] * 5 + ['u068'] * 2
PAUSES = [10, 12, 16, 10, 16, 12, 18, 8, 12, 14, 18, 18, 12, 0]
PROFILE_FILES = ['profiles/studio.json', 'profiles/channels/narrative/profile.json',
                 'profiles/formats/cinematic-story.json', 'profiles/examples/office.json']


def scoped_units():
    lines = (FILM / 'source.txt').read_text().splitlines()
    units = []
    for u in json.loads((FILM / 'source-units.json').read_text()):
        if u['id'] not in UNIT_IDS:
            continue
        text = '\n'.join(lines[u['line_start'] - 1:u['line_end']])
        import hashlib
        if 'text' in u:
            need(text == u['text'], 'source unit changed')
        if 'text_sha256' in u:
            need(hashlib.sha256(text.encode()).hexdigest() == u['text_sha256'], 'source unit hash changed')
        units.append(dict(id=u['id'], text=text, read=True))
    need([u['id'] for u in units] == UNIT_IDS, 'source unit order')
    return units


def measured_rows(voice_dir, text):
    trial = json.loads((voice_dir / 'trial.json').read_text())
    plan = make_plan(text, limit=1000)
    need(trial['plan'] == plan, 'stale voice input/settings')
    need(len(trial['cues']) == len(plan['cues']) == 14, 'pilot cue count')
    rows = []
    for cue, expected, ref, pause in zip(trial['cues'], plan['cues'], REFS, PAUSES):
        need(cue['status'] == 'COMPLETE' and all(cue.get(k) == v for k, v in expected.items()), 'voice identity/status')
        path = voice_dir / (expected['id'] + '.wav')
        meta = measure_pcm(path, channels=1, sample_rate=48000)
        need(meta == cue['audio'], 'stale voice WAV')
        rows.append(dict(id=cue['id'], text=cue['text'], source_unit_ids=[ref],
                         samples=meta['samples'], audio='voice/' + path.name,
                         audio_sha256=meta['sha256'], cache_key=cue['key'],
                         pause_after_frames=pause))
    return rows


def build_timeline(units, rows):
    need(len(rows) == 14, 'pilot requires fourteen sentences')
    cursor = 24
    cues = []
    for c in rows:
        end = cursor + sample_frames(c['samples'], 48000, 30)
        cues.append({**c, 'start_frame': cursor, 'end_frame': end})
        cursor = end + c['pause_after_frames']
    total = cursor + 36
    starts = [0] + [cues[i]['start_frame'] - 4 for i in [2, 3, 4, 5, 7, 10, 12]]
    shots = [dict(id=f'n014-mentor-s{i+1:02}', start_frame=s, end_frame=e)
             for i, (s, e) in enumerate(zip(starts, starts[1:] + [total]))]
    a = dict(reach_start=cues[3]['start_frame'] - 2, reach_end=cues[4]['start_frame'] + 3,
             hold_start=cues[4]['start_frame'], hold_end=cues[4]['start_frame'] + 26,
             withdraw_start=cues[7]['start_frame'], withdraw_end=cues[7]['start_frame'] + 29,
             trace_start=cues[8]['start_frame'], docs_start=cues[9]['start_frame'],
             awkward_start=cues[10]['start_frame'], unfinished_start=cues[12]['start_frame'],
             explain_start=cues[13]['start_frame'])
    # Deliberate three-part explanation, no repeated idle/zoom. Times are cue-relative.
    duration = cues[13]['end_frame'] - cues[13]['start_frame']
    a.update(explain_key=a['explain_start'] + round(duration * .35),
             explain_reason=a['explain_start'] + round(duration * .60),
             explain_settle=a['explain_start'] + round(duration * .85))
    actions = [dict(id=name, start_frame=a[name + '_start'], end_frame=a[name + '_end'],
                    clock='sequence-absolute') for name in ['reach', 'hold', 'withdraw']]
    actions.append(dict(id='explanation', start_frame=a['explain_start'],
                        end_frame=cues[13]['end_frame'], clock='sequence-absolute'))
    timeline = compile_timeline(source_units=units, cues=rows, shots=shots, actions=actions,
                                fps=30, sample_rate=48000, lead_frames=24, tail_frames=36)
    poses = sorted(set([a['reach_start'], a['reach_end'], a['hold_start'], a['hold_end'],
                        a['withdraw_start'], a['withdraw_start'] + 14, a['withdraw_end'],
                        a['explain_start'] + 35, a['explain_key'] + 24,
                        a['explain_reason'] + 24, a['explain_settle'] + 24]))
    review = sorted(set([0, total-1] + poses + [v for s in shots for v in [s['start_frame'], s['end_frame']-1]]))
    timeline.update(width=1920, height=1080, duration_seconds=total/30,
                    action_frames=a, pose_frames=poses, review_frames=review,
                    revision='narrative-r1', voice_provider='LucyLab', voice_id=make_plan('Test.')['voice_id'])
    return timeline


def inputs_for():
    files = [FILM / 'source.txt', FILM / 'source-units.json', FILM / 'pilot/source-excerpt.txt',
             FILM / 'pilot/authorization.json', WORK / 'voice/trial.json', WORK / 'voice.wav',
             SOURCE / 'subtitle.srt', ROOT / 'scripts/lucylab_voice.py']
    files += [p for p in SOURCE.iterdir() if p.suffix in ['.py', '.js', '.mjs', '.html', '.json', '.md']]
    files += [FILM / 'runtime-pilot' / n for n in ['assets.js', 'motion.mjs', 'production.py']]
    files += list((ROOT / 'runtime').rglob('*.py')) + list((ROOT / 'runtime').rglob('*.mjs'))
    files += list((ROOT / 'vendor/papercraft/skills/papercraft/assets/lib').glob('*.js'))
    files += [ROOT / 'vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js',
              ROOT / 'vendor/papercraft/skills/papercraft/scripts/capture.py', ROOT / 'profiles/schemas/creative-profile.json']
    files += list((ROOT / 'examples/cho-trong-tren-chuyen/source/vendor/three').rglob('*.js'))
    files += list((WORK / 'voice').glob('*.wav')) + [ROOT / p for p in PROFILE_FILES]
    return sorted(set(files))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('stage', choices=['prepare', 'capture', 'finish'])
    ap.add_argument('--resume', action='store_true')
    args = ap.parse_args()
    if args.resume and args.stage != 'capture':
        ap.error('resume only applies to reconciled capture')
    start = time.monotonic()
    text = (FILM / 'pilot/source-excerpt.txt').read_text()
    units = scoped_units()
    need(' '.join(text.split()) == ' '.join(' '.join(u['text'] for u in units).split()), 'excerpt/source mismatch')
    timeline = build_timeline(units, measured_rows(WORK / 'voice', text))
    timeline['source_sha256'] = sha(FILM / 'source.txt')
    snapshot = resolve([json.loads((ROOT / p).read_text()) for p in PROFILE_FILES])
    binding = dict(film_id='FLAGSHIP-014', scope='sequence:n014-mentor', revision='narrative-r1',
                   source_sha256=timeline['source_sha256'], profile_sha256=snapshot['sha256'])
    if args.stage == 'prepare':
        freeze(snapshot, SOURCE / 'effective-profile.json')
        save_new(SOURCE / 'timeline.json', timeline)
        with (SOURCE / 'subtitle.srt').open('x') as stream:
            stream.write(subtitles(timeline['cues'], 30))
        voice = assemble_pcm(timeline['cues'], timeline['total_frames'], fps=30, sample_rate=48000,
                             channels=1, root=WORK, output=WORK / 'voice.wav')
        save_new(WORK / 'preparation.json', dict(binding=binding, voice=voice,
                 elapsed_seconds=time.monotonic()-start, reused_cues=3, new_cues=11,
                 assembly_external_requests=0, historical_delivery_sha256=sha(FILM / 'pilot/media/pilot.mp4')))
    else:
        need(json.loads((SOURCE / 'timeline.json').read_text()) == timeline, 'prepared timeline stale')
        need(load_snapshot(SOURCE / 'effective-profile.json') == snapshot, 'prepared profile stale')
        prep = json.loads((WORK / 'preparation.json').read_text())
        need(prep['binding'] == binding and prep['voice']['sha256'] == sha(WORK / 'voice.wav'), 'prepared voice/binding stale')
        need(prep['historical_delivery_sha256'] == sha(FILM / 'pilot/media/pilot.mp4'), 'historical pilot changed')
        spec = importlib.util.spec_from_file_location('office_contacts', FILM / 'runtime-pilot/production.py')
        adapter = importlib.util.module_from_spec(spec); spec.loader.exec_module(adapter)
        if args.stage == 'capture':
            # All frames, including every cut and the entire final explanation, use the real rig oracle.
            capture(ROOT, str((SOURCE / 'index.html').relative_to(ROOT)), timeline, WORK / 'segments',
                    binding, inputs_for(), list(range(timeline['total_frames'])), adapter.DIAGNOSTICS,
                    adapter.contacts, resume=args.resume)
        else:
            result = finish(ROOT, WORK / 'segments', timeline,
                            {k:WORK/(k+'.wav') for k in ['voice','music','ambience','sfx']},
                            SOURCE / 'subtitle.srt', binding, inputs_for(),
                            title='Người viết phần tiếp theo — Narrative pilot r1')
            print('DELIVERY', WORK / 'segments/pilot.mp4', result['sha256'], flush=True)
    print('COMPLETE', args.stage, timeline['total_frames'], 'frames', flush=True)


if __name__ == '__main__':
    main()
