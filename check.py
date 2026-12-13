# Independent integer-scaled Bellman and forward-distribution verifier.
import json,itertools,math,sys
from pathlib import Path
D=8000
cohort=json.loads(Path('cohort.json').read_text());rows=json.loads((Path(sys.argv[1] if len(sys.argv)>1 else 'results/first')/'cases.json').read_text())
assert len(rows)==72;checks=0
for c in cohort:
 transitions={}
 for s in range(8):
  for a in range(8):
   prob=[]
   for ns in range(8):
    z=1
    for i in range(3):
     numerator=20 if a&(1<<i) else c['passive'][i][int(bool(s&(1<<i)))]
     z*=numerator if ns&(1<<i) else 20-numerator
    prob.append(z)
   assert sum(prob)==D;transitions[s,a]=prob
 # A separate unrestricted backward table reconstructs the repair control.
 free={(4,s,b):0 for s in range(8) for b in range(5)};free_policy={}
 for t in reversed(range(4)):
  for state in range(8):
   for budget in range(5):
    scores={a:sum(transitions[state,a][ns]*(ns.bit_count()*D**(3-t)+free[t+1,ns,budget-a.bit_count()]) for ns in range(8)) for a in range(8) if a.bit_count()<=budget}
    free[t,state,budget]=max(scores.values());free_policy[t,state,budget]=min(a for a,v in scores.items() if v==free[t,state,budget])
 for calendar,cap in enumerate(c['calendars']):
  r=next(x for x in rows if x['case_id']==c['id'] and x['calendar']==calendar);assert r['capacity']==cap
  assert abs(r['unrestricted_upper_reference']-free[0,c['initial'],4]/D**4)<1e-12
  quota=[0]*4
  remaining=4
  for level in range(3):
   for t in range(4):
    if cap[t]>level and remaining:quota[t]+=1;remaining-=1
  assert quota==r['quota']
  value={(4,s,b):0 for s in range(8) for b in range(5)};best_actions={}
  for t in reversed(range(4)):
   for s in range(8):
    for b in range(5):
     outcomes={a:sum(transitions[s,a][ns]*(ns.bit_count()*D**(3-t)+value[t+1,ns,b-a.bit_count()]) for ns in range(8)) for a in range(8) if a.bit_count()<=min(b,cap[t])}
     value[t,s,b]=max(outcomes.values());best_actions[t,s,b]=min(a for a,v in outcomes.items() if v==value[t,s,b])
  for method,data in r['methods'].items():
   table={(x['step'],x['state'],x['budget']):x['action'] for x in data['policy']};assert len(table)==160
   for (t,s,b),a in table.items():
    assert 0<=a<8 and a.bit_count()<=min(cap[t],b)
    if method=='capacity_aware':assert a==best_actions[t,s,b]
    ranks=sorted(range(3),key=lambda i:(c['passive'][i][int(bool(s&(1<<i)))],i))
    if method=='clip_after_planning':
     available=[i for i in ranks if free_policy[t,s,b]&(1<<i)][:cap[t]]
     assert a==sum(2**i for i in available)
    if method=='quota_greedy':assert a==sum(2**i for i in ranks[:min(quota[t],b)])
    checks+=1
   dist={(c['initial'],4):1};reward_scaled=0
   for t in range(4):
    nxt={}
    trace=data['occupancy'][t];assert trace['step']==t+1
    actual={(x['state'],x['budget']):x['probability'] for x in trace['states']}
    assert set(actual)=={k for k,v in dist.items() if v}
    for key,mass in dist.items():assert abs(actual.get(key,0)-mass/D**t)<1e-12
    spend=sum(mass*table[t,s,b].bit_count() for (s,b),mass in dist.items())
    assert abs(trace['expected_activations']-spend/D**t)<1e-12
    for (s,b),mass in dist.items():
     a=table[t,s,b]
     for ns,prob in enumerate(transitions[s,a]):
      if not prob:continue
      nm=mass*prob;reward_scaled+=nm*ns.bit_count()*D**(3-t);key=(ns,b-a.bit_count());nxt[key]=nxt.get(key,0)+nm
    dist=nxt;assert sum(dist.values())==D**(t+1)
   f=data['value'];assert f['numerator']*D**4==reward_scaled*f['denominator']
   assert abs(data['expected_reward']-reward_scaled/D**4)<1e-12
   if method=='capacity_aware':assert reward_scaled==value[0,c['initial'],4]
  assert r['methods']['capacity_aware']['expected_reward']>=r['methods']['clip_after_planning']['expected_reward']-1e-12
print(json.dumps(dict(rows=len(rows),policy_actions_checked=checks,integer_oracle_passed=True)))

summary=json.loads((Path(sys.argv[1] if len(sys.argv)>1 else 'results/first')/'summary.json').read_text())
deltas=[]
for c in cohort:
 selected=[r for r in rows if r['case_id']==c['id']]
 deltas.append(sum(r['methods']['capacity_aware']['expected_reward']-r['methods']['clip_after_planning']['expected_reward'] for r in selected)/3)
assert abs(summary['primary_mean_reward_gain']-sum(deltas)/24)<1e-12
import random
rng=random.Random(90899);boot=sorted(sum(deltas[rng.randrange(24)] for _ in range(24))/24 for _ in range(2000))
assert summary['conditional_case_bootstrap95']==[boot[49],boot[1949]]
assert summary['case_wins']==sum(x>1e-12 for x in deltas)
assert summary['case_losses']==sum(x< -1e-12 for x in deltas)
assert summary['case_ties']==sum(abs(x)<=1e-12 for x in deltas)
print('Paired summary and fixed bootstrap verified.')
