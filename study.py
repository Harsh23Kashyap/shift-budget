import itertools,json,random,sys
from fractions import Fraction as F
from functools import lru_cache
from pathlib import Path

def solve(c,cap):
 n=c['n'];H=c['horizon'];B=c['budget']
 @lru_cache(None)
 def transition(state,action):
  q=[20 if action>>i&1 else c['passive'][i][state>>i&1] for i in range(n)]
  return [(s,F(__import__('math').prod(q[i] if s>>i&1 else 20-q[i] for i in range(n)),20**n)) for s in range(1<<n)]
 tables={}
 @lru_cache(None)
 def dp(t,state,budget):
  if t==H:return F(0)
  best=None;pick=None
  for action in range(1<<n):
   cost=action.bit_count()
   if cost>min(cap[t],budget):continue
   value=sum(prob*(s.bit_count()+dp(t+1,s,budget-cost)) for s,prob in transition(state,action))
   if best is None or value>best:best=value;pick=action
  tables[(t,state,budget)]=pick
  return best
 # Compute every state, not only a convenient path.
 for t in range(H-1,-1,-1):
  for state in range(1<<n):
   for b in range(B+1):dp(t,state,b)
 return dp,tables,transition

def evaluate(c,table,transition):
 occupancy={(c['initial'],c['budget']):F(1)};reward=F(0);trace=[]
 for t in range(c['horizon']):
  nxt={};expected_spend=F(0)
  for (s,b),mass in occupancy.items():
   a=table[t,s,b];cost=a.bit_count();expected_spend+=mass*cost
   for ns,prob in transition(s,a):
    if not prob:continue
    nm=mass*prob;reward+=nm*ns.bit_count();key=(ns,b-cost);nxt[key]=nxt.get(key,F(0))+nm
  trace.append(dict(step=t+1,expected_activations=float(expected_spend),states=[dict(state=s,budget=b,probability=float(m)) for (s,b),m in sorted(occupancy.items()) if m]));occupancy=nxt
 return reward,trace

def encode(x):return {'numerator':x.numerator,'denominator':x.denominator}
rows=[]
for c in json.loads(Path('cohort.json').read_text()):
 free,unrestricted,tr=solve(c,[3]*4)
 for index,cap in enumerate(c['calendars']):
  exact,policy,_=solve(c,cap);clipped={};quota={};q=[0]*4;left=4
  while left:
   for t in range(4):
    if q[t]<cap[t] and left:q[t]+=1;left-=1
  for t,s,b in policy:
   rank=sorted(range(3),key=lambda i:(-(20-c['passive'][i][s>>i&1]),i))
   selected=[i for i in rank if unrestricted[t,s,b]>>i&1][:cap[t]]
   clipped[t,s,b]=sum(1<<i for i in selected)
   quota[t,s,b]=sum(1<<i for i in rank[:min(q[t],b)])
  methods={}
  for name,table in [('capacity_aware',policy),('clip_after_planning',clipped),('quota_greedy',quota)]:
   val,trace=evaluate(c,table,tr)
   methods[name]=dict(value=encode(val),expected_reward=float(val),policy=[dict(step=t,state=s,budget=b,action=a) for (t,s,b),a in sorted(table.items())],occupancy=trace)
  assert methods['capacity_aware']['value']==encode(exact(0,c['initial'],4))
  rows.append(dict(case_id=c['id'],calendar=index,capacity=cap,quota=q,unrestricted_upper_reference=float(free(0,c['initial'],4)),methods=methods))
case_deltas=[]
for c in json.loads(Path('cohort.json').read_text()):
 rr=[r for r in rows if r['case_id']==c['id']];case_deltas.append(sum(r['methods']['capacity_aware']['expected_reward']-r['methods']['clip_after_planning']['expected_reward'] for r in rr)/3)
rng=random.Random(90899);boots=sorted(sum(rng.choice(case_deltas) for _ in case_deltas)/len(case_deltas) for _ in range(2000))
summary=dict(cases=24,calendar_rows=len(rows),primary_mean_reward_gain=sum(case_deltas)/24,conditional_case_bootstrap95=[boots[49],boots[1949]],case_wins=sum(x>1e-12 for x in case_deltas),case_losses=sum(x< -1e-12 for x in case_deltas),case_ties=sum(abs(x)<=1e-12 for x in case_deltas))
out=Path(sys.argv[1] if len(sys.argv)>1 else 'results/first');out.mkdir(parents=True,exist_ok=True)
for name,value in [('cases.json',rows),('summary.json',summary)]: (out/name).write_text(json.dumps(value,indent=2)+'\n')
