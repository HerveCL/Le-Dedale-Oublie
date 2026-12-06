// Lit les options de test dans l'adresse de la page : ?graine=42 et ?rapide.

export interface Parametres {
  graine?: number;
  rapide: boolean;
}

export function lireParametres(recherche: string): Parametres {
  const p = new URLSearchParams(recherche);
  const brute = p.get('graine');
  const graine = brute !== null && /^\d+$/.test(brute) ? Number(brute) : undefined;
  return { graine, rapide: p.has('rapide') };
}
