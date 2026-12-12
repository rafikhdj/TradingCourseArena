# Audit des brainteasers — TradingCourseArena

Source : Supabase, topic `brainteaser`, 76 questions. Export : 2026-11-18T11:11:05.936Z.

Les propositions ci-dessous sont locales. Aucune donnée distante modifiée. Énoncés en anglais, corrections en français.

## Bilan

- Hypothèses ou formulation à préciser : 41
- Énoncé ou preuve essentielle manquante — en attente : 8
- Réponse correcte, preuve à réparer : 2
- Réponse correcte, correction développée : 14
- Réponse ou stratégie incorrecte : 11

## Limites et problème du correcteur automatique

- Les variantes ajoutées sont explicites : les hypothèses proposées ne sont pas prétendues présentes dans la source.
- Les questions incomplete restent en attente ; aucune réponse manquante n’est inventée.
- Les validations par programme portent sur le modèle explicite indiqué, pas sur une origine éditoriale externe.
- Le correcteur actuel compare les textes free_text à l’identique et ne sait pas évaluer un raisonnement équivalent.
- Toutes les propositions sont locales et à relire ; aucune écriture dans Supabase.

## 01. A clock breaks into 3 pieces, each piece has the same sum of numbers. What numbers are on each piece?

ID : `012692c8-3e50-469a-8ce8-12526930161e` · Hypothèses ou formulation à préciser

### Diagnostic
La partition numérique est correcte, mais « pièces » ne signifie pas nécessairement trois secteurs radiaux.

### Contenu actuellement enregistré
Total sum = 78, so 26 per piece. Pieces: {11,12,1,2}, {9,10,3,4}, {5,6,7,8}.

### Énoncé proposé
Partition the numbers 1 to 12 on a clock face into three groups of equal sum. No restriction to contiguous arcs is imposed.

### Réponse proposée
{11,12,1,2}, {9,10,3,4}, {5,6,7,8}; each sum is 26.

### Résolution détaillée
1. La somme 1+…+12 vaut 12×13/2=78. Trois groupes de même somme doivent donc totaliser 26 chacun.
2. Vérifions explicitement : 11+12+1+2=26 ; 9+10+3+4=26 ; 5+6+7+8=26. Chaque nombre apparaît exactement une fois.
3. Cela résout une partition des nombres. Si des contraintes géométriques sont imposées aux cassures, il faut les préciser et fournir un dessin ; une partition correcte ne prouve pas automatiquement une découpe autorisée.

### Piège fréquent
Ne pas supposer que les trois morceaux sont des secteurs ayant le centre comme sommet.

### Présentation en entretien
Annoncer la somme totale, la cible par groupe et vérifier la conservation des douze nombres.

### Validation
Démonstration directe

## 02. Two trains 100 miles apart, one at 5mph, one at 15mph. A bee flies at 25mph between them. How far does the bee fly?

ID : `04946621-647d-4448-a188-0083c578073f` · Hypothèses ou formulation à préciser

### Diagnostic
125 miles est correct si les trains roulent l’un vers l’autre et si l’abeille vole sans arrêt jusqu’à leur rencontre.

### Contenu actuellement enregistré
125 miles. Trains close at 20mph, collide in 5 hours. Bee travels 5 × 25 = 125 miles.

### Énoncé proposé
Two trains start 100 miles apart and travel toward each other at constant speeds of 5 mph and 15 mph. A bee flies continuously at 25 mph back and forth between them until they meet. How far does it fly?

### Réponse proposée
125 miles.

### Résolution détaillée
1. La vitesse de rapprochement est 5+15=20 miles par heure.
2. Le temps avant la rencontre est 100/20=5 heures. L’abeille vole pendant exactement ces cinq heures.
3. Sa distance est donc 25×5=125 miles. Inutile de sommer les allers-retours, même s’ils sont infiniment nombreux dans le modèle idéal.

### Piège fréquent
Confondre la vitesse de rapprochement avec 15−5, qui correspondrait à une poursuite dans le même sens.

### Présentation en entretien
Choisir la variable commune la plus simple : le temps de vol.

### Validation
Démonstration directe

## 03. 3-liter and 5-liter jugs. Measure exactly 4 liters.

ID : `05bbb027-aef0-49c5-85f0-f48bbd5d0d78` · Hypothèses ou formulation à préciser

### Diagnostic
La construction est correcte ; les opérations autorisées et l’accès à l’eau doivent être explicités.

### Contenu actuellement enregistré
Fill 3L, pour into 5L. Fill 3L again, top off 5L (1L remains in 3L). Empty 5L. Pour 1L into 5L. Fill 3L, pour into 5L → 4L in 5L jug.

### Énoncé proposé
Using unmarked 3-litre and 5-litre jugs, an unlimited water source, and a drain, measure exactly 4 litres. You may fill, empty, or pour until one jug is empty or the other full.

### Réponse proposée
Leave 4 litres in the 5-litre jug.

### Résolution détaillée
1. Notons l’état (quantité dans la cruche de 3 L, quantité dans celle de 5 L).
2. Partir de (0,0). Remplir la petite : (3,0), puis transvaser : (0,3). Remplir encore : (3,3), puis compléter la grande : (1,5).
3. Vider la grande : (1,0). Y verser le litre restant : (0,1). Remplir la petite et transvaser : (0,4).
4. Toutes les étapes utilisent seulement un remplissage complet, une vidange ou un transvasement jusqu’à ce qu’une cruche soit vide ou l’autre pleine.

### Piège fréquent
« Verser exactement un litre » sans graduation n’est pas une opération autorisée ; ici le litre est produit par différence de capacités.

### Présentation en entretien
Décrire les états successifs rend la solution vérifiable.

### Validation
Démonstration directe

## 04. 50 prisoners, one room with a light (initially off), random order visits. Strategy for the counter to know all 50 have visited?

ID : `07be2075-ff92-43c5-95f8-5e66164eb43a` · Hypothèses ou formulation à préciser

### Diagnostic
Bonne stratégie, sous hypothèse de visites répétées équitables, accord préalable et interrupteur initialement éteint.

### Contenu actuellement enregistré
One prisoner is the counter. Non-counters: turn light ON once (first time only, if OFF). Counter: turns light OFF each time it's ON and counts. When count = 49, declare all visited.

### Énoncé proposé
Fifty prisoners agree on a strategy before isolation. A light is initially off. One prisoner at a time is chosen independently and uniformly to enter the room, indefinitely; only the light can carry information. How can one prisoner correctly declare that all have visited?

### Réponse proposée
One designated counter counts 49 first-time signals.

### Résolution détaillée
1. Choisir un compteur parmi les 50 prisonniers. Chacun des 49 autres possède un signal utilisable une seule fois.
2. Lorsqu’un non-compteur entre et voit la lampe éteinte, il l’allume s’il n’a pas encore signalé son passage. Sinon il ne change rien.
3. Quand le compteur voit la lampe allumée, il l’éteint et incrémente son total. Chaque allumage correspond à une personne distincte, pas à une visite distincte.
4. Au total 49, les 49 autres sont entrés, et le compteur est lui-même présent : les 50 ont visité. Avec des choix indépendants uniformes, la stratégie termine presque sûrement, mais sans délai maximal déterministe.

### Piège fréquent
Compter 50 signaux ou permettre à un prisonnier de signaler plusieurs fois produit une fausse annonce.

### Présentation en entretien
Distinguer sécurité (aucune fausse annonce) et terminaison (dépend du processus de visites).

### Validation
Démonstration directe

## 05. A rabbit hops 1 or 2 stairs at a time. What sequence describes the number of ways to climb N stairs?

ID : `0b52a6d6-f338-4465-a483-342284ae374e` · Réponse correcte, correction développée

### Diagnostic
La récurrence est correcte ; ajouter les conditions initiales et distinguer chemins et nombres de sauts.

### Contenu actuellement enregistré
The Fibonacci sequence. f(n) = f(n-1) + f(n-2), because the rabbit either came from step n-1 (one hop) or step n-2 (two hops).

### Énoncé proposé
A rabbit hops 1 or 2 stairs at a time. What sequence describes the number of ways to climb N stairs?

### Réponse proposée
f(0)=1, f(1)=1, f(n)=f(n−1)+f(n−2); hence f(n)=F(n+1).

### Résolution détaillée
1. Pour atteindre la marche n, le dernier saut provient soit de n−1, soit de n−2. Ces deux familles de chemins sont disjointes et exhaustives.
2. Il existe un chemin vide pour zéro marche, donc f(0)=1, et un seul pour une marche, f(1)=1.
3. On obtient 1,1,2,3,5,8,… pour n=0,1,2,… . Avec la convention F(0)=0 et F(1)=1, la réponse est F(n+1), pas F(n).
4. Les ordres comptent : pour trois marches, 1+2 et 2+1 sont des chemins différents.

### Piège fréquent
Nommer Fibonacci sans préciser le décalage d’indice laisse une réponse numériquement ambiguë.

### Présentation en entretien
Construire une récurrence à partir d’une partition des possibilités.

### Validation
Démonstration directe

## 06. How can you generate a uniformly distributed random number between 1-7 with only one normal six-sided die?

ID : `0bafcd09-f213-45fa-b245-f9d2436aeaa1` · Réponse ou stratégie incorrecte

### Diagnostic
La transformation premier dé au carré × second dé fusionne des issues ; les sept classes équiprobables ne sont pas définies.

### Contenu actuellement enregistré
Roll the die twice (36 outcomes, exclude (6,6) = 35). Multiply the first die by itself and then by the second die. The 35 outcomes split into 7 brackets of 5 each. The bracket your result falls into gives your number 1-7.

### Énoncé proposé
Using repeated independent rolls of one fair six-sided die, generate an exactly uniform integer from 1 to 7. Retries are allowed.

### Réponse proposée
Roll twice, set X=6(a−1)+(b−1). Reject X=35; otherwise return 1+(X mod 7).

### Résolution détaillée
1. Deux lancers indépendants d’un dé équilibré donnent 36 couples ordonnés équiprobables. Leur codage X=6(a−1)+(b−1) est une bijection vers 0,…,35.
2. Rejeter le seul code 35 et recommencer. Conditionnellement à l’acceptation, les 35 codes 0,…,34 sont uniformes.
3. Chaque reste modulo 7 apparaît cinq fois. La sortie 1+(X mod 7) a donc probabilité 5/35=1/7 pour chaque valeur.
4. L’acceptation vaut 35/36. Le nombre moyen de paires est 36/35 ; le nombre moyen de lancers vaut 72/35. Le rejet termine presque sûrement mais n’a pas de borne fixe sur les lancers.

### Piège fréquent
Appliquer directement modulo 7 à 36 issues introduit un biais ; multiplier deux résultats n’est pas injectif.

### Présentation en entretien
Prouver l’équiprobabilité à partir des issues élémentaires, pas de l’intuition.

### Validation
Démonstration directe

## 07. Light bulbs 1-100 are off. Person i toggles all multiples of i. How many bulbs are ON after 100 people?

ID : `0f1e7f7e-1b52-4d03-a1a0-6bc2644a8476` · Réponse correcte, correction développée

### Diagnostic
Bonne réponse ; la preuve par paires de diviseurs manque.

### Contenu actuellement enregistré
10 bulbs. Only bulbs with a perfect square number stay ON: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100.

### Énoncé proposé
Light bulbs 1-100 are off. Person i toggles all multiples of i. How many bulbs are ON after 100 people?

### Réponse proposée
10 bulbs: 1,4,9,16,25,36,49,64,81,100.

### Résolution détaillée
1. L’ampoule k est basculée une fois pour chaque diviseur positif de k. Elle finit allumée si et seulement si le nombre de diviseurs est impair.
2. En général les diviseurs se regroupent par paires (d,k/d). La seule paire qui se confond est d=√k, lorsque k est un carré parfait.
3. Ainsi seuls les carrés parfaits restent allumés. Il y en a floor(√100)=10.
4. Pour N ampoules, la généralisation immédiate est floor(√N).

### Piège fréquent
Chercher les nombres premiers : un nombre premier a deux diviseurs, donc son ampoule finit éteinte.

### Présentation en entretien
Remplacer une simulation de cent passages par un invariant de parité.

### Validation
Démonstration directe

## 08. 10 bags of 100 coins at 10g each, one bag has coins at 9g or 11g. Find it in one weighing.

ID : `12ac65d4-30bd-4045-b2b4-9524da41bbbf` · Hypothèses ou formulation à préciser

### Diagnostic
Correct pour une balance numérique donnant la masse exacte, pas pour une balance à deux plateaux.

### Contenu actuellement enregistré
Label bags 1-10. Take i coins from bag i. Total should be 550g. The deviation ±i reveals the odd bag number.

### Énoncé proposé
Ten bags contain 100 coins each. Normal coins weigh 10 g. Exactly one bag contains only 9 g coins or only 11 g coins. Identify the bag and whether it is heavy or light with one exact digital-scale measurement.

### Réponse proposée
Weigh 1+2+…+10=55 sampled coins. Bag i causes a deviation of +i or −i grams from 550 g.

### Résolution détaillée
1. Prélever i pièces du sac i, pour i=1,…,10. Sans anomalie, les 55 pièces pèseraient 550 g.
2. Si le sac i contient des pièces de 9 g, l’écart est −i g ; s’il contient des pièces de 11 g, il est +i g.
3. La valeur absolue de l’écart identifie donc le sac, et son signe identifie le sens de l’anomalie. Exemple : 543 g signifie sac 7, pièces de 9 g.
4. Cette solution exige une précision d’au moins un gramme et une seule catégorie de pièces anormales dans un seul sac.

### Piège fréquent
Une balance de comparaison n’a que trois résultats et ne peut identifier vingt cas en un seul usage.

### Présentation en entretien
Clarifier le dispositif de mesure avant de proposer un codage.

### Validation
Démonstration directe

## 09. Minimum weight blocks to measure all integers 1-35 kg on a balance scale.

ID : `13d6efdd-11f3-490e-bf03-aec224d076f2` · Réponse ou stratégie incorrecte

### Diagnostic
Six masses est faux pour une balance autorisant des masses sur les deux plateaux. La contrainte change la réponse.

### Contenu actuellement enregistré
6 blocks: 1, 2, 4, 8, 16, 32 kg. These are powers of 2; any integer from 1 to 63 can be expressed as a binary combination.

### Énoncé proposé
What is the minimum number of fixed positive weights needed to measure every integer mass from 1 to 35 kg on an ideal two-pan balance? Weights may be placed on either pan.

### Réponse proposée
4 weights suffice on either pan: 1,3,9,27 kg. With weights restricted to the opposite pan, 6 are necessary.

### Résolution détaillée
1. Sur deux plateaux, une masse peut être absente, opposée à l’objet, ou du même côté : chaque poids porte un coefficient −1, 0 ou +1.
2. Les poids 1,3,9,27 représentent tous les entiers de −40 à 40 en base trois équilibrée. Ils mesurent donc tous les poids de 1 à 35 kg. Par exemple 35=27+9−1 : mettre 1 kg avec l’objet et 27+9 kg de l’autre côté.
3. Avec seulement trois poids, il existe au plus 3³=27 affectations, donc au plus 13 masses positives distinctes. Il en faudrait au moins 35 : impossible. Quatre est donc minimal.
4. Si tous les poids doivent rester en face de l’objet, il n’y a que deux choix par poids ; 2⁵−1=31<35 et 1,2,4,8,16,32 suffisent avec six poids.

### Piège fréquent
Confondre balance à deux plateaux et pesée par sous-ensembles positifs.

### Présentation en entretien
Commencer par demander si les poids peuvent être placés avec l’objet.

### Validation
Démonstration directe

## 10. What is the smallest sum of initially placed numbers in a valid-looking but unsolvable 9×9 Sudoku?

ID : `17b6a9fc-19ec-4a9d-b346-ab4e25b431f2` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
Le résultat 6 est plausible et documenté, mais l’explication « deux 3 » est fausse. Une construction et une preuve de minimalité sont nécessaires.

