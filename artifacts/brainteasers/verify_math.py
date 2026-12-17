"""Independent finite checks for the brainteaser review. No database writes."""
import json, math, heapq
from functools import lru_cache
from fractions import Fraction
from pathlib import Path
results={}
# Wythoff game: enumerate every legal move; terminal (0,0) loses.
W={}; moves={}
for total in range(61):
 for a in range(36):
  b=total-a
  if not 0<=b<=35: continue
  successors=[(x,b) for x in range(a)]+[(a,y) for y in range(b)]+[(a-k,b-k) for k in range(1,min(a,b)+1)]
  winning=[p for p in successors if not W[p]]
  W[a,b]=bool(winning);moves[a,b]=winning
results['chocolates']={'winning_moves_from_25_35':moves[25,35], '25_25_winning':W[25,25]}
# Exact, not at-most, ten knight moves.
s={(0,0)}
for _ in range(10):s={(x+dx,y+dy) for x,y in s for dx,dy in [(1,2),(2,1),(-1,2),(-2,1),(1,-2),(2,-1),(-1,-2),(-2,-1)]}
results['knight_exactly_10']=len(s)
# HH:MM palindromes in a repeating 24h clock.
pal=[60*h+m for h in range(24) for m in range(60) if (f'{h:02}{m:02}')==(f'{h:02}{m:02}')[::-1]]
gaps=[((pal[(i+1)%len(pal)]-t)%1440,t,pal[(i+1)%len(pal)]) for i,t in enumerate(pal)]
results['palindromes']={'count':len(pal),'min':min(gaps),'max':max(gaps)}
# Pairwise coprime subset: prime-mask dynamic programming, including 1.
primes=[p for p in range(2,31) if all(p%d for d in range(2,math.isqrt(p)+1))]
dp={0:(0,[])}
for n in range(1,31):
 mask=sum(1<<i for i,p in enumerate(primes) if n%p==0)
 for m,(v,ls) in list(dp.items()):
  if not m&mask and v+n>dp.get(m|mask,(-1,[]))[0]:dp[m|mask]=(v+n,ls+[n])
results['coprime_subset']=max(dp.values())
# Minimum decimal number for a digit product via exact factor DP.
@lru_cache(None)
def digits(target,minimum=2):
 if target==1:return ''
 candidates=[]
 for d in range(minimum,10):
  if target%d==0:
   suffix=digits(target//d,d)
   if suffix is not None:candidates.append(str(d)+suffix)
 return min(candidates,key=lambda s:(len(s),s)) if candidates else None
results['digit_products']={str(n):digits(n) for n in [96,10000]}
# Dijkstra on bridge states (bit mask of persons on far side, torch side).
def bridge(times):
 target=(2**len(times)-1,1);queue=[(0,0,0,[])];dist={(0,0):0}
 while queue:
  t,mask,side,path=heapq.heappop(queue)
  if (mask,side)==target:return {'minutes':t,'moves':path}
  if t!=dist[mask,side]:continue
  available=[i for i in range(len(times)) if (mask>>i&1)==side]
  import itertools
  for k in [1,2]:
   for group in itertools.combinations(available,k):
    nxt=mask
    for i in group:nxt^=1<<i
    nt=t+max(times[i] for i in group);state=(nxt,1-side)
    if nt<dist.get(state,10**9):dist[state]=nt;heapq.heappush(queue,(nt,*state,path+[{'people':[times[i] for i in group],'to_far':side==0}]))
results['bridges']=[bridge([1,2,5,10]),bridge([4,5,6,7])]
stage_one=Fraction(1000,5)
stage_two=Fraction(1000,3)
remaining_distance=Fraction(1000)-stage_one-stage_two
results['apples_continuous']=str(Fraction(1000)-remaining_distance)
# Fishermen: discard one first, take one third, repeat three times.
for n in range(1,1000):
 remain=n;trace=[]
 for _ in range(3):
  if (remain-1)%3:break
  share=(remain-1)//3;remain=2*share;trace.append((share,remain))
 else:results['fishermen']={'minimum':n,'trace':trace};break
# Tennis: winner stays, loser replaced by resting player; enumerate 17 matches.
sol=[]
def tennis(pair,rest,counts,index,winners,players):
 if any(counts[i]>[8,12,14][i] for i in range(3)):return
 if index==17:
  if counts==[8,12,14]:sol.append((winners[3],players[3]))
  return
 if index>=10 and 1 not in pair:return
 counts=counts.copy()
 for p in pair:counts[p]+=1
 for win in pair:
  loser=pair[1] if win==pair[0] else pair[0]
  tennis((win,rest),loser,counts,index+1,winners+[win],players+[pair])
for pair,rest in [((0,1),2),((0,2),1),((1,2),0)]:tennis(pair,rest,[0,0,0],0,[],[])
results['tennis_winner_stays']={'valid_histories':len(sol),'fourth_match_options':sorted(set((w,tuple(sorted(p))) for w,p in sol))}
assert results['chocolates']['25_25_winning']
assert results['digit_products']=={'96':'268','10000':'255558'}
assert results['bridges'][0]['minutes']==17 and results['bridges'][1]['minutes']==26
Path(__file__).with_name('math-checks.json').write_text(json.dumps(results,indent=2))
print(json.dumps(results,indent=2))

# Additional exact checks, independent of the prose files.
assert results['knight_exactly_10']==741
assert results['coprime_subset'][0]==193
assert all(math.gcd(a,b)==1 for i,a in enumerate(results['coprime_subset'][1]) for b in results['coprime_subset'][1][i+1:])
assert results['apples_continuous']=='1600/3'
assert results['palindromes']['min'][0]==28 and results['palindromes']['max'][0]==251
assert results['fishermen']['minimum']==25
assert results['tennis_winner_stays']['fourth_match_options']==[(2,(0,2))]
outputs=[1+((6*(a-1)+(b-1))%7) for a in range(1,7) for b in range(1,7) if (a,b)!=(6,6)]
assert all(outputs.count(i)==5 for i in range(1,8))
assert Fraction(360)/Fraction(11,2)==Fraction(720,11)
assert sum(str(i).count('2') for i in range(1,10001))==4000
assert 100*(3*100+1)//2==15050
allocations=[[Fraction(35,100),Fraction(25,100)]]*4+[[Fraction(30,100),Fraction(30,100)]]
assert all(sum(a)==Fraction(3,5) for a in allocations)
assert all(p>=Fraction(1,4) for a in allocations for p in a)
print('All independent checks passed.')
