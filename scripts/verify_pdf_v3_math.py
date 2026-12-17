from fractions import Fraction as F
from math import comb,exp
import json
from collections import defaultdict
out={}
out['OQ1']=str(F(364**3-3*364*3276+2*33124,6*comb(52,3)))
out['OQ2']=sum(comb(30,k)*(1/6)**k*(5/6)**(30-k) for k in range(5,31))
out['OQ4']=str(1-F(comb(72,3),90**3))
out['OQ9']=str(F(sum(2*(900-d) for d in range(10,100)),900**2))
out['OQ10']=sum(abs(2*k-100)*comb(100,k)/2**100 for k in range(101))
out['OQ15']=sum(any(sum(v[i] for i in range(3) if mask>>i&1)==5 for mask in range(1,8)) for v in __import__('itertools').product(range(1,7),repeat=3))
d={10:1};ruin=0
for _ in range(10):
 nd=defaultdict(float)
 for x,p in d.items():
  for v in [-1,2,-3,4,-5,6]:
   if x+v<=0:ruin+=p/6
   else:nd[x+v]+=p/6
 d=nd
out['OQ19']=ruin
out['OQ20']=.01*.9**3+.27*.8**3+.72*.7**3
q=[F(1,6) if r<2 else F(0) for r in range(101)]
for r in range(101):q[r]=sum((F(k==2) if k>r else q[r-k]) for k in range(1,7))/6
out['OQ17']=float(q[100])
def solve(states,moves):
 n=len(states);idx={s:i for i,s in enumerate(states)};a=[[float(i==j) for j in range(n)]+[1.] for i in range(n)]
 for s,i in idx.items():
  for nxt,p in moves(s):
   if nxt in idx:a[i][idx[nxt]]-=p
 for i in range(n):
  k=max(range(i,n),key=lambda j:abs(a[j][i]));a[i],a[k]=a[k],a[i];v=a[i][i];a[i]=[x/v for x in a[i]]
  for j in range(n):
   if i==j:continue
   v=a[j][i]
   for k in range(i,n+1):a[j][k]-=v*a[i][k]
 return {s:a[i][-1] for s,i in idx.items()}
out['OQ7']=solve(list(range(-9,10)),lambda s:[(s+k,1/6) for k in [-3,-2,-1,1,2,3]])[0]
out['OQ11']=solve([(x,y) for x in range(-4,5) for y in range(-4,5)],lambda s:[((s[0]+x,s[1]+y),.25) for x,y in [(1,0),(-1,0),(0,1),(0,-1)]])[(0,0)]
thresholds=[100//k+1 for k in range(1,7)]
def survival(t):
 l=t/6;p=exp(-l);terms=[p]
 for k in range(1,101):p*=l/k;terms.append(p)
 import math
 return math.prod(sum(terms[:n]) for n in thresholds)
h=.05;n=10000
ET=h/3*(survival(0)+survival(n*h)+sum((4 if i%2 else 2)*survival(i*h) for i in range(1,n)))
out['OQ21']={'rolls':ET,'sum':3.5*ET}
from pathlib import Path
assert out['OQ1']=='5733/17'
assert out['OQ4']=='5578/6075'
assert out['OQ15']==145
assert abs(out['OQ19']-0.2351405188910905)<1e-12
assert abs(out['OQ21']['sum']-334.9152313160537)<1e-6
print(json.dumps(out,indent=2))
(Path(__file__).resolve().parents[1]/'artifacts/pdf-v3/math-checks.json').write_text(json.dumps(out,indent=2)+'\n')