### Contenu actuellement enregistré
The minimum sum is found by placing just two numbers that legally create a contradiction. The answer is 6 (placing two 3s that force an impossible arrangement).

### Énoncé proposé
What is the smallest sum of initially placed numbers in a valid-looking but unsolvable 9×9 Sudoku?

### Réponse proposée
6 is a documented candidate minimum; the stored two-3 construction is invalid. Do not publish that explanation.

### Résolution détaillée
1. Deux indices de valeur 3, placés sans conflit direct, ne constituent pas la construction annoncée d’un Sudoku insoluble.
2. Une construction avec quatre 1 et un 2, de somme 6, est décrite par Brain Easer. Elle vise à forcer un 1 dans une case déjà occupée par le 2.
3. Pour une correction publiable, il faut encoder les cinq coordonnées, vérifier l’absence de conflit initial puis prouver l’absence de solution. Il faut séparément exclure toutes les configurations de somme au plus 5 pour établir le minimum.
4. Le présent audit confirme le défaut de la preuve stockée ; il ne certifie pas encore cette minimalité. Garder la question hors du lot de corrections prêtes à intégrer.

### Piège fréquent
Confondre « pas de solution », « plusieurs solutions » et « solution unique ». Ce sont trois problèmes différents.

### Présentation en entretien
Exiger un témoin explicite et une borne inférieure avant d’annoncer un minimum.

### Validation
Preuve stockée réfutée ; reconstruction et minimalité non certifiées

Sources consultées :
- https://braineaser.com/brainteasers/impossible-sudoku/

## 11. 29 cogs in a line. If the first rotates clockwise, which direction does the 29th rotate?

ID : `1a5ffc79-4e60-4aa4-b47b-d83d0ea28c9d` · Hypothèses ou formulation à préciser

### Diagnostic
Correct pour des roues dentées externes successivement engrenées, sans engrenage interne.

### Contenu actuellement enregistré
Clockwise. Each cog reverses direction. Even-numbered cogs go counter-clockwise, odd-numbered go clockwise. 29 is odd → clockwise.

### Énoncé proposé
Twenty-nine external gears form a chain, each meshing only with its neighbours. If the first turns clockwise, which way does the twenty-ninth turn?

### Réponse proposée
Clockwise.

### Résolution détaillée
1. Deux engrenages externes en contact tournent en sens opposés. Entre le premier et le vingt-neuvième il existe 28 contacts.
2. Chaque contact inverse le sens ; après un nombre pair d’inversions le sens initial est retrouvé.
3. Les roues impaires tournent donc comme la première, les roues paires en sens inverse. La taille des roues modifie les vitesses angulaires, pas ce résultat de signe.

### Piège fréquent
Compter 29 inversions alors qu’il n’y a que 28 contacts.

### Présentation en entretien
Identifier si la question porte sur le sens ou sur la vitesse.

### Validation
Démonstration directe

## 12. HELLO is coded as IDMKP (alternating +1/-1 shifts). How do you encode CIAO?

ID : `1ae19025-c9c3-4ccc-8c69-9e72bc7705e0` · Réponse correcte, correction développée

### Diagnostic
Le codage est cohérent avec l’exemple ; règle fournie, donc absence d’ambiguïté sur la transformation.

### Contenu actuellement enregistré
Pattern: +1, -1, +1, -1... So C→D, I→H, A→B, O→N. Answer: DHBN.

### Énoncé proposé
HELLO is coded as IDMKP (alternating +1/-1 shifts). How do you encode CIAO?

### Réponse proposée
DHBN.

### Résolution détaillée
1. Appliquer alternativement +1 puis −1 dans l’alphabet, en recommençant au premier caractère du mot.
2. C+1=D ; I−1=H ; A+1=B ; O−1=N. On obtient DHBN.
3. Vérifier la règle sur HELLO : H→I, E→D, L→M, L→K, O→P, soit IDMKP.
4. Si l’on devait traiter A−1 ou Z+1, il faudrait préciser le bouclage alphabétique ; cela ne change pas CIAO.

### Piège fréquent
Chercher une règle arbitraire supplémentaire alors que l’énoncé la donne déjà.

### Présentation en entretien
Appliquer une convention sans changer son point de départ.

### Validation
Démonstration directe

## 13. 6 ants walk at 1 cm/s on a 100 cm stick. When two ants collide they reverse. How long before the last ant falls off?

ID : `1e3fc951-e376-4801-98f8-c20e93e6c8de` · Réponse ou stratégie incorrecte

### Diagnostic
100 secondes est une borne supérieure, pas une durée exacte sans positions et directions initiales.

### Contenu actuellement enregistré
Exactly 100 seconds. When two ants collide it is equivalent to them walking through each other. The ant starting at 0 takes 100 seconds.

### Énoncé proposé
Six point-like ants move at 1 cm/s on a 100 cm stick. They reverse directions on meeting and fall off at the ends. Regardless of their initial positions and directions, what upper bound can you give for the time until all fall off?

### Réponse proposée
At most 100 seconds; the exact time depends on initial positions and directions.

### Résolution détaillée
1. Quand deux fourmis identiques se rencontrent et échangent leurs directions, on peut échanger leurs étiquettes : les trajectoires non étiquetées sont celles de fourmis qui se traversent.
2. Une fourmi située à x cm du bord gauche met x secondes à sortir si elle va à gauche, et 100−x si elle va à droite.
3. La dernière sortie intervient au maximum de ces temps, tous inférieurs ou égaux à 100. Des positions strictement intérieures donnent même un temps strictement inférieur à 100.
4. Une fourmi très proche d’un bord, dirigée vers l’autre, peut rendre le temps aussi proche de 100 que souhaité. Sans les six positions et directions, aucune durée exacte n’est déterminable.

### Piège fréquent
Inventer une fourmi initialement en 0 allant vers l’intérieur alors que l’énoncé ne le précise pas.

### Présentation en entretien
Distinguer une borne garantie, un supremum et une valeur exacte.

### Validation
Démonstration directe

## 14. Jasper brings 6 logs, Lars 5 logs, Mathijs 0 logs. Mathijs pays $11 instead. How to split the $11?

ID : `1f3da4cc-d78d-4f76-9d49-b54fbff23936` · Hypothèses ou formulation à préciser

### Diagnostic
7 $ et 4 $ supposent une consommation identique des trois personnes et un paiement au prorata du bois fourni au troisième.

### Contenu actuellement enregistré
Jasper gets $7, Lars gets $4. Each consumed 11/3 logs. Jasper contributed 6 - 11/3 = 7/3 extra logs, Lars 5 - 11/3 = 4/3 extra logs. Ratio 7:4.

### Énoncé proposé
Jasper supplies 6 equal logs, Lars supplies 5 and Mathijs none. All three consume equal shares of the 11 logs. Mathijs pays $11 for his share. Split the payment proportionally to the logs Jasper and Lars supplied to Mathijs.

### Réponse proposée
Jasper receives $7 and Lars receives $4.

### Résolution détaillée
1. Les trois personnes consomment ensemble 11 bûches, soit 11/3 chacune si la consommation est égale.
2. Jasper fournit à Mathijs 6−11/3=7/3 bûches au-delà de sa propre part. Lars fournit 5−11/3=4/3.
3. Le rapport des contributions au troisième est donc 7:4. Les 11 $ se répartissent en 7 $ et 4 $.
4. Une répartition 6:5 rémunérerait le bois total apporté, y compris le bois consommé par son propriétaire ; ce n’est pas la règle choisie ici.

### Piège fréquent
Un jugement d’équité n’est pas une solution unique sans règle de répartition explicite.

### Présentation en entretien
Séparer consommation personnelle et contribution au bénéficiaire du paiement.

### Validation
Démonstration directe

## 15. Design two custom 6-sided dice to display all days 01-31 (both dice used each day).

ID : `230c6cc9-9e3b-4744-a72f-c3c1b5e07ca0` · Hypothèses ou formulation à préciser

### Diagnostic
La construction fonctionne si les cubes sont interchangeables et si le 6 peut être retourné pour servir de 9.

### Contenu actuellement enregistré
Die 1: {0,1,2,3,4,5}, Die 2: {0,1,2,6/9,7,8}. The 6 doubles as 9. Both share 0,1,2 for days 10,11,20,21,22.

### Énoncé proposé
Label two interchangeable six-faced cubes so that one digit on each displays every day 01–31. Each face has one digit; an inverted 6 may represent 9.

### Réponse proposée
{0,1,2,3,4,5} and {0,1,2,6,7,8}, with 6 usable as 9.

### Résolution détaillée
1. Les nombres 11 et 22 imposent un 1 et un 2 sur chacun des deux cubes. Pour afficher 01 à 09, on doit pouvoir coupler chaque chiffre avec un zéro.
2. La construction proposée place donc 0,1,2 sur les deux cubes, puis partage 3,4,5 et 6,7,8. Le 6 retourné sert de 9.
3. Les jours 01–09 utilisent un zéro et le chiffre approprié. Pour 10–19, le cube portant le chiffre unité est associé au 1 de l’autre ; même raisonnement pour 20–29.
4. 30 et 31 utilisent le 3 du premier cube avec 0 ou 1 du second. Les cubes peuvent échanger leur position gauche/droite.

### Piège fréquent
Oublier que sans réutilisation du 6 comme 9, on manque de faces.

### Présentation en entretien
Présenter une construction puis couvrir toutes les familles de dates.

### Validation
Démonstration directe

## 16. 66 citizens each earn $1 (total $66). King proposes redistributions; plan passes if yes-votes > no-votes. Max salary for the king?

ID : `2899004a-5c9f-4809-bb2c-5b813a01d01d` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
Le vote du roi, les préférences, l’abstention et les redistributions successives ne sont pas définis. 65 $ n’est pas démontré.

### Contenu actuellement enregistré
The king can obtain $65. Through a series of proposals, he extracts coins from different groups of 33 citizens while keeping a majority satisfied each time.

### Énoncé proposé
66 citizens each earn $1 (total $66). King proposes redistributions; plan passes if yes-votes > no-votes. Max salary for the king?

### Réponse proposée
Underdetermined as written; recover the complete voting and redistribution rules.

### Résolution détaillée
1. Le résultat dépend d’abord du nombre de votants : les 66 citoyens incluent-ils le roi ou y a-t-il 67 participants ?
2. Il faut définir qui vote oui : gain strict, gain ou égalité, préférence secondaire, anticipation des votes futurs ? Une majorité de oui contre non ne fixe pas le traitement des abstentions.
3. Il faut aussi préciser si les montants sont entiers, si la richesse totale reste 66 $, et si le roi peut faire plusieurs propositions.
4. Sans ces règles, différentes variantes donnent des maxima différents. La phrase « extraire des pièces de groupes de 33 » ne constitue ni une construction de votes ni une borne supérieure.

### Piège fréquent
Importer de mémoire la solution d’une variante voisine.

### Présentation en entretien
Le bon réflexe d’entretien est ici de demander les règles manquantes, pas d’inventer une stratégie.

### Validation
Non résoluble de façon unique avec les données stockées

## 17. Bag of 100 shapes (60 circles, 40 triangles; 30 blue, 20 red, 50 green). Remove all blue and circular shapes. Maximum green pieces remaining?

ID : `2a57791d-d0aa-4d41-b660-5bdfd79c9c36` · Réponse correcte, correction développée

### Diagnostic
40 est correct ; montrer à la fois la borne et un arrangement qui l’atteint.

### Contenu actuellement enregistré
40 green pieces. Remove 30 blue circles, 20 red circles, then 10 remaining green circles. 50 - 10 = 40 green remain.

### Énoncé proposé
Bag of 100 shapes (60 circles, 40 triangles; 30 blue, 20 red, 50 green). Remove all blue and circular shapes. Maximum green pieces remaining?

### Réponse proposée
40 green triangles can remain.

### Résolution détaillée
1. Après retrait de toutes les formes circulaires et de toutes les pièces bleues, il ne reste que des triangles verts ou rouges.
2. Il n’existe que 40 triangles au total : on ne peut donc conserver plus de 40 pièces vertes.
3. Pour atteindre 40, placer les 30 bleues, les 20 rouges et 10 vertes parmi les 60 cercles. Les 40 pièces restantes sont toutes des triangles verts.
4. Les totaux de forme et de couleur sont respectés. Une borne supérieure atteinte par une construction prouve l’optimalité.

### Piège fréquent
Supposer que la couleur et la forme sont indépendantes alors qu’on optimise leur association.

### Présentation en entretien
Toujours accompagner un maximum d’une borne et d’un témoin réalisable.

### Validation
Démonstration directe

## 18. Place 50 good + 50 rotten candies in 2 boxes to maximize probability of picking a good candy.

ID : `33cf21e5-ed04-4e6c-8623-449eb3506c67` · Hypothèses ou formulation à préciser

### Diagnostic
Bonne réponse si la boîte est choisie uniformément, puis le bonbon uniformément dans cette boîte, et si les deux boîtes sont non vides.

### Contenu actuellement enregistré
Put 1 good candy in box 1, all others (49 good + 50 rotten) in box 2. P(good) = 1/2×1 + 1/2×49/99 ≈ 0.747.

### Énoncé proposé
Distribute 50 good and 50 rotten candies between two nonempty boxes. A box is chosen with probability 1/2, then a candy uniformly from that box. Maximise the chance of a good candy.

### Réponse proposée
Place one good candy alone; place the other 99 in the other box. Success probability = 74/99 ≈ 74.747%.

### Résolution détaillée
1. Avec un bonbon sain seul dans la première boîte, la probabilité vaut (1/2)×1+(1/2)×49/99=74/99.
2. Pour vérifier le maximum, supposons que la plus petite boîte contienne n≤50 bonbons, dont g sains. La probabilité est P=(1/2)[g/n+(50−g)/(100−n)].
3. Pour n<50, le coefficient de g est positif : à taille fixée, on préfère y mettre le plus de bons bonbons possible, soit g=n. Alors P=(1/2)[1+(50−n)/(100−n)], fonction strictement décroissante de n.
4. Le meilleur n est donc 1. À n=50, P=1/2. La solution est optimale sous le protocole précisé.

### Piège fréquent
Choisir un bonbon uniformément parmi les 100 rendrait toute répartition équivalente à 50%.

### Présentation en entretien
Clarifier l’échantillonnage hiérarchique avant le calcul.

### Validation
Démonstration directe

## 19. Two boxes with 25 and 35 chocolates. Take any from one box OR equal from both. Last chocolate wins. Winning strategy?

ID : `358e5d38-c35b-4100-b25c-29e026e073c1` · Réponse ou stratégie incorrecte

### Diagnostic
Les positions (n,n) sont gagnantes : on peut vider les deux tas. La bonne structure est le jeu de Wythoff.

### Contenu actuellement enregistré
Work backwards. Losing positions are (n, n) for any n>0 and (0,k) or (k,0). From (25,35), take 10 from the box of 35 to reach (25,25)—the opponent is now in a losing position.

### Énoncé proposé
Two players alternate on piles of 25 and 35 chocolates. A move removes a positive integer from one pile, or the same positive integer from both. The player taking the last chocolate wins. Find a winning first move.

### Réponse proposée
Remove 9 from each pile, leaving (16,26). This is the unique winning first move from (25,35).

### Résolution détaillée
1. Le dernier coup gagne, donc (0,0) est perdant. Une position est gagnante si au moins un coup conduit à une position perdante.
2. Les positions perdantes triées sont (floor(kφ),floor(kφ²)), où φ=(1+√5)/2, et leurs permutations. Pour k=10, on obtient (16,26).
3. Depuis (25,35), enlever 9 aux deux tas atteint (16,26). Les coups suivants consistent à revenir vers une position perdante après chaque coup adverse.
4. La proposition enregistrée (25,25) donne au contraire la victoire immédiate à l’adversaire, qui enlève 25 des deux tas. L’énumération de tous les coups et états jusqu’à (35,35) confirme que (16,26) est le seul premier coup gagnant.

### Piège fréquent
Confondre ce jeu avec Nim : l’autorisation de retirer la même quantité aux deux tas modifie les positions perdantes.

