"""Offline source/PCM/cache checks for the two actually generated An cues."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from scripts.lucylab_voice import make_plan, measured, run_trial


def read(path):
    return json.loads(path.read_text())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    film = ROOT / 'films/nguoi-viet-phan-tiep-theo'
    source = film / 'dialogue-trial'
    media = film / 'media/an-dialogue-trial-20261202'
    mapping = read(source / 'cue-map.json')
    assert sha(ROOT / mapping['source']) == mapping['source_sha256']
    assert sha(ROOT / mapping['reference_timeline']) == mapping['reference_timeline_sha256']
    timeline = read(ROOT / mapping['reference_timeline'])
    reference = {c['id']: c for c in timeline['cues']}
    unit = next(u for u in read(film / 'source-units.json') if u['id'] == 'u066')
    text = (source / 'an.txt').read_text()
    assert text.strip() == unit['text']
    plan = make_plan(text, voice_id='ijtrbdnpVgXpMzzpCKoHP6', limit=2)
    assert plan == read(source / 'plan.json')
    state = read(media / 'trial.json')
    assert state['plan'] == plan and len(state['cues']) == 2
    receipt = read(Path(__file__).with_name('live-result.json'))['dialogue']
    for cue, link, exported in zip(state['cues'], mapping['cues'], receipt['cues']):
        original = reference[link['original_cue_id']]
        assert cue['id'] == link['trial_cue_id']
        assert cue['text'] == link['text'] == original['text']
        assert link['source_unit_ids'] == ['u066'] and link['speaker'] == 'an'
        assert cue['status'] == 'COMPLETE' and len(cue['attempts']) == 1
        path = media / cue['file']
        meta = measured(path)
        assert meta == cue['audio'] == exported['audio']
        probe = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(path)]))['streams'][0]
        assert probe['codec_name'] == 'pcm_s16le'
        assert int(probe['sample_rate']) == meta['sample_rate'] == 24000
        assert probe['time_base'] == '1/24000' and probe['duration_ts'] == meta['samples']
        pcm = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-f', 's16le', '-'])
        with wave.open(str(path), 'rb') as stream:
            original_pcm = stream.readframes(stream.getnframes())
        assert pcm == original_pcm and len(pcm) == meta['samples'] * meta['channels'] * 2
        print(f"PASS dialogue {cue['id']}: {meta['samples']} samples, full decode matches PCM")
    unchanged = mapping['unchanged_narrator_cues']
    assert len(unchanged) == 12 and set(unchanged) == set(reference) - {'c0006', 'c0007'}
    for cue_id in unchanged:
        cue = reference[cue_id]
        assert sha(film / 'media/narrative-r1' / cue['audio']) == cue['audio_sha256']
    assert sha(film / 'media/narrative-r1/segments/pilot.mp4') == 'dcbcb6dd794c5ef69cedef6e44e2b1970cb9f71ee39a8c883147dd2811c5ee3b'
    class NoNetwork:
        def synthesize(self, *args):
            raise AssertionError('Unexpected synthesis during cache verification')
        def download(self, *args):
            raise AssertionError('Unexpected download during cache verification')
    assert run_trial(plan, media, NoNetwork()) == state
    registry = read(ROOT / 'profiles/channels/narrative/dialogue-voices.json')
    candidate = registry['voices'][0]
    assert candidate['userVoiceId'] == plan['voice_id']
    assert candidate['selection_status'] == 'USER_SELECTED_FOR_TRIAL'
    assert candidate['listening_status'] == 'NOT_VERIFIED'
    assert read(ROOT / registry['narrator_profile'])['values']['narration']['voice_id'] == 'vobfq29MDccJJPpsVLHZxV'
    print('PASS source map, candidate registry, cached resume and unchanged narrative-r1')


if __name__ == '__main__':
    main()
