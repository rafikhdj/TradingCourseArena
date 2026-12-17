"""Prepare reversible, optimistic, atomic SQL from the reviewed content.
No database writes or secrets. Run from the repository root.
"""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
folder=root/'artifacts/brainteasers'
review=json.loads((folder/'review.json').read_text())
snapshot=json.loads((folder/'supabase-before-update-20261212.json').read_text())
before={q['id']:q for q in snapshot['questions']}
formulas={
1:r'\sum_{k=1}^{12} k=\frac{12\times13}{2}=78,\qquad \frac{78}{3}=26',
2:r'T=\frac{100}{5+15}=5\ \mathrm{h},\qquad D=25T=125\ \mathrm{miles}',
5:r'f(0)=f(1)=1,\qquad f(n)=f(n-1)+f(n-2)',
6:r'X=6(a-1)+(b-1),\qquad P(Y=j)=\frac{5}{35}=\frac17',
7:r'\#\{k^2\le100\}=\lfloor\sqrt{100}\rfloor=10',
8:r'M=550\pm i\ \mathrm{g},\qquad i=|M-550|',
9:r'm=\sum_{k=0}^{3}\varepsilon_k3^k,\qquad \varepsilon_k\in\{-1,0,1\},\qquad |m|\le40',
11:r'(-1)^{29-1}=(-1)^{28}=1',
14:r'6-\frac{11}{3}=\frac73,\qquad5-\frac{11}{3}=\frac43,\qquad\frac{7/3}{4/3}=\frac74',
17:r'G_{\mathrm{remaining}}\le\min(50,40)=40',
18:r'P=\frac12+\frac12\frac{49}{99}=\frac{74}{99}\approx0.747475',
19:r'\varphi=\frac{1+\sqrt5}{2},\qquad (\lfloor10\varphi\rfloor,\lfloor10\varphi^2\rfloor)=(16,26)',
20:r'11\ \mathrm{people}>10\ \mathrm{possible\ counts}',
21:r'P(S=s)=\frac3{36}=\frac1{12},\qquad s\in\{1,\ldots,12\}',
22:r'\min(1+3\times2+10,\;2\times1+2+5+10)=17',
23:r'N\le\left\lfloor\frac{13\times8}{2}\right\rfloor=52<53',
25:r'12(7-1)+1=73',
28:r'c_i\equiv S-\sum_{j\ne i,\ j\ge2}c_j\pmod{10}',
29:r'C_n=n(n+1)+\frac{n(n-1)}2=\frac{n(3n+1)}2,\qquad C_{100}=15050',
31:r'\begin{aligned}x_1&=\frac{3000-2000}{5}=200\\x_2&=200+\frac{2000-1000}{3}=\frac{1600}{3}\\A_{\mathrm{final}}&=1000-(1000-x_2)=\frac{1600}{3}\end{aligned}',
32:r'N_{k+1}=\frac{2(N_k-1)}3,\qquad25\to16\to10\to6',
33:r'v_5(100!)=\left\lfloor\frac{100}{5}\right\rfloor+\left\lfloor\frac{100}{25}\right\rfloor=24',
34:r'T_{\mathrm{small,after}}=20-x=T_{\mathrm{large}}',
35:r'2^9=512<1000\le1024=2^{10}',
36:r'4\times10^3=4000',
37:r'\min(4+3\times5+7,\;2\times4+5+6+7)=26',
38:r'P(\mathrm{seat\ 100\ is\ free})=\frac12',
40:r'c_i\equiv S-\sum_{j\ne i,\ j\ge2}c_j\pmod2',
41:r'|S_{10}|=21+2\times360=741',
42:r'1-\frac\pi4<\frac rR<\frac14,\qquad0.76<\frac\pi4\approx0.7854',
44:r'5\to16\to27\to38\to49,\qquad x+(11-x)=11',
45:r'V_{\mathrm{water\ in\ wine}}=V_{\mathrm{wine\ in\ water}}',
47:r'2\times6\times8=96,\qquad9\times9=81<96',
48:r'15\times4=60<61\quad\Longrightarrow\quad\max_i n_i\ge5',
49:r'P(HT)=P(TH)=\frac25\frac35=\frac6{25},\qquad P(HT\mid HT\cup TH)=\frac12',
57:r'\left((r+\sum_{i=1}^{5}s_i)\bmod M-r\right)\bmod M=\sum_{i=1}^{5}s_i,\qquad M>5S',
59:r'2K-10\equiv0\pmod4\iff K\ \mathrm{is\ odd}',
60:r'\left\lceil\frac{51}{25}\right\rceil=3',
62:r't=0\to4\to7\to8\to9\ \mathrm{minutes}',
63:r'98+1+1=100,\qquad\frac35\ge\frac12',
64:r'\frac{13\times14}{2}=91<100\le105=\frac{14\times15}{2}',
65:r'100(1-0.99)=M(1-0.98)\quad\Longrightarrow\quad M=50',
67:r'\Delta_{\min}=28\ \mathrm{min},\qquad\Delta_{\max}=251\ \mathrm{min}',
69:r'\omega_{\mathrm{relative}}=6-0.5=5.5\ \mathrm{deg/min},\qquad T=\frac{360}{5.5}=\frac{720}{11}\ \mathrm{min}',
70:r'45-30=15\ \mathrm{minutes}',
71:r'1+11+13+17+19+23+25+27+28+29=193',
72:r'10000=2^4\times5^4,\qquad2\times5^4\times8=10000',
73:r'P(A)=\frac9{10},\qquad P(B)=\frac1{10},\qquad \frac{P(A)}{P(B)}=9',
74:r'\frac{8+12+14}{2}=17\ \mathrm{matches}',
75:r'4(0.35+0.25)+(0.30+0.30)=3,\qquad\frac35=0.60',
}
patches=[]
for r in review['reviews']:
 old=before[r['id']]
 if old['statement']!=r['original']['statement'] or old['answer']!=r['original']['answer'] or old['explanation']!=r['original']['explanation']:
  raise RuntimeError('Source changed since review: '+r['id'])
 pending=r['status']=='incomplete'
 statement=r['proposed_statement'] if not pending else old['statement']
 answer=r['proposed_answer'] if not pending else 'Correction à compléter : aucune réponse fiable ne peut être retenue avec les informations ou la preuve disponibles.'
 parts=[]
 if pending:parts += ['> **Correction à compléter — question exclue des quiz automatiques.** Les données ou la démonstration nécessaires ne sont pas encore suffisantes. La réponse précédente ne doit pas être apprise comme certaine.', '## Pourquoi cette question reste en attente',r['diagnosis']]
 else:parts += ['## Réponse synthétique',r['proposed_answer'],'## Comprendre le cadre',r['proposed_statement']]
 parts += ['## Résolution pas à pas' if not pending else '## Analyse des données manquantes']
 for i,step in enumerate(r['reasoning'],1):parts += [f'### Étape {i}',step]
 if not pending and r['number'] in formulas:parts += ['## Formules et vérification','$$\n'+formulas[r['number']]+'\n$$','Les symboles renvoient aux quantités définies dans la résolution. Vérifier les unités et les hypothèses avant de réutiliser cette formule.']
 parts += ['## Piège à éviter',r['pitfall'],'## Comment présenter le raisonnement en entretien',r['interview'],'## À retenir',r['diagnosis'] if pending else 'La conclusion dépend du cadre explicite ci-dessus. Il faut expliquer la construction et sa justification, puis vérifier que toutes les contraintes de l’énoncé sont respectées.','## Contrôle de la solution',r['validation']]
 if r['sources']:parts += ['Sources : '+', '.join(r['sources'])]
 new={'statement':statement,'answer':answer,'explanation':'\n\n'.join(parts),'theme':'audit:incomplete' if pending else old['theme']}
 patches.append({'id':r['id'],'number':r['number'],'before':{k:old[k] for k in new},'after':new})
