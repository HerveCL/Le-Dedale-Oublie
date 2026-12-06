import sallesJson from '../donnees/salles.json';
import passagesJson from '../donnees/passages.json';
import finsJson from '../donnees/fins.json';
import reglagesJson from '../donnees/reglages.json';
import type { Donnees } from './types';

/** Toutes les données du jeu, telles qu'écrites dans src/donnees/. */
export const donneesDuJeu: Donnees = {
  depart: sallesJson.depart,
  salles: sallesJson.salles as Donnees['salles'],
  passages: passagesJson.passages,
  fins: finsJson.fins,
  reglages: reglagesJson as Donnees['reglages'],
};
