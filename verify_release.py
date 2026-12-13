import hashlib,json,subprocess,sys
from pathlib import Path
for f,digest in json.loads(Path('FREEZE.json').read_text()).items():assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==digest,f
for group in ['first','fresh']:subprocess.run([sys.executable,'check.py','results/'+group],check=True)
for f,digest in json.loads(Path('results/reproduction-proof.json').read_text()).items():
 for group in ['first','fresh']:assert hashlib.sha256(Path('results',group,f).read_bytes()).hexdigest()==digest
web=json.loads(Path('website/data.json').read_text());cases=json.loads(Path('cohort.json').read_text());rows=json.loads(Path('results/first/cases.json').read_text())
assert web['cases']==cases and web['summary']==json.loads(Path('results/first/summary.json').read_text())
assert len(web['rows'])==len(rows)==72
count=0
for r,projection in zip(rows,web['rows']):
 for k,v in r.items():
  if k!='methods':assert projection[k]==v
 for name,m in r['methods'].items():
  w=projection['methods'][name]
  assert w['expected_reward']==m['expected_reward'] and w['occupancy']==m['occupancy']
  assert w['policy']==[[x['step'],x['state'],x['budget'],x['action']] for x in m['policy']]
  count+=len(w['policy'])
assert count==34560
for f,digest in json.loads(Path('publication-manifest.json').read_text())['files'].items():assert hashlib.sha256(Path('website',f).read_bytes()).hexdigest()==digest,f
subprocess.run(['node','--check','website/app.mjs'],check=True)
print('Frozen science, independent first/fresh checks, all34560projectedactions andruntimehashespassed.')
