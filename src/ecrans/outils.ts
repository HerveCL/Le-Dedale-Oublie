/** Petites aides d'affichage, sans aucune règle de jeu. */
export function el<K extends keyof HTMLElementTagNameMap>(
  balise: K,
  attributs: Record<string, string> = {},
  enfants: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const noeud = document.createElement(balise);
  for (const [nom, valeur] of Object.entries(attributs)) {
    if (nom === 'class') noeud.className = valeur;
    else noeud.setAttribute(nom, valeur);
  }
  for (const enfant of enfants) noeud.append(enfant);
  return noeud;
}
