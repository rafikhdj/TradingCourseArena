"""Build the review deliverables from the read-only Supabase snapshot.
This script writes local files only. It never connects to or modifies Supabase.
"""
import json
from pathlib import Path
ROOT=Path(__file__).parent
snapshot=json.loads((ROOT/'supabase-original.json').read_text())
original=snapshot['questions']
reviews=[]
def R(n,status,issue,answer,steps,pitfall,interview,statement=None,validation='Démonstration directe',sources=None):
 q=original[n-1]
 reviews.append(dict(number=n,id=q['id'],status=status,diagnosis=issue,original=q,proposed_statement=statement or q['statement'],proposed_answer=answer,reasoning=steps.split('\n'),pitfall=pitfall,interview=interview,validation=validation,sources=sources or [],ready_for_review=status!='incomplete'))

R(1,'clarify','La partition numérique est correcte, mais « pièces » ne signifie pas nécessairement trois secteurs radiaux.',
'{11,12,1,2}, {9,10,3,4}, {5,6,7,8}; each sum is 26.',
'''La somme 1+…+12 vaut 12×13/2=78. Trois groupes de même somme doivent donc totaliser 26 chacun.
Vérifions explicitement : 11+12+1+2=26 ; 9+10+3+4=26 ; 5+6+7+8=26. Chaque nombre apparaît exactement une fois.
Cela résout une partition des nombres. Si des contraintes géométriques sont imposées aux cassures, il faut les préciser et fournir un dessin ; une partition correcte ne prouve pas automatiquement une découpe autorisée.''',
'Ne pas supposer que les trois morceaux sont des secteurs ayant le centre comme sommet.',
'Annoncer la somme totale, la cible par groupe et vérifier la conservation des douze nombres.',
'Partition the numbers 1 to 12 on a clock face into three groups of equal sum. No restriction to contiguous arcs is imposed.')
R(2,'clarify','125 miles est correct si les trains roulent l’un vers l’autre et si l’abeille vole sans arrêt jusqu’à leur rencontre.',
'125 miles.',
'''La vitesse de rapprochement est 5+15=20 miles par heure.
Le temps avant la rencontre est 100/20=5 heures. L’abeille vole pendant exactement ces cinq heures.
Sa distance est donc 25×5=125 miles. Inutile de sommer les allers-retours, même s’ils sont infiniment nombreux dans le modèle idéal.''',
'Confondre la vitesse de rapprochement avec 15−5, qui correspondrait à une poursuite dans le même sens.',
'Choisir la variable commune la plus simple : le temps de vol.',
'Two trains start 100 miles apart and travel toward each other at constant speeds of 5 mph and 15 mph. A bee flies continuously at 25 mph back and forth between them until they meet. How far does it fly?')
R(3,'clarify','La construction est correcte ; les opérations autorisées et l’accès à l’eau doivent être explicités.',
'Leave 4 litres in the 5-litre jug.',
'''Notons l’état (quantité dans la cruche de 3 L, quantité dans celle de 5 L).
Partir de (0,0). Remplir la petite : (3,0), puis transvaser : (0,3). Remplir encore : (3,3), puis compléter la grande : (1,5).
Vider la grande : (1,0). Y verser le litre restant : (0,1). Remplir la petite et transvaser : (0,4).
Toutes les étapes utilisent seulement un remplissage complet, une vidange ou un transvasement jusqu’à ce qu’une cruche soit vide ou l’autre pleine.''',
'« Verser exactement un litre » sans graduation n’est pas une opération autorisée ; ici le litre est produit par différence de capacités.',
'Décrire les états successifs rend la solution vérifiable.',
'Using unmarked 3-litre and 5-litre jugs, an unlimited water source, and a drain, measure exactly 4 litres. You may fill, empty, or pour until one jug is empty or the other full.')
R(4,'clarify','Bonne stratégie, sous hypothèse de visites répétées équitables, accord préalable et interrupteur initialement éteint.',
'One designated counter counts 49 first-time signals.',
'''Choisir un compteur parmi les 50 prisonniers. Chacun des 49 autres possède un signal utilisable une seule fois.
Lorsqu’un non-compteur entre et voit la lampe éteinte, il l’allume s’il n’a pas encore signalé son passage. Sinon il ne change rien.
Quand le compteur voit la lampe allumée, il l’éteint et incrémente son total. Chaque allumage correspond à une personne distincte, pas à une visite distincte.
Au total 49, les 49 autres sont entrés, et le compteur est lui-même présent : les 50 ont visité. Avec des choix indépendants uniformes, la stratégie termine presque sûrement, mais sans délai maximal déterministe.''',
'Compter 50 signaux ou permettre à un prisonnier de signaler plusieurs fois produit une fausse annonce.',
'Distinguer sécurité (aucune fausse annonce) et terminaison (dépend du processus de visites).',
'Fifty prisoners agree on a strategy before isolation. A light is initially off. One prisoner at a time is chosen independently and uniformly to enter the room, indefinitely; only the light can carry information. How can one prisoner correctly declare that all have visited?')
R(5,'valid','La récurrence est correcte ; ajouter les conditions initiales et distinguer chemins et nombres de sauts.',
'f(0)=1, f(1)=1, f(n)=f(n−1)+f(n−2); hence f(n)=F(n+1).',
'''Pour atteindre la marche n, le dernier saut provient soit de n−1, soit de n−2. Ces deux familles de chemins sont disjointes et exhaustives.
Il existe un chemin vide pour zéro marche, donc f(0)=1, et un seul pour une marche, f(1)=1.
On obtient 1,1,2,3,5,8,… pour n=0,1,2,… . Avec la convention F(0)=0 et F(1)=1, la réponse est F(n+1), pas F(n).
Les ordres comptent : pour trois marches, 1+2 et 2+1 sont des chemins différents.''',
'Nommer Fibonacci sans préciser le décalage d’indice laisse une réponse numériquement ambiguë.',
'Construire une récurrence à partir d’une partition des possibilités.')
R(6,'wrong','La transformation premier dé au carré × second dé fusionne des issues ; les sept classes équiprobables ne sont pas définies.',
'Roll twice, set X=6(a−1)+(b−1). Reject X=35; otherwise return 1+(X mod 7).',
'''Deux lancers indépendants d’un dé équilibré donnent 36 couples ordonnés équiprobables. Leur codage X=6(a−1)+(b−1) est une bijection vers 0,…,35.
Rejeter le seul code 35 et recommencer. Conditionnellement à l’acceptation, les 35 codes 0,…,34 sont uniformes.
Chaque reste modulo 7 apparaît cinq fois. La sortie 1+(X mod 7) a donc probabilité 5/35=1/7 pour chaque valeur.
L’acceptation vaut 35/36. Le nombre moyen de paires est 36/35 ; le nombre moyen de lancers vaut 72/35. Le rejet termine presque sûrement mais n’a pas de borne fixe sur les lancers.''',
'Appliquer directement modulo 7 à 36 issues introduit un biais ; multiplier deux résultats n’est pas injectif.',
'Prouver l’équiprobabilité à partir des issues élémentaires, pas de l’intuition.',
'Using repeated independent rolls of one fair six-sided die, generate an exactly uniform integer from 1 to 7. Retries are allowed.')
R(7,'valid','Bonne réponse ; la preuve par paires de diviseurs manque.',
'10 bulbs: 1,4,9,16,25,36,49,64,81,100.',
'''L’ampoule k est basculée une fois pour chaque diviseur positif de k. Elle finit allumée si et seulement si le nombre de diviseurs est impair.
En général les diviseurs se regroupent par paires (d,k/d). La seule paire qui se confond est d=√k, lorsque k est un carré parfait.
Ainsi seuls les carrés parfaits restent allumés. Il y en a floor(√100)=10.
Pour N ampoules, la généralisation immédiate est floor(√N).''',
'Chercher les nombres premiers : un nombre premier a deux diviseurs, donc son ampoule finit éteinte.',
'Remplacer une simulation de cent passages par un invariant de parité.')
R(8,'clarify','Correct pour une balance numérique donnant la masse exacte, pas pour une balance à deux plateaux.',
'Weigh 1+2+…+10=55 sampled coins. Bag i causes a deviation of +i or −i grams from 550 g.',
'''Prélever i pièces du sac i, pour i=1,…,10. Sans anomalie, les 55 pièces pèseraient 550 g.
Si le sac i contient des pièces de 9 g, l’écart est −i g ; s’il contient des pièces de 11 g, il est +i g.
La valeur absolue de l’écart identifie donc le sac, et son signe identifie le sens de l’anomalie. Exemple : 543 g signifie sac 7, pièces de 9 g.
Cette solution exige une précision d’au moins un gramme et une seule catégorie de pièces anormales dans un seul sac.''',
'Une balance de comparaison n’a que trois résultats et ne peut identifier vingt cas en un seul usage.',
'Clarifier le dispositif de mesure avant de proposer un codage.',
'Ten bags contain 100 coins each. Normal coins weigh 10 g. Exactly one bag contains only 9 g coins or only 11 g coins. Identify the bag and whether it is heavy or light with one exact digital-scale measurement.')
R(9,'wrong','Six masses est faux pour une balance autorisant des masses sur les deux plateaux. La contrainte change la réponse.',
'4 weights suffice on either pan: 1,3,9,27 kg. With weights restricted to the opposite pan, 6 are necessary.',
'''Sur deux plateaux, une masse peut être absente, opposée à l’objet, ou du même côté : chaque poids porte un coefficient −1, 0 ou +1.
Les poids 1,3,9,27 représentent tous les entiers de −40 à 40 en base trois équilibrée. Ils mesurent donc tous les poids de 1 à 35 kg. Par exemple 35=27+9−1 : mettre 1 kg avec l’objet et 27+9 kg de l’autre côté.
Avec seulement trois poids, il existe au plus 3³=27 affectations, donc au plus 13 masses positives distinctes. Il en faudrait au moins 35 : impossible. Quatre est donc minimal.
Si tous les poids doivent rester en face de l’objet, il n’y a que deux choix par poids ; 2⁵−1=31<35 et 1,2,4,8,16,32 suffisent avec six poids.''',
'Confondre balance à deux plateaux et pesée par sous-ensembles positifs.',
'Commencer par demander si les poids peuvent être placés avec l’objet.',
'What is the minimum number of fixed positive weights needed to measure every integer mass from 1 to 35 kg on an ideal two-pan balance? Weights may be placed on either pan.')
R(10,'incomplete','Le résultat 6 est plausible et documenté, mais l’explication « deux 3 » est fausse. Une construction et une preuve de minimalité sont nécessaires.',
'6 is a documented candidate minimum; the stored two-3 construction is invalid. Do not publish that explanation.',
'''Deux indices de valeur 3, placés sans conflit direct, ne constituent pas la construction annoncée d’un Sudoku insoluble.
Une construction avec quatre 1 et un 2, de somme 6, est décrite par Brain Easer. Elle vise à forcer un 1 dans une case déjà occupée par le 2.
Pour une correction publiable, il faut encoder les cinq coordonnées, vérifier l’absence de conflit initial puis prouver l’absence de solution. Il faut séparément exclure toutes les configurations de somme au plus 5 pour établir le minimum.
Le présent audit confirme le défaut de la preuve stockée ; il ne certifie pas encore cette minimalité. Garder la question hors du lot de corrections prêtes à intégrer.''',
'Confondre « pas de solution », « plusieurs solutions » et « solution unique ». Ce sont trois problèmes différents.',
'Exiger un témoin explicite et une borne inférieure avant d’annoncer un minimum.',
validation='Preuve stockée réfutée ; reconstruction et minimalité non certifiées',sources=['https://braineaser.com/brainteasers/impossible-sudoku/'])
R(11,'clarify','Correct pour des roues dentées externes successivement engrenées, sans engrenage interne.',
'Clockwise.',
'''Deux engrenages externes en contact tournent en sens opposés. Entre le premier et le vingt-neuvième il existe 28 contacts.
Chaque contact inverse le sens ; après un nombre pair d’inversions le sens initial est retrouvé.
Les roues impaires tournent donc comme la première, les roues paires en sens inverse. La taille des roues modifie les vitesses angulaires, pas ce résultat de signe.''',
'Compter 29 inversions alors qu’il n’y a que 28 contacts.',
'Identifier si la question porte sur le sens ou sur la vitesse.',
'Twenty-nine external gears form a chain, each meshing only with its neighbours. If the first turns clockwise, which way does the twenty-ninth turn?')
R(12,'valid','Le codage est cohérent avec l’exemple ; règle fournie, donc absence d’ambiguïté sur la transformation.',
'DHBN.',
'''Appliquer alternativement +1 puis −1 dans l’alphabet, en recommençant au premier caractère du mot.
C+1=D ; I−1=H ; A+1=B ; O−1=N. On obtient DHBN.
Vérifier la règle sur HELLO : H→I, E→D, L→M, L→K, O→P, soit IDMKP.
Si l’on devait traiter A−1 ou Z+1, il faudrait préciser le bouclage alphabétique ; cela ne change pas CIAO.''',
'Chercher une règle arbitraire supplémentaire alors que l’énoncé la donne déjà.',
'Appliquer une convention sans changer son point de départ.')
R(13,'wrong','100 secondes est une borne supérieure, pas une durée exacte sans positions et directions initiales.',
'At most 100 seconds; the exact time depends on initial positions and directions.',
'''Quand deux fourmis identiques se rencontrent et échangent leurs directions, on peut échanger leurs étiquettes : les trajectoires non étiquetées sont celles de fourmis qui se traversent.
Une fourmi située à x cm du bord gauche met x secondes à sortir si elle va à gauche, et 100−x si elle va à droite.
La dernière sortie intervient au maximum de ces temps, tous inférieurs ou égaux à 100. Des positions strictement intérieures donnent même un temps strictement inférieur à 100.
Une fourmi très proche d’un bord, dirigée vers l’autre, peut rendre le temps aussi proche de 100 que souhaité. Sans les six positions et directions, aucune durée exacte n’est déterminable.''',
'Inventer une fourmi initialement en 0 allant vers l’intérieur alors que l’énoncé ne le précise pas.',
'Distinguer une borne garantie, un supremum et une valeur exacte.',
'Six point-like ants move at 1 cm/s on a 100 cm stick. They reverse directions on meeting and fall off at the ends. Regardless of their initial positions and directions, what upper bound can you give for the time until all fall off?')
R(14,'clarify','7 $ et 4 $ supposent une consommation identique des trois personnes et un paiement au prorata du bois fourni au troisième.',
'Jasper receives $7 and Lars receives $4.',
'''Les trois personnes consomment ensemble 11 bûches, soit 11/3 chacune si la consommation est égale.
Jasper fournit à Mathijs 6−11/3=7/3 bûches au-delà de sa propre part. Lars fournit 5−11/3=4/3.
Le rapport des contributions au troisième est donc 7:4. Les 11 $ se répartissent en 7 $ et 4 $.
Une répartition 6:5 rémunérerait le bois total apporté, y compris le bois consommé par son propriétaire ; ce n’est pas la règle choisie ici.''',
'Un jugement d’équité n’est pas une solution unique sans règle de répartition explicite.',
'Séparer consommation personnelle et contribution au bénéficiaire du paiement.',
'Jasper supplies 6 equal logs, Lars supplies 5 and Mathijs none. All three consume equal shares of the 11 logs. Mathijs pays $11 for his share. Split the payment proportionally to the logs Jasper and Lars supplied to Mathijs.')
R(15,'clarify','La construction fonctionne si les cubes sont interchangeables et si le 6 peut être retourné pour servir de 9.',
'{0,1,2,3,4,5} and {0,1,2,6,7,8}, with 6 usable as 9.',
'''Les nombres 11 et 22 imposent un 1 et un 2 sur chacun des deux cubes. Pour afficher 01 à 09, on doit pouvoir coupler chaque chiffre avec un zéro.
La construction proposée place donc 0,1,2 sur les deux cubes, puis partage 3,4,5 et 6,7,8. Le 6 retourné sert de 9.
Les jours 01–09 utilisent un zéro et le chiffre approprié. Pour 10–19, le cube portant le chiffre unité est associé au 1 de l’autre ; même raisonnement pour 20–29.
30 et 31 utilisent le 3 du premier cube avec 0 ou 1 du second. Les cubes peuvent échanger leur position gauche/droite.''',
'Oublier que sans réutilisation du 6 comme 9, on manque de faces.',
'Présenter une construction puis couvrir toutes les familles de dates.',
'Label two interchangeable six-faced cubes so that one digit on each displays every day 01–31. Each face has one digit; an inverted 6 may represent 9.')
R(16,'incomplete','Le vote du roi, les préférences, l’abstention et les redistributions successives ne sont pas définis. 65 $ n’est pas démontré.',
'Underdetermined as written; recover the complete voting and redistribution rules.',
'''Le résultat dépend d’abord du nombre de votants : les 66 citoyens incluent-ils le roi ou y a-t-il 67 participants ?
Il faut définir qui vote oui : gain strict, gain ou égalité, préférence secondaire, anticipation des votes futurs ? Une majorité de oui contre non ne fixe pas le traitement des abstentions.
Il faut aussi préciser si les montants sont entiers, si la richesse totale reste 66 $, et si le roi peut faire plusieurs propositions.
Sans ces règles, différentes variantes donnent des maxima différents. La phrase « extraire des pièces de groupes de 33 » ne constitue ni une construction de votes ni une borne supérieure.''',
'Importer de mémoire la solution d’une variante voisine.',
'Le bon réflexe d’entretien est ici de demander les règles manquantes, pas d’inventer une stratégie.',validation='Non résoluble de façon unique avec les données stockées')
R(17,'valid','40 est correct ; montrer à la fois la borne et un arrangement qui l’atteint.',
'40 green triangles can remain.',
'''Après retrait de toutes les formes circulaires et de toutes les pièces bleues, il ne reste que des triangles verts ou rouges.
Il n’existe que 40 triangles au total : on ne peut donc conserver plus de 40 pièces vertes.
Pour atteindre 40, placer les 30 bleues, les 20 rouges et 10 vertes parmi les 60 cercles. Les 40 pièces restantes sont toutes des triangles verts.
Les totaux de forme et de couleur sont respectés. Une borne supérieure atteinte par une construction prouve l’optimalité.''',
'Supposer que la couleur et la forme sont indépendantes alors qu’on optimise leur association.',
'Toujours accompagner un maximum d’une borne et d’un témoin réalisable.')
R(18,'clarify','Bonne réponse si la boîte est choisie uniformément, puis le bonbon uniformément dans cette boîte, et si les deux boîtes sont non vides.',
'Place one good candy alone; place the other 99 in the other box. Success probability = 74/99 ≈ 74.747%.',
'''Avec un bonbon sain seul dans la première boîte, la probabilité vaut (1/2)×1+(1/2)×49/99=74/99.
Pour vérifier le maximum, supposons que la plus petite boîte contienne n≤50 bonbons, dont g sains. La probabilité est P=(1/2)[g/n+(50−g)/(100−n)].
Pour n<50, le coefficient de g est positif : à taille fixée, on préfère y mettre le plus de bons bonbons possible, soit g=n. Alors P=(1/2)[1+(50−n)/(100−n)], fonction strictement décroissante de n.
Le meilleur n est donc 1. À n=50, P=1/2. La solution est optimale sous le protocole précisé.''',
'Choisir un bonbon uniformément parmi les 100 rendrait toute répartition équivalente à 50%.',
'Clarifier l’échantillonnage hiérarchique avant le calcul.',
'Distribute 50 good and 50 rotten candies between two nonempty boxes. A box is chosen with probability 1/2, then a candy uniformly from that box. Maximise the chance of a good candy.')
R(19,'wrong','Les positions (n,n) sont gagnantes : on peut vider les deux tas. La bonne structure est le jeu de Wythoff.',
'Remove 9 from each pile, leaving (16,26). This is the unique winning first move from (25,35).',
'''Le dernier coup gagne, donc (0,0) est perdant. Une position est gagnante si au moins un coup conduit à une position perdante.
Les positions perdantes triées sont (floor(kφ),floor(kφ²)), où φ=(1+√5)/2, et leurs permutations. Pour k=10, on obtient (16,26).
Depuis (25,35), enlever 9 aux deux tas atteint (16,26). Les coups suivants consistent à revenir vers une position perdante après chaque coup adverse.
La proposition enregistrée (25,25) donne au contraire la victoire immédiate à l’adversaire, qui enlève 25 des deux tas. L’énumération de tous les coups et états jusqu’à (35,35) confirme que (16,26) est le seul premier coup gagnant.''',
'Confondre ce jeu avec Nim : l’autorisation de retirer la même quantité aux deux tas modifie les positions perdantes.',
'Tester une stratégie contre une réponse adverse évidente avant d’invoquer une théorie.',
'Two players alternate on piles of 25 and 35 chocolates. A move removes a positive integer from one pile, or the same positive integer from both. The player taking the last chocolate wins. Find a winning first move.',validation='Programmation dynamique exhaustive des coups légaux, verify_math.py')
R(20,'clarify','Correct si deux personnes ne se serrent la main qu’une fois et si personne ne se serre sa propre main.',
'Yes, at least two people have the same handshake count.',
'''Chaque personne a serré au moins une main : tous les collègues ont serré la tienne, et tu as serré les dix leurs.
Aucun des onze participants ne peut avoir plus de dix partenaires distincts. Les nombres possibles sont donc 1,…,10.
Onze personnes occupent dix valeurs possibles : deux ont nécessairement le même nombre par le principe des tiroirs.
Sans l’hypothèse que tous te saluent, le résultat reste vrai par un autre argument : les degrés 0 et 10 ne peuvent pas coexister dans ce même graphe.''',
'Compter des répétitions de poignées de main au lieu de partenaires distincts.',
'Modéliser les personnes par les sommets d’un graphe simple.',
'At a meeting of 11 people including you, each of the other 10 shook your hand. No pair shakes hands more than once and nobody shakes their own hand. Must two people have equal handshake counts?')
R(21,'clarify','Construction correcte ; les dés doivent être équilibrés, indépendants et autoriser des faces répétées ainsi que zéro.',
'Die A: 1,2,3,4,5,6. Die B: 0,0,0,6,6,6. Every sum 1–12 has probability 1/12.',
'''Le deuxième dé vaut 0 avec probabilité 1/2 et 6 avec probabilité 1/2.
Si B=0, les six sommes 1,…,6 sont uniformes ; si B=6, les six sommes 7,…,12 le sont aussi.
Pour chaque somme, un résultat précis de A est associé à trois faces physiques de B : il existe donc 3 couples favorables parmi 36, soit 1/12.
La somme des probabilités vaut 12×1/12=1, et aucune somme extérieure à 1,…,12 n’apparaît.''',
'Confondre faces physiques équiprobables et étiquettes distinctes.',
'Construire une distribution en combinant un choix de bloc et un choix au sein du bloc.',
'Label two fair independent six-sided dice, allowing repeated nonnegative integer labels, so that their sum is uniform on 1,…,12.')
R(22,'clarify','17 est correct ; les règles de retour et la vitesse du plus lent doivent être explicites.',
'17 minutes: (1,2) go, 1 returns, (5,10) go, 2 returns, (1,2) go.',
'''Tous commencent du même côté et la torche doit accompagner chaque trajet. Deux personnes avancent à la vitesse de la plus lente.
Les trajets durent successivement 2,1,10,2,2 minutes, pour un total de 17. Après chaque retour, la torche est du côté des prochaines personnes à déplacer.
Pour quatre temps triés a≤b≤c≤d, les deux stratégies optimales candidates coûtent a+3b+d et 2a+b+c+d. Ici elles donnent 17 et 19.
Une recherche du plus court chemin sur tous les états personnes/torche confirme 17 et fournit le même témoin.''',
'Faire traverser les lents séparément avec le plus rapide coûte ici deux minutes de plus.',
'Préciser qui est de quel côté après chaque traversée.',
'Four people take 1,2,5,10 minutes to cross a bridge. They start together; at most two cross at once, every crossing needs the single torch, and a pair takes the slower time. Minimise the time to get everyone across.',validation='Plus court chemin exhaustif, verify_math.py')
R(23,'proof','Le non est correct dans le modèle aligné sur la grille. Un coin libre dans un arrangement ne prouve pas une impossibilité générale.',
'No, at most 52 axis-aligned grid bricks fit.',
'''Le volume seul permettrait jusqu’à floor(216/4)=54 briques ; il ne suffit donc pas à exclure 53.
Découper le cube en 27 blocs de 2×2×2, puis colorier ces blocs en damier. Une couleur possède 13 blocs, soit 104 cellules unitaires, l’autre 14 blocs, soit 112 cellules.
Sur chaque axe, les couleurs alternent par paires de cellules. Une brique 1×1×4 alignée sur la grille couvre exactement deux cellules de chaque couleur, quel que soit son point de départ entier.
Chaque brique consomme deux des 104 cellules de la couleur minoritaire : il ne peut y en avoir plus de 52. Cette borne exclut 53, sans supposer un arrangement particulier. Le modèle n’autorise pas ici des briques inclinées ou des coordonnées fractionnaires.''',
'Une construction de 52 briques prouve une borne inférieure, jamais une borne supérieure à elle seule.',
'Identifier une ressource plus contraignante que le volume.',
'Can 53 non-overlapping 1×1×4 bricks be placed in a 6×6×6 box, with every brick aligned to the unit grid?',sources=['https://blog.tanyakhovanova.com/2022/07/brick-puzzle/'])
R(24,'clarify','La conclusion est correcte si chacun est soit toujours véridique soit toujours menteur.',
'A is a knave; B is a knight.',
'''Supposer A véridique. Sa phrase impose que B ait le même type, donc B serait aussi véridique. Mais B affirme qu’ils sont différents : contradiction.
A est donc menteur. Sa phrase « même type » est fausse, ce qui impose des types différents.
B est alors véridique, et son affirmation « types différents » est bien vraie. L’affectation est cohérente et unique.''',
'Oublier de vérifier la seconde déclaration après avoir déduit le type de A.',
'Faire une analyse de cas et vérifier la cohérence de toutes les contraintes.',
'A and B are each either knights, who always tell the truth, or knaves, who always lie. A says “We are the same type.” B says “We are different types.” Determine their types.')
R(25,'valid','73 est correct ; il s’agit d’une garantie et non d’une probabilité de collision.',
'73 people.',
'''Pour éviter qu’un mois ait au moins sept anniversaires, on peut placer au maximum six personnes dans chacun des douze mois.
Cela autorise 12×6=72 personnes. Cette configuration est réalisable, donc 72 ne garantit rien.
La personne numéro 73 doit appartenir à un mois qui en contient déjà six. Le seuil 73 est donc nécessaire et suffisant, sans hypothèse sur la répartition des naissances.''',
'Utiliser une distribution uniforme des anniversaires alors qu’un argument déterministe suffit.',
'Distinguer « probable » et « certain » dans la formulation du problème.')
R(26,'clarify','7 courses est correct dans la variante classique sans égalités, à vitesses constantes et comparables entre courses.',
'7 races.',
'''Faire courir cinq groupes de cinq et classer chaque groupe : A1>A2>A3>A4>A5, et de même pour B,…,E.
La sixième course oppose les cinq gagnants. Renommer les groupes pour que A1>B1>C1>D1>E1. A1 est le plus rapide.
D et E sont éliminés car trois gagnants les devancent déjà. Dans C, seul C1 peut encore être troisième ; dans B, seuls B1 et B2 ; dans A, seuls A2 et A3 restent à classer.
La septième course entre A2,A3,B1,B2,C1 donne les deuxième et troisième au général.
Pour prouver la borne inférieure, chaque course peut retirer au plus quatre chevaux de la liste des candidats au titre de plus rapide. Il faut donc au moins six courses pour passer de 25 candidats à un seul. Si seulement six courses sont permises, chacune doit éliminer quatre chevaux encore invaincus : aucun cheval déjà battu ne peut y consommer une place.
Ces six courses forment un arbre de tournois. La course finale inclut au moins un gagnant de course antérieure ; dans le pire cas, ce cheval gagne aussi la finale. Son adversaire classé deuxième dans une course antérieure et le deuxième de la finale ne se sont jamais rencontrés et restent incomparables pour la deuxième place générale. Six courses ne garantissent donc pas le classement des trois premiers ; sept est minimal.''',
'Faire recourir A1 gaspille une place : sa première place est déjà établie.',
'Justifier chaque élimination par l’existence d’au moins trois chevaux plus rapides.',
'Twenty-five horses have fixed, distinct speeds. A race ranks at most five horses and no times are recorded. What is the minimum worst-case number of races needed to identify the fastest three?')
R(27,'clarify','Wednesday est correct sous l’interprétation « deux jours avant » ; la phrase anglaise actuelle est inutilement équivoque.',
'Wednesday.',
'''Partir de Friday et lire les opérations de l’intérieur vers l’extérieur.
Immédiatement avant Friday : Thursday. Deux jours après : Saturday. Trois jours avant : Wednesday.
Le lendemain : Thursday. Deux jours avant : Tuesday. Le jour suivant : Wednesday.
On peut contrôler le résultat par la somme des décalages : −1+2−3+1−2+1=−2 jours par rapport à Friday, donc Wednesday.''',
'« The two days before » pourrait désigner deux jours plutôt qu’un jour situé deux jours avant.',
'Remplacer une phrase imbriquée par des opérations signées explicites.',
'Start from Friday and apply these offsets in order: −1 day, +2 days, −3 days, +1 day, −2 days, +1 day. Which day do you reach?')
R(28,'clarify','Le résultat 99 est correct, mais « same setup » rend l’énoncé non autonome.',
'99 guaranteed survivors using a sum modulo 10.',
'''Numéroter les couleurs 0,…,9. Le prisonnier arrière voit les 99 suivants et annonce S, leur somme modulo 10. Sa propre couleur n’est pas déductible, il n’est donc pas garanti sauvé.
Le suivant connaît S et voit les 98 couleurs devant lui ; sa couleur est S moins leur somme, modulo 10.
Ensuite, chacun retire de S les couleurs déjà déduites derrière lui et celles visibles devant lui. Il ne reste que sa propre couleur modulo 10.
Les 99 derniers peuvent ainsi annoncer leur vraie couleur. Aucun protocole ne peut garantir le tout premier, puisque deux configurations ne différant que par son chapeau lui sont indiscernables.''',
'Traiter le premier nombre annoncé comme la vraie couleur du premier prisonnier : c’est un message de contrôle.',
'Expliquer le canal d’information et prouver l’optimalité par indistinguabilité.',
'One hundred prisoners stand in a line wearing hats in ten known colours. Each sees only hats ahead and hears all earlier answers. They agree on a strategy, then answer once from back to front, each saying one colour. A correct own-hat guess saves that prisoner. How many can be guaranteed saved?')
R(29,'clarify','15 050 est correct pour une pyramide standard ; la géométrie et la formule doivent être définies.',
'15,050 cards for a standard 100-level triangular card pyramid.',
'''Définir une pyramide de n niveaux avec n supports en V au niveau inférieur, puis n−1, jusqu’à 1 au sommet.
Chaque V utilise deux cartes. Il y a 1+…+n=n(n+1)/2 supports, soit n(n+1) cartes inclinées.
Les cartes horizontales reliant les supports sont au nombre de 1+…+(n−1)=n(n−1)/2.
Le total vaut n(n+1)+n(n−1)/2=n(3n+1)/2. Pour n=100 : 100×301/2=15 050. Vérifications simples : n=1 donne 2, n=2 donne 7.''',
'« House of cards » peut désigner plusieurs structures ; sans convention géométrique le compte n’est pas unique.',
'Décomposer par type de carte avant de sommer.',
'A standard triangular card pyramid has n inverted-V supports on the bottom level, n−1 on the next, down to one at the top. Each V uses two cards; adjacent supports are joined by one horizontal card to support the next level. How many cards for n=100?')
R(30,'incomplete','Les dix dates et les déclarations successives manquent. July 16 ne découle pas de l’énoncé enregistré.',
'Not determinable without the candidate dates and exact dialogue.',
'''Le mois connu de Robin et le jour connu de Joyce décrivent une structure d’information, pas une liste de mondes possibles.
Pour résoudre, il faut les dix couples mois/jour et le texte exact de chaque prise de parole, avec leur ordre et le caractère public des informations.
On élimine ensuite, après chaque déclaration, les mondes qui rendraient cette déclaration fausse compte tenu des connaissances de la personne qui parle.
La date July 16 est associée à une variante connue, mais ne doit pas être copiée ici sans les données correspondantes. Retrouver la source originale avant toute correction de contenu.''',
'Reconnaître le nom d’un puzzle ne permet pas de supposer sa liste de dates.',
'Expliciter les ensembles d’information à chaque tour.',validation='Données essentielles absentes')
R(31,'wrong','833⅓ et les étapes 333/666 sont faux si les retours consomment aussi une pomme par mile.',
'533⅓ apple-equivalents in the divisible model; 533 whole apples can be delivered with integer-mile stages.',
'''Lorsque plus de 2 000 pommes restent, il faut trois trajets chargés vers l’avant et deux retours pour progresser d’un mile avec tout le stock : coût net cinq pommes par mile.
Passer de 3 000 à 2 000 pommes coûte 1 000 pommes et permet 1 000/5=200 miles de progression.
Entre 2 000 et 1 000 pommes, il faut deux trajets aller et un retour : coût trois pommes par mile. Le deuxième seuil se trouve à 200+1 000/3=533⅓ miles.
Le stock de 1 000 pommes franchit ensuite les 466⅔ miles restants en un trajet et arrive avec 533⅓ pommes. Les coûts minimaux par phase donnent aussi la borne supérieure.
Pour des pommes entières et arrêts entiers, avancer de 200 miles, puis de 333 miles ; il reste 1 001 pommes. Abandonner une pomme et transporter 1 000 sur les 467 miles restants donne 533 entières. Le modèle continu interdit d’en livrer 534.''',
'Oublier le carburant des retours ou mélanger des pommes divisibles avec un arrondi non justifié.',
'Préciser la logistique et raisonner par seuils de capacité.',
'A truck must move 3,000 apples over a 1,000-mile route. It carries at most 1,000 apples and consumes one apple-equivalent per mile on every trip, including returns. Apples may be cached and divided; no other fuel is available. Maximise delivery.',validation='Borne par coût marginal 5/3/1 et construction exacte rationnelle')
R(32,'clarify','25 est correct pour trois prélèvements nocturnes seulement. Une division supplémentaire au matin peut changer la réponse.',
'25 fish under the stated three-night-actions-only convention.',
'''À chaque passage, jeter d’abord un poisson, puis prendre un tiers du reste ; deux tiers restent sur le tas.
Avec 25 : jeter 1, partager 24, prendre 8, laisser 16. Puis jeter 1, partager 15, prendre 5, laisser 10. Enfin jeter 1, partager 9, prendre 3, laisser 6.
Si N est le nombre initial, les restes suivent N1=2(N−1)/3, N2=2(N1−1)/3, N3=2(N2−1)/3. Exiger l’intégralité impose N≡25 modulo 27 ; le plus petit N positif est donc 25.
Si un partage matinal ou un autre poisson jeté est exigé, il faut ajouter cette contrainte et refaire le calcul.''',
'Mélanger les variantes du puzzle du poisson ou de la noix de coco.',
'Verbaliser l’ordre exact « jeter, partager, prendre ».',
'Three fishermen visit a fish pile one after another. Each discards one fish, takes one third of what remains, and leaves the other two thirds. Each division must be exact. No morning condition is imposed. What is the smallest initial positive pile?',validation='Congruence et recherche exhaustive des tailles inférieures, verify_math.py')
R(33,'valid','24 est correct ; expliquer le rôle des facteurs 5 et la double contribution de 25.',
'24 trailing zeros.',
'''Un zéro final correspond à un facteur 10=2×5. Dans 100!, les facteurs 2 sont plus nombreux que les facteurs 5 ; compter les 5 suffit.
Les vingt multiples de 5 fournissent un facteur chacun. Les quatre multiples de 25 fournissent un second facteur.
Aucun multiple de 125 n’apparaît. Le total est floor(100/5)+floor(100/25)=20+4=24.
La formule générale est la somme des floor(n/5^k) pour k≥1.''',
'Compter seulement les multiples de 10, ou oublier le deuxième facteur 5 dans 25,50,75,100.',
'Utiliser une factorisation plutôt que calculer une factorielle immense.')
R(34,'clarify','Correct si l’on peut retourner des pièces mais pas détecter leur orientation par le toucher.',
'Separate any 20 coins and flip every coin in that pile.',
'''Créer une petite pile arbitraire de 20 pièces. Si elle contient x piles, la grande pile en contient 20−x, puisque le total initial est 20.
La petite pile contient également 20−x faces. Après retournement des vingt pièces, ces faces deviennent piles et les x piles deviennent faces.
La petite pile contient donc maintenant 20−x piles, exactement autant que la grande. Il n’est jamais nécessaire de connaître x.
La taille des piles n’a pas à être identique ; c’est le nombre de piles qui doit l’être.''',
'Essayer de reconnaître les pièces à l’aveugle alors que la stratégie ne dépend pas de leur orientation connue.',
'Introduire une variable inconnue et montrer qu’elle s’élimine.',
'There are 120 coins: 20 tails and 100 heads. In complete darkness you cannot distinguish sides, but may move and flip coins. Make two piles with the same number of tails.')
R(35,'clarify','Le codage binaire fonctionne si le délai d’effet est borné par la durée d’observation et si la moindre dose suffit.',
'Use a ten-bit code for each bottle; the positive-test pattern identifies it.',
'''Attribuer aux 1 000 bouteilles les entiers 0,…,999, écrits sur dix bits.
Le testeur i reçoit un mélange des bouteilles dont le bit i vaut 1. Une seule bouteille est positive ; les testeurs positifs sont exactement ses bits à 1.
Le motif observé identifie donc son numéro. Le code zéro correspond au cas où tous les tests sont négatifs ; il reste interprétable car on sait qu’une bouteille est positive.
Dix tests binaires offrent 2^10=1 024 motifs, contre seulement 512 avec neuf. Dix est minimal pour un unique cycle binaire, mais pas nécessairement si plusieurs cycles temporels sont autorisés.''',
'Affirmer une optimalité sur quatre semaines sans préciser la latence du test et le nombre de cycles.',
'Compter les états observables ; préférer une formulation abstraite avec tests aux détails de mise en scène.',
'Exactly one of 1,000 samples is contaminated. Ten binary detectors can each test one pooled mixture; any contaminated amount makes a detector positive, and all results arrive within four weeks. Design one round of tests to identify the sample.')
R(36,'valid','4 000 est correct ; la méthode par positions est plus claire que le motif annoncé.',
'4,000 occurrences.',
'''Considérer les 10 000 chaînes de quatre chiffres de 0000 à 9999.
À chaque position, chacun des dix chiffres apparaît exactement 1 000 fois. Le chiffre 2 apparaît donc 4×1 000=4 000 fois.
Les zéros initiaux ne changent pas le nombre de 2. Remplacer 0000 par 10000 n’ajoute ni ne retire de 2.
On compte les occurrences, donc 2222 contribue quatre fois, pas une seule.''',
'Confondre nombre de nombres contenant un 2 et nombre total d’occurrences de 2.',
'Choisir une représentation symétrique qui rend le comptage uniforme.')
R(37,'clarify','26 est correct ; le modèle de traversée doit être précisé et la minimalité vérifiée.',
'26 minutes.',
'''Une stratégie est : (4,5) vont en 5, 4 revient en 4, (6,7) vont en 7, 5 revient en 5, puis (4,5) vont en 5. Total 5+4+7+5+5=26.
Une autre stratégie fait accompagner chaque personne par celle de 4 minutes : 5+4+6+4+7=26.
Pour a=4,b=5,c=6,d=7, les deux coûts classiques a+3b+d et 2a+b+c+d valent tous deux 26.
Le plus court chemin exhaustif sur les états de la torche et des quatre personnes confirme qu’aucune suite autorisée ne fait mieux.''',
'Additionner seulement les allers et omettre la torche à ramener.',
'Une solution optimale peut ne pas être unique ; ne pas confondre unicité et optimalité.',
'Four people take 4,5,6,7 minutes to cross a tunnel. All start together, at most two cross at a time, a single torch must accompany every crossing, and a pair takes the slower time. Find the minimum total.',validation='Plus court chemin exhaustif, verify_math.py')
R(38,'proof','La probabilité 1/2 est correcte ; le dernier passager ne finit pas nécessairement en place 1 ou 100.',
'1/2.',
'''Le premier passager choisit au hasard. Si la place 1 est prise, la chaîne de déplacements s’arrête et le passager 100 aura sa place. Si la place 100 est prise, il ne l’aura pas.
Si une place intermédiaire k est prise, le passager k devient plus tard le nouveau passager déplacé et choisit uniformément parmi les places libres.
Au cours de ce processus, les places 1 et 100 restent symétriques jusqu’à ce que l’une soit choisie. Chacune a donc probabilité 1/2 d’être choisie en premier.
C’est cet événement qui décide le succès du dernier, pas une affirmation sur son siège final : si sa place est prise, il peut se retrouver sur une autre place libre.''',
'Une bonne réponse appuyée par une fausse description de l’espace des issues reste une mauvaise correction.',
'Utiliser la symétrie seulement après avoir identifié les deux événements effectivement symétriques.',
'One hundred passengers board in order. Passenger 1 chooses uniformly among all seats. Each later passenger takes their assigned seat if free; otherwise they chooses uniformly among remaining seats. What is the probability passenger 100 gets seat 100?')
R(39,'clarify','L’idée est correcte mais les pronoms et les portes gardées rendent la formulation enregistrée ambiguë.',
'Ask about a fixed door through the other guard; choose that door if the answer is No, the other if Yes.',
'''Désigner explicitement la porte gauche et demander à n’importe quel garde : « Si je demandais à l’autre garde si la porte gauche mène à l’offre, répondrait-il oui ? »
Si le garde interrogé dit la vérité, il rapporte le mensonge de l’autre : la réponse est l’inverse de la réalité.
Si le garde interrogé ment, il inverse la réponse vraie de l’autre : la réponse est encore l’inverse de la réalité.
Ainsi No signifie que la gauche est la bonne porte ; Yes signifie qu’il faut prendre la droite. Le protocole ne dépend pas du garde choisi.''',
'Employer « ta porte » dans une question rapportée peut changer la porte à laquelle le second garde fait référence.',
'Fixer un objet de référence identique dans les deux branches.',
'Two doors lead respectively to an offer and an exit. Two guards know which is which; one always tells the truth and one always lies. You may ask either guard one yes/no question. How do you identify the offer door?')
R(40,'clarify','99 est correct ; rendre explicites visibilité, audition et accord préalable.',
'99 guaranteed correct answers using the parity of visible red hats.',
'''Coder blue=0 et red=1. Le premier prisonnier annonce la somme modulo 2 des 99 chapeaux qu’il voit.
Le suivant compare cette parité à la somme des 98 chapeaux visibles. La différence modulo 2 est sa couleur.
Chaque prisonnier suivant tient compte des couleurs correctement déduites derrière lui et des chapeaux visibles devant. L’invariant de somme lui donne sa couleur.
Le premier ne peut pas garantir sa propre réponse puisque son observation ne dépend pas de sa couleur. Donc 99 garantis est optimal.''',
'Compter le premier signal de parité comme une information fiable sur son propre chapeau.',
'Prouver à la fois la stratégie et la limite d’information.',
'One hundred prisoners wear red or blue hats in a line. Each sees only hats ahead and hears earlier answers. After agreeing on a strategy, they answer once from back to front, using only red or blue. Correct own-hat guesses survive. Maximise the guaranteed survivors.')
R(41,'proof','741 est correct et confirmé par énumération ; l’argument « octogone » doit montrer la parité et l’atteignabilité.',
'741 squares after exactly ten moves.',
'''Partir de S0={(0,0)}. À chaque étape, former Sk+1 en ajoutant à chaque case de Sk les huit déplacements (±1,±2) et (±2,±1), puis dédupliquer.
Cette récurrence décrit exactement, par induction, l’ensemble des cases atteignables en k coups ; elle ne compte pas des chemins multiples comme des cases différentes.
Pour dix coups, le nombre de cases sur les lignes y=0,…,20 est : 21,20,21,20,21,20,21,20,21,20,21,20,19,18,17,16,15,14,13,12,11.
La symétrie par rapport à y=0 donne 21+2×360=741. La formule numérique enregistrée arrive au bon nombre, mais sans expliquer les coupes d’angle et la parité elle ne constitue pas une preuve suffisante.''',
'« Exactement dix coups » n’est pas « au plus dix » : la parité de la couleur est imposée.',
'Une énumération finie peut servir de vérification indépendante ; expliquer sa récurrence plutôt qu’annoncer un chiffre.',
'A knight starts at (0,0) on an infinite chessboard. How many distinct squares can it occupy after exactly ten legal moves?',validation='Ensembles exacts après chaque coup, verify_math.py')
R(42,'clarify','L’idée est correcte ; il faut une vitesse suffisante sur un cercle intérieur et des hypothèses précises sur le renard.',
'Yes, under the idealised shore-only fox model.',
'''Soient R le rayon du lac et v la vitesse du canard. Le renard court à 4v sur la rive, sans entrer dans l’eau. Le canard peut tourner instantanément dans le modèle.
Sur un cercle intérieur de rayon r<R/4, le canard a une vitesse angulaire v/r supérieure à celle du renard 4v/R. Il peut donc obtenir une position diamétralement opposée.
Choisir par exemple r=0,24R. Une fois opposé, le canard nage radialement jusqu’à la rive en 0,76R/v. Le renard doit parcourir au moins un demi-cercle, soit πR/(4v)≈0,7854R/v.
Comme 0,76<0,7854, le canard atteint la rive avant lui. Il faut r>R(1−π/4) et r<R/4 ; cet intervalle est non vide.''',
'À partir du centre, une simple course radiale ne suffit pas contre un renard placé au point d’arrivée.',
'Comparer des temps sur un même segment final après avoir construit la bonne position.',
'A duck swims at speed v in a circular lake of radius R. A fox runs at speed 4v on the shore and cannot enter the water. Both can change direction instantly. The duck escapes by reaching an unoccupied shore point first. Starting at the centre, can it guarantee escape?')
R(43,'valid','3 est correct pour une paire de même couleur ; deux chaussettes peuvent être différentes.',
'3 socks.',
'''Avec deux chaussettes, on peut avoir une noire et une blanche ; deux ne garantissent donc pas de paire assortie.
Avec trois chaussettes distribuées entre deux couleurs, une couleur apparaît au moins deux fois.
Trois est à la fois suffisant et nécessaire. Le nombre 100 dans chaque couleur n’influence pas cette garantie tant qu’il existe au moins deux chaussettes de chaque couleur.''',
'Répondre à une paire de couleur imposée : garantir une paire noire est un autre problème.',
'Donner un contre-exemple en dessous du seuil, puis une preuve au seuil.')
R(44,'valid','La stratégie 5 puis complément à 11 est correcte pour la règle « atteindre ou dépasser 50 fait perdre ».',
'Go first, add 5, then respond to x with 11−x.',
'''L’état 49 est perdant pour le joueur qui doit agir : tout ajout de 1 à 10 atteint ou dépasse 50.
Pour forcer 49, viser 38 avant le tour adverse. Si l’adversaire ajoute x∈{1,…,10}, répondre 11−x, qui est légal et rétablit un gain cumulé de 11 sur la paire de tours.
Remonter ainsi donne les cibles 5,16,27,38,49. Le premier joueur crée 5 et maintient cet invariant jusqu’à laisser 49 à l’autre.
Si l’adversaire atteint 50 plus tôt, il a déjà perdu ; sinon la stratégie force sa défaite au prochain tour.''',
'Employer la stratégie du jeu où atteindre 50 gagne, qui a une autre position cible.',
'Raisonner en arrière depuis la frontière perdante.')
R(45,'clarify','L’égalité est correcte dans un modèle de volumes additifs, sans perte ni réaction chimique.',
'The volume of water in the wine equals the volume of wine in the water.',
'''Noter v le volume de liquide transféré dans chaque sens. Après les deux opérations, chaque récipient retrouve son volume total initial.
Dans le récipient initialement rempli d’eau, chaque unité de volume de vin finale remplace exactement une unité d’eau partie et non revenue.
Cette eau manquante se trouve dans le récipient de vin puisqu’il n’y a ni fuite ni autre destination. Les deux quantités sont donc égales.
Le mélange homogène sert à calculer leur valeur, mais n’est pas nécessaire à cette égalité par conservation, pourvu que les volumes soient additifs.''',
'Croire que le liquide le plus concentré au départ détermine lequel contamine le plus l’autre.',
'Chercher d’abord une conservation, avant les fractions de mélange.',
'Transfer a volume v of water into a wine vessel, then the same volume of the resulting liquid back. Assume no losses and additive volumes. Compare the final volume of water in the wine vessel with wine in the water vessel.')
R(46,'clarify','Correct si toutes les pièces sont des disques identiques, entièrement sur une table circulaire finie.',
'Play first at the centre, then mirror each opponent placement through the centre.',
'''Placer la première pièce au centre exact. Pour chaque pièce adverse de centre p, placer une pièce de centre −p.
La table est invariante par cette rotation de 180°, donc le miroir reste sur la table. Toutes les pièces déjà posées hors centre forment des paires symétriques.
Si la nouvelle pièce miroir chevauchait une ancienne pièce, l’image inverse montrerait que la pièce adverse chevauchait déjà l’ancienne pièce symétrique. C’est impossible puisque son coup est légal.
La pièce adverse et son miroir ne se chevauchent pas non plus : la première pièce au centre impose qu’un nouveau centre soit à au moins deux rayons du centre. Une table finie ne peut recevoir qu’un nombre fini de pièces ; l’adversaire se retrouve donc bloqué en premier.''',
'Une simple symétrie sans traiter le centre et le non-chevauchement ne suffit pas.',
'Construire une réponse légale à tout coup légal de l’adversaire.',
'Two players alternately place identical circular pennies entirely on a finite circular table large enough for one penny, with no overlap. A player unable to place loses. What strategy guarantees a win?')
R(47,'valid','268 est correct ; la minimalité mérite une justification séparée de la factorisation.',
'268.',
'''Deux chiffres ne suffisent pas : leur produit est au plus 9×9=81<96. Il faut au moins trois chiffres.
Un nombre à trois chiffres commençant par 1 a encore un produit au plus 81 ; son premier chiffre doit donc être au moins 2.
Si le premier chiffre est 2, les deux autres doivent multiplier à 48. Parmi les chiffres 1,…,9, la seule paire non ordonnée est 6 et 8.
Le plus petit ordre est 268, et 2×6×8=96. Tout nombre d’au moins quatre chiffres est supérieur à un nombre à trois chiffres.''',
'Trouver une factorisation n’établit pas à elle seule qu’il n’existe pas un entier plus petit.',
'Séparer minimisation de la longueur puis minimisation lexicographique.',validation='Preuve et programmation dynamique sur les facteurs, verify_math.py')
R(48,'valid','Probabilité 1 correcte, quel que soit le mécanisme aléatoire de placement.',
'1 (100%).',
'''Si chaque boîte contenait au plus quatre pièces, les quinze boîtes en contiendraient au plus 15×4=60.
Or le total vaut 61 : cette hypothèse est impossible. Au moins une boîte contient cinq pièces ou davantage.
L’événement est déterministe et se produit dans toute configuration. Il n’est pas nécessaire de savoir si les placements sont indépendants ou uniformes.''',
'Faire un calcul multinomial alors que l’événement est certain.',
'Contrôler d’abord les contraintes de capacité globale.')
R(49,'clarify','La méthode est correcte sous indépendance des lancers et biais stable ; mentionner les répétitions.',
'Repeat pairs until HT or TH occurs; map them to the two outcomes.',
'''Avec p=P(tails)=3/5, P(HT)=(2/5)(3/5)=6/25 et P(TH)=6/25.
Jeter HH et TT, puis recommencer une nouvelle paire indépendante. Conditionnellement à l’acceptation, les deux motifs ont probabilité 1/2.
La probabilité d’acceptation d’une paire vaut 12/25. Le nombre moyen de paires vaut 25/12, soit 25/6 lancers.
La stratégie reste valable pour tout biais fixe p strictement entre 0 et 1 ; elle ne garantit pas un nombre fini borné de lancers, mais termine presque sûrement.''',
'Deux lancers non indépendants peuvent avoir P(HT) différent de P(TH), et invalider la preuve.',
'Créer la symétrie sur les motifs, puis conditionner sur leur acceptation.',
'A coin has a fixed P(tails)=3/5 and independent tosses. Using repeated tosses, generate an exactly fair binary outcome. Retries are allowed.')
R(50,'incomplete','L’invariant des deux tas est correct pour un jeu complet à couleurs équilibrées, mais aucun paiement du jeu n’est défini.',
'The card piles tie. A fair entry price is $0 only if a strict win is the sole nonnegative prize and a tie pays $0.',
'''Dans un jeu comportant autant de cartes rouges que noires, une paire mixte retirée enlève une carte de chaque couleur.
Après retrait de toutes les paires mixtes, il reste donc autant de cartes noires que rouges. Les paires noires sont pour toi, les paires rouges pour le donneur : les tas ont le même nombre de cartes.
Tu ne peux pas gagner strictement au nombre de cartes si tout le jeu est traité. Mais « combien payer » nécessite de définir le gain en cas de victoire, d’égalité et de défaite.
Si seule une victoire stricte paie, et qu’une égalité rapporte zéro, la valeur du jeu avant frais vaut zéro. Ne pas annoncer un prix universel pour un contrat non défini.''',
'Une probabilité de victoire ne fixe pas un prix sans connaître les paiements.',
'Comme pour un contrat financier, définir les flux avant d’évaluer sa valeur.',validation='Invariant démontré ; règles de paiement manquantes')
R(51,'valid','L’impossibilité est correcte ; les coins opposés d’une grille 8×8 ont la même couleur.',
'No.',
'''Le damier complet possède 32 cases de chaque couleur.
Deux coins opposés ont la même couleur ; les retirer laisse 30 cases de cette couleur et 32 de l’autre.
Un domino orthogonal couvre toujours deux cases adjacentes, donc une noire et une blanche. Trente et un dominos couvriraient 31 cases de chaque couleur.
Ce besoin ne correspond pas au stock de cases disponibles : aucun pavage n’existe, malgré l’égalité des aires.''',
'L’aire totale est une condition nécessaire, pas suffisante, pour un pavage.',
'Chercher un invariant que chaque pièce consomme de façon fixe.')
R(52,'incomplete','Les règles de remplacement sont absentes. La couleur finale ne se déduit pas du seul stock initial.',
'Underdetermined. With the standard rule RR→B, BB→B, RB→R, the last ball is blue for 20 reds and red for 21.',
'''La phrase « replace by rules » ne fournit aucune règle : remplacer deux rouges par un rouge ou par un bleu change la dynamique.
Une variante classique remplace deux boules de même couleur par une bleue et deux couleurs différentes par une rouge.
Sous cette règle seulement, RR enlève deux rouges, BB n’en change pas le nombre, et RB enlève puis rajoute une rouge. La parité du nombre de rouges est donc conservée.
Le nombre total de boules diminue de un à chaque tour. À une boule restante, une parité paire impose zéro rouge donc bleu ; une parité impaire impose une rouge. Retrouver ou valider cette règle avant de réécrire la question.''',
'La parité est un invariant d’une règle donnée, pas une propriété du problème indépendamment de la règle.',
'Demander la fonction de transition avant de chercher un invariant.',validation='Solution conditionnelle ; règle originale manquante')
R(53,'clarify','Une entrée est possible si l’ampoule chauffe sensiblement, conserve sa chaleur et peut être examinée immédiatement.',
'One entry, using the four combinations of light on/off and warm/cool.',
'''Laisser les interrupteurs 1 et 2 allumés assez longtemps pour que l’ampoule chauffe si l’un d’eux la commande.
Juste avant l’unique visite, éteindre 2 et allumer 3. L’interrupteur 4 est resté éteint.
Dans la pièce, allumée et chaude signifie 1 ; éteinte et chaude signifie 2 ; allumée et encore froide signifie 3 ; éteinte et froide signifie 4.
Zéro visite ne peut distinguer les quatre possibilités en l’absence de retour d’information. Une visite est donc minimale, dans ce modèle thermique idéal. La construction ne vaut pas automatiquement avec une LED peu chaude ou si l’examen est tardif.''',
'Supposer que toute ampoule présente un signal thermique distinguable.',
'Annoncer les hypothèses physiques plutôt que présenter une astuce comme universelle.',
'Four switches initially off, exactly one controlling an initially cool bulb in another room. You may operate switches before one visit. Assume a heat-producing bulb whose warm/cool state is safely observable and persists briefly after switching off. What is the minimum number of visits?')
R(54,'incomplete','Les quatre affirmations et leurs destinataires ne figurent pas dans Supabase. Aucun âge ne peut être calculé.',
'Underdetermined: recover the four statements, their speakers and their addressees.',
'''Les seuls renseignements sont trois âges entiers distincts et une règle de mensonge dépendant de l’âge de l’interlocuteur.
Sans propos effectivement tenus, toute affectation de trois âges distincts peut convenir. Les nombres 30,51,40 ne sont pas déductibles.
Pour reconstruire, chaque phrase devra être associée à son auteur et à son destinataire. Sa valeur logique est vraie si l’auteur est plus jeune que le destinataire, fausse s’il est plus âgé.
On résout ensuite un système de contraintes sur les âges, et on vérifie l’unicité de John. La question doit rester en attente de sa source.''',
'Inventer des déclarations pour retomber sur les âges enregistrés.',
'Un bon candidat signale l’information manquante au lieu de prétendre inférer un âge.',validation='Données essentielles absentes')
R(55,'valid','La stratégie est correcte ; indiquer quoi faire si la dernière comparaison est équilibrée.',
'Compare groups of 3,3,2; then compare two candidates in the suspect group.',
'''Peser trois cubes contre trois autres. Si les plateaux s’équilibrent, le cube lourd est parmi les deux non pesés : les comparer directement.
Sinon, le cube lourd appartient au groupe de trois du plateau le plus lourd. Comparer deux de ces trois cubes.
Si l’un de ces deux est plus lourd, c’est lui ; s’ils sont égaux, le troisième cube est le lourd.
Deux pesées sont nécessaires au pire : une pesée n’a que trois résultats possibles et ne peut distinguer huit candidats. Deux en offrent jusqu’à neuf, et la stratégie les exploite.''',
'Utiliser la même solution si la pièce anormale peut être plus légère : le nombre d’états change.',
'Combiner une borne d’information avec un arbre de décision concret.')
R(56,'incomplete','Quatre noms et les restrictions de placement manquent. Tina à gauche de Grace ne détermine pas la droite de Chris.',
'Underdetermined: recover all five names, all constraints, and the left/right convention.',
'''Une seule relation entre Tina et Grace n’impose pas l’ensemble de l’ordre circulaire des cinq collègues.
Il faut les cinq personnes, les éventuelles contraintes d’adjacence ou de séparation, et préciser si tous regardent le centre de la table.
Une vérification exhaustive peut fixer un siège pour supprimer la symétrie de rotation, puis tester les 4!=24 placements des quatre autres personnes.
Tant que plusieurs placements compatibles donnent des voisins droits différents à Chris, aucune réponse unique n’est justifiée. La réponse Tina n’est pas établie par les données stockées.''',
'La gauche sur le dessin n’est pas forcément la gauche de la personne assise.',
'Fixer les conventions spatiales et démontrer l’unicité.',validation='Données essentielles absentes')
R(57,'clarify','L’idée masque-somme est correcte pour des participants honnêtes et non complices ; elle ne garantit pas une confidentialité absolue.',
'Use a private random additive mask, pass a running total privately, then remove the mask and publish the average.',
'''Fixer une borne S sur les salaires entiers et un module M>5S. Le premier choisit un masque r uniforme modulo M et transmet en privé r+s1 modulo M.
Chaque suivant ajoute son salaire modulo M et transmet au prochain. Le dernier renvoie le total masqué au premier.
Le premier soustrait r modulo M. Comme la somme réelle est inférieure à M, il récupère exactement la somme et publie la moyenne divisée par cinq.
Le masque uniforme empêche un participant isolé d’apprendre le total partiel reçu. Le protocole suppose des messages privés, une exécution honnête et l’absence de coalition ; il ne protège pas contre toutes les collusions, les fausses entrées ou ce que la moyenne publique révèle déjà.''',
'Promettre « aucun salaire révélé » sans préciser le modèle d’attaque et les canaux privés.',
'Séparer confidentialité individuelle, intégrité des entrées et information révélée par le résultat.',
'Five honest, non-colluding traders have integer salaries bounded by S and private point-to-point channels. They want to publish the exact mean without revealing more than it and their own salaries to any single participant. Give a masking protocol.')
R(58,'clarify','L’infinité est correcte pour le trajet Nord–Est–Sud ; les cercles pertinents sont près du pôle Nord, plus le pôle Sud isolé.',
'The South Pole, plus infinitely many latitude circles near the North Pole.',
'''Sur une sphère idéale, partir du pôle Sud, marcher un mile au nord, puis à l’est le long de la latitude atteinte, puis un mile au sud ramène au pôle Sud quel que soit le changement de longitude.
Près du pôle Nord, choisir une latitude dont la circonférence est exactement 1/k mile pour un entier k≥1. Marcher un mile vers l’est y fait k tours complets.
Tout point situé un mile au sud de cette latitude fonctionne : le premier trajet atteint le cercle, le second revient au même point du cercle, le troisième retrace le méridien.
Pour chaque k, tous les points de la latitude de départ conviennent. Il existe donc même une infinité non dénombrable de points de départ. La construction ignore relief et frontières et utilise les distances de surface.''',
'Confondre avec Sud–Est–Nord, qui échange les rôles des pôles.',
'Donner une famille constructive plutôt que le seul mot « infini ». ',
'On an ideal spherical Earth, travel one mile north along a meridian, one mile east along a latitude, then one mile south along a meridian. Which starting locations can return you to the start?')
R(59,'valid','Les probabilités finales sont correctes ; l’explication intermédiaire doit dire 100% Nord ou Sud après un nombre pair.',
'After 10 turns: 1/2. After 57 turns: 0.',
'''Noter K le nombre de virages à droite parmi dix. Le déplacement angulaire en quarts de tour est K−(10−K)=2K−10.
Revenir au nord exige 2K−10 divisible par quatre, donc K impair. Pour dix tirages indépendants équilibrés, les parités paire et impaire de K ont chacune probabilité 1/2.
Après un nombre impair de quarts de tour, on fait nécessairement face à l’est ou à l’ouest. Après 57 virages, la probabilité du nord est donc zéro.
À dix virages, on est toujours nord ou sud, avec moitié de probabilité pour chacun ; la formulation enregistrée « 50% north or south » est maladroite.''',
'Quatre orientations ne sont pas équiprobables à tous les instants : la parité exclut la moitié des directions.',
'Utiliser une marche aléatoire modulo quatre.',
'Start facing north. Each turn is independently a 90-degree left or right turn with equal probability. What is the probability of facing north after 10 turns and after 57 turns?')
R(60,'clarify','Correct pour des fourmis ponctuelles et une carte pouvant être placée librement, bords inclus.',
'Yes.',
'''Partitionner la table unité en 5×5=25 cellules de côté 1/5.
Si chaque cellule contenait au plus deux fourmis, la table en contiendrait au plus 50. Comme il y en a 51, une cellule en contient au moins trois.
Placer la carte sur cette cellule les couvre. Pour éviter un double comptage des fourmis sur une frontière, assigner chaque frontière à une seule cellule ; la carte fermée couvre tout de même les points assignés.
Avec des fourmis de taille non nulle ou des marges exigées, le modèle doit être adapté.''',
'Ignorer les frontières dans un argument de partition peut laisser un détail logique non traité.',
'Appliquer le principe des tiroirs sur une partition géométrique explicite.',
'Fifty-one point-like ants lie on a unit square. Can a square card of side 1/5 always be placed on the table to cover at least three ants, allowing boundary points to count?')
R(61,'clarify','Le protocole à deux cadenas est correct si les deux cadenas peuvent coexister et si les boîtes verrouillées sont transportées sans substitution.',
'Send locked by Jelle, return doubly locked, send locked only by Jesse.',
'''Jelle place les documents dans une boîte, ferme avec son cadenas et l’envoie à Jesse.
Jesse ajoute son propre cadenas sans retirer celui de Jelle, puis renvoie la boîte. Jelle retire uniquement son cadenas et la renvoie.
Jesse retire alors son cadenas et ouvre la boîte. Chaque trajet a lieu avec au moins un cadenas ; aucune clé n’a besoin de voyager.
Il faut que la boîte accepte deux fermetures indépendantes, que chacun puisse retirer la sienne malgré l’autre, et que les transporteurs ne puissent ni casser ni substituer les cadenas. Le protocole simple ne traite pas une attaque active d’usurpation.''',
'Confondre ce modèle de transport passif avec une preuve de sécurité contre tous les adversaires.',
'Vérifier l’invariant « au moins un verrou pendant chaque transport ». ',
'Jelle and Jesse each have a padlock and its own key. A box can hold both independent padlocks; a locked box is transported intact, while contents of an unlocked box are lost. Keys cannot be sent. How can Jelle send documents to Jesse?')
R(62,'wrong','La solution enregistrée dit d’attendre une minute sans événement permettant de la mesurer. Il faut un retournement supplémentaire.',
'Start both; flip 4 at t=4, flip 7 at t=7, and flip 7 again at t=8. It empties at t=9.',
'''Au temps 0, démarrer les sabliers de quatre et sept minutes.
À t=4, retourner celui de quatre minutes ; il s’écoulera à t=8. À t=7, retourner celui de sept minutes.
À t=8, le sablier de quatre minutes donne un événement observable. Le sablier de sept a alors coulé pendant exactement une minute depuis son dernier retournement.
Retourner immédiatement le sept minutes : la quantité de sable correspondant à une minute se retrouve en haut. Il se vide à t=9. On a mesuré neuf minutes depuis le départ sans horloge externe.''',
'« Attendre une minute » est circulaire lorsque c’est justement la durée à mesurer.',
'Associer chaque action à un événement observable.',
'Using only ideal 4-minute and 7-minute hourglasses, measure exactly 9 minutes from the instant you start them. You may flip a glass only at an observed emptying event of either glass.')
R(63,'wrong','Le total de pièces manque et 96+1+1 ne fait pas 100. Sous les règles classiques à 100 pièces, le proposant en conserve 98.',
'With 100 coins and at least half the votes sufficient: P5 keeps 98, gives 1 each to P1 and P3, and 0 to P2 and P4.',
'''Préciser les préférences lexicographiques : survivre d’abord, gagner plus de pièces ensuite, et préférer tuer le proposant en cas d’indifférence. Le proposant vote et les pièces sont indivisibles.
Avec seulement P1, il garde 100. Avec P1,P2, P2 a sa propre voix sur deux, donc garde 100 et donne 0 à P1.
Avec P1,P2,P3, P3 doit obtenir deux voix ; il achète P1 pour 1, donnant (P1=1,P2=0,P3=99).
Avec quatre pirates, P4 n’a besoin que d’une autre voix. P2 recevrait 0 après sa mort : lui donner 1 suffit, soit (0,1,0,99).
Avec cinq, P5 a besoin de trois voix. P1 et P3 recevraient chacun 0 dans la sous-partie à quatre ; 1 chacun les convainc. Allocation (1,0,1,0,98), qui conserve les 100 pièces. Deux voix externes coûtent au minimum deux pièces, donc 98 est optimal.''',
'Une majorité stricte et « au moins la moitié » donnent des sous-jeux différents ; il faut fixer la convention.',
'Résoudre à rebours en indiquant le revenu de réserve de chaque votant.',
'Five perfectly rational pirates P1 (lowest rank) through P5 divide 100 indivisible coins. The highest surviving pirate proposes; a proposal passes with at least half the votes including the proposer. Otherwise the proposer dies. Preferences: survive, maximise coins, then kill proposer if indifferent. What does P5 propose?')
R(64,'clarify','14 est correct ; « puis 13,12… » doit désigner les incréments, pas les étages testés.',
'14 drops in the worst case; first-ball floors 14,27,39,50,60,69,77,84,90,95,99,100 as needed.',
'''Si l’on dispose de d essais au pire, un premier saut de d étages laisse d−1 essais pour examiner linéairement les étages inférieurs si la boule casse.
Si elle résiste, le saut suivant peut être d−1 étages, puis d−2, etc. La couverture est d+(d−1)+…+1=d(d+1)/2.
Treize essais couvrent 91 étages, insuffisant pour 100 ; quatorze en couvrent 105. On tronque les derniers sauts à l’étage 100.
Après rupture à un étage testé F, la seconde boule examine dans l’ordre les étages entre le dernier étage sûr et F. La baisse progressive des sauts garde le pire total à quatorze essais.''',
'Descendre de l’étage 14 à l’étage 13 est inutile après une survie ; les prochains tests sont 27 puis 39.',
'Optimiser le pire cas plutôt que le temps moyen, et expliciter le seuil « casse à partir de ». ',
'Two identical glass balls have an unknown threshold X: a drop from floor X or higher breaks a ball, lower floors do not. A 100-floor building is available; X may be 101 (no break). Find the minimum worst-case drops and a strategy.')
R(65,'clarify','50 lbs est correct si seule l’eau s’évapore et si les pourcentages sont massiques.',
'50 lb.',
'''Au départ, la matière sèche représente 1% de 100 lb, soit 1 lb.
La matière sèche ne s’évapore pas. À la fin, elle représente 2% du poids final M, puisque l’eau en représente 98%.
L’équation 0,02M=1 donne M=50 lb. L’eau passe de 99 lb à 49 lb, donc 50 lb d’eau ont été perdues.
La petite variation en points de pourcentage ne correspond pas à une petite variation de poids car le dénominateur change.''',
'Soustraire simplement 1% du poids initial au lieu de conserver la matière sèche.',
'Identifier la quantité conservée et écrire l’équation avant le calcul.',
'A 100 lb watermelon is 99% water by mass. Only water evaporates until it is 98% water by mass. What is the final mass?')
R(66,'clarify','Une observation suffit si les trois contenus sont un sac pur de chaque fruit et un sac réellement mixte, avec toutes les étiquettes fausses.',
'One fruit, drawn from the bag labelled Mixed.',
'''Le sac marqué Mixed est forcément pur, puisque son étiquette est fausse. Un fruit tiré de ce sac identifie donc tout son contenu.
S’il donne une orange, ce sac est le sac pur d’oranges. Le sac marqué Apples ne peut être ni pommes (étiquette fausse) ni oranges (déjà attribuées), donc il est mixte.
Le sac marqué Oranges contient alors les pommes. Le raisonnement est symétrique si le premier fruit est une pomme.
Sans observation, les deux permutations cycliques des étiquettes restent possibles : zéro ne suffit pas. Une observation est donc minimale.''',
'Tirer d’un sac marqué Apples ou Oranges ne permet pas forcément de distinguer sac pur et sac mixte.',
'Choisir l’observation qui garantit le maximum d’information.',
'Three bags contain only apples, only oranges, and a mixture containing both respectively. Their labels Apples, Oranges, Mixed are all wrong. You may draw and inspect fruits without looking inside. What is the minimum number needed to identify every bag?')
R(67,'wrong','Les deux durées enregistrées sont fausses. Le format doit être fixé à HH:MM sur 24 heures.',
'For zero-padded 24-hour HH:MM: shortest 28 minutes, longest 251 minutes (4 h 11 min).',
'''Une heure HH:MM est palindromique lorsque les minutes sont les chiffres de l’heure dans l’ordre inverse.
Les heures valides sont 00:00,01:10,02:20,03:30,04:40,05:50,10:01,11:11,12:21,13:31,14:41,15:51,20:02,21:12,22:22,23:32.
Les intervalles entre voisins sont de 70 minutes à l’intérieur d’une série ; les ruptures 05:50→10:01 et 15:51→20:02 donnent 251 minutes.
Le passage de minuit 23:32→00:00 donne 28 minutes, pas une minute. En incluant le cycle quotidien, le minimum est donc 28 et le maximum 251.''',
'Changer entre format 12 heures, 24 heures et heures sans zéro initial modifie le problème.',
'Énumérer un espace fini et inclure la frontière de minuit.',
'A digital clock displays a zero-padded 24-hour time HH:MM. Ignoring the colon, a time is palindromic if its four digits read the same backwards. Over the repeating daily cycle, find the shortest and longest gaps between consecutive palindromic times.',validation='Énumération des 1 440 minutes et des écarts cycliques, verify_math.py')
R(68,'incomplete','La réponse traite une ligne avec une frontière de couleur, pas deux lignes. Les mouvements autorisés et la communication implicite ne sont pas définis.',
'Clarify the target. A single line with at most one colour transition is achievable by insertion; two prelabelled colour lines are a different task.',
'''Pour la variante à une ligne, conserver l’invariant « au plus une transition de couleur ». Le nouvel arrivant voit les couleurs des personnes déjà placées.
S’il existe une frontière entre rouge et bleu, il s’insère à cette frontière. Quelle que soit sa propre couleur, il prolonge l’un des deux blocs sans en créer un troisième.
Si toute la ligne a une seule couleur, il se place à une extrémité ; sa couleur inconnue laisse soit un bloc, soit deux. Par induction, la propriété est conservée.
Cela ne prouve pas que chaque personne choisit l’une de deux files nommées rouge/bleu sans information sur sa propre couleur. Il faut préciser si la sortie finale est une ligne, deux files, ou des blocs que quelqu’un peut ensuite séparer ; les choix de position peuvent aussi transmettre de l’information.''',
'Présenter comme équivalents « deux blocs dans une ligne » et « deux files de couleur identifiée ». ',
'Verbaliser exactement l’invariant maintenu et la condition finale demandée.',validation='Solution conditionnelle pour une variante ; objectif original ambigu')
R(69,'wrong','60/11 minutes est une confusion entre la période relative et la vitesse relative. La bonne période est 720/11 minutes.',
'First after midnight: 720/11 minutes, about 01:05:27.27. There are 22 overlaps per half-open 24-hour day.',
'''La grande aiguille tourne à 360/60=6 degrés par minute et la petite à 360/720=0,5 degré par minute.
Leur vitesse relative vaut 5,5 degrés par minute. Après leur coïncidence initiale, la grande doit gagner 360 degrés : t=360/5,5=720/11 minutes.
Cela vaut 65 minutes et 27,27 secondes après minuit, donc environ 01:05:27,27.
Sur [00:00,24:00), les instants sont k×720/11 pour k=0,…,21 : vingt-deux coïncidences. Inclure les deux minuits compterait deux fois le même événement périodique.''',
'Une réponse vers 00:05:27 est immédiatement suspecte : la grande aiguille est alors proche du 1, la petite proche de 12.',
'Contrôler les unités et faire un test de plausibilité géométrique.',
'For an ideal analogue clock, when do the hour and minute hands first coincide strictly after midnight, and how many coincidences occur in the half-open interval [00:00,24:00)?')
R(70,'clarify','La méthode mesure un intervalle de 15 minutes après 30 minutes de préparation, pas 15 minutes à partir de l’allumage initial.',
'After a 30-minute setup, the second cord measures a 15-minute interval; total elapsed from initial ignition is 45 minutes.',
'''Allumer la première corde aux deux bouts et la deuxième à un seul bout.
Une corde qui brûle en une heure depuis une seule extrémité se consume en trente minutes depuis ses deux extrémités, même si sa vitesse spatiale n’est pas uniforme, sous le modèle idéal de fronts indépendants.
À la disparition de la première corde, trente minutes sont écoulées. Il reste sur la seconde une quantité dont la combustion par un seul bout demanderait trente minutes.
Allumer son autre extrémité à cet instant : les deux fronts terminent en quinze minutes. L’intervalle mesuré va de t=30 à t=45 ; l’énoncé doit autoriser cette préparation.''',
'Confondre la longueur physique restante avec le temps de combustion restant.',
'Préciser l’origine de temps et les hypothèses du modèle de combustion.',
'Two ideal non-uniform cords each take exactly one hour to burn from one end. Burning from both ends halves the remaining burn time. You may light ends and observe burn-out events. With a setup phase allowed, mark an interval of exactly fifteen minutes.')
R(71,'wrong','Le sous-ensemble enregistré contient 5 et 25, donc n’est pas admissible. Il omet aussi 1. Le maximum est 193.',
'{1,11,13,17,19,23,25,27,28,29}, with sum 193.',
'''« Aucun facteur commun » doit signifier PGCD égal à 1, car toute paire partage le facteur 1. On cherche des entiers distincts deux à deux premiers entre eux.
La proposition enregistrée contient 5 et 25, de PGCD 5 : elle est invalide. Remplacer 5 par 1 produit le candidat indiqué, dont la somme est 193.
Vérifier les facteurs : 25 utilise 5, 27 utilise 3, 28 utilise 2 et 7 ; les autres sont les nombres premiers 11,13,17,19,23,29. Aucun premier n’est partagé.
Pour certifier le maximum, coder chaque entier par le masque de ses diviseurs premiers parmi 2,3,5,7,11,13,17,19,23,29. Une programmation dynamique garde, pour chaque masque, la somme maximale ; un nouvel entier ne peut être ajouté qu’à un masque disjoint.
Par induction, chaque sous-ensemble admissible est représenté et seuls ces sous-ensembles le sont. Le maximum final est 193 ; le programme et le témoin sont fournis pour reproduction.''',
'Une heuristique gloutonne de remplacement ne prouve pas un optimum sur des contraintes qui se recouvrent.',
'Vérifier d’abord la faisabilité d’une solution, puis son optimalité.',
'Choose a subset of {1,…,30} maximising the sum, subject to every two distinct selected numbers having greatest common divisor 1.',validation='Programmation dynamique exhaustive sur masques premiers, verify_math.py')
R(72,'wrong','La réponse commence par 25 588, dont le produit des chiffres vaut 3 200, puis se contredit en proposant 255 558. Ce dernier est correct.',
'255558.',
'''10 000=2^4×5^4. Le seul chiffre décimal divisible par 5 sans être nul est 5 ; il faut donc exactement quatre chiffres 5.
Il reste à produire 2^4=16 à l’aide des autres chiffres. Un seul chiffre ne suffit pas puisqu’il faudrait 16 ; il faut au moins deux chiffres supplémentaires.
Avec deux chiffres, les paires donnant 16 sont (2,8) et (4,4). La longueur minimale est donc six chiffres.
Trier chaque multiensemble minimise le nombre : 255558 pour (2,8) et 445555 pour (4,4). Le premier est le plus petit. Vérification : 2×5×5×5×5×8=10 000.''',
'Ne pas vérifier le produit de la valeur donnée en tête de réponse ; un texte peut se contredire lui-même.',
'Optimiser successivement le nombre de chiffres puis leur ordre.',validation='Preuve par facteurs et programmation dynamique, verify_math.py')
R(73,'clarify','L’exemple d’horaires fonctionne, mais il faut une arrivée uniforme et le choix du premier train suivant.',
'One possible schedule: Anne at :00,:10,… and Alexis at :01,:11,…; choose the next train after a uniformly timed arrival.',
'''Dans chaque cycle de dix minutes, un voyageur arrivé juste après le départ vers Anne et avant celui vers Alexis attend Alexis : cette fenêtre dure une minute.
Arrivé après le départ Alexis et avant le prochain Anne, il attend Anne : cette fenêtre dure neuf minutes.
Avec une arrivée uniforme indépendante des horaires, P(Anne)=9/10 et P(Alexis)=1/10. Le rapport de visites vaut donc neuf.
Chaque destination a pourtant la même fréquence de trains. Ce sont les longueurs des fenêtres d’attente du premier départ qui diffèrent, pas les nombres de départs.''',
'Fréquence identique ne signifie pas probabilité identique d’être le prochain départ.',
'Distinguer échantillonnage des départs et échantillonnage des instants d’arrivée.',
'Trains toward Anne and Alexis each depart every ten minutes. Douwe arrives at a uniformly random time and boards the first train to depart. Give a schedule explaining why he visits Anne nine times as often.')
R(74,'clarify','La conclusion est correcte sous la règle « gagnant reste, perdant remplacé par le troisième », absente du texte.',
'Luuk plays Catelyn in match 4, and Catelyn wins.',
'''Les comptes de participations totalisent 8+12+14=34, soit 17 matchs à deux joueurs.
Avec gagnant restant et perdant sortant, personne ne peut manquer deux matchs consécutifs : celui qui se repose doit jouer le suivant. Sur dix-sept matchs, participer seulement huit fois impose donc à Luuk de jouer exactement les matchs pairs 2,4,…,16.
Luuk ne joue jamais deux matchs de suite ; il perd donc chacun de ses matchs. La question restante est l’identité de son adversaire au match 4.
Les neuf matchs impairs opposent nécessairement Ben à Catelyn, puisque Luuk n’y joue pas. Ben joue aussi les trois matchs pairs 12,14,16 parmi les sept derniers. Ces douze participations épuisent son total : il est donc absent des matchs 2,4,6,8,10. Au match 3, Catelyn bat Ben pour rester au match 4 contre Luuk.
Catelyn gagne donc le match 4. Une énumération de toutes les suites compatibles confirme ce résultat.''',
'Les décomptes seuls, sans règle de rotation, ne déterminent ni les participants ni le gagnant d’un match précis.',
'Exploiter une contrainte de parité puis le calendrier des absences.',
'Luuk, Ben and Catelyn play successive one-versus-one tennis matches. The winner stays and the loser is replaced by the resting player; there are no draws. Their total appearances are 8,12,14 respectively, and Ben plays each of the last seven matches. Who plays and wins match 4?',validation='Argument combinatoire et énumération exhaustive des séquences, verify_math.py')
R(75,'clarify','Le découpage est correct, mais l’attribution aux cinq personnes n’est pas donnée. Il faut relier les morceaux.',
'Four farmers each get 0.35+0.25 km²; the fifth gets 0.30+0.30 km².',
'''La surface totale est 3 km², donc chaque personne doit recevoir 3/5=0,60 km².
Découper chacun des deux premiers champs en 0,35,0,35,0,30. Découper le troisième en quatre morceaux de 0,25.
Les quatre morceaux de 0,35 se combinent chacun avec un morceau de 0,25 : quatre personnes obtiennent 0,60.
Les deux morceaux de 0,30 reviennent à la cinquième. Chaque morceau mesure au moins 0,25 ; chaque champ est entièrement attribué et chaque personne reçoit la même surface. La propriété géométrique de connexité des parcelles individuelles n’est pas exigée.''',
'Vérifier seulement la somme de chaque champ sans vérifier la somme de chaque bénéficiaire.',
'Fournir un certificat d’allocation complet, pas uniquement un découpage.',
'Divide three fields of area 1 km² each equally among five farmers. Each field may be cut, each farmer may receive multiple pieces, but every cut piece must have area at least 0.25 km². Give an allocation.')
R(76,'clarify','Le résultat pair/impair est classique mais dépend de préférences et d’une rationalité commune explicitement définies.',
'With 100 tigers, the sheep survives in the standard sequential survival-first model.',
'''Supposer les tigres parfaitement rationnels, avec priorité absolue à la survie, puis préférence pour manger s’ils survivent. Un tigre qui mange devient l’unique mouton, et il reste un tigre de moins.
Avec un tigre, il mange et survit. Avec deux, manger laisserait un tigre face à un mouton : le mangeur serait ensuite mangé. Aucun n’attaque.
Par induction, avec un nombre impair de tigres, manger laisse un nombre pair de tigres qui n’attaquent pas, donc un tigre a intérêt à manger. Avec un nombre pair, manger laisse un nombre impair, donc le mangeur serait mangé.
Cent est pair : personne ne mange le mouton. Des attaques simultanées, des préférences différentes ou une information imparfaite sortent de ce modèle.''',
'« Rationnel » sans fonction de préférence n’est pas une hypothèse suffisante.',
'Annoncer l’ordre des préférences et mener une induction sur de petits cas.',
'One hundred tigers and one sheep share an island. A tiger may eat the sheep and then becomes the only sheep. Moves are sequential. All tigers have common knowledge of perfect rationality: survival first, then eating rather than not eating if survival is unchanged. Does the sheep survive?')

