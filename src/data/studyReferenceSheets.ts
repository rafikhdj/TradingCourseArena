export type ReferenceSection = 'series' | 'distributions' | 'methods';
export interface ReferenceSheet {
  id: string;
  section: ReferenceSection;
  title: string;
  trigger: string;
  formula: string;
  explanation: string;
}
const tex = String.raw;
const sheet = (id: string, section: ReferenceSection, title: string, trigger: string, formula: string, explanation: string): ReferenceSheet => ({ id, section, title, trigger, formula, explanation });

// Editable, native study content adapted from the appendix (page 19).
// Approximate shortcuts are explicitly qualified rather than copied as equalities.
export const studyReferenceSheets: ReferenceSheet[] = [
  sheet('geometric-series','series','Série géométrique','Sommer des puissances ; répétitions indépendantes.',tex`\sum_{k=0}^{\infty}x^k=\frac{1}{1-x},\qquad |x|<1`,
    'La somme commence à **k = 0** : le premier terme est 1. Si elle commence à k = 1, la somme devient x/(1−x).\n\n**Condition indispensable :** |x| < 1 pour la convergence de la série infinie.\n\n**Exemple :** 1 + 1/2 + 1/4 + … = 2. Pour une somme finie, on utilise (1−xⁿ⁺¹)/(1−x) lorsque x ≠ 1.'),
  sheet('weighted-series','series','Série géométrique pondérée','Une somme contenant k multiplié par une puissance.',tex`\sum_{k=1}^{\infty}kx^k=\frac{x}{(1-x)^2},\qquad |x|<1`,
    'Dériver la série géométrique terme à terme dans son intervalle de convergence, puis multiplier par x.\n\n**Exemple :** avec x = 1/4, la somme vaut (1/4)/(3/4)² = 4/9. Cette identité intervient dans les espérances conditionnelles de temps géométriques.\n\n**Piège :** le numérateur est x, pas 1, car la puissance est k et non k−1.'),
  sheet('integer-sum','series','Somme des premiers entiers','Comptages triangulaires ; étapes de tailles décroissantes.',tex`\sum_{k=1}^{n}k=\frac{n(n+1)}2`,
    'Écrire la somme dans les deux sens : 1+2+…+n et n+(n−1)+…+1. Chaque colonne vaut n+1 et il y a n colonnes ; diviser par deux.\n\n**Exemple :** 1+…+14 = 105. Cette somme permet notamment de dimensionner les sauts du problème des deux boules et des cent étages.'),
  sheet('harmonic','series','Nombres harmoniques','Collectionner tous les objets ; attentes de nouveautés.',tex`H_n=\sum_{k=1}^{n}\frac1k,\qquad H_n\approx\ln n+\gamma,\quad\gamma\approx0.57721`,
    'L’approximation logarithmique est surtout utile pour de grands n. Pour un petit nombre de types, calculer la somme exacte évite un arrondi prématuré.\n\n**À mémoriser :** H₄ = 25/12 ; H₅ = 137/60 ; H₆ = 49/20.\n\n**Exemple :** six types équiprobables nécessitent en moyenne 6H₆ = 14,7 achats, et non six achats.'),

  sheet('binomial','distributions','Loi binomiale','Nombre de succès sur n essais indépendants.',tex`X\sim\mathrm{Bin}(n,p),\quad E[X]=np,\quad\mathrm{Var}(X)=np(1-p)`,
    'Chaque essai possède la même probabilité de succès p et les essais sont indépendants.\n\nLa probabilité de k succès est C(n,k)pᵏ(1−p)ⁿ⁻ᵏ.\n\n**Exemple :** le nombre de six dans trente lancers de dé suit Bin(30,1/6), de moyenne 5 et variance 25/6.\n\n**Piège :** atteindre la moyenne n’implique pas que la probabilité d’être au-dessus soit exactement 1/2.'),
  sheet('geometric','distributions','Loi géométrique','Nombre d’essais jusqu’au premier succès, succès inclus.',tex`X\sim\mathrm{Geom}(p),\quad E[X]=\frac1p,\quad\mathrm{Var}(X)=\frac{1-p}{p^2}`,
    'La convention utilisée ici est **X ∈ {1,2,…}**, avec essais indépendants de probabilité de succès constante p. La probabilité est P(X=k)=(1−p)ᵏ⁻¹p.\n\nSi l’on compte uniquement les échecs avant le succès, l’espérance devient (1−p)/p ; la variance est inchangée.\n\n**Exemple :** attendre un six demande six lancers en moyenne, mais seulement cinq échecs en moyenne.'),
  sheet('poisson','distributions','Loi de Poisson','Nombre d’événements sur une fenêtre ; taux moyen λ.',tex`X\sim\mathrm{Pois}(\lambda),\quad E[X]=\lambda,\quad\mathrm{Var}(X)=\lambda`,
    'La probabilité de k événements vaut exp(−λ)λᵏ/k!, pour k = 0,1,… .\n\n**Exemple :** un modèle de Poisson de paramètre 4 donne une moyenne de quatre événements et une variance de quatre, donc un écart-type de deux.\n\n**Attention :** moyenne et variance égales ne suffisent pas à démontrer qu’une distribution est une loi de Poisson ; c’est une hypothèse de modèle.'),
  sheet('discrete-uniform','distributions','Loi uniforme discrète','Un entier parmi 1,…,n, tous équiprobables.',tex`E[X]=\frac{n+1}{2},\qquad\mathrm{Var}(X)=\frac{n^2-1}{12}`,
    'Il s’agit d’une loi sur les **n entiers** de 1 à n, pas d’une uniforme continue sur un intervalle.\n\n**Exemple :** un dé équilibré a pour moyenne 7/2 = 3,5 et pour variance 35/12.\n\nPour une uniforme sur les entiers de a à b inclus, la moyenne est (a+b)/2 et la variance ((b−a+1)²−1)/12.'),

  sheet('coupon','methods','Collectionneur de coupons','« Obtenir tous les types », achats avec doublons.',tex`E[T]=nH_n`,
    '**Hypothèses :** n types équiprobables, tirages indépendants avec remise, collection initialement vide.\n\nQuand j types restent à découvrir, une nouveauté a probabilité j/n. L’attente moyenne vaut n/j ; additionner toutes les étapes donne nHₙ.\n\n**Exemple :** avec six types à 3 € par achat, le coût moyen est 3×6×49/20 = 44,10 €. Pour des types non équiprobables, cette formule ne s’applique plus directement.'),
  sheet('first-special','methods','Première carte spéciale','Retourner un paquet mélangé jusqu’au premier as.',tex`E[T]=\frac{n+1}{r+1}`,
    '**Hypothèses :** n cartes dont r cartes spéciales, paquet uniformément mélangé, tirages **sans remise**, 1 ≤ r ≤ n. Le comptage inclut la première spéciale.\n\nLes r cartes spéciales partagent les n−r autres en r+1 intervalles de même taille moyenne. Ajouter la carte spéciale au premier intervalle donne la formule.\n\n**Exemple :** premier as parmi 52 cartes : 53/5 = 10,6 cartes.'),
  sheet('products','methods','Produit de tirages','« Espérance du produit » : vérifier l’indépendance.',tex`E\!\left[\prod_{i=1}^{k}X_i\right]=\prod_{i=1}^{k}E[X_i]\quad\text{si les }X_i\text{ sont indépendants}`,
    'Si les variables sont indépendantes et de même moyenne μ, l’expression devient μᵏ.\n\n**Sans remise, les tirages ne sont généralement pas indépendants.** La formule μᵏ n’est alors qu’une éventuelle approximation, à justifier.\n\n**Exemple :** le produit de trois rangs tirés sans remise d’un jeu de 52 cartes a pour moyenne 5733/17 ≈ 337,235, contre 343 avec remise. Ne pas confondre produit et somme d’espérances.'),
  sheet('dice-difference','methods','Différence de deux dés','Une différence absolue au moins égale à k.',tex`P(|D_1-D_2|\ge k)=\frac{(6-k)(7-k)}{36},\quad k\in\{1,\ldots,6\}`, 
    '**Hypothèses :** deux dés équilibrés à six faces, indépendants. Pour chaque écart positif d, il existe 2(6−d) couples ordonnés.\n\n**Exemple :** « différence strictement supérieure à 2 » signifie ≥3 : (6−3)(7−3)/36 = 1/3.\n\n**Piège :** ne pas utiliser la formule à k=0 ; dans ce cas la probabilité vaut 1.'),
  sheet('semicircle','methods','Points dans un demi-cercle','Tous les points tiennent-ils dans un demi-cercle ?',tex`P=\frac{n}{2^{n-1}}`,
    '**Hypothèses :** n ≥ 1 points indépendants et uniformes sur la circonférence ; le demi-cercle peut être choisi après observation. Les cas dégénérés ont probabilité nulle.\n\nChoisir le point extrême qui commence le demi-cercle, puis demander aux n−1 autres d’être dans ce demi-cercle orienté.\n\n**Exemple :** pour quatre points, 4/8 = 1/2.'),
  sheet('triangle-centre','methods','Centre dans un triangle','Trois points aléatoires sur un cercle.',tex`P(\text{centre intérieur})=1-\frac3{2^2}=\frac14`,
    '**Hypothèses :** trois points indépendants uniformes sur le cercle ; on considère l’intérieur de leur triangle.\n\nLe centre n’est pas à l’intérieur exactement lorsque les trois points sont dans un même demi-cercle, à des configurations de probabilité nulle près.\n\nPrendre le complément de 3/4. Le résultat ne décrit pas trois points choisis uniformément dans le disque.'),
  sheet('bertrand','methods','Paradoxe des pièces de Bertrand','Une face H est visible : raisonner sur les faces.',tex`P(HH\mid H)=\frac23`,
    '**Hypothèses :** une pièce HH, une TT, une HT ; choix uniforme d’une pièce puis orientation uniforme.\n\nParmi les trois faces physiques H compatibles avec l’observation, deux appartiennent à HH.\n\n**Piège :** HH et HT ne sont pas équiprobables après observation de H. Avec un autre mécanisme d’observation, il faut refaire le conditionnement.'),
  sheet('stop-sum','methods','Somme jusqu’au premier succès','Lancer jusqu’à dépasser k ; inclure le lancer final.',tex`E[S]=\frac{1-p}{p}E[X\mid\text{échec}]+E[X\mid\text{succès}]`,
    '**Hypothèses :** lancers indépendants identiquement distribués, succès défini par le résultat courant, probabilité p > 0 et moyennes conditionnelles finies.\n\nIl y a (1−p)/p échecs en moyenne, puis exactement un succès.\n\n**Exemple :** dé jusqu’à obtenir 5 ou 6 : p=1/3, moyenne d’échec 2,5 et de succès 5,5 ; somme moyenne 2×2,5+5,5=10,5.'),
  sheet('last-roll','methods','Dernier lancer et biais de taille','Le lancer qui franchit un grand seuil.',tex`P(X_{\mathrm{final}}=k)\longrightarrow\frac{kP(X=k)}{E[X]}`,
    '**Cadre :** incréments entiers positifs indépendants de même loi, moyenne finie et pas arithmétique 1 ; arrêt au premier total strictement supérieur à un seuil qui tend vers l’infini.\n\nC’est une **limite asymptotique**, pas une identité universelle pour un seuil fini. Les grands incréments franchissent davantage de seuils et sont donc surreprésentés.\n\n**Dé équilibré :** la limite vaut k/21. Pour un seuil fini, calculer une récurrence sur la distance restante pour obtenir la probabilité exacte.'),
  sheet('threshold','methods','Seuil central d’une loi discrète','« Au moins la moyenne » : attention à l’égalité.',tex`P(X\ge m)=\frac12+\frac12P(X=m)`,
    '**Condition indispensable :** X est symétrique autour de m. Si m n’est pas une valeur possible, la masse P(X=m) est nulle.\n\n**Exemple :** pour Bin(6,1/2), P(X≥3)=1/2+(20/64)/2=21/32.\n\n**Contre-exemple au raccourci :** Bin(30,1/6) a moyenne cinq mais n’est pas symétrique ; P(X≥5) ≈ 0,575661, et non exactement 1/2.'),
  sheet('walk-1d','methods','Marche aléatoire : sortie d’un intervalle','Attendre d’être à distance N de l’origine.',tex`E[T]=\frac{E[S_T^2]}{\sigma^2}`,
    '**Cadre :** marche centrée, incréments indépendants de variance σ², départ zéro, sortie d’un intervalle borné ; les conditions d’arrêt permettant l’identité doivent être satisfaites.\n\nPour des pas ±1 équiprobables et un arrêt à ±N, il n’y a pas de dépassement : S²_T=N² et E[T]=N².\n\nSi les pas peuvent dépasser la frontière, remplacer E[S²_T] par N² n’est plus exact. Par exemple, avec des pas ±1,±2,±3 et N=10, la moyenne est environ 24,03 lancers.'),
  sheet('walk-2d','methods','Marche 2D : sortie d’un carré','Déplacements nord, sud, est, ouest.',tex`E[T]=E[X_T^2+Y_T^2],\qquad N^2\le E[T]\le2N^2`,
    '**Hypothèses :** pas unitaires équiprobables vers les quatre voisins, un pas par unité de temps, départ (0,0), arrêt à |x|=N ou |y|=N avec N entier positif.\n\nX²+Y²−t est une martingale. À la sortie, le carré de la distance vaut entre N² et 2N², ce qui donne les bornes affichées.\n\n**Exemple :** N=5 donne une espérance d’environ 29,2394. Le raccourci 4N²/3 de l’appendice est une estimation, pas une borne générale établie.'),
  sheet('lazy-walk','methods','Marche paresseuse','Certains instants ne produisent aucun déplacement.',tex`E[T_{\mathrm{avec\ pauses}}]=\frac{E[T_{\mathrm{mouvements}}]}{p}`,
    '**Hypothèses :** à chaque instant, un mouvement effectif a une probabilité constante p > 0, les pauses ne changent pas l’état et le choix de pause est indépendant de la direction. La marche des mouvements effectifs est celle étudiée sans pauses.\n\nUn mouvement demande en moyenne 1/p instants.\n\n**Exemple :** atteindre le sommet opposé d’un décagone prend 25 mouvements en moyenne. Si p=2/3, cela représente 25/(2/3)=37,5 secondes.'),
  sheet('hh-ht','methods','Attendre HH ou HT','Temps d’apparition d’un motif de deux lancers.',tex`E[T_{HH}]=6,\qquad E[T_{HT}]=4`,
    '**Hypothèses :** pièce équilibrée, lancers indépendants, départ avant tout lancer ; le temps inclut la première occurrence complète du motif.\n\nPour HT, l’état « dernier lancer H » a attente deux ; l’état initial a attente quatre.\n\nPour HH, un T après un H fait perdre tout le préfixe utile : il faut une attente moyenne de six. La probabilité 1/4 d’un motif sur une paire isolée ne donne pas une attente quatre pour tous les motifs, car les paires se chevauchent.'),
  sheet('half-heads','methods','Au plus la moitié de H','Un nombre pair de pièces équilibrées.',tex`P(X\le n/2)=\frac12+\frac12\binom n{n/2}2^{-n}`, 
    '**Hypothèses :** n est pair, X suit Bin(n,1/2), les lancers sont indépendants.\n\nLa symétrie partage également la masse en dessous et au-dessus de n/2. Ajouter la masse d’égalité au côté demandé donne la formule.\n\n**Exemple :** pour six lancers, on obtient 21/32. Pour strictement plus de H que de T, prendre (1−P(X=n/2))/2 = 11/32.'),
  sheet('absolute-normal','methods','Valeur absolue d’une normale','Écart absolu moyen ; déséquilibre H−T.',tex`Z\sim\mathcal N(0,\sigma^2)\quad\Longrightarrow\quad E[|Z|]=\sigma\sqrt{\frac2\pi}`, 
    'La formule est exacte pour une normale **centrée**. Elle ne s’applique pas telle quelle à une normale de moyenne non nulle.\n\nPour un déséquilibre de cent pièces, H−T=2H−100 a variance 100. L’approximation normale donne 10√(2/π)≈7,97885.\n\nLa moyenne exacte discrète vaut environ 7,95892 ; distinguer la formule de la normale et l’approximation d’une loi binomiale.'),
  sheet('nonconsecutive','methods','Choisir sans éléments consécutifs','k positions dans 1,…,n, en laissant un espace.',tex`\#=\binom{n-k+1}{k}`, 
    '**Condition :** 0 ≤ k ≤ ⌈n/2⌉. Trier les positions r₁<…<rₖ et imposer rᵢ₊₁≥rᵢ+2.\n\nLa transformation sᵢ=rᵢ−(i−1) donne une sélection ordinaire de k positions dans 1,…,n−k+1.\n\n**Exemple :** trois rangs non consécutifs parmi treize : C(11,3)=165. Pour trois cartes physiques de rangs ainsi choisis, multiplier ensuite par 4³ pour les couleurs.'),
  sheet('running-sums','methods','Course de sommes par face','Une somme séparée pour chaque résultat du dé.',tex`n_k=\left\lfloor\frac{L}{k}\right\rfloor+1`,
    '**Définition :** chaque apparition de k ajoute k à sa propre somme ; arrêt dès qu’une somme dépasse strictement L. Il faut donc nₖ apparitions de la face k.\n\nLe temps moyen pour cette face seule est 6nₖ avec un dé équilibré. Cela aide à repérer les faces rapides, mais **le minimum des moyennes n’est pas la moyenne du minimum**.\n\nPour L=100, attendre seulement les dix-sept six donne 102 lancers. La course entre les six faces s’arrête en moyenne vers 95,6901 lancers. Utiliser 102 comme approximation supérieure, pas comme valeur exacte de la course.'),
];

export const referenceSections: { id: ReferenceSection; label: string }[] = [
  { id: 'series', label: 'Séries' },
  { id: 'distributions', label: 'Distributions' },
  { id: 'methods', label: 'Méthodes' },
];
export const normalizeReferenceSearch = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function findReferenceSheets(section: ReferenceSection, query: string) {
  const terms = normalizeReferenceSearch(query).trim().split(/\s+/).filter(Boolean);
  return studyReferenceSheets.filter(s => s.section === section && terms.every(term => normalizeReferenceSearch(`${s.title} ${s.trigger} ${s.explanation}`).includes(term)));
}