### Présentation en entretien
Tester une stratégie contre une réponse adverse évidente avant d’invoquer une théorie.

### Validation
Programmation dynamique exhaustive des coups légaux, verify_math.py

## 20. At a meeting of 11 people (you + 10 colleagues), each colleague shook your hand. Are there certainly 2 people with the same number of handshakes?

ID : `3a356503-e155-4069-9d2e-738610b91d15` · Hypothèses ou formulation à préciser

### Diagnostic
Correct si deux personnes ne se serrent la main qu’une fois et si personne ne se serre sa propre main.

### Contenu actuellement enregistré
Yes. 11 people each shook between 1 and 10 hands. By Pigeonhole (11 people, 10 possible values), at least two shook the same number.

### Énoncé proposé
At a meeting of 11 people including you, each of the other 10 shook your hand. No pair shakes hands more than once and nobody shakes their own hand. Must two people have equal handshake counts?

### Réponse proposée
Yes, at least two people have the same handshake count.

### Résolution détaillée
1. Chaque personne a serré au moins une main : tous les collègues ont serré la tienne, et tu as serré les dix leurs.
2. Aucun des onze participants ne peut avoir plus de dix partenaires distincts. Les nombres possibles sont donc 1,…,10.
3. Onze personnes occupent dix valeurs possibles : deux ont nécessairement le même nombre par le principe des tiroirs.
4. Sans l’hypothèse que tous te saluent, le résultat reste vrai par un autre argument : les degrés 0 et 10 ne peuvent pas coexister dans ce même graphe.

### Piège fréquent
Compter des répétitions de poignées de main au lieu de partenaires distincts.

### Présentation en entretien
Modéliser les personnes par les sommets d’un graphe simple.

### Validation
Démonstration directe

## 21. Customize two 6-sided dice so that rolling them gives each total from 1-12 with equal probability.

ID : `3c1e91e9-5aa1-4bb8-a1d9-da4f9b0116e5` · Hypothèses ou formulation à préciser

### Diagnostic
Construction correcte ; les dés doivent être équilibrés, indépendants et autoriser des faces répétées ainsi que zéro.

### Contenu actuellement enregistré
Die 1: {1,2,3,4,5,6}. Die 2: {0,0,0,6,6,6}. Each total in 1-6 or 7-12 is equally likely (50/50 chance per range).

### Énoncé proposé
Label two fair independent six-sided dice, allowing repeated nonnegative integer labels, so that their sum is uniform on 1,…,12.

### Réponse proposée
Die A: 1,2,3,4,5,6. Die B: 0,0,0,6,6,6. Every sum 1–12 has probability 1/12.

### Résolution détaillée
1. Le deuxième dé vaut 0 avec probabilité 1/2 et 6 avec probabilité 1/2.
2. Si B=0, les six sommes 1,…,6 sont uniformes ; si B=6, les six sommes 7,…,12 le sont aussi.
3. Pour chaque somme, un résultat précis de A est associé à trois faces physiques de B : il existe donc 3 couples favorables parmi 36, soit 1/12.
4. La somme des probabilités vaut 12×1/12=1, et aucune somme extérieure à 1,…,12 n’apparaît.

### Piège fréquent
Confondre faces physiques équiprobables et étiquettes distinctes.

### Présentation en entretien
Construire une distribution en combinant un choix de bloc et un choix au sein du bloc.

### Validation
Démonstration directe

## 22. A(10min), B(5min), C(2min), D(1min) must cross with one torch, max 2 at once. Minimum time?

ID : `3dac4446-ce76-4631-8382-7fb1e0f00059` · Hypothèses ou formulation à préciser

### Diagnostic
17 est correct ; les règles de retour et la vitesse du plus lent doivent être explicites.

### Contenu actuellement enregistré
17 minutes: C+D cross (2), D returns (1), A+B cross (10), C returns (2), C+D cross (2). Total = 17.

### Énoncé proposé
Four people take 1,2,5,10 minutes to cross a bridge. They start together; at most two cross at once, every crossing needs the single torch, and a pair takes the slower time. Minimise the time to get everyone across.

### Réponse proposée
17 minutes: (1,2) go, 1 returns, (5,10) go, 2 returns, (1,2) go.

### Résolution détaillée
1. Tous commencent du même côté et la torche doit accompagner chaque trajet. Deux personnes avancent à la vitesse de la plus lente.
2. Les trajets durent successivement 2,1,10,2,2 minutes, pour un total de 17. Après chaque retour, la torche est du côté des prochaines personnes à déplacer.
3. Pour quatre temps triés a≤b≤c≤d, les deux stratégies optimales candidates coûtent a+3b+d et 2a+b+c+d. Ici elles donnent 17 et 19.
4. Une recherche du plus court chemin sur tous les états personnes/torche confirme 17 et fournit le même témoin.

### Piège fréquent
Faire traverser les lents séparément avec le plus rapide coûte ici deux minutes de plus.

### Présentation en entretien
Préciser qui est de quel côté après chaque traversée.

### Validation
Plus court chemin exhaustif, verify_math.py

## 23. Can 53 bricks of size 1×1×4 fit in a 6×6×6 box?

ID : `41a60ede-81a9-4814-a6cb-9e7495778d33` · Réponse correcte, preuve à réparer

### Diagnostic
Le non est correct dans le modèle aligné sur la grille. Un coin libre dans un arrangement ne prouve pas une impossibilité générale.

### Contenu actuellement enregistré
No. Despite 216/4 = 54 > 53, geometrically only 52 bricks can fit. A 2×2×2 corner space always remains unusable.

### Énoncé proposé
Can 53 non-overlapping 1×1×4 bricks be placed in a 6×6×6 box, with every brick aligned to the unit grid?

### Réponse proposée
No, at most 52 axis-aligned grid bricks fit.

### Résolution détaillée
1. Le volume seul permettrait jusqu’à floor(216/4)=54 briques ; il ne suffit donc pas à exclure 53.
2. Découper le cube en 27 blocs de 2×2×2, puis colorier ces blocs en damier. Une couleur possède 13 blocs, soit 104 cellules unitaires, l’autre 14 blocs, soit 112 cellules.
3. Sur chaque axe, les couleurs alternent par paires de cellules. Une brique 1×1×4 alignée sur la grille couvre exactement deux cellules de chaque couleur, quel que soit son point de départ entier.
4. Chaque brique consomme deux des 104 cellules de la couleur minoritaire : il ne peut y en avoir plus de 52. Cette borne exclut 53, sans supposer un arrangement particulier. Le modèle n’autorise pas ici des briques inclinées ou des coordonnées fractionnaires.

### Piège fréquent
Une construction de 52 briques prouve une borne inférieure, jamais une borne supérieure à elle seule.

### Présentation en entretien
Identifier une ressource plus contraignante que le volume.

### Validation
Démonstration directe

Sources consultées :
- https://blog.tanyakhovanova.com/2022/07/brick-puzzle/

## 24. A says 'We are the same type.' B says 'We are different types.' What type is each person?

ID : `44645b3a-cf6a-4db7-b688-824e1a641470` · Hypothèses ou formulation à préciser

### Diagnostic
La conclusion est correcte si chacun est soit toujours véridique soit toujours menteur.

### Contenu actuellement enregistré
A is a Knave, B is a Knight. This is the only consistent assignment: if A were a Knight, both would be Knights and B's statement would be false—contradiction.

### Énoncé proposé
A and B are each either knights, who always tell the truth, or knaves, who always lie. A says “We are the same type.” B says “We are different types.” Determine their types.

### Réponse proposée
A is a knave; B is a knight.

### Résolution détaillée
1. Supposer A véridique. Sa phrase impose que B ait le même type, donc B serait aussi véridique. Mais B affirme qu’ils sont différents : contradiction.
2. A est donc menteur. Sa phrase « même type » est fausse, ce qui impose des types différents.
3. B est alors véridique, et son affirmation « types différents » est bien vraie. L’affectation est cohérente et unique.

### Piège fréquent
Oublier de vérifier la seconde déclaration après avoir déduit le type de A.

### Présentation en entretien
Faire une analyse de cas et vérifier la cohérence de toutes les contraintes.

### Validation
Démonstration directe

## 25. Minimum people needed to guarantee at least one month has 7+ birthdays?

ID : `47abe3b3-7f8c-40e6-a9d3-563eff4d5d21` · Réponse correcte, correction développée

### Diagnostic
73 est correct ; il s’agit d’une garantie et non d’une probabilité de collision.

### Contenu actuellement enregistré
73 people. With 72 people, each month could have exactly 6. The 73rd person guarantees one month has ≥7. (12 × 6 + 1 = 73)

### Énoncé proposé
Minimum people needed to guarantee at least one month has 7+ birthdays?

### Réponse proposée
73 people.

### Résolution détaillée
1. Pour éviter qu’un mois ait au moins sept anniversaires, on peut placer au maximum six personnes dans chacun des douze mois.
2. Cela autorise 12×6=72 personnes. Cette configuration est réalisable, donc 72 ne garantit rien.
3. La personne numéro 73 doit appartenir à un mois qui en contient déjà six. Le seuil 73 est donc nécessaire et suffisant, sans hypothèse sur la répartition des naissances.

### Piège fréquent
Utiliser une distribution uniforme des anniversaires alors qu’un argument déterministe suffit.

### Présentation en entretien
Distinguer « probable » et « certain » dans la formulation du problème.

### Validation
Démonstration directe

## 26. 25 horses, 5 lanes. Find top 3 fastest with no timing device. Minimum races?

ID : `530330f4-3943-4069-81d3-c4b29acb32e5` · Hypothèses ou formulation à préciser

### Diagnostic
7 courses est correct dans la variante classique sans égalités, à vitesses constantes et comparables entre courses.

### Contenu actuellement enregistré
7 races. 5 initial races (one per group of 5), then 1 championship race of the 5 winners, then 1 final race among candidates for 2nd and 3rd place.

### Énoncé proposé
Twenty-five horses have fixed, distinct speeds. A race ranks at most five horses and no times are recorded. What is the minimum worst-case number of races needed to identify the fastest three?

### Réponse proposée
7 races.

### Résolution détaillée
1. Faire courir cinq groupes de cinq et classer chaque groupe : A1>A2>A3>A4>A5, et de même pour B,…,E.
2. La sixième course oppose les cinq gagnants. Renommer les groupes pour que A1>B1>C1>D1>E1. A1 est le plus rapide.
3. D et E sont éliminés car trois gagnants les devancent déjà. Dans C, seul C1 peut encore être troisième ; dans B, seuls B1 et B2 ; dans A, seuls A2 et A3 restent à classer.
4. La septième course entre A2,A3,B1,B2,C1 donne les deuxième et troisième au général.
5. Pour prouver la borne inférieure, chaque course peut retirer au plus quatre chevaux de la liste des candidats au titre de plus rapide. Il faut donc au moins six courses pour passer de 25 candidats à un seul. Si seulement six courses sont permises, chacune doit éliminer quatre chevaux encore invaincus : aucun cheval déjà battu ne peut y consommer une place.
6. Ces six courses forment un arbre de tournois. La course finale inclut au moins un gagnant de course antérieure ; dans le pire cas, ce cheval gagne aussi la finale. Son adversaire classé deuxième dans une course antérieure et le deuxième de la finale ne se sont jamais rencontrés et restent incomparables pour la deuxième place générale. Six courses ne garantissent donc pas le classement des trois premiers ; sept est minimal.

### Piège fréquent
Faire recourir A1 gaspille une place : sa première place est déjà établie.

### Présentation en entretien
Justifier chaque élimination par l’existence d’au moins trois chevaux plus rapides.

### Validation
Démonstration directe

## 27. What day follows the two days before the day immediately following the day three days before the day two days after the day immediately before Friday?

ID : `562606dd-42e1-4ae6-84f9-c611b8de8d86` · Hypothèses ou formulation à préciser

### Diagnostic
Wednesday est correct sous l’interprétation « deux jours avant » ; la phrase anglaise actuelle est inutilement équivoque.

### Contenu actuellement enregistré
Wednesday. Step by step: before Friday=Thursday, +2=Saturday, -3=Wednesday, +1=Thursday, -2=Tuesday, +1=Wednesday.

### Énoncé proposé
Start from Friday and apply these offsets in order: −1 day, +2 days, −3 days, +1 day, −2 days, +1 day. Which day do you reach?

### Réponse proposée
Wednesday.

### Résolution détaillée
1. Partir de Friday et lire les opérations de l’intérieur vers l’extérieur.
2. Immédiatement avant Friday : Thursday. Deux jours après : Saturday. Trois jours avant : Wednesday.
3. Le lendemain : Thursday. Deux jours avant : Tuesday. Le jour suivant : Wednesday.
4. On peut contrôler le résultat par la somme des décalages : −1+2−3+1−2+1=−2 jours par rapport à Friday, donc Wednesday.

### Piège fréquent
« The two days before » pourrait désigner deux jours plutôt qu’un jour situé deux jours avant.

### Présentation en entretien
Remplacer une phrase imbriquée par des opérations signées explicites.

### Validation
Démonstration directe

## 28. 100 prisoners, hats in 10 colors (0-9). Same setup. Strategy to save maximum with certainty?

ID : `563a6715-9417-40d6-be08-039dd9fcd664` · Hypothèses ou formulation à préciser

### Diagnostic
Le résultat 99 est correct, mais « same setup » rend l’énoncé non autonome.

### Contenu actuellement enregistré
99 are saved. Last prisoner announces the color = (sum of all 99 visible hat values) mod 10. Each subsequent prisoner uses the running sum to deduce their own hat value.

### Énoncé proposé
One hundred prisoners stand in a line wearing hats in ten known colours. Each sees only hats ahead and hears all earlier answers. They agree on a strategy, then answer once from back to front, each saying one colour. A correct own-hat guess saves that prisoner. How many can be guaranteed saved?

### Réponse proposée
99 guaranteed survivors using a sum modulo 10.

### Résolution détaillée
1. Numéroter les couleurs 0,…,9. Le prisonnier arrière voit les 99 suivants et annonce S, leur somme modulo 10. Sa propre couleur n’est pas déductible, il n’est donc pas garanti sauvé.
2. Le suivant connaît S et voit les 98 couleurs devant lui ; sa couleur est S moins leur somme, modulo 10.
3. Ensuite, chacun retire de S les couleurs déjà déduites derrière lui et celles visibles devant lui. Il ne reste que sa propre couleur modulo 10.
4. Les 99 derniers peuvent ainsi annoncer leur vraie couleur. Aucun protocole ne peut garantir le tout premier, puisque deux configurations ne différant que par son chapeau lui sont indiscernables.

### Piège fréquent
Traiter le premier nombre annoncé comme la vraie couleur du premier prisonnier : c’est un message de contrôle.

### Présentation en entretien
Expliquer le canal d’information et prouver l’optimalité par indistinguabilité.

### Validation
Démonstration directe

## 29. How many cards are in a 100-story house of cards?

ID : `59d806f7-3c00-47fc-a3e3-8d95df4be39a` · Hypothèses ou formulation à préciser

### Diagnostic
15 050 est correct pour une pyramide standard ; la géométrie et la formule doivent être définies.

### Contenu actuellement enregistré
15,050 cards. Number of triangular houses = 100×101/2 = 5050. Each has 3 cards except the bottom floor (only 2 vertical). Total = 3×5050 - 100 = 15,050.

### Énoncé proposé
A standard triangular card pyramid has n inverted-V supports on the bottom level, n−1 on the next, down to one at the top. Each V uses two cards; adjacent supports are joined by one horizontal card to support the next level. How many cards for n=100?

### Réponse proposée
15,050 cards for a standard 100-level triangular card pyramid.

### Résolution détaillée
1. Définir une pyramide de n niveaux avec n supports en V au niveau inférieur, puis n−1, jusqu’à 1 au sommet.
2. Chaque V utilise deux cartes. Il y a 1+…+n=n(n+1)/2 supports, soit n(n+1) cartes inclinées.
3. Les cartes horizontales reliant les supports sont au nombre de 1+…+(n−1)=n(n−1)/2.
4. Le total vaut n(n+1)+n(n−1)/2=n(3n+1)/2. Pour n=100 : 100×301/2=15 050. Vérifications simples : n=1 donne 2, n=2 donne 7.

