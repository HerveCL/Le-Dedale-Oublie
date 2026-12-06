// Générateur de hasard. Avec une graine, la suite de nombres est toujours la même :
// les tests et les parcours automatiques rejouent exactement la même partie.

export type Hasard = () => number; // nombre entre 0 (inclus) et 1 (exclu)

export function creerHasard(graine?: number): Hasard {
  if (graine === undefined) return Math.random;
  let etat = graine >>> 0;
  // Algorithme « mulberry32 » : simple, rapide, suffisant pour un jeu.
  return () => {
    etat = (etat + 0x6d2b79f5) >>> 0;
    let t = etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lance un dé de 100 : résultat entre 1 et 100. */
export function lancerD100(hasard: Hasard): number {
  return Math.floor(hasard() * 100) + 1;
}