# Correct classification after checking the exact final-seat invariant: the original
# seat-1/seat-100 claim is true, not a false explanation.
r=next(x for x in reviews if x['number']==38)
r.update(status='clarify',diagnosis='1/2 est correct ; préciser le choix uniforme de chaque passager déplacé et expliquer la symétrie.',pitfall='Dire que toutes les places restent symétriques : seules 1 et 100 jouent le rôle de places terminales.',reasoning=[
'Après le passage du passager i≥2, son siège i est forcément occupé : il l’a pris s’il était libre, sinon quelqu’un l’occupait déjà. Aucun siège ne se libère ensuite.',
'Après le passager 99, tous les sièges 2,…,99 sont donc occupés. Le dernier siège libre est bien 1 ou 100.',
'La chaîne des passagers déplacés s’arrête quand quelqu’un choisit 1 ou 100. Jusqu’à cet instant, le protocole traite ces deux places de la même façon ; chacune est choisie la première avec probabilité 1/2.',
'Si 1 est choisie avant 100, le passager 100 obtient son siège. Sinon, il obtient 1. La probabilité demandée est donc 1/2.'])
# English copy typo only.
next(x for x in reviews if x['number']==38)['proposed_statement']=next(x for x in reviews if x['number']==38)['proposed_statement'].replace('they chooses','they choose')

