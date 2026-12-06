# Le dédale oublié

Jeu narratif d'enquête et de survie au tour par tour, dans le navigateur (ordinateur uniquement).

- `CLAUDE.md` : les règles que Claude Code suit à chaque séance.
- `docs/` : la bible du jeu (référence), le plan de développement, le détail des énigmes,
  la bible historique, les couleurs (`tokens.json`) et les maquettes des écrans.
- `src/` : le jeu (`donnees/` le contenu, `moteur/` les règles, `ecrans/` l'affichage, `styles/`).
- `tests/` : règles (Vitest), parties simulées, parcours dans le navigateur (Playwright).
- `public/img/` : les images (métiers, objets, planches, carte, carnet).

## Jouer en ligne
À chaque envoi sur `main`, GitHub vérifie tout le jeu puis le met en ligne sur GitHub Pages,
seulement si tout passe. Réglage à faire une fois : dépôt public, puis
**Settings → Pages → Source : GitHub Actions**.

## Lancer le jeu sur son ordinateur
1. Installer Node.js (version 22 ou plus) depuis nodejs.org.
2. Dans le dossier du jeu : `npm install`, puis `npm run dev`.
3. Ouvrir l'adresse affichée (http://localhost:5173).

## Commandes
- `npm run dev` : le jeu en local.
- `npm test` : les règles.
- `npm run verifier` : tout (build, règles, parties simulées, parcours dans le navigateur).
- `npm run styles` : recalcule les couleurs depuis `docs/tokens.json`.

Options d'adresse pour les tests : `?graine=42` (dé prévisible), `?rapide` (sans animations).
