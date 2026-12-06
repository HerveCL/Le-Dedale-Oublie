// Le dé de 100 : réussite si le résultat est inférieur ou égal à la caractéristique.
import type { Reglages, Resultat } from './types';

export function resoudreJet(valeur: number, de: number, reglages: Reglages): Resultat {
  if (de <= reglages.de.critiqueJusqua && de <= valeur) return 'critique';
  if (de >= reglages.de.echecGraveDes && de > valeur) return 'grave';
  return de <= valeur ? 'reussite' : 'echec';
}
