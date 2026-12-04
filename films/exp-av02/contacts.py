"""Actual rig outputs, not just requested targets; creative meaning still needs AV."""
import math

def validate_contacts(rows):
    errors=[];max_hand=0;max_slip=0;previous=None;amount=1
    def need(ok,f,why):
        if not ok:errors.append({'frame':f,'issue':why})
    for r in rows:
        s=r['state'];f=s['frame']
        need(r['finite_transforms'],f,'nonfinite transform')
        need(r['snow_instances']==r['cone_instances']==1,f,'prop duplicated')
        need(len(r['registry_ids'])==len(set(r['registry_ids'])),f,'duplicate identity')
        need(s['snow']['amount']<=amount+1e-8,f,'remnant regrowth');amount=s['snow']['amount']
        for actor in ['em','kit']:
            for side in ['left','right']:
                gap=math.dist(r['actualHands'][actor][side],s[actor]['hands'][side]);max_hand=max(max_hand,gap)
                need(gap<=.035,f,f'{actor}.{side} unreachable hand {gap:.4f}')
            need(any(abs(p[1])<.001 for p in r['footBottoms'][actor]),f,actor+' both feet airborne')
        for name,p in r['props'].items():
            need(p['owner']==s[name]['owner'] and math.dist(p['position'],s[name]['position'])<.001,f,'prop state not applied')
            if p['owner'] in ['Em.right','Kit.left']:
                actor,side=p['owner'].split('.');gap=math.dist(p['position'],r['actualHands'][actor.lower()][side])
                need(gap<=.035,f,f'{name} grip missing {gap:.4f}')
        if f>=1265:need(math.dist(r['actualHands']['em']['right'],r['props']['cone']['position'])<.035,f,'Kit released before Em contact')
        if previous and previous['state']['frame']==f-1:
            for actor in ['em','kit']:
                for p,q in zip(r['footBottoms'][actor],previous['footBottoms'][actor]):
                    if abs(p[1])<.001 and abs(q[1])<.001:
                        slip=math.dist(p,q);max_slip=max(max_slip,slip);need(slip<.015,f,'planted foot slide')
                for side in ['left','right']:
                    step=math.dist(r['actualHands'][actor][side],previous['actualHands'][actor][side]);need(step<.18,f,f'{actor} hand discontinuity {step:.4f}')
        previous=r
    if errors:raise ValueError(str(errors[:25])+f'; total={len(errors)}')
    return {'status':'PASS','frames':len(rows),'max_hand_target_error':max_hand,'max_planted_slip':max_slip,'scope':'NUMERIC_MESH_ONLY'}