### Piège fréquent
« House of cards » peut désigner plusieurs structures ; sans convention géométrique le compte n’est pas unique.

### Présentation en entretien
Décomposer par type de carte avant de sommer.

### Validation
Démonstration directe

## 30. Robin knows the month, Joyce knows the day of Benjamin's birthday (10 possible dates). After logical exchanges all deduce it. What is the birthday?

ID : `5ba58c5f-f8c4-46c0-930d-b02de8f92ec5` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
Les dix dates et les déclarations successives manquent. July 16 ne découle pas de l’énoncé enregistré.

### Contenu actuellement enregistré
July 16. Step-by-step elimination: months with unique days (June/August) are excluded by Robin's statement; among May/July only July 16 is consistent with all statements.

### Énoncé proposé
Robin knows the month, Joyce knows the day of Benjamin's birthday (10 possible dates). After logical exchanges all deduce it. What is the birthday?

### Réponse proposée
Not determinable without the candidate dates and exact dialogue.

### Résolution détaillée
1. Le mois connu de Robin et le jour connu de Joyce décrivent une structure d’information, pas une liste de mondes possibles.
2. Pour résoudre, il faut les dix couples mois/jour et le texte exact de chaque prise de parole, avec leur ordre et le caractère public des informations.
3. On élimine ensuite, après chaque déclaration, les mondes qui rendraient cette déclaration fausse compte tenu des connaissances de la personne qui parle.
4. La date July 16 est associée à une variante connue, mais ne doit pas être copiée ici sans les données correspondantes. Retrouver la source originale avant toute correction de contenu.

### Piège fréquent
Reconnaître le nom d’un puzzle ne permet pas de supposer sa liste de dates.

### Présentation en entretien
Expliciter les ensembles d’information à chaque tour.

### Validation
Données essentielles absentes

## 31. 3000 apples in Edinburgh, 1000 miles to London, truck capacity 1000, costs 1 apple/mile. Maximum apples delivered?

ID : `5df27fcd-a207-4429-81ff-16276b238dee` · Réponse ou stratégie incorrecte

### Diagnostic
833⅓ et les étapes 333/666 sont faux si les retours consomment aussi une pomme par mile.

### Contenu actuellement enregistré
833.33 ≈ 833 apples. Optimal strategy uses two intermediate stops at ~333 and ~666 miles, making 3 and 2 trips respectively between stops.

### Énoncé proposé
A truck must move 3,000 apples over a 1,000-mile route. It carries at most 1,000 apples and consumes one apple-equivalent per mile on every trip, including returns. Apples may be cached and divided; no other fuel is available. Maximise delivery.

### Réponse proposée
533⅓ apple-equivalents in the divisible model; 533 whole apples can be delivered with integer-mile stages.

### Résolution détaillée
1. Lorsque plus de 2 000 pommes restent, il faut trois trajets chargés vers l’avant et deux retours pour progresser d’un mile avec tout le stock : coût net cinq pommes par mile.
2. Passer de 3 000 à 2 000 pommes coûte 1 000 pommes et permet 1 000/5=200 miles de progression.
3. Entre 2 000 et 1 000 pommes, il faut deux trajets aller et un retour : coût trois pommes par mile. Le deuxième seuil se trouve à 200+1 000/3=533⅓ miles.
4. Le stock de 1 000 pommes franchit ensuite les 466⅔ miles restants en un trajet et arrive avec 533⅓ pommes. Les coûts minimaux par phase donnent aussi la borne supérieure.
5. Pour des pommes entières et arrêts entiers, avancer de 200 miles, puis de 333 miles ; il reste 1 001 pommes. Abandonner une pomme et transporter 1 000 sur les 467 miles restants donne 533 entières. Le modèle continu interdit d’en livrer 534.

### Piège fréquent
Oublier le carburant des retours ou mélanger des pommes divisibles avec un arrondi non justifié.

### Présentation en entretien
Préciser la logistique et raisonner par seuils de capacité.

### Validation
Borne par coût marginal 5/3/1 et construction exacte rationnelle

## 32. Three fishermen each secretly take 1/3 of the fish pile at night, discarding one non-divisible fish each time. Minimum initial fish count?

ID : `61251ead-f145-428d-a08d-66f0c0280ea4` · Hypothèses ou formulation à préciser

### Diagnostic
25 est correct pour trois prélèvements nocturnes seulement. Une division supplémentaire au matin peut changer la réponse.

### Contenu actuellement enregistré
The minimum is 25. Working backwards through the three divisions and discards yields N = 25 as the smallest solution satisfying all three conditions.

### Énoncé proposé
Three fishermen visit a fish pile one after another. Each discards one fish, takes one third of what remains, and leaves the other two thirds. Each division must be exact. No morning condition is imposed. What is the smallest initial positive pile?

### Réponse proposée
25 fish under the stated three-night-actions-only convention.

### Résolution détaillée
1. À chaque passage, jeter d’abord un poisson, puis prendre un tiers du reste ; deux tiers restent sur le tas.
2. Avec 25 : jeter 1, partager 24, prendre 8, laisser 16. Puis jeter 1, partager 15, prendre 5, laisser 10. Enfin jeter 1, partager 9, prendre 3, laisser 6.
3. Si N est le nombre initial, les restes suivent N1=2(N−1)/3, N2=2(N1−1)/3, N3=2(N2−1)/3. Exiger l’intégralité impose N≡25 modulo 27 ; le plus petit N positif est donc 25.
4. Si un partage matinal ou un autre poisson jeté est exigé, il faut ajouter cette contrainte et refaire le calcul.

### Piège fréquent
Mélanger les variantes du puzzle du poisson ou de la noix de coco.

### Présentation en entretien
Verbaliser l’ordre exact « jeter, partager, prendre ».

### Validation
Congruence et recherche exhaustive des tailles inférieures, verify_math.py

## 33. How many trailing zeros in 100! ?

ID : `650fd5fc-df3e-4902-bdc6-88562e310b30` · Réponse correcte, correction développée

### Diagnostic
24 est correct ; expliquer le rôle des facteurs 5 et la double contribution de 25.

### Contenu actuellement enregistré
24 trailing zeros. Count factors of 5: ⌊100/5⌋ + ⌊100/25⌋ = 20 + 4 = 24.

### Énoncé proposé
How many trailing zeros in 100! ?

### Réponse proposée
24 trailing zeros.

### Résolution détaillée
1. Un zéro final correspond à un facteur 10=2×5. Dans 100!, les facteurs 2 sont plus nombreux que les facteurs 5 ; compter les 5 suffit.
2. Les vingt multiples de 5 fournissent un facteur chacun. Les quatre multiples de 25 fournissent un second facteur.
3. Aucun multiple de 125 n’apparaît. Le total est floor(100/5)+floor(100/25)=20+4=24.
4. La formule générale est la somme des floor(n/5^k) pour k≥1.

### Piège fréquent
Compter seulement les multiples de 10, ou oublier le deuxième facteur 5 dans 25,50,75,100.

### Présentation en entretien
Utiliser une factorisation plutôt que calculer une factorielle immense.

### Validation
Démonstration directe

## 34. 120 coins in a dark room (20 tails, 100 heads). Make two piles with equal tails. Strategy?

ID : `655ce5c2-c16b-4cf7-9fc9-358690882b02` · Hypothèses ou formulation à préciser

### Diagnostic
Correct si l’on peut retourner des pièces mais pas détecter leur orientation par le toucher.

### Contenu actuellement enregistré
Make one pile of 20 and one of 100. The pile of 20 has X tails, the pile of 100 has 20-X. Flip all coins in the pile of 20 → it now has 20-X tails. Both piles are equal.

### Énoncé proposé
There are 120 coins: 20 tails and 100 heads. In complete darkness you cannot distinguish sides, but may move and flip coins. Make two piles with the same number of tails.

### Réponse proposée
Separate any 20 coins and flip every coin in that pile.

### Résolution détaillée
1. Créer une petite pile arbitraire de 20 pièces. Si elle contient x piles, la grande pile en contient 20−x, puisque le total initial est 20.
2. La petite pile contient également 20−x faces. Après retournement des vingt pièces, ces faces deviennent piles et les x piles deviennent faces.
3. La petite pile contient donc maintenant 20−x piles, exactement autant que la grande. Il n’est jamais nécessaire de connaître x.
4. La taille des piles n’a pas à être identique ; c’est le nombre de piles qui doit l’être.

### Piège fréquent
Essayer de reconnaître les pièces à l’aveugle alors que la stratégie ne dépend pas de leur orientation connue.

### Présentation en entretien
Introduire une variable inconnue et montrer qu’elle s’élimine.

### Validation
Démonstration directe

## 35. 1000 wine bottles, one poisoned. 10 prisoners can be used as testers over 4 weeks. How to find the poisoned bottle?

ID : `65793658-f99c-44c2-978b-9d473f2af975` · Hypothèses ou formulation à préciser

### Diagnostic
Le codage binaire fonctionne si le délai d’effet est borné par la durée d’observation et si la moindre dose suffit.

### Contenu actuellement enregistré
Use binary encoding. Number bottles 0-999 in binary (10 digits). Prisoner i drinks from every bottle with a 1 in bit position i. The pattern of dead/alive prisoners (dead=1, alive=0) gives the bottle number in binary.

### Énoncé proposé
Exactly one of 1,000 samples is contaminated. Ten binary detectors can each test one pooled mixture; any contaminated amount makes a detector positive, and all results arrive within four weeks. Design one round of tests to identify the sample.

### Réponse proposée
Use a ten-bit code for each bottle; the positive-test pattern identifies it.

### Résolution détaillée
1. Attribuer aux 1 000 bouteilles les entiers 0,…,999, écrits sur dix bits.
2. Le testeur i reçoit un mélange des bouteilles dont le bit i vaut 1. Une seule bouteille est positive ; les testeurs positifs sont exactement ses bits à 1.
3. Le motif observé identifie donc son numéro. Le code zéro correspond au cas où tous les tests sont négatifs ; il reste interprétable car on sait qu’une bouteille est positive.
4. Dix tests binaires offrent 2^10=1 024 motifs, contre seulement 512 avec neuf. Dix est minimal pour un unique cycle binaire, mais pas nécessairement si plusieurs cycles temporels sont autorisés.

### Piège fréquent
Affirmer une optimalité sur quatre semaines sans préciser la latence du test et le nombre de cycles.

### Présentation en entretien
Compter les états observables ; préférer une formulation abstraite avec tests aux détails de mise en scène.

### Validation
Démonstration directe

## 36. How many times does the digit 2 appear when writing all numbers from 1 to 10,000?

ID : `6682c2a0-af01-4914-a38c-9c4faca5a4ff` · Réponse correcte, correction développée

### Diagnostic
4 000 est correct ; la méthode par positions est plus claire que le motif annoncé.

### Contenu actuellement enregistré
4,000 times. Pattern: 1-10: 1 two. 1-100: 20 twos. 1-1000: 300 twos. 1-10000: 4000 twos.

### Énoncé proposé
How many times does the digit 2 appear when writing all numbers from 1 to 10,000?

### Réponse proposée
4,000 occurrences.

### Résolution détaillée
1. Considérer les 10 000 chaînes de quatre chiffres de 0000 à 9999.
2. À chaque position, chacun des dix chiffres apparaît exactement 1 000 fois. Le chiffre 2 apparaît donc 4×1 000=4 000 fois.
3. Les zéros initiaux ne changent pas le nombre de 2. Remplacer 0000 par 10000 n’ajoute ni ne retire de 2.
4. On compte les occurrences, donc 2222 contribue quatre fois, pas une seule.

### Piège fréquent
Confondre nombre de nombres contenant un 2 et nombre total d’occurrences de 2.

### Présentation en entretien
Choisir une représentation symétrique qui rend le comptage uniforme.

### Validation
Démonstration directe

## 37. A(4), B(5), C(6), D(7) must cross a tunnel, max 2 at once, one torch. Minimum time?

ID : `6a7e6821-bcfa-46a5-b1a5-74e2cc4bb5d5` · Hypothèses ou formulation à préciser

### Diagnostic
26 est correct ; le modèle de traversée doit être précisé et la minimalité vérifiée.

### Contenu actuellement enregistré
26 minutes: A+B (5), A returns (4), C+D (7), B returns (5), A+B (5). Total = 26.

### Énoncé proposé
Four people take 4,5,6,7 minutes to cross a tunnel. All start together, at most two cross at a time, a single torch must accompany every crossing, and a pair takes the slower time. Find the minimum total.

### Réponse proposée
26 minutes.

### Résolution détaillée
1. Une stratégie est : (4,5) vont en 5, 4 revient en 4, (6,7) vont en 7, 5 revient en 5, puis (4,5) vont en 5. Total 5+4+7+5+5=26.
2. Une autre stratégie fait accompagner chaque personne par celle de 4 minutes : 5+4+6+4+7=26.
3. Pour a=4,b=5,c=6,d=7, les deux coûts classiques a+3b+d et 2a+b+c+d valent tous deux 26.
4. Le plus court chemin exhaustif sur les états de la torche et des quatre personnes confirme qu’aucune suite autorisée ne fait mieux.

### Piège fréquent
Additionner seulement les allers et omettre la torche à ramener.

### Présentation en entretien
Une solution optimale peut ne pas être unique ; ne pas confondre unicité et optimalité.

### Validation
Plus court chemin exhaustif, verify_math.py

## 38. 100 passengers, first takes a random seat. Others take theirs unless occupied. Probability last passenger gets seat #100?

ID : `6c9d6a65-9f8c-4d36-b9ec-1e38cc83048a` · Hypothèses ou formulation à préciser

### Diagnostic
1/2 est correct ; préciser le choix uniforme de chaque passager déplacé et expliquer la symétrie.

### Contenu actuellement enregistré
1/2. The last passenger always ends up in seat #1 or #100, each with equal probability.

### Énoncé proposé
One hundred passengers board in order. Passenger 1 chooses uniformly among all seats. Each later passenger takes their assigned seat if free; otherwise they choose uniformly among remaining seats. What is the probability passenger 100 gets seat 100?

### Réponse proposée
1/2.

### Résolution détaillée
1. Après le passage du passager i≥2, son siège i est forcément occupé : il l’a pris s’il était libre, sinon quelqu’un l’occupait déjà. Aucun siège ne se libère ensuite.
2. Après le passager 99, tous les sièges 2,…,99 sont donc occupés. Le dernier siège libre est bien 1 ou 100.
3. La chaîne des passagers déplacés s’arrête quand quelqu’un choisit 1 ou 100. Jusqu’à cet instant, le protocole traite ces deux places de la même façon ; chacune est choisie la première avec probabilité 1/2.
4. Si 1 est choisie avant 100, le passager 100 obtient son siège. Sinon, il obtient 1. La probabilité demandée est donc 1/2.

### Piège fréquent
Dire que toutes les places restent symétriques : seules 1 et 100 jouent le rôle de places terminales.

### Présentation en entretien
Utiliser la symétrie seulement après avoir identifié les deux événements effectivement symétriques.

### Validation
Démonstration directe

## 39. Two doors (offer/exit), two guards (always truth/always lie). One yes/no question to find the offer door.

ID : `6ddc5f57-790f-48b6-961a-e868d9a78dc7` · Hypothèses ou formulation à préciser

### Diagnostic
L’idée est correcte mais les pronoms et les portes gardées rendent la formulation enregistrée ambiguë.

### Contenu actuellement enregistré
Ask either guard: 'Would the other guard say that you are guarding the offer door?' A 'No' means they guard the offer; a 'Yes' means the other door is the offer.

### Énoncé proposé
Two doors lead respectively to an offer and an exit. Two guards know which is which; one always tells the truth and one always lies. You may ask either guard one yes/no question. How do you identify the offer door?