assert len(patches)==76
assert all(len(p['after']['explanation'])>700 for p in patches)
(folder/'approved-content-20261212.json').write_text(json.dumps(patches,ensure_ascii=False,indent=2)+'\n')

def sql(rows,title):
 payload=json.dumps(rows,ensure_ascii=False,separators=(',',':'))
 assert '$content_payload$' not in payload and '$content_migration$' not in payload
 return f'''-- {title}
-- 76 existing IDs only. No deletion, insertion or security-policy change.
-- Atomic and idempotent. A concurrent content edit aborts the whole transaction.
BEGIN;
DO $content_migration$
DECLARE
  payload jsonb := $content_payload${payload}$content_payload$::jsonb;
  conflicts integer;
  changed integer;
BEGIN
  PERFORM 1 FROM public.questions q
    WHERE q.id IN (SELECT (e->>'id')::uuid FROM jsonb_array_elements(payload) e)
    FOR UPDATE;
  SELECT count(*) INTO conflicts
  FROM jsonb_array_elements(payload) e
  LEFT JOIN public.questions q ON q.id=(e->>'id')::uuid
  WHERE q.id IS NULL OR q.topic IS DISTINCT FROM 'brainteaser'
    OR (jsonb_build_object('statement',q.statement,'answer',q.answer,'explanation',q.explanation,'theme',q.theme)
        IS DISTINCT FROM e->'before'
    AND jsonb_build_object('statement',q.statement,'answer',q.answer,'explanation',q.explanation,'theme',q.theme)
        IS DISTINCT FROM e->'after');
  IF conflicts>0 THEN
    RAISE EXCEPTION 'Content changed or IDs unavailable: % conflicts. Nothing applied.', conflicts;
  END IF;
  UPDATE public.questions q
  SET statement=e->'after'->>'statement', answer=e->'after'->'answer',
      explanation=e->'after'->>'explanation', theme=e->'after'->>'theme'
  FROM jsonb_array_elements(payload) e
  WHERE q.id=(e->>'id')::uuid AND q.topic='brainteaser'
    AND jsonb_build_object('statement',q.statement,'answer',q.answer,'explanation',q.explanation,'theme',q.theme)
        IS DISTINCT FROM e->'after';
  GET DIAGNOSTICS changed = ROW_COUNT;
  RAISE NOTICE 'Content rows updated: % (already applied rows unchanged).', changed;
END $content_migration$;
COMMIT;
SELECT count(*) AS total_brainteasers,
       count(*) FILTER (WHERE theme='audit:incomplete') AS awaiting_completion,
       min(length(explanation)) AS shortest_explanation_characters
FROM public.questions WHERE topic='brainteaser';
'''
(root/'supabase/20261212_brainteaser_detailed_corrections.sql').write_text(sql(patches,'Detailed brainteaser corrections — 2026-12-12'))
rollback=[{**p,'before':p['after'],'after':p['before']} for p in patches]
(folder/'rollback-20261212.sql').write_text(sql(rollback,'Restore brainteaser snapshot — 2026-12-12'))
print(json.dumps({'questions':len(patches),'complete':68,'awaiting_completion':8,'formulas':len(formulas),'min_explanation_characters':min(len(p['after']['explanation']) for p in patches),'max_explanation_characters':max(len(p['after']['explanation']) for p in patches)},indent=2))
