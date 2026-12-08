// Aides de lecture (piste A) : objectif, page « Ce que je sais », faille visible, sortie sans la vérité.
// Aucun texte écrit ici : tout vient des données.
import type { Donnees, Etat, Indice, Passage } from './types';
import { aLaVerite, passageOuvert } from './labyrinthe';

/** L'objectif écrit en haut du carnet : le dernier de la liste dont l'indice est connu. */
export function objectifActuel(e: Etat, d: Donnees): string {
  let texte = d.textes.recit.objectifs[0]?.texte ?? '';
  for (const o of d.textes.recit.objectifs) if (o.apres === null || e.indices.includes(o.apres)) texte = o.texte;
  return texte;
}

/** Les déductions du lieutenant, dans l'ordre où il a trouvé les indices. */
export function deductions(e: Etat, d: Donnees): Indice[] {
  return e.indices.map((id) => d.indices.find((i) => i.id === id)).filter((i): i is Indice => Boolean(i?.deduction));
}

/** Les passages encore fermés de la salle dont on voit quelque chose (la faille). */
export function passagesFermesVisibles(e: Etat, d: Donnees): Passage[] {
  return d.passages.filter((p) => p.entre.includes(e.salle) && p.texteFerme && !passageOuvert(p, d, e));
}

/** Aller là ferait-il sortir sans la vérité ? Le jeu demande alors confirmation. */
export function sortieSansVerite(e: Etat, d: Donnees, salle: string): boolean {
  return d.salles.find((s) => s.id === salle)?.sortie === true && !aLaVerite(e, d);
}