### Réponse proposée
Ask about a fixed door through the other guard; choose that door if the answer is No, the other if Yes.

### Résolution détaillée
1. Désigner explicitement la porte gauche et demander à n’importe quel garde : « Si je demandais à l’autre garde si la porte gauche mène à l’offre, répondrait-il oui ? »
2. Si le garde interrogé dit la vérité, il rapporte le mensonge de l’autre : la réponse est l’inverse de la réalité.
3. Si le garde interrogé ment, il inverse la réponse vraie de l’autre : la réponse est encore l’inverse de la réalité.
4. Ainsi No signifie que la gauche est la bonne porte ; Yes signifie qu’il faut prendre la droite. Le protocole ne dépend pas du garde choisi.

### Piège fréquent
Employer « ta porte » dans une question rapportée peut changer la porte à laquelle le second garde fait référence.

### Présentation en entretien
Fixer un objet de référence identique dans les deux branches.

### Validation
Démonstration directe

## 40. 100 prisoners lined up with red/blue hats. Each says one color starting from back. Plan to save maximum with certainty?

ID : `71c01174-d047-4004-89fc-95cc4c22cbdd` · Hypothèses ou formulation à préciser

### Diagnostic
99 est correct ; rendre explicites visibilité, audition et accord préalable.

### Contenu actuellement enregistré
99 are saved. The last prisoner (who can see all 99 hats) says 'red' if red hats count is odd, 'blue' if even. Each subsequent prisoner tracks parity to deduce their own hat color.

### Énoncé proposé
One hundred prisoners wear red or blue hats in a line. Each sees only hats ahead and hears earlier answers. After agreeing on a strategy, they answer once from back to front, using only red or blue. Correct own-hat guesses survive. Maximise the guaranteed survivors.

### Réponse proposée
99 guaranteed correct answers using the parity of visible red hats.

### Résolution détaillée
1. Coder blue=0 et red=1. Le premier prisonnier annonce la somme modulo 2 des 99 chapeaux qu’il voit.
2. Le suivant compare cette parité à la somme des 98 chapeaux visibles. La différence modulo 2 est sa couleur.
3. Chaque prisonnier suivant tient compte des couleurs correctement déduites derrière lui et des chapeaux visibles devant. L’invariant de somme lui donne sa couleur.
4. Le premier ne peut pas garantir sa propre réponse puisque son observation ne dépend pas de sa couleur. Donc 99 garantis est optimal.

### Piège fréquent
Compter le premier signal de parité comme une information fiable sur son propre chapeau.

### Présentation en entretien
Prouver à la fois la stratégie et la limite d’information.

### Validation
Démonstration directe

## 41. On an infinite chessboard, a knight makes 10 moves. How many different squares can it land on?

ID : `74188527-9066-4962-877a-c9601084889f` · Réponse correcte, preuve à réparer

### Diagnostic
741 est correct et confirmé par énumération ; l’argument « octogone » doit montrer la parité et l’atteignabilité.

### Contenu actuellement enregistré
741 squares. The reachable area forms an octagon within a 41×41 grid. Answer = (41×41 - 4×10×10/2 + 1) / 2 = 741.

### Énoncé proposé
A knight starts at (0,0) on an infinite chessboard. How many distinct squares can it occupy after exactly ten legal moves?

### Réponse proposée
741 squares after exactly ten moves.

### Résolution détaillée
1. Partir de S0={(0,0)}. À chaque étape, former Sk+1 en ajoutant à chaque case de Sk les huit déplacements (±1,±2) et (±2,±1), puis dédupliquer.
2. Cette récurrence décrit exactement, par induction, l’ensemble des cases atteignables en k coups ; elle ne compte pas des chemins multiples comme des cases différentes.
3. Pour dix coups, le nombre de cases sur les lignes y=0,…,20 est : 21,20,21,20,21,20,21,20,21,20,21,20,19,18,17,16,15,14,13,12,11.
4. La symétrie par rapport à y=0 donne 21+2×360=741. La formule numérique enregistrée arrive au bon nombre, mais sans expliquer les coupes d’angle et la parité elle ne constitue pas une preuve suffisante.

### Piège fréquent
« Exactement dix coups » n’est pas « au plus dix » : la parité de la couleur est imposée.

### Présentation en entretien
Une énumération finie peut servir de vérification indépendante ; expliquer sa récurrence plutôt qu’annoncer un chiffre.

### Validation
Ensembles exacts après chaque coup, verify_math.py

## 42. Duck in center of circular lake, fox on shore running 4× faster. Can the duck always escape?

ID : `74a2526d-26b7-4b12-bf4d-cb7c8610c46b` · Hypothèses ou formulation à préciser

### Diagnostic
L’idée est correcte ; il faut une vitesse suffisante sur un cercle intérieur et des hypothèses précises sur le renard.

### Contenu actuellement enregistré
Yes. The duck swims to a radius slightly less than r/4 and positions itself opposite the fox. It then swims straight to shore: duck travels 3r/4, fox must cover πr. Since 3r < πr, the duck escapes.

### Énoncé proposé
A duck swims at speed v in a circular lake of radius R. A fox runs at speed 4v on the shore and cannot enter the water. Both can change direction instantly. The duck escapes by reaching an unoccupied shore point first. Starting at the centre, can it guarantee escape?

### Réponse proposée
Yes, under the idealised shore-only fox model.

### Résolution détaillée
1. Soient R le rayon du lac et v la vitesse du canard. Le renard court à 4v sur la rive, sans entrer dans l’eau. Le canard peut tourner instantanément dans le modèle.
2. Sur un cercle intérieur de rayon r<R/4, le canard a une vitesse angulaire v/r supérieure à celle du renard 4v/R. Il peut donc obtenir une position diamétralement opposée.
3. Choisir par exemple r=0,24R. Une fois opposé, le canard nage radialement jusqu’à la rive en 0,76R/v. Le renard doit parcourir au moins un demi-cercle, soit πR/(4v)≈0,7854R/v.
4. Comme 0,76<0,7854, le canard atteint la rive avant lui. Il faut r>R(1−π/4) et r<R/4 ; cet intervalle est non vide.

### Piège fréquent
À partir du centre, une simple course radiale ne suffit pas contre un renard placé au point d’arrivée.

### Présentation en entretien
Comparer des temps sur un même segment final après avoir construit la bonne position.

### Validation
Démonstration directe

## 43. 100 black socks, 100 white socks. Minimum draws to guarantee a matching pair?

ID : `75cd6716-2798-47b2-a173-6fb5a24b60ec` · Réponse correcte, correction développée

### Diagnostic
3 est correct pour une paire de même couleur ; deux chaussettes peuvent être différentes.

### Contenu actuellement enregistré
3 socks. By Pigeonhole Principle: 2 colors (holes) and 3 socks (pigeons) → at least 2 socks of the same color.

### Énoncé proposé
100 black socks, 100 white socks. Minimum draws to guarantee a matching pair?

### Réponse proposée
3 socks.

### Résolution détaillée
1. Avec deux chaussettes, on peut avoir une noire et une blanche ; deux ne garantissent donc pas de paire assortie.
2. Avec trois chaussettes distribuées entre deux couleurs, une couleur apparaît au moins deux fois.
3. Trois est à la fois suffisant et nécessaire. Le nombre 100 dans chaque couleur n’influence pas cette garantie tant qu’il existe au moins deux chaussettes de chaque couleur.

### Piège fréquent
Répondre à une paire de couleur imposée : garantir une paire noire est un autre problème.

### Présentation en entretien
Donner un contre-exemple en dessous du seuil, puis une preuve au seuil.

### Validation
Démonstration directe

## 44. Take turns adding 1-10 to a cumulative total. First to reach or exceed 50 loses. Do you go first?

ID : `78e8e5e3-d580-4532-abf3-a484a7140e19` · Réponse correcte, correction développée

### Diagnostic
La stratégie 5 puis complément à 11 est correcte pour la règle « atteindre ou dépasser 50 fait perdre ».

### Contenu actuellement enregistré
Yes, go first and say 5. Then always respond to opponent's move X by saying (11-X), targeting 5, 16, 27, 38, 49. This forces opponent to say ≥50.

### Énoncé proposé
Take turns adding 1-10 to a cumulative total. First to reach or exceed 50 loses. Do you go first?

### Réponse proposée
Go first, add 5, then respond to x with 11−x.

### Résolution détaillée
1. L’état 49 est perdant pour le joueur qui doit agir : tout ajout de 1 à 10 atteint ou dépasse 50.
2. Pour forcer 49, viser 38 avant le tour adverse. Si l’adversaire ajoute x∈{1,…,10}, répondre 11−x, qui est légal et rétablit un gain cumulé de 11 sur la paire de tours.
3. Remonter ainsi donne les cibles 5,16,27,38,49. Le premier joueur crée 5 et maintient cet invariant jusqu’à laisser 49 à l’autre.
4. Si l’adversaire atteint 50 plus tôt, il a déjà perdu ; sinon la stratégie force sa défaite au prochain tour.

### Piège fréquent
Employer la stratégie du jeu où atteindre 50 gagne, qui a une autre position cible.

### Présentation en entretien
Raisonner en arrière depuis la frontière perdante.

### Validation
Démonstration directe

## 45. Transfer some water to wine urn, then same amount of mixture back. Is there more water in wine than wine in water?

ID : `81eceb63-2a8b-498e-bea9-65d8e35b1995` · Hypothèses ou formulation à préciser

### Diagnostic
L’égalité est correcte dans un modèle de volumes additifs, sans perte ni réaction chimique.

### Contenu actuellement enregistré
They are always equal. Whatever water ends up in the wine urn is exactly replaced by wine in the water urn. The volumes are equal by conservation.

### Énoncé proposé
Transfer a volume v of water into a wine vessel, then the same volume of the resulting liquid back. Assume no losses and additive volumes. Compare the final volume of water in the wine vessel with wine in the water vessel.

### Réponse proposée
The volume of water in the wine equals the volume of wine in the water.

### Résolution détaillée
1. Noter v le volume de liquide transféré dans chaque sens. Après les deux opérations, chaque récipient retrouve son volume total initial.
2. Dans le récipient initialement rempli d’eau, chaque unité de volume de vin finale remplace exactement une unité d’eau partie et non revenue.
3. Cette eau manquante se trouve dans le récipient de vin puisqu’il n’y a ni fuite ni autre destination. Les deux quantités sont donc égales.
4. Le mélange homogène sert à calculer leur valeur, mais n’est pas nécessaire à cette égalité par conservation, pourvu que les volumes soient additifs.

### Piège fréquent
Croire que le liquide le plus concentré au départ détermine lequel contamine le plus l’autre.

### Présentation en entretien
Chercher d’abord une conservation, avant les fractions de mélange.

### Validation
Démonstration directe

## 46. Round table, infinite pennies. Take turns placing one penny (no overlap). First player who can't place loses. Strategy?

ID : `89711dbb-2d3e-4545-b2ba-73e35e91704d` · Hypothèses ou formulation à préciser

### Diagnostic
Correct si toutes les pièces sont des disques identiques, entièrement sur une table circulaire finie.

### Contenu actuellement enregistré
Go first, place a penny in the exact center. Then mirror every opponent move symmetrically opposite through the center. You always have a valid move if they do.

### Énoncé proposé
Two players alternately place identical circular pennies entirely on a finite circular table large enough for one penny, with no overlap. A player unable to place loses. What strategy guarantees a win?

### Réponse proposée
Play first at the centre, then mirror each opponent placement through the centre.

### Résolution détaillée
1. Placer la première pièce au centre exact. Pour chaque pièce adverse de centre p, placer une pièce de centre −p.
2. La table est invariante par cette rotation de 180°, donc le miroir reste sur la table. Toutes les pièces déjà posées hors centre forment des paires symétriques.
3. Si la nouvelle pièce miroir chevauchait une ancienne pièce, l’image inverse montrerait que la pièce adverse chevauchait déjà l’ancienne pièce symétrique. C’est impossible puisque son coup est légal.
4. La pièce adverse et son miroir ne se chevauchent pas non plus : la première pièce au centre impose qu’un nouveau centre soit à au moins deux rayons du centre. Une table finie ne peut recevoir qu’un nombre fini de pièces ; l’adversaire se retrouve donc bloqué en premier.

### Piège fréquent
Une simple symétrie sans traiter le centre et le non-chevauchement ne suffit pas.

### Présentation en entretien
Construire une réponse légale à tout coup légal de l’adversaire.

### Validation
Démonstration directe

## 47. What is the smallest number whose digits multiply to 96?

ID : `90c599d0-0142-4e43-8184-82ccf5ce4dcc` · Réponse correcte, correction développée

### Diagnostic
268 est correct ; la minimalité mérite une justification séparée de la factorisation.

### Contenu actuellement enregistré
268. We need 2×6×8 = 96. Checking: single-digit pairs max at 81, three digits starting with 1 max at 81. 268 is the smallest 3-digit number.

### Énoncé proposé
What is the smallest number whose digits multiply to 96?

### Réponse proposée
268.

### Résolution détaillée
1. Deux chiffres ne suffisent pas : leur produit est au plus 9×9=81<96. Il faut au moins trois chiffres.
2. Un nombre à trois chiffres commençant par 1 a encore un produit au plus 81 ; son premier chiffre doit donc être au moins 2.
3. Si le premier chiffre est 2, les deux autres doivent multiplier à 48. Parmi les chiffres 1,…,9, la seule paire non ordonnée est 6 et 8.
4. Le plus petit ordre est 268, et 2×6×8=96. Tout nombre d’au moins quatre chiffres est supérieur à un nombre à trois chiffres.

### Piège fréquent
Trouver une factorisation n’établit pas à elle seule qu’il n’existe pas un entier plus petit.

### Présentation en entretien
Séparer minimisation de la longueur puis minimisation lexicographique.

### Validation
Preuve et programmation dynamique sur les facteurs, verify_math.py

## 48. 61 coins placed in 15 boxes. What is the probability at least one box has more than 4 coins?

ID : `99f42f25-48d5-4070-822e-9b127b3f8776` · Réponse correcte, correction développée

### Diagnostic
Probabilité 1 correcte, quel que soit le mécanisme aléatoire de placement.

### Contenu actuellement enregistré
100%. If every box had ≤ 4 coins, max total = 60. But there are 61 coins, so by Pigeonhole at least one box has ≥ 5.

### Énoncé proposé
61 coins placed in 15 boxes. What is the probability at least one box has more than 4 coins?

### Réponse proposée
1 (100%).

### Résolution détaillée
1. Si chaque boîte contenait au plus quatre pièces, les quinze boîtes en contiendraient au plus 15×4=60.
2. Or le total vaut 61 : cette hypothèse est impossible. Au moins une boîte contient cinq pièces ou davantage.
3. L’événement est déterministe et se produit dans toute configuration. Il n’est pas nécessaire de savoir si les placements sont indépendants ou uniformes.

### Piège fréquent
Faire un calcul multinomial alors que l’événement est certain.

### Présentation en entretien
Contrôler d’abord les contraintes de capacité globale.

### Validation
Démonstration directe

## 49. Coin with P(tails)=3/5. Create a fair 50/50 game.

ID : `9bdcbdc8-2fec-4446-a7b7-450ded8562f5` · Hypothèses ou formulation à préciser

### Diagnostic
La méthode est correcte sous indépendance des lancers et biais stable ; mentionner les répétitions.

### Contenu actuellement enregistré
Flip twice. Discard HH or TT. Use HT as outcome 1 and TH as outcome 2. Both have equal probability p×(1-p).

### Énoncé proposé
A coin has a fixed P(tails)=3/5 and independent tosses. Using repeated tosses, generate an exactly fair binary outcome. Retries are allowed.

### Réponse proposée
Repeat pairs until HT or TH occurs; map them to the two outcomes.

