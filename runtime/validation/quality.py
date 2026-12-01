"""Mechanical binding for human/agent-authored creative assessments; never generates artistic scores."""
from runtime.validation.studio import need, fields, text, index, current, verify_file, PASS

WEIGHTS={'narrative_fidelity':15,'visual_storytelling':15,'scene_continuity':15,'cinematography':10,'character_performance':10,'art_direction':10,'narration_quality':10,'editing_pacing':10,'emotional_impact':5}


def evaluate_review(review,root,artifact_rows):
    fields(review,['stage','kind','targets','categories','findings','verdict','limitations'],'review')
    artifacts=index(artifact_rows,'review artifacts')
    need(review['stage'] in {'pre-production','pilot','final'},'review stage')
    need(review['kind'] in {'self-review','independent-review'},'review kind')
    need(isinstance(review['targets'],dict) and current(review['targets'],artifacts),'review stale targets')
    for key in review['targets']: verify_file(root,artifacts[key])
    need(set(review['categories'])==set(WEIGHTS),'review category set')
    total=0;weight=0
    for key,row in review['categories'].items():
        fields(row,['status','score','assessment_type','evidence','rationale'],'category')
        need(row['status'] in {'VERIFIED','NOT_APPLICABLE','NOT_VERIFIED'} and row['assessment_type'] in {'design','actual'},'review status/type')
        need(text(row['rationale']) and isinstance(row['evidence'],list),'review rationale/evidence')
        if row['status']!='VERIFIED':
            need(row['score'] is None,'unverified/inapplicable cannot have score');continue
        need(type(row['score']) in {int,float} and 1<=row['score']<=5,'review score outside 1–5')
        need(bool(row['evidence']),'review evidence missing')
        for e in row['evidence']:
            need(e.get('artifact_id') in review['targets'] and text(e.get('locator')),'review evidence locator')
        if row['assessment_type']=='actual':
            need(review['stage']!='pre-production','actual quality cannot be scored from pre-production')
            kinds={artifacts[e['artifact_id']]['kind'] for e in row['evidence']}
            needed={'audio','pilot','delivery'} if key=='narration_quality' else {'pilot','delivery'}
            need(bool(kinds&needed),'actual quality requires media evidence')
        total+=row['score']*WEIGHTS[key];weight+=WEIGHTS[key]
    need(review['verdict'] in PASS|{'HOLD','BLOCKED','NOT_VERIFIED'},'review verdict')
    findings=index(review['findings'],'review findings')
    for f in findings.values():
        need(f.get('severity') in {'CRITICAL','MAJOR','MINOR','SUGGESTION'} and type(f.get('blocking')) is bool and f.get('status') in {'OPEN','RESOLVED','DEFERRED','DISCLOSED'},'review finding shape')
    blocking=any(f['severity'] in {'CRITICAL','MAJOR'} and f['blocking'] and f['status']!='RESOLVED' for f in findings.values())
    need(not blocking or review['verdict'] in {'HOLD','BLOCKED'},'blocking finding overrides score')
    need(weight>0 or review['verdict']=='NOT_VERIFIED','no assessed evidence for verdict')
    return {'verdict':review['verdict'],'weighted_score':round(total/weight,3) if weight else None,'observed_weight':weight,'unassessed_weight':100-weight,'scope':review['stage']+' design/evidence only','independence':'NOT_VERIFIED_BY_THIS_FUNCTION'}
