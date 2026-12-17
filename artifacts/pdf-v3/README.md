# Fiches v3 : intégration

Source : PDF personnel fourni, conservé dans `assets/fiches/brainteasers-v3.pdf`.
L’onglet Fiches présente désormais le contenu de l’appendice en composants natifs :
26 fiches réparties entre Séries, Distributions et Méthodes. Chaque entrée contient
une formule rendue hors ligne, ses hypothèses, une explication et un exemple, avec
recherche et dépliage. Les approximations du document sont qualifiées.
Le document original et ses rendus de pages sont conservés comme sources, mais
ne sont plus importés par cet écran ni inclus comme images dans le bundle de l’app.

## Questions

Le document annonce 58 questions sur sa couverture. Son contenu permet d’identifier
54 exercices distincts en séparant les variantes CC2/CC3, PH1–PH4, Geo1/Geo2 et
les deux demandes de Misc1. Aucun exercice manquant n’a été inventé pour atteindre
le nombre de la couverture.

54 lignes ont été insérées dans Supabase le 17 décembre 2026, puis relues et
comparées intégralement : 47 probabilités et 7 brainteasers. Misc2 n’indique pas
les règles de deux personnages ; cette question est marquée `audit:incomplete`
et exclue des entraînements. Les 53 autres sont disponibles pour les quiz.
Les identifiants UUID sont déterministes par code source, pour éviter de réinsérer
ces mêmes exercices lors d’un prochain import.

Les énoncés en français rendent explicites les hypothèses, bornes, remises,
conditions d’arrêt, unités et conventions. Chaque correction détaille le
raisonnement avec formules LaTeX et renvoie à la page d’origine.

Les valeurs chiffrées de OQ2, OQ4, OQ7, OQ9, OQ10, OQ11, OQ17, OQ19 et OQ21
ont été recalculées ; les approximations du PDF ne sont pas annoncées comme
exactes. `scripts/verify_pdf_v3_math.py` reproduit les calculs finis, systèmes
linéaires et quadrature numérique. OQ21 reste une approximation numérique,
pas une fraction exacte. Les recommandations de recrutement du PDF ne sont
pas reprises comme des politiques actuelles des firmes.

## Validation

`npm run typecheck`, `npm test` (20 tests), export web et iOS : réussis.
Tests des 54 énoncés et corrections, des formules et des 19 assets hors ligne.
Lecture réelle de Supabase : 54 correspondances sur 54, sauvegardée dans
`import-verification.json`.
Le rendu du lecteur sur appareil reste à vérifier avec Expo ; cette fonctionnalité
requiert le code actualisé, puis un nouveau build pour TestFlight.