### Résolution détaillée
1. Avec p=P(tails)=3/5, P(HT)=(2/5)(3/5)=6/25 et P(TH)=6/25.
2. Jeter HH et TT, puis recommencer une nouvelle paire indépendante. Conditionnellement à l’acceptation, les deux motifs ont probabilité 1/2.
3. La probabilité d’acceptation d’une paire vaut 12/25. Le nombre moyen de paires vaut 25/12, soit 25/6 lancers.
4. La stratégie reste valable pour tout biais fixe p strictement entre 0 et 1 ; elle ne garantit pas un nombre fini borné de lancers, mais termine presque sûrement.

### Piège fréquent
Deux lancers non indépendants peuvent avoir P(HT) différent de P(TH), et invalider la preuve.

### Présentation en entretien
Créer la symétrie sur les motifs, puis conditionner sur leur acceptation.

### Validation
Démonstration directe

## 50. Card game: black pair → your pile, red pair → dealer's pile, mixed → discard. Win if you have more cards. How much to pay?

ID : `a2d1ebef-6a34-4530-bad6-8b51adbeadea` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
L’invariant des deux tas est correct pour un jeu complet à couleurs équilibrées, mais aucun paiement du jeu n’est défini.

### Contenu actuellement enregistré
$0. The piles always end up equal. The discard pile always has equal red and black cards, so your black pile always equals the dealer's red pile.

### Énoncé proposé
Card game: black pair → your pile, red pair → dealer's pile, mixed → discard. Win if you have more cards. How much to pay?

### Réponse proposée
The card piles tie. A fair entry price is $0 only if a strict win is the sole nonnegative prize and a tie pays $0.

### Résolution détaillée
1. Dans un jeu comportant autant de cartes rouges que noires, une paire mixte retirée enlève une carte de chaque couleur.
2. Après retrait de toutes les paires mixtes, il reste donc autant de cartes noires que rouges. Les paires noires sont pour toi, les paires rouges pour le donneur : les tas ont le même nombre de cartes.
3. Tu ne peux pas gagner strictement au nombre de cartes si tout le jeu est traité. Mais « combien payer » nécessite de définir le gain en cas de victoire, d’égalité et de défaite.
4. Si seule une victoire stricte paie, et qu’une égalité rapporte zéro, la valeur du jeu avant frais vaut zéro. Ne pas annoncer un prix universel pour un contrat non défini.

### Piège fréquent
Une probabilité de victoire ne fixe pas un prix sans connaître les paiements.

### Présentation en entretien
Comme pour un contrat financier, définir les flux avant d’évaluer sa valeur.

### Validation
Invariant démontré ; règles de paiement manquantes

## 51. 8×8 board with 2 opposite corners removed. Can 31 dominoes (each covering 1 black + 1 white) cover it?

ID : `a7555fe3-260f-4e05-8a4e-5f479107d623` · Réponse correcte, correction développée

### Diagnostic
L’impossibilité est correcte ; les coins opposés d’une grille 8×8 ont la même couleur.

### Contenu actuellement enregistré
No. Removing two opposite corners removes two squares of the same color. 31 dominoes cover 31 black and 31 white, but the board now has 30 of one color and 32 of the other.

### Énoncé proposé
8×8 board with 2 opposite corners removed. Can 31 dominoes (each covering 1 black + 1 white) cover it?

### Réponse proposée
No.

### Résolution détaillée
1. Le damier complet possède 32 cases de chaque couleur.
2. Deux coins opposés ont la même couleur ; les retirer laisse 30 cases de cette couleur et 32 de l’autre.
3. Un domino orthogonal couvre toujours deux cases adjacentes, donc une noire et une blanche. Trente et un dominos couvriraient 31 cases de chaque couleur.
4. Ce besoin ne correspond pas au stock de cases disponibles : aucun pavage n’existe, malgré l’égalité des aires.

### Piège fréquent
L’aire totale est une condition nécessaire, pas suffisante, pour un pavage.

### Présentation en entretien
Chercher un invariant que chaque pièce consomme de façon fixe.

### Validation
Démonstration directe

## 52. Bag A: 30 blue + 20 red balls. Draw 2, replace by rules. Color of last ball? What if 21 red?

ID : `a9a8b8da-3c74-480e-9c93-a64fdc696959` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
Les règles de remplacement sont absentes. La couleur finale ne se déduit pas du seul stock initial.

### Contenu actuellement enregistré
With 20 red (even): last ball is blue. With 21 red (odd): last ball is red. Red count either stays the same or decreases by 2, so parity of red balls is invariant.

### Énoncé proposé
Bag A: 30 blue + 20 red balls. Draw 2, replace by rules. Color of last ball? What if 21 red?

### Réponse proposée
Underdetermined. With the standard rule RR→B, BB→B, RB→R, the last ball is blue for 20 reds and red for 21.

### Résolution détaillée
1. La phrase « replace by rules » ne fournit aucune règle : remplacer deux rouges par un rouge ou par un bleu change la dynamique.
2. Une variante classique remplace deux boules de même couleur par une bleue et deux couleurs différentes par une rouge.
3. Sous cette règle seulement, RR enlève deux rouges, BB n’en change pas le nombre, et RB enlève puis rajoute une rouge. La parité du nombre de rouges est donc conservée.
4. Le nombre total de boules diminue de un à chaque tour. À une boule restante, une parité paire impose zéro rouge donc bleu ; une parité impaire impose une rouge. Retrouver ou valider cette règle avant de réécrire la question.

### Piège fréquent
La parité est un invariant d’une règle donnée, pas une propriété du problème indépendamment de la règle.

### Présentation en entretien
Demander la fonction de transition avant de chercher un invariant.

### Validation
Solution conditionnelle ; règle originale manquante

## 53. 4 switches (all off), only 1 controls a bulb in another room. Minimum room entries to identify which?

ID : `af74436e-4ba0-4ebd-8393-725bf69e22e4` · Hypothèses ou formulation à préciser

### Diagnostic
Une entrée est possible si l’ampoule chauffe sensiblement, conserve sa chaleur et peut être examinée immédiatement.

### Contenu actuellement enregistré
1 entry. Turn switches 1&2 ON, wait 20 minutes, turn switch 2 OFF and turn 3 ON. Enter: if ON&warm=1, ON&cool=3, OFF&warm=2, OFF&cool=4.

### Énoncé proposé
Four switches initially off, exactly one controlling an initially cool bulb in another room. You may operate switches before one visit. Assume a heat-producing bulb whose warm/cool state is safely observable and persists briefly after switching off. What is the minimum number of visits?

### Réponse proposée
One entry, using the four combinations of light on/off and warm/cool.

### Résolution détaillée
1. Laisser les interrupteurs 1 et 2 allumés assez longtemps pour que l’ampoule chauffe si l’un d’eux la commande.
2. Juste avant l’unique visite, éteindre 2 et allumer 3. L’interrupteur 4 est resté éteint.
3. Dans la pièce, allumée et chaude signifie 1 ; éteinte et chaude signifie 2 ; allumée et encore froide signifie 3 ; éteinte et froide signifie 4.
4. Zéro visite ne peut distinguer les quatre possibilités en l’absence de retour d’information. Une visite est donc minimale, dans ce modèle thermique idéal. La construction ne vaut pas automatiquement avec une LED peu chaude ou si l’examen est tardif.

### Piège fréquent
Supposer que toute ampoule présente un signal thermique distinguable.

### Présentation en entretien
Annoncer les hypothèses physiques plutôt que présenter une astuce comme universelle.

### Validation
Démonstration directe

## 54. John, Bob, Tom have distinct integer ages. Speakers lie to younger people and tell truth to older. How old is John?

ID : `b6f3dd33-f616-48d3-8e01-b37960be666a` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
Les quatre affirmations et leurs destinataires ne figurent pas dans Supabase. Aucun âge ne peut être calculé.

### Contenu actuellement enregistré
Analysis of all 4 statements under the truth/lie rule yields John = 30, Bob = 51, Tom = 40 (only consistent solution).

### Énoncé proposé
John, Bob, Tom have distinct integer ages. Speakers lie to younger people and tell truth to older. How old is John?

### Réponse proposée
Underdetermined: recover the four statements, their speakers and their addressees.

### Résolution détaillée
1. Les seuls renseignements sont trois âges entiers distincts et une règle de mensonge dépendant de l’âge de l’interlocuteur.
2. Sans propos effectivement tenus, toute affectation de trois âges distincts peut convenir. Les nombres 30,51,40 ne sont pas déductibles.
3. Pour reconstruire, chaque phrase devra être associée à son auteur et à son destinataire. Sa valeur logique est vraie si l’auteur est plus jeune que le destinataire, fausse s’il est plus âgé.
4. On résout ensuite un système de contraintes sur les âges, et on vérifie l’unicité de John. La question doit rester en attente de sa source.

### Piège fréquent
Inventer des déclarations pour retomber sur les âges enregistrés.

### Présentation en entretien
Un bon candidat signale l’information manquante au lieu de prétendre inférer un âge.

### Validation
Données essentielles absentes

## 55. 8 identical cheese cubes, one is heavier. Find it in exactly 2 weighings on a balance scale.

ID : `be9481f3-a6c9-42ff-a45b-d49d9eff96fb` · Réponse correcte, correction développée

### Diagnostic
La stratégie est correcte ; indiquer quoi faire si la dernière comparaison est équilibrée.

### Contenu actuellement enregistré
Split into groups {3,3,2}. Weigh the two groups of 3. If balanced → weigh the 2 remaining. If unbalanced → weigh 2 of the 3 in the heavier group.

### Énoncé proposé
8 identical cheese cubes, one is heavier. Find it in exactly 2 weighings on a balance scale.

### Réponse proposée
Compare groups of 3,3,2; then compare two candidates in the suspect group.

### Résolution détaillée
1. Peser trois cubes contre trois autres. Si les plateaux s’équilibrent, le cube lourd est parmi les deux non pesés : les comparer directement.
2. Sinon, le cube lourd appartient au groupe de trois du plateau le plus lourd. Comparer deux de ces trois cubes.
3. Si l’un de ces deux est plus lourd, c’est lui ; s’ils sont égaux, le troisième cube est le lourd.
4. Deux pesées sont nécessaires au pire : une pesée n’a que trois résultats possibles et ne peut distinguer huit candidats. Deux en offrent jusqu’à neuf, et la stratégie les exploite.

### Piège fréquent
Utiliser la même solution si la pièce anormale peut être plus légère : le nombre d’états change.

### Présentation en entretien
Combiner une borne d’information avec un arbre de décision concret.

### Validation
Démonstration directe

## 56. 5 colleagues in a circle with seating restrictions. Tina sits left of Grace. Who sits right of Chris?

ID : `bfdb808a-61ae-44d8-924b-c072185eee55` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
Quatre noms et les restrictions de placement manquent. Tina à gauche de Grace ne détermine pas la droite de Chris.

### Contenu actuellement enregistré
Tina. The only valid circular arrangement given all constraints places Tina to the right of Chris.

### Énoncé proposé
5 colleagues in a circle with seating restrictions. Tina sits left of Grace. Who sits right of Chris?

### Réponse proposée
Underdetermined: recover all five names, all constraints, and the left/right convention.

### Résolution détaillée
1. Une seule relation entre Tina et Grace n’impose pas l’ensemble de l’ordre circulaire des cinq collègues.
2. Il faut les cinq personnes, les éventuelles contraintes d’adjacence ou de séparation, et préciser si tous regardent le centre de la table.
3. Une vérification exhaustive peut fixer un siège pour supprimer la symétrie de rotation, puis tester les 4!=24 placements des quatre autres personnes.
4. Tant que plusieurs placements compatibles donnent des voisins droits différents à Chris, aucune réponse unique n’est justifiée. La réponse Tina n’est pas établie par les données stockées.

### Piège fréquent
La gauche sur le dessin n’est pas forcément la gauche de la personne assise.

### Présentation en entretien
Fixer les conventions spatiales et démontrer l’unicité.

### Validation
Données essentielles absentes

## 57. 5 traders want to compute average salary without revealing individual salaries. Strategy?

ID : `c94ba98f-67b3-495a-ac67-60dd05fbb0c9` · Hypothèses ou formulation à préciser

### Diagnostic
L’idée masque-somme est correcte pour des participants honnêtes et non complices ; elle ne garantit pas une confidentialité absolue.

### Contenu actuellement enregistré
Trader 1 adds a random number to their salary and passes it around the circle. Each adds their salary. Trader 1 subtracts the random number and divides by 5.

### Énoncé proposé
Five honest, non-colluding traders have integer salaries bounded by S and private point-to-point channels. They want to publish the exact mean without revealing more than it and their own salaries to any single participant. Give a masking protocol.

### Réponse proposée
Use a private random additive mask, pass a running total privately, then remove the mask and publish the average.

### Résolution détaillée
1. Fixer une borne S sur les salaires entiers et un module M>5S. Le premier choisit un masque r uniforme modulo M et transmet en privé r+s1 modulo M.
2. Chaque suivant ajoute son salaire modulo M et transmet au prochain. Le dernier renvoie le total masqué au premier.
3. Le premier soustrait r modulo M. Comme la somme réelle est inférieure à M, il récupère exactement la somme et publie la moyenne divisée par cinq.
4. Le masque uniforme empêche un participant isolé d’apprendre le total partiel reçu. Le protocole suppose des messages privés, une exécution honnête et l’absence de coalition ; il ne protège pas contre toutes les collusions, les fausses entrées ou ce que la moyenne publique révèle déjà.

### Piège fréquent
Promettre « aucun salaire révélé » sans préciser le modèle d’attaque et les canaux privés.

### Présentation en entretien
Séparer confidentialité individuelle, intégrité des entrées et information révélée par le résultat.

### Validation
Démonstration directe

## 58. Are there places on Earth where moving 1 mile North, 1 mile East, 1 mile South returns you to your start? How many?

ID : `d61e4d3e-21b0-4ca4-9107-74e5f9e241d5` · Hypothèses ou formulation à préciser

### Diagnostic
L’infinité est correcte pour le trajet Nord–Est–Sud ; les cercles pertinents sont près du pôle Nord, plus le pôle Sud isolé.

### Contenu actuellement enregistré
Infinitely many. The South Pole is one solution. Any point 1 mile south of a latitude with circumference exactly 1 mile (or 1/n miles) also works.

### Énoncé proposé
On an ideal spherical Earth, travel one mile north along a meridian, one mile east along a latitude, then one mile south along a meridian. Which starting locations can return you to the start?

### Réponse proposée
The South Pole, plus infinitely many latitude circles near the North Pole.

### Résolution détaillée
1. Sur une sphère idéale, partir du pôle Sud, marcher un mile au nord, puis à l’est le long de la latitude atteinte, puis un mile au sud ramène au pôle Sud quel que soit le changement de longitude.
2. Près du pôle Nord, choisir une latitude dont la circonférence est exactement 1/k mile pour un entier k≥1. Marcher un mile vers l’est y fait k tours complets.
3. Tout point situé un mile au sud de cette latitude fonctionne : le premier trajet atteint le cercle, le second revient au même point du cercle, le troisième retrace le méridien.
4. Pour chaque k, tous les points de la latitude de départ conviennent. Il existe donc même une infinité non dénombrable de points de départ. La construction ignore relief et frontières et utilise les distances de surface.

### Piège fréquent
Confondre avec Sud–Est–Nord, qui échange les rôles des pôles.

### Présentation en entretien
Donner une famille constructive plutôt que le seul mot « infini ». 

### Validation
Démonstration directe

## 59. Driving north, taking 10 random left/right turns (50/50). Probability still heading north? After 57 turns?

ID : `d62b3401-4845-47fd-9580-621c82e50752` · Réponse correcte, correction développée

### Diagnostic
Les probabilités finales sont correctes ; l’explication intermédiaire doit dire 100% Nord ou Sud après un nombre pair.

