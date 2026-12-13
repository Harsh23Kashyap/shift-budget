import json,random
from pathlib import Path
cases=[]
for seed in range(90800,90824):
 r=random.Random(seed)
 cases.append(dict(id=f'C{len(cases)+1:02}',seed=seed,n=3,horizon=4,budget=4,initial=r.randrange(8),passive=[[r.randint(1,3),r.randint(10,17)] for _ in range(3)],calendars=[[2,2,2,2],[0,2,2,2],[2,0,2,2]]))
Path('cohort.json').write_text(json.dumps(cases,indent=2)+'\n')
