import hashlib,json,os,subprocess,sys
from pathlib import Path
D=Path(__file__).resolve().parent;S=D.parent;R=Path('/Users/trankhanh/MyFolder/Tools/papercraft-studio');W=S/'work';F=Path('films/bon-phong-mot-can-nha');P=json.load((S/'packet.json').open())
def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(65536),b''):h.update(b)
 return h.hexdigest()
def git(*args):return subprocess.check_output(['git','--no-optional-locks','-C',str(R),*args],text=True).strip()
checks=[];snap={}
for name,item in {'state':{'path':'production-state.json','sha256':P['parent_state']['sha256']},**P['inputs']}.items():
 for base in [R,W]:
  p=base/F/item['path'];h=sha(p);snap[str(p)]=h;checks.append({'name':name,'path':str(p),'expected':item['sha256'],'actual':h,'pass':h==item['sha256']})
for name,expected in P['prior_staged_outputs'].items():
 p=W/F/'design-r5'/name;h=sha(p);snap[str(p)]=h;checks.append({'name':name,'expected':expected,'actual':h,'pass':h==expected})
coverage=[]
for file in sorted(set(P['full_source_coverage_receipts']+P['reading_policy']['inherited_read_coverage'])):
 p=Path(file);snap[str(p)]=sha(p);j=json.load(p.open());coverage.append({'path':file,'sha256':snap[str(p)],'evidence_owner':'TEAM','record':j})
 if 'read-coverage' in file:
  for path,data in j.items():
   h=sha(Path(path));snap[path]=h;checks.append({'name':'inherited-coverage-input','path':path,'expected':data['sha256'],'actual':h,'pass':h==data['sha256']})
 else:checks.append({'name':'full-source-team-receipt','path':file,'pass':j['sha256']==P['inputs']['source']['sha256'] and j['line_count']==233})
for path in ['AGENTS.md','FLOW.md','studio/agent-contracts.md','runtime/camera/shot.mjs','vendor/papercraft/skills/papercraft/assets/templates/popup-3d/harness.js','vendor/papercraft/skills/papercraft/assets/lib/paperkit-3d.js','films/bon-phong-mot-can-nha/pilot-r2/scene.js','films/bon-phong-mot-can-nha/pilot-r2/motion.mjs','films/bon-phong-mot-can-nha/pilot-r2/timeline.json']:
 a,b=R/path,W/path;snap[str(a)]=sha(a);snap[str(b)]=sha(b);checks.append({'name':'root-work-runtime-pin','path':path,'pass':sha(a)==sha(b)})
if (R/'final-report.md').exists():snap[str(R/'final-report.md')]=sha(R/'final-report.md')
state=json.load((R/F/'production-state.json').open());checks.append({'name':'revision','pass':state['revision']==16})
head=git('rev-parse','HEAD');status=git('status','--porcelain=v1','--untracked-files=normal');checks.append({'name':'root-head','pass':head=='f421abe84cafd34f3e07534ec153b215b329329a'})
checks.append({'name':'tracked-root-clean','pass':subprocess.call(['git','--no-optional-locks','-C',str(R),'diff','--quiet','HEAD'])==0})
summary={'checks':checks,'hashes':snap,'head':head,'git_status':status,'coverage':coverage,'personal_read':{'source_lines':[111,119],'cinematic_units':['u056','u057','u058','u059','u060']},'actor':os.environ.get('CODEX_THREAD_ID')}
if '--finish' in sys.argv:
 old=json.load((D/'inputs-before.json').open());checks.append({'name':'root-inputs-candidate-unchanged','pass':old['hashes']==snap and old['head']==head and old['git_status']==status});name='inputs-after.json'
else:name='inputs-before.json'
summary['status']='PASS' if all(c['pass'] for c in checks) else 'FAIL'
with (D/name).open('x') as f:json.dump(summary,f,indent=2,ensure_ascii=False)
print(summary['status']+' input hashes, inherited coverage and root integrity; '+str(len(checks))+' checks')
for c in checks:
 if not c['pass']:print(json.dumps(c))
sys.exit(0 if summary['status']=='PASS' else 1)
