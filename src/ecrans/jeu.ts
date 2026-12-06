import type { Donnees, Etat } from '../moteur/types';
import { allerVers, nouvellePartie } from '../moteur/labyrinthe';
import { afficherEcranPrincipal, type Rubrique } from './ecranPrincipal';
import { afficherEcranFin } from './ecranFin';

/** Tient la partie en cours (en mémoire, pas de sauvegarde) et redessine l'écran. */
export function lancerJeu(racine: HTMLElement, d: Donnees): void {
  let etat: Etat = nouvellePartie(d);
  let rubrique: Rubrique = 'recit';

  const dessiner = () => {
    if (etat.fin) {
      const fin = d.fins.find((f) => f.id === etat.fin);
      if (fin) {
        afficherEcranFin(racine, fin, () => {
          etat = nouvellePartie(d);
          rubrique = 'recit';
          dessiner();
        });
        return;
      }
    }
    afficherEcranPrincipal(racine, etat, d, rubrique, {
      allerVers: (salle) => {
        etat = allerVers(etat, salle, d);
        rubrique = 'recit';
        dessiner();
      },
      ouvrirRubrique: (r) => {
        rubrique = r;
        dessiner();
      },
    });
  };
  dessiner();
}
