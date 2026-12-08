// Lit les options de test dans l'adresse de la page : ?graine=42, ?rapide et ?sanscreatures
// (ce dernier sert aux parcours qui testent autre chose que les créatures : elles ont leur propre parcours).

export interface Parametres {
  graine?: number;
  rapide: boolean;
  sansCreatures: boolean;
}

export function lireParametres(recherche: string): Parametres {
  const p = new URLSearchParams(recherche);
  const brute = p.get('graine');
  const graine = brute !== null && /^\d+$/.test(brute) ? Number(brute) : undefined;
  return { graine, rapide: p.has('rapide'), sansCreatures: p.has('sanscreatures') };
}
