// Rencontres avec les créatures : fuir, se cacher, repousser. Aucun texte affiché ici.
import type { Creature, Donnees, Etat, IssueDeRencontre } from './types';
import { lancerD100, type Hasard } from './hasard';
import { resoudreJet } from './de';
import { nouvelleAction, passerUnTour, perdreEsprit, valeurCaracteristique } from './labyrinthe';
import { effacerFauxIndices } from './objets';
import { positionCreature, verifierRencontre } from './rondes';

export function creatureEnFace(e: Etat, d: Donnees): Creature | undefined {
  return d.creatures.find((c) => c.id === e.rencontre);
}

/** Créatures dans une salle voisine : on les entend avant de les voir. */
export function creaturesProches(e: Etat, d: Donnees, voisines: string[]): Creature[] {
  return d.creatures.filter((c) => voisines.includes(positionCreature(c, e.tour, d)));
}

export function peutRepousser(e: Etat): boolean {
  return Boolean(e.rencontre) && e.inventaire.includes('amulette');
}

/** Fin de rencontre : la créature s'éloigne et ne revient pas avant quelques tours (reglages.creatures.repitTours). */
function finir(e: Etat, d: Donnees, issue: IssueDeRencontre): Etat {
  const f: Etat = {
    ...e,
    rencontre: null,
    derniereRencontre: issue,
    ecartees: { ...e.ecartees, [issue.creature]: e.tour + d.reglages.creatures.repitTours },
  };
  return verifierRencontre(effacerFauxIndices(f, d), d);
}

function passer(e: Etat, d: Donnees, n: number): Etat {
  let f = e;
  for (let i = 0; i < n && !f.fin; i++) f = passerUnTour(f, d);
  return f;
}

/** Fuir : quelques tours de course jusqu'à la salle d'où il venait. Coûte de la torche. */
export function fuir(etat: Etat, d: Donnees): Etat {
  const c = creatureEnFace(etat, d);
  if (!c || etat.fin) return etat;
  const rencontre = etat.rencontre;
  let e: Etat = { ...nouvelleAction(etat), rencontre: null };
  e = passer(e, d, d.reglages.creatures.fuirTours);
  if (e.fin) return { ...e, derniereRencontre: { creature: c.id, issue: 'fuite' } };
  if (etat.precedente && etat.precedente !== etat.salle) e = { ...e, salle: etat.precedente, precedente: etat.salle };
  return finir({ ...e, rencontre }, d, { creature: c.id, issue: 'fuite' });
}

/** Se cacher : jet de Discrétion. Raté, la créature le trouve ; échec grave, son souffle frappe la torche. */
export function seCacher(etat: Etat, d: Donnees, hasard: Hasard): Etat {
  const c = creatureEnFace(etat, d);
  if (!c || etat.fin) return etat;
  const r = d.reglages.creatures;
  let e: Etat = passer({ ...nouvelleAction(etat) }, d, 1);
  const valeur = valeurCaracteristique(etat, 'discretion', d);
  const de = lancerD100(hasard);
  const res = resoudreJet(valeur, de, d.reglages);
  if (e.fin) return e;
  if (res === 'critique' || res === 'reussite') return finir(e, d, { creature: c.id, issue: 'cache', de, valeur });
  if (res === 'grave') e = { ...e, torche: Math.max(0, e.torche - r.souffleTorche) };
  e = perdreEsprit(e, r.atteintEsprit);
  if (e.fin) return { ...e, derniereRencontre: { creature: c.id, issue: res === 'grave' ? 'souffle' : 'atteint', de, valeur } };
  return finir(e, d, { creature: c.id, issue: res === 'grave' ? 'souffle' : 'atteint', de, valeur });
}

/** Repousser avec l'amulette : réussit toujours, mais l'occulte abîme un peu l'Esprit. */
export function repousser(etat: Etat, d: Donnees): Etat {
  const c = creatureEnFace(etat, d);
  if (!c || etat.fin || !peutRepousser(etat)) return etat;
  let e: Etat = passer({ ...nouvelleAction(etat) }, d, 1);
  if (e.fin) return e;
  e = perdreEsprit(e, d.reglages.creatures.repousserEsprit);
  if (e.fin) return { ...e, derniereRencontre: { creature: c.id, issue: 'repousse' } };
  return finir(e, d, { creature: c.id, issue: 'repousse' });
}
