import type { Donnees, Etat } from '../moteur/types';
import { agir, allerVers, ecrire, nouvellePartie, utiliser } from '../moteur/labyrinthe';
import { laisser, prendre } from '../moteur/objets';
import { tenterDe, tenterReflexion, tenterVision } from '../moteur/enigmes';
import { fuir, repousser, seCacher } from '../moteur/creatures';
import { brouillonInitial } from './enigme';
import type { Hasard } from '../moteur/hasard';
import { afficherEcranPrincipal, type Rubrique, type Selection } from './ecranPrincipal';
import { afficherEcranFin } from './ecranFin';
import { afficherChoixProfil } from './choixProfil';
import { afficherGenerique } from './generique';
import { creerPanneauOptions } from './options';

/** Tient la partie en cours (en mémoire, pas de sauvegarde) et redessine l'écran. */
export function lancerJeu(racine: HTMLElement, d: Donnees, hasard: Hasard, rapide: boolean): void {
  let etat: Etat | null = null;
  let rubrique: Rubrique = 'recit';
  let selection: Selection = { indice: null, objet: 0, enigme: null, brouillon: [] };
  let optionsOuvertes = false;

  const choisirProfil = () =>
    afficherChoixProfil(racine, d, (profil) => {
      etat = nouvellePartie(d, profil);
      rubrique = 'recit';
      selection = { indice: null, objet: 0, enigme: null, brouillon: [] };
      dessiner();
    });

  const dessiner = (animerDe = false) => {
    if (!etat) return choisirProfil();
    if (etat.fin) {
      const fin = d.fins.find((f) => f.id === etat?.fin);
      if (fin) {
        afficherEcranFin(racine, fin, etat, d, () => {
          etat = null;
          choisirProfil();
        });
        return;
      }
    }
    if (etat.rencontre) {
      // La créature surgit : on revient au récit, l'énigme ouverte se referme.
      rubrique = 'recit';
      selection.enigme = null;
    }
    afficherEcranPrincipal(racine, etat, d, rubrique, {
      allerVers: (salle) => {
        if (!etat) return;
        etat = allerVers(etat, salle, d);
        selection.sortie = null;
        rubrique = 'recit';
        selection.enigme = null;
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
        selection.enigme = null;
        selection.sortie = null;
        if (r === 'indices') selection.indice = null; // le plus récent d'abord
        dessiner();
      },
      prendre: (objet) => {
        if (!etat) return;
        etat = prendre(etat, d, objet);
        dessiner();
      },
      utiliser: (objet) => {
        if (!etat) return;
        etat = utiliser(etat, objet, d);
        rubrique = 'recit';
        dessiner();
      },
      laisser: (objet) => {
        if (!etat) return;
        etat = laisser(etat, d, objet);
        dessiner();
      },
      choisirIndice: (id) => {
        selection.indice = id;
        dessiner();
      },
      choisirObjet: (position) => {
        selection.objet = position;
        dessiner();
      },
      ouvrirEnigme: (id) => {
        const en = d.enigmes.find((x) => x.id === id);
        if (!etat || !en) return;
        selection.enigme = id;
        selection.brouillon = brouillonInitial(etat, en);
        dessiner();
      },
      demanderSortie: (salle) => {
        selection.sortie = salle;
        dessiner();
      },
      ouvrirOptions: () => {
        optionsOuvertes = true;
        dessiner();
      },
      rencontre: {
        fuir: () => {
          if (!etat) return;
          etat = fuir(etat, d);
          dessiner();
        },
        seCacher: () => {
          if (!etat) return;
          etat = seCacher(etat, d, hasard);
          dessiner();
        },
        repousser: () => {
          if (!etat) return;
          etat = repousser(etat, d);
          dessiner();
        },
      },
      enigme: {
        changer: (brouillon) => {
          selection.brouillon = brouillon;
          dessiner();
        },
        reflechir: (reponse) => {
          if (!etat || !selection.enigme) return;
          etat = tenterReflexion(etat, selection.enigme, reponse, d);
          const en = d.enigmes.find((x) => x.id === selection.enigme);
          if (en?.type === 'tambour') selection.brouillon = [];
          dessiner();
        },
        lancerDe: () => {
          if (!etat || !selection.enigme) return;
          etat = tenterDe(etat, selection.enigme, d, hasard);
          dessiner();
        },
        vision: () => {
          if (!etat || !selection.enigme) return;
          etat = tenterVision(etat, selection.enigme, d);
          dessiner();
        },
        fermer: () => {
          selection.enigme = null;
          rubrique = 'recit';
          dessiner();
        },
      },
    }, animerDe, selection);
    if (optionsOuvertes) {
      racine.append(creerPanneauOptions({
        reprendre: () => {
          optionsOuvertes = false;
          dessiner();
        },
        generique: () => {
          optionsOuvertes = false;
          afficherGenerique(racine, d, () => dessiner());
        },
        nouvellePartie: () => {
          optionsOuvertes = false;
          etat = null;
          choisirProfil();
        },
      }));
    }
  };
  // Le générique s'affiche à l'ouverture ; « Rejouer » ramène directement au choix du profil.
  afficherGenerique(racine, d, () => dessiner());
}