### Contenu actuellement enregistré
After 10 turns (even): 50% chance facing north or south → 50% north. After 57 turns (odd): 0% chance of facing north (you're facing east or west).

### Énoncé proposé
Start facing north. Each turn is independently a 90-degree left or right turn with equal probability. What is the probability of facing north after 10 turns and after 57 turns?

### Réponse proposée
After 10 turns: 1/2. After 57 turns: 0.

### Résolution détaillée
1. Noter K le nombre de virages à droite parmi dix. Le déplacement angulaire en quarts de tour est K−(10−K)=2K−10.
2. Revenir au nord exige 2K−10 divisible par quatre, donc K impair. Pour dix tirages indépendants équilibrés, les parités paire et impaire de K ont chacune probabilité 1/2.
3. Après un nombre impair de quarts de tour, on fait nécessairement face à l’est ou à l’ouest. Après 57 virages, la probabilité du nord est donc zéro.
4. À dix virages, on est toujours nord ou sud, avec moitié de probabilité pour chacun ; la formulation enregistrée « 50% north or south » est maladroite.

### Piège fréquent
Quatre orientations ne sont pas équiprobables à tous les instants : la parité exclut la moitié des directions.

### Présentation en entretien
Utiliser une marche aléatoire modulo quatre.

### Validation
Démonstration directe

## 60. 51 ants on a 1×1 table. Can a 1/5 × 1/5 card guarantee covering at least 3 ants?

ID : `d95b724c-f4f5-4bb5-88a3-9fe642e24275` · Hypothèses ou formulation à préciser

### Diagnostic
Correct pour des fourmis ponctuelles et une carte pouvant être placée librement, bords inclus.

### Contenu actuellement enregistré
Yes. Divide the table into 25 squares of side 1/5. By the Pigeonhole Principle, at least one square has ≥ 3 ants (51/25 > 2).

### Énoncé proposé
Fifty-one point-like ants lie on a unit square. Can a square card of side 1/5 always be placed on the table to cover at least three ants, allowing boundary points to count?

### Réponse proposée
Yes.

### Résolution détaillée
1. Partitionner la table unité en 5×5=25 cellules de côté 1/5.
2. Si chaque cellule contenait au plus deux fourmis, la table en contiendrait au plus 50. Comme il y en a 51, une cellule en contient au moins trois.
3. Placer la carte sur cette cellule les couvre. Pour éviter un double comptage des fourmis sur une frontière, assigner chaque frontière à une seule cellule ; la carte fermée couvre tout de même les points assignés.
4. Avec des fourmis de taille non nulle ou des marges exigées, le modèle doit être adapté.

### Piège fréquent
Ignorer les frontières dans un argument de partition peut laisser un détail logique non traité.

### Présentation en entretien
Appliquer le principe des tiroirs sur une partition géométrique explicite.

### Validation
Démonstration directe

## 61. Jelle must send documents to Jesse in a box. Anything in an unlocked box is lost. They each only have their own lock/key. How?

ID : `db7d2d40-1061-4ee3-9678-d3debb13fb98` · Hypothèses ou formulation à préciser

### Diagnostic
Le protocole à deux cadenas est correct si les deux cadenas peuvent coexister et si les boîtes verrouillées sont transportées sans substitution.

### Contenu actuellement enregistré
1) Jelle locks box, sends to Jesse. 2) Jesse adds his lock, sends back. 3) Jelle removes his lock, sends again. 4) Jesse removes his lock and opens the box.

### Énoncé proposé
Jelle and Jesse each have a padlock and its own key. A box can hold both independent padlocks; a locked box is transported intact, while contents of an unlocked box are lost. Keys cannot be sent. How can Jelle send documents to Jesse?

### Réponse proposée
Send locked by Jelle, return doubly locked, send locked only by Jesse.

### Résolution détaillée
1. Jelle place les documents dans une boîte, ferme avec son cadenas et l’envoie à Jesse.
2. Jesse ajoute son propre cadenas sans retirer celui de Jelle, puis renvoie la boîte. Jelle retire uniquement son cadenas et la renvoie.
3. Jesse retire alors son cadenas et ouvre la boîte. Chaque trajet a lieu avec au moins un cadenas ; aucune clé n’a besoin de voyager.
4. Il faut que la boîte accepte deux fermetures indépendantes, que chacun puisse retirer la sienne malgré l’autre, et que les transporteurs ne puissent ni casser ni substituer les cadenas. Le protocole simple ne traite pas une attaque active d’usurpation.

### Piège fréquent
Confondre ce modèle de transport passif avec une preuve de sécurité contre tous les adversaires.

### Présentation en entretien
Vérifier l’invariant « au moins un verrou pendant chaque transport ». 

### Validation
Démonstration directe

## 62. 4-minute and 7-minute sandglasses. How to time exactly 9 minutes?

ID : `dc34cec8-c2a7-4075-9fe0-6a61507630ee` · Réponse ou stratégie incorrecte

### Diagnostic
La solution enregistrée dit d’attendre une minute sans événement permettant de la mesurer. Il faut un retournement supplémentaire.

### Contenu actuellement enregistré
Start both simultaneously. When 4-min runs out (4 min elapsed), flip 4-min. When 7-min runs out (7 min elapsed), 1 min is left in 4-min—start counting here. Flip 7-min and let 4-min finish (1 more min = 8 total), then wait for 7-min to run 1 more minute = 9 total.

### Énoncé proposé
Using only ideal 4-minute and 7-minute hourglasses, measure exactly 9 minutes from the instant you start them. You may flip a glass only at an observed emptying event of either glass.

### Réponse proposée
Start both; flip 4 at t=4, flip 7 at t=7, and flip 7 again at t=8. It empties at t=9.

### Résolution détaillée
1. Au temps 0, démarrer les sabliers de quatre et sept minutes.
2. À t=4, retourner celui de quatre minutes ; il s’écoulera à t=8. À t=7, retourner celui de sept minutes.
3. À t=8, le sablier de quatre minutes donne un événement observable. Le sablier de sept a alors coulé pendant exactement une minute depuis son dernier retournement.
4. Retourner immédiatement le sept minutes : la quantité de sable correspondant à une minute se retrouve en haut. Il se vide à t=9. On a mesuré neuf minutes depuis le départ sans horloge externe.

### Piège fréquent
« Attendre une minute » est circulaire lorsque c’est justement la durée à mesurer.

### Présentation en entretien
Associer chaque action à un événement observable.

### Validation
Démonstration directe

## 63. 5 pirates (ranked 1-5) vote on coin division. Majority (≥50%) needed. Pirate 5 proposes first. How does he maximize his coins?

ID : `e6f84acb-3525-470e-b0f6-32954a791447` · Réponse ou stratégie incorrecte

### Diagnostic
Le total de pièces manque et 96+1+1 ne fait pas 100. Sous les règles classiques à 100 pièces, le proposant en conserve 98.

### Contenu actuellement enregistré
Pirate 5 keeps 96 coins. Give 1 coin each to pirates 1 and 3 (who get nothing otherwise). Pirates 5, 3, 1 vote yes (3/5 = 60% ≥ 50%).

### Énoncé proposé
Five perfectly rational pirates P1 (lowest rank) through P5 divide 100 indivisible coins. The highest surviving pirate proposes; a proposal passes with at least half the votes including the proposer. Otherwise the proposer dies. Preferences: survive, maximise coins, then kill proposer if indifferent. What does P5 propose?

### Réponse proposée
With 100 coins and at least half the votes sufficient: P5 keeps 98, gives 1 each to P1 and P3, and 0 to P2 and P4.

### Résolution détaillée
1. Préciser les préférences lexicographiques : survivre d’abord, gagner plus de pièces ensuite, et préférer tuer le proposant en cas d’indifférence. Le proposant vote et les pièces sont indivisibles.
2. Avec seulement P1, il garde 100. Avec P1,P2, P2 a sa propre voix sur deux, donc garde 100 et donne 0 à P1.
3. Avec P1,P2,P3, P3 doit obtenir deux voix ; il achète P1 pour 1, donnant (P1=1,P2=0,P3=99).
4. Avec quatre pirates, P4 n’a besoin que d’une autre voix. P2 recevrait 0 après sa mort : lui donner 1 suffit, soit (0,1,0,99).
5. Avec cinq, P5 a besoin de trois voix. P1 et P3 recevraient chacun 0 dans la sous-partie à quatre ; 1 chacun les convainc. Allocation (1,0,1,0,98), qui conserve les 100 pièces. Deux voix externes coûtent au minimum deux pièces, donc 98 est optimal.

### Piège fréquent
Une majorité stricte et « au moins la moitié » donnent des sous-jeux différents ; il faut fixer la convention.

### Présentation en entretien
Résoudre à rebours en indiquant le revenu de réserve de chaque votant.

### Validation
Démonstration directe

## 64. Two glass balls, 100-story building. Ball breaks at floor X or above. Find X with minimum worst-case drops.

ID : `e7cfcced-e1e0-4087-8044-af28f699af5c` · Hypothèses ou formulation à préciser

### Diagnostic
14 est correct ; « puis 13,12… » doit désigner les incréments, pas les étages testés.

### Contenu actuellement enregistré
14 drops. Start at floor 14, then 13, 12... If first ball breaks, check linearly from the previous safe floor. N(N+1)/2 ≥ 100 → N = 14.

### Énoncé proposé
Two identical glass balls have an unknown threshold X: a drop from floor X or higher breaks a ball, lower floors do not. A 100-floor building is available; X may be 101 (no break). Find the minimum worst-case drops and a strategy.

### Réponse proposée
14 drops in the worst case; first-ball floors 14,27,39,50,60,69,77,84,90,95,99,100 as needed.

### Résolution détaillée
1. Si l’on dispose de d essais au pire, un premier saut de d étages laisse d−1 essais pour examiner linéairement les étages inférieurs si la boule casse.
2. Si elle résiste, le saut suivant peut être d−1 étages, puis d−2, etc. La couverture est d+(d−1)+…+1=d(d+1)/2.
3. Treize essais couvrent 91 étages, insuffisant pour 100 ; quatorze en couvrent 105. On tronque les derniers sauts à l’étage 100.
4. Après rupture à un étage testé F, la seconde boule examine dans l’ordre les étages entre le dernier étage sûr et F. La baisse progressive des sauts garde le pire total à quatorze essais.

### Piège fréquent
Descendre de l’étage 14 à l’étage 13 est inutile après une survie ; les prochains tests sont 27 puis 39.

### Présentation en entretien
Optimiser le pire cas plutôt que le temps moyen, et expliciter le seuil « casse à partir de ». 

### Validation
Démonstration directe

## 65. 100 lbs watermelon is 99% water. After drying it's 98% water. New weight?

ID : `e8ca47db-3e10-43cb-89fa-b17c45ed0f94` · Hypothèses ou formulation à préciser

### Diagnostic
50 lbs est correct si seule l’eau s’évapore et si les pourcentages sont massiques.

### Contenu actuellement enregistré
50 lbs. The non-water part is always 1 lb. When water = 98%, non-water = 2%, so total = 1/0.02 = 50 lbs.

### Énoncé proposé
A 100 lb watermelon is 99% water by mass. Only water evaporates until it is 98% water by mass. What is the final mass?

### Réponse proposée
50 lb.

### Résolution détaillée
1. Au départ, la matière sèche représente 1% de 100 lb, soit 1 lb.
2. La matière sèche ne s’évapore pas. À la fin, elle représente 2% du poids final M, puisque l’eau en représente 98%.
3. L’équation 0,02M=1 donne M=50 lb. L’eau passe de 99 lb à 49 lb, donc 50 lb d’eau ont été perdues.
4. La petite variation en points de pourcentage ne correspond pas à une petite variation de poids car le dénominateur change.

### Piège fréquent
Soustraire simplement 1% du poids initial au lieu de conserver la matière sèche.

### Présentation en entretien
Identifier la quantité conservée et écrire l’équation avant le calcul.

### Validation
Démonstration directe

## 66. 3 bags ('apples', 'oranges', 'mixed') all mislabeled. Minimum fruits to draw to identify all bags?

ID : `ed9532ad-fffd-4db3-a1bb-fe032ad5cdd1` · Hypothèses ou formulation à préciser

### Diagnostic
Une observation suffit si les trois contenus sont un sac pur de chaque fruit et un sac réellement mixte, avec toutes les étiquettes fausses.

### Contenu actuellement enregistré
1 fruit. Draw from the bag labeled 'mixed'. If you get an orange → that bag is 'oranges', 'apples' label must be 'mixed', and 'oranges' label must be 'apples'.

### Énoncé proposé
Three bags contain only apples, only oranges, and a mixture containing both respectively. Their labels Apples, Oranges, Mixed are all wrong. You may draw and inspect fruits without looking inside. What is the minimum number needed to identify every bag?

### Réponse proposée
One fruit, drawn from the bag labelled Mixed.

### Résolution détaillée
1. Le sac marqué Mixed est forcément pur, puisque son étiquette est fausse. Un fruit tiré de ce sac identifie donc tout son contenu.
2. S’il donne une orange, ce sac est le sac pur d’oranges. Le sac marqué Apples ne peut être ni pommes (étiquette fausse) ni oranges (déjà attribuées), donc il est mixte.
3. Le sac marqué Oranges contient alors les pommes. Le raisonnement est symétrique si le premier fruit est une pomme.
4. Sans observation, les deux permutations cycliques des étiquettes restent possibles : zéro ne suffit pas. Une observation est donc minimale.

### Piège fréquent
Tirer d’un sac marqué Apples ou Oranges ne permet pas forcément de distinguer sac pur et sac mixte.

### Présentation en entretien
Choisir l’observation qui garantit le maximum d’information.

### Validation
Démonstration directe

## 67. What is the shortest and longest gap between two consecutive palindrome times on a digital clock (format 0H:MM)?

ID : `eddecc96-da6b-4ccc-8b08-8a301c601d64` · Réponse ou stratégie incorrecte

### Diagnostic
Les deux durées enregistrées sont fausses. Le format doit être fixé à HH:MM sur 24 heures.

### Contenu actuellement enregistré
Shortest: 1 minute (23:32 → 00:00). Longest: ~8 hours (22:22 → 00:00... next at 01:10).

### Énoncé proposé
A digital clock displays a zero-padded 24-hour time HH:MM. Ignoring the colon, a time is palindromic if its four digits read the same backwards. Over the repeating daily cycle, find the shortest and longest gaps between consecutive palindromic times.

### Réponse proposée
For zero-padded 24-hour HH:MM: shortest 28 minutes, longest 251 minutes (4 h 11 min).

### Résolution détaillée
1. Une heure HH:MM est palindromique lorsque les minutes sont les chiffres de l’heure dans l’ordre inverse.
2. Les heures valides sont 00:00,01:10,02:20,03:30,04:40,05:50,10:01,11:11,12:21,13:31,14:41,15:51,20:02,21:12,22:22,23:32.
3. Les intervalles entre voisins sont de 70 minutes à l’intérieur d’une série ; les ruptures 05:50→10:01 et 15:51→20:02 donnent 251 minutes.
4. Le passage de minuit 23:32→00:00 donne 28 minutes, pas une minute. En incluant le cycle quotidien, le minimum est donc 28 et le maximum 251.

### Piège fréquent
Changer entre format 12 heures, 24 heures et heures sans zéro initial modifie le problème.

### Présentation en entretien
Énumérer un espace fini et inclure la frontière de minuit.

### Validation
Énumération des 1 440 minutes et des écarts cycliques, verify_math.py

## 68. 100 kobolds with red/blue hats exit a cave one by one. No communication allowed. How do they sort into two color lines?

ID : `f1b3d6df-ac12-49a3-baf1-9470693aba80` · Énoncé ou preuve essentielle manquante — en attente

### Diagnostic
La réponse traite une ligne avec une frontière de couleur, pas deux lignes. Les mouvements autorisés et la communication implicite ne sont pas définis.

### Contenu actuellement enregistré
The first kobold exits and stands alone. Each new kobold looks at the existing line ends and inserts themselves between two kobolds of different colors (or at the end if same). The color boundaries self-organize.

### Énoncé proposé
100 kobolds with red/blue hats exit a cave one by one. No communication allowed. How do they sort into two color lines?

### Réponse proposée
Clarify the target. A single line with at most one colour transition is achievable by insertion; two prelabelled colour lines are a different task.

