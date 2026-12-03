"""AV01 independent numeric oracle for scene mesh anchors (not visual acceptance)."""
import math

PROFILE='7bc1632bc9ba66115067a677b68099d1b1d6ad8190ba8559ed166c2c9ea77178'
REQUIRED={'clover','tortoise','basket','cup-1','cup-2','plate','jug','stool','cloth-yellow','loose-leaf'}

def validate_contacts(rows):
    if not rows:raise ValueError('missing actual mesh diagnostics')
    findings=[];max_grip=0;max_bite=0;max_root_step=0;max_slide=0;max_joint=0;min_support=4;previous=None
    # ~2 pixels in draft action framing; support tolerance covers 0.026-unit card stock.
    contact_tolerance=.035;support_tolerance=.04
    for row in rows:
        f=row['state']['frame'];s=row['state']
        def need(ok,why):
            if not ok:findings.append({'frame':f,'problem':why})
        need(row['finite_transforms'] is True,'non-finite geometry/transform')
        need(row['profile_hash']==PROFILE,'profile binding')
        need(row['leaf_instances']==1,'exactly one loose leaf')
        need(REQUIRED.issubset(set(row['registry_ids'])),'asset inventory')
        need(len(row['registry_ids'])==len(set(row['registry_ids'])),'duplicate instance')
        need(len(row['footBottoms']['clover'])==2 and len(row['footBottoms']['tortoise'])==4,'anatomy anchors')
        need(any(abs(p[1])<=.001 for p in row['footBottoms']['clover']),'Clover both feet airborne')
        supports=sum(abs(p[1])<=.005 for p in row['footBottoms']['tortoise']);min_support=min(min_support,supports)
        need(supports>=2,'tortoise insufficient planted support')
        for joint in row['legJoints']:
            for left,right in [('hip','upperEnd'),('knee','lowerEnd'),('ankle','lowerStart')]:
                gap=math.dist(joint[left],joint[right]);max_joint=max(max_joint,gap)
                need(gap<=.005,'Clover disconnected knee/hip/ankle')
        for actor in ['clover','tortoise']:
            for i,point in enumerate(row['footBottoms'][actor]):
                need(all(math.isfinite(v) for v in point) and point[1]>=-.02,actor+' foot penetrates ground')
                need(math.dist(point,s[actor]['feet'][i])<=.02,actor+' foot mesh/pose mismatch')
        for identity,p in row['props'].items():
            need(p['owner']==s['props'][identity]['owner'],'owner not applied to '+identity)
            if p['owner'].startswith('clover.'):
                error=math.dist(p['grip'],row['actualHands'][p['owner'].split('.')[1]])
                max_grip=max(max_grip,error);need(error<=contact_tolerance,f'{identity} grip gap {error:.5f}')
            if p['support_point'] is not None:
                gap=p['base'][1]-p['support_point'][1]
                need(abs(gap)<=support_tolerance,f'{identity} support gap {gap:.5f}')
        if s['action']['bite']:
            error=math.dist(row['mouth'],row['leafTip']);max_bite=max(max_bite,error)
            need(error<=contact_tolerance,f'leaf mouth gap {error:.5f}')
        if f==1259:need(math.dist(row['mouth'],row['leafTip'])<=contact_tolerance,'contact required before ownership change')
        need(s['props']['loose-leaf']['owner']==('basket' if f<1260 else 'tortoise.mouth'),'leaf ownership event order')
        if f<1302:need(s['clover']['gazeY']>=0,'Clover looks down before trigger')
        if any(c['kind']=='gentle-foot-contact' for c in s['action']['contacts']):
            need(row['foot_contact_error']<=contact_tolerance,'foot contact missing')
        need(s['clover']['knowledge']==('table-mystery' if f<1302 else 'tortoise-revealed'),'knowledge order')
        if previous and f==previous['state']['frame']+1:
            for actor in ['clover','tortoise']:
                step=math.dist(s[actor]['position'],previous['state'][actor]['position'])
                max_root_step=max(max_root_step,step);need(step<=.18,f'{actor} root jump {step:.5f}')
                for i,p in enumerate(row['footBottoms'][actor]):
                    old=previous['footBottoms'][actor][i]
                    if abs(p[1])<=.001 and abs(old[1])<=.001:
                        slip=math.dist(row['soleEdges'][actor][i],previous['soleEdges'][actor][i]);max_slide=max(max_slide,slip)
                        need(slip<=.015,actor+' planted sole slides/rotates')
            for identity,p in row['props'].items():
                step=math.dist(p['base'],previous['props'][identity]['base'])
                need(step<=.25,f'{identity} jump {step:.5f}')
                if identity in ['basket','cup-1','cup-2','plate','jug','cloth-yellow']:
                    drift=max(abs(a-b) for a,b in zip(p['shell_relative_matrix'],previous['props'][identity]['shell_relative_matrix']))
                    need(drift<=.001,'shell relative drift '+identity)
        previous=row
    if findings:
        raise ValueError('AV01 mesh/contact validation: '+repr(findings[:20])+f'; total={len(findings)}')
    return {'status':'PASS','frames':len(rows),'max_grip_error':max_grip,'max_bite_error':max_bite,'max_root_step':max_root_step,'max_planted_sole_displacement':max_slide,'max_leg_joint_gap':max_joint,'min_tortoise_support_feet':min_support,
            'contact_tolerance_units':contact_tolerance,'support_tolerance_units':support_tolerance,
            'limits':['Numeric anchors do not establish occlusion, expression, planted-foot perception, comedy, child comprehension or human acceptance.']}
