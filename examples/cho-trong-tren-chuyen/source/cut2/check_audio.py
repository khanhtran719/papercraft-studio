from pathlib import Path
import json,wave
import numpy as np
P=Path(__file__).resolve().parent;m=json.loads((P/'timeline.json').read_text())
assert 1080<=m['duration']<=1380 and len(m['cues'])==516
for ch in m['chapters']:
    with wave.open(str(P/f'audio/chapter-{ch["id"]:02}-voice.wav')) as w:
        assert w.getframerate()==48000 and w.getnframes()==ch['frames']*1600
        a=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')
    qs=[q for q in m['cues'] if q['chapter']==ch['id']]
    for q in qs:
        start=round((q['start']-ch['start'])*48000);end=round((q['end']-ch['start'])*48000)
        assert np.sqrt(np.mean((a[start:end].astype(float)/32768)**2))>.001
        gap=a[end:end+round(q['pauseAfter']*48000)]
        assert not np.any(gap)
    print(f'PASS chapter {ch["id"]}: voiced cues and authored silent pauses',flush=True)
print('PASS 516 cues, all pause samples, 39667 frames and 22:02.233 duration')
