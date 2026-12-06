// Calcul de l'affichage d'une jauge (Esprit ou Torche). Aucun texte ici :
// le mot d'alerte vient des données.

export interface EtatJauge {
  pourcent: number; // 0 à 100, arrondi
  alerte: boolean; // vrai sous le seuil d'alerte
}

export function etatJauge(valeur: number, maximum: number, seuilPourcent: number): EtatJauge {
  const borne = Math.max(0, Math.min(valeur, maximum));
  const pourcent = maximum > 0 ? Math.round((borne / maximum) * 100) : 0;
  return { pourcent, alerte: pourcent < seuilPourcent };
}
