# Revue des 76 brainteasers

Données récupérées en lecture seule depuis le projet Supabase utilisé par l’app, le 18 novembre 2026. Le serveur a annoncé `0-75/76` : l’export contient les 76 questions du topic `brainteaser`, et pas seulement le fichier d’import local.

- `supabase-original.json` : export original complet, sans modification.
- `corrections-detaillees.md` : diagnostic, énoncé proposé, réponse, résolution, piège et présentation en entretien pour chacune des 76 questions.
- `review.json` : mêmes résultats structurés, avec identifiants et contenu d’origine.
- `proposed-updates.json` : 68 propositions à relire ; les huit questions en attente sont exclues. Ce fichier n’est pas un import automatique.
- `verify_math.py` et `math-checks.json` : contrôles indépendants des jeux, déplacements, minima, optimisations et calculs finis.
- `build_review.py` : reconstruit les fichiers de revue à partir de l’export et des corrections rédigées. N’accède jamais à la base.

## Bilan

11 réponses ou stratégies incorrectes ; 2 réponses dont la démonstration est à réparer ; 41 énoncés ou hypothèses à préciser ; 14 réponses correctes dont la correction est développée ; 8 questions en attente de données ou d’une preuve suffisante.

Les catégories sont exclusives et décrivent le diagnostic principal, pas une gravité homogène. « Cadre à préciser » ne veut pas dire que la valeur enregistrée est fausse. Les propositions réécrivent certaines questions en variantes explicites pour lever l’ambiguïté ; elles ne prétendent pas reconstruire des données absentes.

Énoncés proposés en anglais et explications en français par défaut, en attendant une éventuelle préférence de langue. Les explications concernent les hypothèses explicites proposées. Cette revue n’est pas une certification par une firme de trading.

## Vérification reproductible

```bash
python3 artifacts/brainteasers/verify_math.py
python3 artifacts/brainteasers/build_review.py
```

La programmation dynamique du jeu des chocolats énumère tous les coups légaux dans la région utile. Celle du sous-ensemble premier entre eux traite tous les masques de facteurs premiers. Les traversées utilisent une recherche du plus court chemin. Le cavalier est vérifié par ensembles exacts après chaque coup. Les autres contrôles calculent les écarts d’horaires, facteurs, fractions et allocations indiqués.

Aucune commande n’écrit dans Supabase. Les scripts utilisent exclusivement la bibliothèque standard Python.

## Avant une éventuelle intégration

Relire les variantes et les hypothèses, confirmer la langue et traiter les huit cas en attente. Conserver le snapshot pour pouvoir comparer le contenu distant avant toute modification ultérieure. Les propositions conservent les champs originaux afin de détecter les modifications concurrentes.

Les 76 questions sont de type `free_text`. Le correcteur actuel compare une chaîne à la réponse enregistrée ; une solution équivalente rédigée différemment peut être refusée. Intégrer une explication ne résout pas ce problème. Une notation par autoévaluation structurée ou une autre évaluation du raisonnement mérite une modification distincte de l’app.

## Intégration dans l’app — décembre 2026

La branche distante `feature/daily-workouts` (commit `0ad6bb6`, 10 décembre) est intégrée à la branche de travail `codex/brainteaser-details-20261212`. Un commit local conserve l’intégralité du travail antérieur ; aucune branche distante n’est modifiée.

Les explications destinées à l’app ont des titres Markdown, étapes, pièges, commentaire d’entretien et vérification. Cinquante corrections comportent une formule LaTeX explicite. `RichContent` affiche les paragraphes, listes, gras, tableaux et blocs mathématiques sur iOS et web. MathJax produit des chemins SVG localement, sans CDN, puis `react-native-svg` les affiche. Les blocs larges se lisent par défilement horizontal. L’éditeur dispose d’un aperçu.

Les huit questions incomplètes sont conservées sous les mêmes identifiants, avec `theme = 'audit:incomplete'` et une explication transparente des données manquantes. Elles restent visibles dans les cours, mais sont exclues des sources automatiques de questions. Aucun résultat incertain n’est présenté comme une solution validée.

### Appliquer les corrections dans Supabase

Le droit de lecture de la clé publique ne confère pas le droit de mise à jour. Une tentative de modification sans droits peut répondre HTTP 200 tout en ne modifiant aucune ligne ; c’est pourquoi la vérification compte les lignes réellement modifiées. L’éditeur exige désormais qu’une ligne soit retournée avant d’annoncer un succès.

Dans le SQL Editor du projet `qcdylwlggtvvcwnwyqko`, exécuter le contenu de `supabase/20261212_brainteaser_detailed_corrections.sql`. Il met à jour exclusivement les champs `statement`, `answer`, `explanation` et `theme` des 76 identifiants existants. La migration est atomique et réexécutable. Si une valeur a changé depuis le snapshot et ne correspond pas déjà au contenu attendu, tout est annulé. Ne jamais placer une clé service-role dans le code client.

Après application :

```bash
node --env-file=.env.local scripts/verify-brainteaser-content.cjs --expect-updated
```

Résultat attendu : `updated: 76`, `unchanged: 0`, `conflicts: []`, `awaitingCompletion: 8`.

Le retour arrière est `artifacts/brainteasers/rollback-20261212.sql`, lui aussi protégé contre l’écrasement de changements ultérieurs. Le script `scripts/prepare_brainteaser_update.py` régénère le payload, la migration et ce retour arrière à partir du snapshot et de la revue. Il ne contacte jamais Supabase.

### Validation réalisée

TypeScript et 16 tests passent. Les tests couvrent les prix en dollars, les délimiteurs TeX, les 76 textes complets, le rendu des formules, les tableaux et la conservation des routines récupérées de Git. Les bundles web et iOS ont été générés. La migration a aussi été exécutée dans PostgreSQL embarqué (PGlite) : 76 mises à jour exactes, relance idempotente, retour arrière exact et refus atomique d’une édition concurrente. La vérification visuelle sur appareil reste à faire ; l’accès d’écriture à la base distante est distinct de ces validations locales.
