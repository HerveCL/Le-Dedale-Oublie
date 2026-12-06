# Le dédale oublié

Jeu narratif d'enquête et de survie au tour par tour, dans le navigateur, sur ordinateur.
Un lieutenant de Bonaparte, interné à Charenton en 1805, erre dans un labyrinthe mental
(les cryptes de Dendérah, traversées de souvenirs d'Arcole).

## Avec qui tu travailles
- Hervé n'est pas développeur. Réponds en français, simplement, sans jargon.
- Explique ce que tu as fait en termes de jeu (« la torche baisse maintenant d'un cran par tour »),
  pas en termes de code.
- À la fin de chaque tâche, dis comment le vérifier en jouant.

## Référence
- `docs/bible-du-jeu.md` fait foi pour toutes les décisions. En cas de doute ou de contradiction,
  demande plutôt que d'inventer. Détails : `docs/enigmes.md`, `docs/bible-historique.md`.
- `docs/plan-de-developpement.md` : stack, structure, données, étapes 0 à 7.
- `docs/maquettes/` montre l'apparence voulue de chaque écran (1440 × 900). Reprends la mise en page
  et les styles, mais réécris le code proprement. Les chemins `img/…` des maquettes = `public/img/…`.
- Ne change jamais l'histoire, les textes, les solutions ou les règles sans qu'Hervé le demande.

## Architecture
- Site statique : Vite + TypeScript, sans framework. Tests : Vitest (règles), simulateur de parties
  (Node), Playwright (navigateur).
- `src/donnees/*.json` : tout le contenu (salles, passages, profils, objets, indices, énigmes,
  créatures, fins, fiches historiques). Aucune logique ici.
- `src/donnees/reglages.json` : tous les chiffres d'équilibrage. Aucun chiffre de jeu en dur dans le code.
- `src/moteur/` : les règles, sans aucun texte affiché. Fonctions pures, testées.
- `src/ecrans/` : l'affichage. Lit l'état du moteur, ne décide d'aucune règle.
- Les identifiants (salles, objets, indices) sont en minuscules, sans accents, avec tirets.
- Au lancement, vérifier que tous les identifiants cités dans les données existent.
- Le dé doit pouvoir être forcé dans les tests (générateur aléatoire injectable).
- Pas de sauvegarde en v1 : l'état vit en mémoire. Pas de version téléphone.

## Règles visuelles (design system)
- Couleurs et polices : variables CSS dans `src/styles/`, tirées de `docs/tokens.json`.
- Polices : IM Fell English (titres, chiffre du dé), EB Garamond (choix, indications),
  EB Garamond italique sépia #4E2A12 (tout ce qu'écrit le lieutenant), Bodoni Moda italique (légendes).
  Italianno n'est plus utilisée (même si `tokens.json` la cite encore).
- Titres jamais en italique ; noms de rubriques en petites capitales droites.
- Angles droits, pas de dégradés colorés, pas d'émojis ni d'icônes modernes. Planches jamais penchées.
- Une couleur, un sens : flamme = lumière, lapis = ce qu'on peut choisir, sang = danger (rare),
  abime (violet) = folie.
- Jauges d'une seule couleur, rouges sous 20 % avec un mot (« presque éteinte »).
- Les atouts des profils ne s'affichent jamais. Aucune marque ne distingue les indices clés.
- Texte du jeu : l'asile seulement à l'ouverture et aux fins ; « Arcole » n'apparaît qu'avec l'indice V4.
- Une image manquante = cadre de planche vide avec sa légende, jamais une erreur.

## Tester soi-même avant de livrer (obligatoire)
Tu testes et corriges le jeu toi-même. Hervé ne doit jamais trouver un bug que tes tests
auraient pu voir. Pour chaque tâche, cette boucle, sans exception :
1. Coder la fonctionnalité ET ses tests (Vitest pour toute nouvelle règle).
2. Lancer `npm run verifier` : build, Vitest, parties simulées, parcours Playwright.
3. Ouvrir les captures de `tests/captures/` et les comparer aux maquettes de `docs/maquettes/`
   (polices, couleurs, débordements, éléments mal placés).
4. Corriger tout ce qui échoue ou cloche, puis recommencer au point 2.
5. Seulement quand tout passe : pull request avec un rapport de test en français
   (testé, trouvé, corrigé, captures).

Détails :
- Parties simulées (`tests/simulation/`) : un joueur automatique joue au moins 500 parties
  (chaque profil). Échec si une partie se bloque, si une des 4 fins est inatteignable, ou si la
  durée sort des repères de `reglages.json` (environ 30 tours ignorant, 51 avec la vérité).
- Playwright (`tests/parcours/`) : Chromium à 1440 × 900, un parcours au clic vers chacune des
  4 fins, avec `?graine=N` (dé prévisible) et `?rapide` (sans animations). Échec sur toute erreur
  console ou image qui ne charge pas. Capture à chaque écran clé.
- Tout bouton porte un attribut `data-test`. Ne jamais désactiver ou affaiblir un test pour le
  faire passer : corrige le jeu, ou demande à Hervé si c'est la règle qui doit changer.
- Un bug signalé par Hervé devient d'abord un test qui échoue, puis on le corrige.
- GitHub Actions lance `npm run verifier` à chaque envoi et sur chaque pull request. La mise en
  ligne sur Netlify (dépôt privé, donc pas GitHub Pages) se fait depuis `main`, seulement si tout
  passe. Si le contrôle échoue, lis le journal et corrige.

## Méthode
- Travaille étape par étape (voir `docs/plan-de-developpement.md`). Une étape = une branche
  et une pull request.
- Commandes : `npm install`, `npm run dev` (jeu en local), `npm test`, `npm run verifier`,
  `npm run build`.
