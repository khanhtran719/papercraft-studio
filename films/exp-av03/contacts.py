"""Actual rendered rig and surface endpoints. No claim of AV observation."""
import math
def validate_contacts(rows):
    bad=[];previous=None;max_gap=0;mixed=0
    def need(ok,f,text):
        if not ok:bad.append({'frame':f,'issue':text})
    for r in rows:
        s=r['state'];f=s['frame'];need(r['finite_transforms'],f,'nonfinite transform')
        need(r['whale_instances']==1 and r['whaleId']=='whale-one',f,'one whale identity')
        need(r['whaleScale']==[1,1,1],f,'body scale changed')
        need(math.dist(r['whalePosition'],s['whale']['position'])<1e-6,f,'body not on authored path')
        for side in ['left','right']:
            gap=math.dist(r['actualHands'][side],s['etta']['hands'][side]);max_gap=max(max_gap,gap)
            need(gap<.035,f,'unreachable '+side)
        for i,end in enumerate(r['scarfEnds']):
            need(math.dist(end['start'],s['scarfPoints'][i])<.001,f,'scarf start drift')
            need(math.dist(end['end'],s['scarfPoints'][i+1])<.001,f,'scarf end drift')
        if s['whale']['surface'] in ['crossing','ocean']:
            need(r['scarfEnds'][-1]['end'][0]>=r['paintEdge'],f,'crossing without actual blue connection')
        if len(set(r['materialSlices']))==2:mixed+=1
        if previous and previous['state']['frame']==f-1:
            need(math.dist(r['whalePosition'],previous['whalePosition'])<.12,f,'whale teleport')
            for side in ['left','right']:need(math.dist(r['actualHands'][side],previous['actualHands'][side])<.18,f,'hand jump')
            for p,q in zip(r['footBottoms'],previous['footBottoms']):
                if abs(p[1])<.001 and abs(q[1])<.001:need(math.dist(p,q)<.015,f,'planted foot slide')
        previous=r
    if rows[0]['state']['frame']<=1230 and rows[-1]['state']['frame']>=1320:need(mixed>5,1230,'no observable dual-material body')
    if bad:raise ValueError(str(bad[:20])+f'; total={len(bad)}')
    return {'status':'PASS','frames':len(rows),'max_hand_error':max_gap,'mixed_material_frames':mixed,'scope':'NUMERIC_MESH_ONLY'}
