// Objets, traces humaines et indices. Aucun texte affiché ici.
import type { Donnees, Etat, Trouvaille } from './types';

/** Places libres dans le paquetage. */
export function placesLibres(e: Etat, d: Donnees): number {
  return d.reglages.inventaire.places - e.inventaire.length;
}

/** Trouvailles encore à faire dans la salle actuelle pour une action (en tenant compte du profil). */
export function trouvaillesRestantes(e: Etat, d: Donnees, action: string, salle = e.salle): Trouvaille[] {
  const s = d.salles.find((x) => x.id === salle);
  if (!s) return [];
  return s.trouvailles.filter(
    (t) => t.action === action && !e.trouvees.includes(t.id) && (!t.profil || t.profil === e.profil),
  );
}

/** Ajoute un objet au paquetage s'il reste de la place, sinon le laisse au sol de la salle. */
export function ramasser(e: Etat, d: Donnees, objet: string): Etat {
  if (placesLibres(e, d) > 0) return { ...e, inventaire: [...e.inventaire, objet] };
  return {
    ...e,
    sol: { ...e.sol, [e.salle]: [...(e.sol[e.salle] ?? []), objet] },
    restesAuSol: [...e.restesAuSol, objet],
  };
}

/**
 * Fait les trouvailles d'une action réussie (ou de l'arrivée dans une salle) :
 * objets dans le paquetage, indices notés, traces humaines qui apaisent l'Isolement.
 * Esprit bas : l'indice prévu est remplacé par son faux indice, et la trouvaille reste à refaire.
 */
export function trouver(etat: Etat, d: Donnees, action: string, salle = etat.salle): Etat {
  let e = etat;
  for (const t of trouvaillesRestantes(e, d, action, salle)) {
    if (t.fauxIndice && e.esprit < d.reglages.indices.fauxSous) {
      if (!e.indices.includes(t.fauxIndice)) e = { ...e, indices: [...e.indices, t.fauxIndice] };
      e = { ...e, nouvelles: [...e.nouvelles, t.id] };
      continue;
    }
    e = { ...e, trouvees: [...e.trouvees, t.id], nouvelles: [...e.nouvelles, t.id] };
    for (const o of t.objets ?? []) e = ramasser(e, d, o);
    for (const i of t.indices ?? []) if (!e.indices.includes(i)) e = { ...e, indices: [...e.indices, i] };
    if (t.fauxIndice) e = { ...e, indices: e.indices.filter((i) => i !== t.fauxIndice) };
    if (t.apaise) e = { ...e, isolement: Math.max(0, e.isolement - d.reglages.isolement.trace) };
  }
  return e;
}

/** Les faux indices de la folie s'effacent dès que l'Esprit remonte. */
export function effacerFauxIndices(e: Etat, d: Donnees): Etat {
  if (e.esprit < d.reglages.indices.fauxSous) return e;
  const faux = new Set(d.indices.filter((i) => i.faux).map((i) => i.id));
  if (!e.indices.some((i) => faux.has(i))) return e;
  return { ...e, indices: e.indices.filter((i) => !faux.has(i)) };
}

/** Prendre un objet posé dans la salle (gratuit), s'il reste une place. */
export function prendre(etat: Etat, d: Donnees, objet: string): Etat {
  const sol = etat.sol[etat.salle] ?? [];
  const i = sol.indexOf(objet);
  if (etat.fin || etat.rencontre || i < 0 || placesLibres(etat, d) <= 0) return etat;
  return {
    ...etat,
    inventaire: [...etat.inventaire, objet],
    sol: { ...etat.sol, [etat.salle]: [...sol.slice(0, i), ...sol.slice(i + 1)] },
    restesAuSol: etat.restesAuSol.filter((o) => o !== objet),
  };
}

/** Peut-on laisser cet objet ? (la cocarde ne se laisse pas) */
export function peutLaisser(etat: Etat, d: Donnees, objet: string): boolean {
  return !etat.fin && !etat.rencontre && etat.inventaire.includes(objet) && !d.objets.find((o) => o.id === objet)?.garde;
}

/** Laisser un objet dans la salle actuelle (gratuit) : on pourra revenir le prendre. */
export function laisser(etat: Etat, d: Donnees, objet: string): Etat {
  if (!peutLaisser(etat, d, objet)) return etat;
  const i = etat.inventaire.indexOf(objet);
  return {
    ...etat,
    inventaire: [...etat.inventaire.slice(0, i), ...etat.inventaire.slice(i + 1)],
    sol: { ...etat.sol, [etat.salle]: [...(etat.sol[etat.salle] ?? []), objet] },
  };
}

/** Un objet peut-il être utilisé maintenant ? (huile, réconfort pas encore utilisé) */
export function peutUtiliser(etat: Etat, d: Donnees, objet: string): boolean {
  const o = d.objets.find((x) => x.id === objet);
  if (etat.fin || etat.rencontre || !o || !etat.inventaire.includes(objet)) return false;
  if (o.categorie === 'huile') return true;
  if (o.categorie === 'reconfort') return !etat.utilises.includes(objet);
  return false;
}

/** Apaisement d'un objet réconfortant pour ce profil (atout caché du Chirurgien). */
export function apaisement(etat: Etat, d: Donnees): number {
  const r = d.reglages.reconfort;
  return r.esprit + (etat.profil === 'chirurgien' ? r.bonusChirurgien : 0);
}
