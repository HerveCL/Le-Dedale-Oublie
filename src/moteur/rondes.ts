// Où sont les créatures ? Leur ronde ne dépend que du temps. Aucun texte affiché ici.
import type { Creature, Donnees, Etat } from './types';

/** Numéro du pas de la ronde à ce tour (un pas tous les reglages.creatures.pasTous tours). */
export function pasDeRonde(tour: number, d: Donnees): number {
  return Math.floor(tour / d.reglages.creatures.pasTous);
}

export function positionCreature(c: Creature, tour: number, d: Donnees): string {
  return c.ronde[pasDeRonde(tour, d) % c.ronde.length];
}

/** La créature qui se tient dans la salle du lieutenant, sauf si elle a été écartée il y a peu. */
export function creatureIci(e: Etat, d: Donnees): Creature | undefined {
  return d.creatures.find((c) => positionCreature(c, e.tour, d) === e.salle && e.tour >= (e.ecartees[c.id] ?? 0));
}

/** Une créature se trouve-t-elle face à lui ? Alors la rencontre commence. */
export function verifierRencontre(e: Etat, d: Donnees): Etat {
  if (e.fin || e.rencontre) return e;
  const c = creatureIci(e, d);
  return c ? { ...e, rencontre: c.id } : e;
}
