# Plan de développement — Le dédale oublié

Copie de travail du Claude Doc « Plan de développement » (6 décembre 2026). Le MVP se construit
en 8 étapes ; chaque étape se termine par une version jouable mise en ligne.

## Décisions

- Dépôt `HerveCL/Le-Dedale-Oublie`, à rendre public. Mise en ligne sur **GitHub Pages** (gratuit,
  sans autre compte), publiée par GitHub Actions après les tests. Netlify reste possible si le
  dépôt devait rester privé.
- Ordinateur uniquement (1440 × 900), pas de sauvegarde en v1.
- Hervé n'est pas développeur : il joue, juge et signale ; Claude Code code, teste et corrige.

## Stack

| Brique | Choix |
| --- | --- |
| Langage | TypeScript |
| Affichage | HTML et CSS simples, sans framework ni moteur de jeu |
| Construction | Vite |
| Données | JSON dans `src/donnees/` |
| Tests | Vitest (règles), simulateur de parties (Node), Playwright (navigateur) |
| Mise en ligne | GitHub Pages, via GitHub Actions (Settings → Pages → Source : GitHub Actions) |
| Polices | IM Fell English, EB Garamond, Bodoni Moda (Google Fonts) |

## Structure du dépôt

```
CLAUDE.md, README.md
docs/            bible, plan, énigmes, bible historique, tokens.json, maquettes/
public/img/      images du jeu
src/donnees/     contenu en JSON
src/moteur/      règles (aucun texte)
src/ecrans/      affichage
src/styles/      variables CSS du design system
tests/           Vitest, simulation/, parcours/ (Playwright), captures/
.github/workflows/  tests + mise en ligne GitHub Pages
```

## Données du jeu

| Fichier | Contenu |
| --- | --- |
| `reglages.json` | Tous les chiffres : torche 30 tours, huile 12 tours, seuil 20 %, coûts en Esprit, critiques et échecs graves, créatures 1 pas tous les 2 tours, taille d'inventaire |
| `salles.json` | 10 salles : nom, strate, récit, planche, note du lieutenant, objets, actions, position sur la carte |
| `passages.json` | 10 passages : salles reliées, durée en tours, condition d'ouverture |
| `profils.json` | 5 métiers : 6 caractéristiques en %, atout (caché), image |
| `objets.json` | Clés, huile, objets réconfortants, amulette, traces humaines |
| `indices.json` | V1 à V6, indices secondaires (F1 à F3, almanach…), faux indices |
| `enigmes.json` | 4 énigmes : solution, caractéristique du dé, coût de la vision, aides par profil, essais |
| `creatures.json` | Gardien à tête de chacal, camarade sans visage |
| `fins.json` | 4 fins : condition, textes, image |
| `vrai-ou-invente.json` | 9 fiches historiques |

Une vérification au lancement signale tout identifiant cité qui n'existe pas.

## Étapes jouables

| Étape | Ce qui s'ajoute | Fini quand… |
| --- | --- | --- |
| 0 · Mise en place | Vite, variables CSS, polices, écran principal vide (maquette `EcranPrincipal.html`), Vitest + Playwright, `npm run verifier`, GitHub Actions, mise en ligne GitHub Pages | Le lien GitHub Pages affiche le carnet vide sur fond de nuit, et un premier test Playwright en prend une capture sans erreur |
| 1 · Carte et torche | 10 salles et passages depuis les données, déplacement au clic, tours, torche, carte avec zones non visitées masquées, fin « L'abandon » | On traverse de l'Éveil à la Sortie, les tours suivent le plan, la torche peut s'éteindre |
| 2 · Profils et dé | Choix du profil, 6 caractéristiques, d100 animé, risque affiché, critiques et échecs graves, examiner/fouiller | Chaque profil change les chances, chaque jet est lisible |
| 3 · Jauges, folie et fins | Esprit, Isolement caché, alerte sous 20 %, 3 états de folie, fins « Folie » et « Sortir ignorant » | 3 fins sur 4 obtenues exprès, l'écran se dégrade avec l'Esprit |
| 4 · Objets, traces, indices | Inventaire limité, huile, réconfort, traces humaines, rubriques Indices/Inventaire/Profil, faux indices | Les objets changent la partie ; indices liste à gauche, détail à droite |
| 5 · Énigmes et vérité | 4 énigmes × 3 voies, aides des profils, V1 à V6, strate Italie par la cocarde, « Arcole » avec V4, fin vérité, « Vrai ou inventé ? » | Les 4 fins sont atteignables, chaque énigme se résout des 3 façons |
| 6 · Créatures | Gardien et camarade sans visage, fuir/se cacher/repousser, souffle sur la torche | Une rencontre coûte toujours, fuir reste possible |
| 7 · Finitions et test | Générique, équilibrage, relecture, test avec 3 proches | Les 6 critères de réussite du MVP (bible) sont remplis |

## Tests faits par Claude

1. Règles (Vitest) : dé, jauges, fins, énigmes, passages.
2. Parties simulées : 500 parties au moins, aucune impasse, 4 fins atteignables, durées conformes.
3. Navigateur (Playwright) : parcours au clic vers les 4 fins, à 1440 × 900, échec sur erreur
   console ou image manquante, captures à chaque écran clé.
4. Revue visuelle : Claude compare les captures aux maquettes.

Boucle : coder → `npm run verifier` → regarder les captures → corriger → recommencer →
pull request avec rapport de test. Pour être testable : `?graine=N`, `?rapide`, attributs `data-test`.

## Questions ouvertes

- Calendrier de l'écran de profil : la maquette dit « an XIV », la bible dit 1805 (an XIII). Proposition : an XIII.
- Chiffre sous la jauge d'Esprit ? Proposition : barre seule (à décider avant l'étape 3).
- Mots barrés pour la folie ? (à décider avant l'étape 3).
- « Plaque d'identité » (anachronique) → plaque de giberne ? (à décider avant l'étape 4).

## Illustrations

Manquantes, à générer avec Gemini en parallèle : planches des salles sans planche, images des
4 fins, tabac, chapelet, air de chanson, almanach, lettre à la mère de Lucien, zodiaque complet,
frise d'Hathor, registre de l'unité, les 2 créatures. Règles : section « Style des illustrations »
de la bible.
