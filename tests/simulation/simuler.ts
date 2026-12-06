// Parties simulées : un joueur automatique jouera au moins 500 parties par profil
// dès que le jeu aura des salles et des fins (étape 1 et suivantes).
// À l'étape 0, il n'y a encore rien à jouer : on vérifie seulement que les réglages se lisent.
import reglages from '../../src/donnees/reglages.json';

if (typeof reglages.torche.departTours !== 'number') {
  console.error('Réglages illisibles.');
  process.exit(1);
}
console.log('Parties simulées : rien à jouer à l’étape 0 (aucune salle encore). OK.');
