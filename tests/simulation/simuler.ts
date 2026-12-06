// Parties simulées : un joueur automatique joue des parties au hasard (avec graine)
// et vérifie qu'aucune ne se bloque et que les fins prévues à cette étape sont atteignables.
import { donneesDuJeu } from '../../src/moteur/donnees';
import { allerVers, nouvellePartie, voisins } from '../../src/moteur/labyrinthe';
import { creerHasard } from '../../src/moteur/hasard';
import type { Etat } from '../../src/moteur/types';

const d = donneesDuJeu;
const PARTIES = 1000;
const LIMITE_TOURS = 500;
const fins: Record<string, number> = {};
const durees: Record<string, number[]> = {};
const erreurs: string[] = [];

for (let n = 0; n < PARTIES; n++) {
  const hasard = creerHasard(n + 1);
  let e: Etat = nouvellePartie(d);
  let actions = 0;
  while (!e.fin) {
    const possibles = voisins(e.salle, d);
    if (possibles.length === 0) {
      erreurs.push(`Partie ${n + 1} : bloquée dans « ${e.salle} » (aucun passage)`);
      break;
    }
    const choix = possibles[Math.floor(hasard() * possibles.length)];
    const avant = e;
    e = allerVers(e, choix.salle, d);
    if (e === avant || e.tour <= avant.tour) {
      erreurs.push(`Partie ${n + 1} : le choix « ${choix.salle} » ne fait rien`);
      break;
    }
    if (++actions > LIMITE_TOURS) {
      erreurs.push(`Partie ${n + 1} : ne se termine jamais`);
      break;
    }
  }
  if (e.fin) {
    fins[e.fin] = (fins[e.fin] ?? 0) + 1;
    (durees[e.fin] ??= []).push(e.tour);
  }
}

// Fins attendues à l'étape 1 (les deux autres arrivent aux étapes 3 et 5)
for (const attendue of ['abandon', 'sortir-ignorant']) {
  if (!fins[attendue]) erreurs.push(`La fin « ${attendue} » n'est jamais atteinte`);
}
for (const t of durees['abandon'] ?? []) {
  if (t !== d.reglages.torche.departTours) erreurs.push(`Abandon au tour ${t} au lieu de ${d.reglages.torche.departTours}`);
}

const moyenne = (l: number[]) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1);
console.log(`Parties simulées : ${PARTIES}`);
for (const [fin, nb] of Object.entries(fins)) {
  console.log(`  ${fin} : ${nb} parties, ${moyenne(durees[fin])} tours en moyenne`);
}
console.log('  (Durées à comparer aux repères de reglages.json à partir de l’étape 5, quand les énigmes existeront.)');
if (erreurs.length > 0) {
  console.error(`ÉCHEC :\n${[...new Set(erreurs)].slice(0, 20).join('\n')}`);
  process.exit(1);
}
console.log('OK.');