### Résolution détaillée
1. Pour la variante à une ligne, conserver l’invariant « au plus une transition de couleur ». Le nouvel arrivant voit les couleurs des personnes déjà placées.
2. S’il existe une frontière entre rouge et bleu, il s’insère à cette frontière. Quelle que soit sa propre couleur, il prolonge l’un des deux blocs sans en créer un troisième.
3. Si toute la ligne a une seule couleur, il se place à une extrémité ; sa couleur inconnue laisse soit un bloc, soit deux. Par induction, la propriété est conservée.
4. Cela ne prouve pas que chaque personne choisit l’une de deux files nommées rouge/bleu sans information sur sa propre couleur. Il faut préciser si la sortie finale est une ligne, deux files, ou des blocs que quelqu’un peut ensuite séparer ; les choix de position peuvent aussi transmettre de l’information.

### Piège fréquent
Présenter comme équivalents « deux blocs dans une ligne » et « deux files de couleur identifiée ». 

### Présentation en entretien
Verbaliser exactement l’invariant maintenu et la condition finale demandée.

### Validation
Solution conditionnelle pour une variante ; objectif original ambigu

## 69. 1) When do clock hands next coincide after midnight? 2) How many times per day?

ID : `f2118171-7c4e-4655-bdcf-797e77fc0b68` · Réponse ou stratégie incorrecte

### Diagnostic
60/11 minutes est une confusion entre la période relative et la vitesse relative. La bonne période est 720/11 minutes.

### Contenu actuellement enregistré
1) After 60/11 ≈ 5.45 minutes (at ~00:05:27). 2) The hands overlap 22 times per day (11 times per 12 hours).

### Énoncé proposé
For an ideal analogue clock, when do the hour and minute hands first coincide strictly after midnight, and how many coincidences occur in the half-open interval [00:00,24:00)?

### Réponse proposée
First after midnight: 720/11 minutes, about 01:05:27.27. There are 22 overlaps per half-open 24-hour day.

### Résolution détaillée
1. La grande aiguille tourne à 360/60=6 degrés par minute et la petite à 360/720=0,5 degré par minute.
2. Leur vitesse relative vaut 5,5 degrés par minute. Après leur coïncidence initiale, la grande doit gagner 360 degrés : t=360/5,5=720/11 minutes.
3. Cela vaut 65 minutes et 27,27 secondes après minuit, donc environ 01:05:27,27.
4. Sur [00:00,24:00), les instants sont k×720/11 pour k=0,…,21 : vingt-deux coïncidences. Inclure les deux minuits compterait deux fois le même événement périodique.

### Piège fréquent
Une réponse vers 00:05:27 est immédiatement suspecte : la grande aiguille est alors proche du 1, la petite proche de 12.

### Présentation en entretien
Contrôler les unités et faire un test de plausibilité géométrique.

### Validation
Démonstration directe

## 70. Two cords each burn in exactly 1 hour (non-uniform). How to measure exactly 15 minutes?

ID : `f4c6834c-65f0-434c-8ab9-c34396cec78d` · Hypothèses ou formulation à préciser

### Diagnostic
La méthode mesure un intervalle de 15 minutes après 30 minutes de préparation, pas 15 minutes à partir de l’allumage initial.

### Contenu actuellement enregistré
Light both ends of cord 1 AND one end of cord 2 simultaneously. When cord 1 finishes (30 min), light the other end of cord 2. When cord 2 finishes: 15 minutes have elapsed.

### Énoncé proposé
Two ideal non-uniform cords each take exactly one hour to burn from one end. Burning from both ends halves the remaining burn time. You may light ends and observe burn-out events. With a setup phase allowed, mark an interval of exactly fifteen minutes.

### Réponse proposée
After a 30-minute setup, the second cord measures a 15-minute interval; total elapsed from initial ignition is 45 minutes.

### Résolution détaillée
1. Allumer la première corde aux deux bouts et la deuxième à un seul bout.
2. Une corde qui brûle en une heure depuis une seule extrémité se consume en trente minutes depuis ses deux extrémités, même si sa vitesse spatiale n’est pas uniforme, sous le modèle idéal de fronts indépendants.
3. À la disparition de la première corde, trente minutes sont écoulées. Il reste sur la seconde une quantité dont la combustion par un seul bout demanderait trente minutes.
4. Allumer son autre extrémité à cet instant : les deux fronts terminent en quinze minutes. L’intervalle mesuré va de t=30 à t=45 ; l’énoncé doit autoriser cette préparation.

### Piège fréquent
Confondre la longueur physique restante avec le temps de combustion restant.

### Présentation en entretien
Préciser l’origine de temps et les hypothèses du modèle de combustion.

### Validation
Démonstration directe

## 71. Choose a subset of {1,...,30} with largest sum where no two elements share a common factor.

ID : `f523745e-f7c4-438e-9e1c-c269a148ab72` · Réponse ou stratégie incorrecte

### Diagnostic
Le sous-ensemble enregistré contient 5 et 25, donc n’est pas admissible. Il omet aussi 1. Le maximum est 193.

### Contenu actuellement enregistré
The optimal subset is {5, 11, 13, 17, 19, 23, 25, 27, 28, 29} with sum = 197. Greedily replace primes with higher composites when the net gain is positive.

### Énoncé proposé
Choose a subset of {1,…,30} maximising the sum, subject to every two distinct selected numbers having greatest common divisor 1.

### Réponse proposée
{1,11,13,17,19,23,25,27,28,29}, with sum 193.

### Résolution détaillée
1. « Aucun facteur commun » doit signifier PGCD égal à 1, car toute paire partage le facteur 1. On cherche des entiers distincts deux à deux premiers entre eux.
2. La proposition enregistrée contient 5 et 25, de PGCD 5 : elle est invalide. Remplacer 5 par 1 produit le candidat indiqué, dont la somme est 193.
3. Vérifier les facteurs : 25 utilise 5, 27 utilise 3, 28 utilise 2 et 7 ; les autres sont les nombres premiers 11,13,17,19,23,29. Aucun premier n’est partagé.
4. Pour certifier le maximum, coder chaque entier par le masque de ses diviseurs premiers parmi 2,3,5,7,11,13,17,19,23,29. Une programmation dynamique garde, pour chaque masque, la somme maximale ; un nouvel entier ne peut être ajouté qu’à un masque disjoint.
5. Par induction, chaque sous-ensemble admissible est représenté et seuls ces sous-ensembles le sont. Le maximum final est 193 ; le programme et le témoin sont fournis pour reproduction.

### Piège fréquent
Une heuristique gloutonne de remplacement ne prouve pas un optimum sur des contraintes qui se recouvrent.

### Présentation en entretien
Vérifier d’abord la faisabilité d’une solution, puis son optimalité.

### Validation
Programmation dynamique exhaustive sur masques premiers, verify_math.py

## 72. What is the smallest number whose digits multiply to 10,000?

ID : `f7320c2a-3827-4c1b-a5c8-325e498e2221` · Réponse ou stratégie incorrecte

### Diagnostic
La réponse commence par 25 588, dont le produit des chiffres vaut 3 200, puis se contredit en proposant 255 558. Ce dernier est correct.

### Contenu actuellement enregistré
25,588. 10,000 = 2⁴ × 5⁴. Use digits: four 5s and one 8 and one 2 (since 8=2³ and 2=2¹ gives 2⁴). Arranged in ascending order: 2,5,5,5,5,8 → 255558.

### Énoncé proposé
What is the smallest number whose digits multiply to 10,000?

### Réponse proposée
255558.

### Résolution détaillée
1. 10 000=2^4×5^4. Le seul chiffre décimal divisible par 5 sans être nul est 5 ; il faut donc exactement quatre chiffres 5.
2. Il reste à produire 2^4=16 à l’aide des autres chiffres. Un seul chiffre ne suffit pas puisqu’il faudrait 16 ; il faut au moins deux chiffres supplémentaires.
3. Avec deux chiffres, les paires donnant 16 sont (2,8) et (4,4). La longueur minimale est donc six chiffres.
4. Trier chaque multiensemble minimise le nombre : 255558 pour (2,8) et 445555 pour (4,4). Le premier est le plus petit. Vérification : 2×5×5×5×5×8=10 000.

### Piège fréquent
Ne pas vérifier le produit de la valeur donnée en tête de réponse ; un texte peut se contredire lui-même.

### Présentation en entretien
Optimiser successivement le nombre de chiffres puis leur ordre.

### Validation
Preuve par facteurs et programmation dynamique, verify_math.py

## 73. Two trains every 10 minutes to Anne and Alexis. Douwe visits Anne 9× more than Alexis. Why?

ID : `fa584c1c-1986-45ab-a4f7-16a661413aa8` · Hypothèses ou formulation à préciser

### Diagnostic
L’exemple d’horaires fonctionne, mais il faut une arrivée uniforme et le choix du premier train suivant.

### Contenu actuellement enregistré
Train to Anne arrives at :00 and :10, train to Alexis at :01 and :11. In any 10-minute window, 9 minutes favor Anne's train arriving first.

### Énoncé proposé
Trains toward Anne and Alexis each depart every ten minutes. Douwe arrives at a uniformly random time and boards the first train to depart. Give a schedule explaining why he visits Anne nine times as often.

### Réponse proposée
One possible schedule: Anne at :00,:10,… and Alexis at :01,:11,…; choose the next train after a uniformly timed arrival.

### Résolution détaillée
1. Dans chaque cycle de dix minutes, un voyageur arrivé juste après le départ vers Anne et avant celui vers Alexis attend Alexis : cette fenêtre dure une minute.
2. Arrivé après le départ Alexis et avant le prochain Anne, il attend Anne : cette fenêtre dure neuf minutes.
3. Avec une arrivée uniforme indépendante des horaires, P(Anne)=9/10 et P(Alexis)=1/10. Le rapport de visites vaut donc neuf.
4. Chaque destination a pourtant la même fréquence de trains. Ce sont les longueurs des fenêtres d’attente du premier départ qui diffèrent, pas les nombres de départs.

### Piège fréquent
Fréquence identique ne signifie pas probabilité identique d’être le prochain départ.

### Présentation en entretien
Distinguer échantillonnage des départs et échantillonnage des instants d’arrivée.

### Validation
Démonstration directe

## 74. Luuk(8), Ben(12), Catelyn(14) played 1v1 tennis. Ben played the last 7. Who played/won match 4?

ID : `fbb103bc-237a-4568-8d4e-e4c5fa19eab1` · Hypothèses ou formulation à préciser

### Diagnostic
La conclusion est correcte sous la règle « gagnant reste, perdant remplacé par le troisième », absente du texte.

### Contenu actuellement enregistré
17 total matches. Luuk played only 8 = every other match (matches 2,4,6,...,16), meaning he lost every match. In match 4: Luuk lost to Catelyn (the only consistent player at that point).

### Énoncé proposé
Luuk, Ben and Catelyn play successive one-versus-one tennis matches. The winner stays and the loser is replaced by the resting player; there are no draws. Their total appearances are 8,12,14 respectively, and Ben plays each of the last seven matches. Who plays and wins match 4?

### Réponse proposée
Luuk plays Catelyn in match 4, and Catelyn wins.

### Résolution détaillée
1. Les comptes de participations totalisent 8+12+14=34, soit 17 matchs à deux joueurs.
2. Avec gagnant restant et perdant sortant, personne ne peut manquer deux matchs consécutifs : celui qui se repose doit jouer le suivant. Sur dix-sept matchs, participer seulement huit fois impose donc à Luuk de jouer exactement les matchs pairs 2,4,…,16.
3. Luuk ne joue jamais deux matchs de suite ; il perd donc chacun de ses matchs. La question restante est l’identité de son adversaire au match 4.
4. Les neuf matchs impairs opposent nécessairement Ben à Catelyn, puisque Luuk n’y joue pas. Ben joue aussi les trois matchs pairs 12,14,16 parmi les sept derniers. Ces douze participations épuisent son total : il est donc absent des matchs 2,4,6,8,10. Au match 3, Catelyn bat Ben pour rester au match 4 contre Luuk.
5. Catelyn gagne donc le match 4. Une énumération de toutes les suites compatibles confirme ce résultat.

### Piège fréquent
Les décomptes seuls, sans règle de rotation, ne déterminent ni les participants ni le gagnant d’un match précis.

### Présentation en entretien
Exploiter une contrainte de parité puis le calendrier des absences.

### Validation
Argument combinatoire et énumération exhaustive des séquences, verify_math.py

## 75. 5 farmers must divide 3 fields (1 km² each) equally. No piece smaller than 0.25 km².

ID : `fbb7bf16-b801-4f7f-8168-87351bb9229e` · Hypothèses ou formulation à préciser

### Diagnostic
Le découpage est correct, mais l’attribution aux cinq personnes n’est pas donnée. Il faut relier les morceaux.

### Contenu actuellement enregistré
Land 1: {0.35, 0.35, 0.30}. Land 2: {0.35, 0.35, 0.30}. Land 3: {0.25, 0.25, 0.25, 0.25}. Each farmer gets 0.60 km².

### Énoncé proposé
Divide three fields of area 1 km² each equally among five farmers. Each field may be cut, each farmer may receive multiple pieces, but every cut piece must have area at least 0.25 km². Give an allocation.

### Réponse proposée
Four farmers each get 0.35+0.25 km²; the fifth gets 0.30+0.30 km².

### Résolution détaillée
1. La surface totale est 3 km², donc chaque personne doit recevoir 3/5=0,60 km².
2. Découper chacun des deux premiers champs en 0,35,0,35,0,30. Découper le troisième en quatre morceaux de 0,25.
3. Les quatre morceaux de 0,35 se combinent chacun avec un morceau de 0,25 : quatre personnes obtiennent 0,60.
4. Les deux morceaux de 0,30 reviennent à la cinquième. Chaque morceau mesure au moins 0,25 ; chaque champ est entièrement attribué et chaque personne reçoit la même surface. La propriété géométrique de connexité des parcelles individuelles n’est pas exigée.

### Piège fréquent
Vérifier seulement la somme de chaque champ sans vérifier la somme de chaque bénéficiaire.

### Présentation en entretien
Fournir un certificat d’allocation complet, pas uniquement un découpage.

### Validation
Démonstration directe

## 76. 100 tigers, 1 sheep. Eating sheep turns you into a sheep. Tigers are rational. Does the sheep survive?

ID : `fda6409a-c68a-4de0-a2b1-8391f080719b` · Hypothèses ou formulation à préciser

### Diagnostic
Le résultat pair/impair est classique mais dépend de préférences et d’une rationalité commune explicitement définies.

### Contenu actuellement enregistré
Yes. 100 tigers is an even number. With 2 tigers, neither eats (would be eaten). By induction, with any even number of tigers, the sheep survives.

### Énoncé proposé
One hundred tigers and one sheep share an island. A tiger may eat the sheep and then becomes the only sheep. Moves are sequential. All tigers have common knowledge of perfect rationality: survival first, then eating rather than not eating if survival is unchanged. Does the sheep survive?

### Réponse proposée
With 100 tigers, the sheep survives in the standard sequential survival-first model.

### Résolution détaillée
1. Supposer les tigres parfaitement rationnels, avec priorité absolue à la survie, puis préférence pour manger s’ils survivent. Un tigre qui mange devient l’unique mouton, et il reste un tigre de moins.
2. Avec un tigre, il mange et survit. Avec deux, manger laisserait un tigre face à un mouton : le mangeur serait ensuite mangé. Aucun n’attaque.
3. Par induction, avec un nombre impair de tigres, manger laisse un nombre pair de tigres qui n’attaquent pas, donc un tigre a intérêt à manger. Avec un nombre pair, manger laisse un nombre impair, donc le mangeur serait mangé.
4. Cent est pair : personne ne mange le mouton. Des attaques simultanées, des préférences différentes ou une information imparfaite sortent de ce modèle.

### Piège fréquent
« Rationnel » sans fonction de préférence n’est pas une hypothèse suffisante.

### Présentation en entretien
Annoncer l’ordre des préférences et mener une induction sur de petits cas.

### Validation
Démonstration directe