assert len(reviews)==len(original)==76
assert sorted(x['number'] for x in reviews)==list(range(1,77))
assert len(set(x['id'] for x in reviews))==76
statuses={s:sum(x['status']==s for x in reviews) for s in sorted({x['status'] for x in reviews})}
report=dict(title='Audit des 76 brainteasers — TradingCourseArena',snapshot_at=snapshot['retrievedAt'],scope='76 lignes du topic brainteaser, lecture seule. Revue mathématique et pédagogique ; aucune certification par une firme de trading.',language='Énoncés proposés en anglais, raisonnement et retour d’entretien en français.',status_counts=statuses,limitations=[
'Les variantes ajoutées sont explicites : les hypothèses proposées ne sont pas prétendues présentes dans la source.',
'Les questions incomplete restent en attente ; aucune réponse manquante n’est inventée.',
'Les validations par programme portent sur le modèle explicite indiqué, pas sur une origine éditoriale externe.',
'Le correcteur actuel compare les textes free_text à l’identique et ne sait pas évaluer un raisonnement équivalent.',
'Toutes les propositions sont locales et à relire ; aucune écriture dans Supabase.'
],reviews=reviews)
(ROOT/'review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
md=['# Audit des brainteasers — TradingCourseArena','',f"Source : Supabase, topic `brainteaser`, {len(original)} questions. Export : {snapshot['retrievedAt']}.",'','Les propositions ci-dessous sont locales. Aucune donnée distante modifiée. Énoncés en anglais, corrections en français.','', '## Bilan','']
labels={'valid':'Réponse correcte, correction développée','clarify':'Hypothèses ou formulation à préciser','wrong':'Réponse ou stratégie incorrecte','proof':'Réponse correcte, preuve à réparer','incomplete':'Énoncé ou preuve essentielle manquante — en attente'}
md += [f'- {labels[s]} : {c}' for s,c in statuses.items()]
md += ['','## Limites et problème du correcteur automatique','']+[f'- {s}' for s in report['limitations']]
for r in reviews:
 md += ['',f"## {r['number']:02d}. {r['original']['statement']}",'',f"ID : `{r['id']}` · {labels[r['status']]}",'','### Diagnostic',r['diagnosis'],'','### Contenu actuellement enregistré',str(r['original']['answer']),'','### Énoncé proposé',r['proposed_statement'],'','### Réponse proposée',r['proposed_answer'],'','### Résolution détaillée']
 md += [f'{i}. {p}' for i,p in enumerate(r['reasoning'],1)]
 md += ['','### Piège fréquent',r['pitfall'],'','### Présentation en entretien',r['interview'],'','### Validation',r['validation']]
 if r['sources']:md += ['','Sources consultées :']+[f'- {s}' for s in r['sources']]
(ROOT/'corrections-detaillees.md').write_text('\n'.join(md)+'\n')
# Proposal data, deliberately not a migration or a network writer. Originals
# retained for explicit review and possible optimistic checks before later import.
proposals=[]
for r in reviews:
 if not r['ready_for_review']:continue
 explanation='\n\n'.join(['Hypothèses et cadre\n'+r['proposed_statement'], 'Résolution\n'+'\n'.join(f'{i}. {p}' for i,p in enumerate(r['reasoning'],1)), 'Piège fréquent\n'+r['pitfall'],'En entretien\n'+r['interview']])
 proposals.append(dict(id=r['id'],topic='brainteaser',original_statement=r['original']['statement'],original_answer=r['original']['answer'],original_explanation=r['original']['explanation'],proposed=dict(statement=r['proposed_statement'],answer=r['proposed_answer'],explanation=explanation),review_status='pending_human_review'))
(ROOT/'proposed-updates.json').write_text(json.dumps(proposals,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'questions':len(reviews),'status_counts':statuses,'proposals_to_review':len(proposals),'held_back':[r['number'] for r in reviews if not r['ready_for_review']]},ensure_ascii=False,indent=2))
