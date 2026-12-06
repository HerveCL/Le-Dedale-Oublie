import type { Donnees, Etat } from '../moteur/types';
import { agir, allerVers, ecrire, nouvellePartie } from '../moteur/labyrinthe';
import type { Hasard } from '../moteur/hasard';
import { afficherEcranPrincipal, type Rubrique } from './ecranPrincipal';
import { afficherEcranFin } from './ecranFin';
import { afficherChoixProfil } from './choixProfil';

/** Tient la partie en cours (en mémoire, pas de sauvegarde) et redessine l'écran. */
export function lancerJeu(racine: HTMLElement, d: Donnees, hasard: Hasard, rapide: boolean): void {
  let etat: Etat | null = null;
  let rubrique: Rubrique = 'recit';

  const choisirProfil = () =>
    afficherChoixProfil(racine, d, (profil) => {
      etat = nouvellePartie(d, profil);
      rubrique = 'recit';
      dessiner();
    });

  const dessiner = (animerDe = false) => {
    if (!etat) return choisirProfil();
    if (etat.fin) {
      const fin = d.fins.find((f) => f.id === etat?.fin);
      if (fin) {
        afficherEcranFin(racine, fin, () => {
          etat = null;
          choisirProfil();
        });
        return;
      }
    }
    afficherEcranPrincipal(racine, etat, d, rubrique, {
      allerVers: (salle) => {
        if (!etat) return;
        etat = allerVers(etat, salle, d);
        rubrique = 'recit';
        dessiner();
      },
      agir: (action) => {
        if (!etat) return;
        etat = agir(etat, action, d, hasard);
        dessiner(!rapide);
      },
      ecrire: () => {
        if (!etat) return;
        etat = ecrire(etat, d);
        dessiner();
      },
      ouvrirRubrique: (r) => {
        rubrique = r;
        dessiner();
      },
    }, animerDe);
  };
  dessiner();
}
