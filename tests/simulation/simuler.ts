// Parties simulées : un joueur automatique joue des parties au hasard (avec graine), pour chaque profil,
// et vérifie qu'aucune ne se bloque et que les fins prévues à cette étape sont atteignables.
import { donneesDuJeu } from '../../src/moteur/donnees';
import { actionsPossibles, agir, allerVers, ecrire, nouvellePartie, peutEcrire, utiliser, voisins } from '../../src/moteur/labyrinthe';
import { laisser, peutLaisser, peutUtiliser, placesLibres, prendre } from '../../src/moteur/objets';
import { creerHasard } from '../../src/moteur/hasard';
import type { Etat } from '../../src/moteur/types';

const d = donneesDuJeu;
const PARTIES_PAR_PROFIL = 500;
const LIMITE_ACTIONS = 500;
const erreurs: string[] = [];

for (const profil of d.profils) {
  const fins: Record<string, number> = {};
  const durees: Record<string, number[]> = {};
  const resultats: Record<string, number> = {};
  const indicesTrouves: number[] = [];
  let sousLaFaille = 0;
  for (let n = 0; n < PARTIES_PAR_PROFIL; n++) {
    const hasard = creerHasard(n + 1);
    const deDuJeu = creerHasard(100000 + n);
    let e: Etat = nouvellePartie(d, profil.id);
    let actions = 0;
    while (!e.fin) {
      const choix = [
        ...actionsPossibles(e, d).map((a) => ({ type: 'agir' as const, id: a })),
        ...voisins(e.salle, d, e).map((v) => ({ type: 'aller' as const, id: v.salle })),
        ...(peutEcrire(e) ? [{ type: 'ecrire' as const, id: 'ecrire' }] : []),
        ...[...new Set(e.inventaire)].filter((o) => peutUtiliser(e, d, o)).map((o) => ({ type: 'utiliser' as const, id: o })),
      ];
      // Prendre et laisser ne coûtent pas de tour : le joueur automatique ramasse quand il peut,
      // et fait parfois de la place en laissant un objet.
      const auSol = e.sol[e.salle] ?? [];
      if (auSol.length > 0 && placesLibres(e, d) === 0 && hasard() < 0.5) {
        const lacher = e.inventaire.find((o) => peutLaisser(e, d, o));
        if (lacher) e = laisser(e, d, lacher);
      }
      for (const o of [...(e.sol[e.salle] ?? [])]) e = prendre(e, d, o);
      if (choix.length === 0) {
        erreurs.push(`${profil.id}, partie ${n + 1} : bloquée dans « ${e.salle} »`);
        break;
      }
      const c = choix[Math.floor(hasard() * choix.length)];
      const avant = e;
      e = c.type === 'agir' ? agir(e, c.id, d, deDuJeu)
        : c.type === 'ecrire' ? ecrire(e, d)
        : c.type === 'utiliser' ? utiliser(e, c.id, d)
        : allerVers(e, c.id, d);
      if (e === avant || e.tour <= avant.tour) {
        erreurs.push(`${profil.id}, partie ${n + 1} : le choix « ${c.id} » ne fait rien`);
        break;
      }
      if (e.dernierJet && c.type === 'agir') resultats[e.dernierJet.resultat] = (resultats[e.dernierJet.resultat] ?? 0) + 1;
      if (++actions > LIMITE_ACTIONS) {
        erreurs.push(`${profil.id}, partie ${n + 1} : ne se termine jamais`);
        break;
      }
    }
    if (e.fin) {
      indicesTrouves.push(e.indices.filter((i) => !d.indices.find((x) => x.id === i)?.faux).length);
      if (e.visitees.includes('marais')) sousLaFaille++;
      fins[e.fin] = (fins[e.fin] ?? 0) + 1;
      (durees[e.fin] ??= []).push(e.tour);
    }
  }
  for (const attendue of ['folie', 'abandon', 'sortir-ignorant']) {
    if (!fins[attendue]) erreurs.push(`${profil.id} : la fin « ${attendue} » n'est jamais atteinte`);
  }
  for (const t of [...(durees['abandon'] ?? []), ...(durees['folie'] ?? [])]) {
    const lumiereMax = d.reglages.torche.departTours + 4 * d.reglages.torche.huileTours;
    if (t > lumiereMax) erreurs.push(`${profil.id} : fin au tour ${t}, après la fin de la torche`);
  }
  const moyenne = (l: number[]) => (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1);
  const total = Object.values(resultats).reduce((a, b) => a + b, 0);
  const part = (k: string) => `${Math.round(((resultats[k] ?? 0) / total) * 100)} %`;
  console.log(
    `${profil.nom.padEnd(16)} folie ${fins['folie'] ?? 0} (${moyenne(durees['folie'] ?? [0])} tours) · abandon ${fins['abandon'] ?? 0} (${moyenne(durees['abandon'] ?? [0])} tours) · ` +
      `sortie ${fins['sortir-ignorant'] ?? 0} (${moyenne(durees['sortir-ignorant'] ?? [0])} tours) · ` +
      `indices ${moyenne(indicesTrouves)} (max ${Math.max(...indicesTrouves)}) · sous la faille ${sousLaFaille} · ` +
      `jets : critique ${part('critique')}, réussite ${part('reussite')}, échec ${part('echec')}, grave ${part('grave')}`,
  );
}
console.log(`Parties simulées : ${PARTIES_PAR_PROFIL} par profil, ${PARTIES_PAR_PROFIL * d.profils.length} au total.`);
console.log('(Durées à comparer aux repères de reglages.json à partir de l’étape 5, quand les énigmes existeront.)');
if (erreurs.length > 0) {
  console.error(`ÉCHEC :\n${[...new Set(erreurs)].slice(0, 20).join('\n')}`);
  process.exit(1);
}
console.log('OK.');
