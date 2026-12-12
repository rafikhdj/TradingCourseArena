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
