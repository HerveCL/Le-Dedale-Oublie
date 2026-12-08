import sallesJson from '../donnees/salles.json';
import passagesJson from '../donnees/passages.json';
import finsJson from '../donnees/fins.json';
import reglagesJson from '../donnees/reglages.json';
import profilsJson from '../donnees/profils.json';
import actionsJson from '../donnees/actions.json';
import objetsJson from '../donnees/objets.json';
import indicesJson from '../donnees/indices.json';
import enigmesJson from '../donnees/enigmes.json';
import fichesJson from '../donnees/vrai-ou-invente.json';
import creaturesJson from '../donnees/creatures.json';
import generiqueJson from '../donnees/generique.json';
import recitJson from '../donnees/recit.json';
import type { Donnees } from './types';

/** Toutes les données du jeu, telles qu'écrites dans src/donnees/. */
export const donneesDuJeu: Donnees = {
  depart: sallesJson.depart,
  salles: sallesJson.salles as Donnees['salles'],
  passages: passagesJson.passages,
  fins: finsJson.fins,
  caracteristiques: profilsJson.caracteristiques,
  profils: profilsJson.profils as Donnees['profils'],
  actions: actionsJson.actions as Donnees['actions'],
  objets: objetsJson.objets as Donnees['objets'],
  indices: indicesJson.indices as Donnees['indices'],
  enigmes: enigmesJson.enigmes as Donnees['enigmes'],
  fiches: fichesJson.fiches,
  creatures: creaturesJson.creatures,
  textes: {
    ecrire: actionsJson.ecrire,
    regle: actionsJson.regle,
    hallucinations: actionsJson.hallucinations,
    etatsProfil: actionsJson.etatsProfil,
    generique: generiqueJson,
    recit: recitJson,
  },
  reglages: reglagesJson as Donnees['reglages'],
};
