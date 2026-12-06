import type { Donnees, Etat } from '../moteur/types';
import { voisins } from '../moteur/labyrinthe';
import { creerJauge } from './jauge';
import { creerPlanche } from './planche';
import { creerCarte } from './carte';
import { el } from './outils';

export type Rubrique = 'recit' | 'carte' | 'indices' | 'inventaire' | 'profil';

const RUBRIQUES: { id: Rubrique; nom: string }[] = [
  { id: 'recit', nom: 'Récit' },
  { id: 'carte', nom: 'Carte' },
  { id: 'indices', nom: 'Indices' },
  { id: 'inventaire', nom: 'Inventaire' },
  { id: 'profil', nom: 'Profil' },
];

const CHIFFRES_ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export interface Actions {
  allerVers: (salle: string) => void;
  ouvrirRubrique: (rubrique: Rubrique) => void;
}

export function tours(n: number): string {
  return n > 1 ? `${n} tours` : `${n} tour`;
}

export function boutonChoix(numero: number, libelle: string, cout: string, test: string, action: () => void) {
  const bouton = el('button', { class: 'choix', 'data-test': test }, [
    `${CHIFFRES_ROMAINS[numero] ?? numero + 1}. ${libelle} `,
    el('span', { class: 'cout' }, [`· ${cout}`]),
  ]);
  bouton.addEventListener('click', action);
  return bouton;
}

/** Les choix de passage depuis la salle actuelle. */
export function choixDePassage(etat: Etat, d: Donnees, actions: Actions): HTMLElement[] {
  return voisins(etat.salle, d).map((v, i) => {
    const salle = d.salles.find((s) => s.id === v.salle);
    const verbe = etat.visitees.includes(v.salle) ? 'Retourner' : 'Aller';
    return boutonChoix(i, `${verbe} ${salle?.aller ?? v.salle}`, tours(v.tours), `aller-${v.salle}`, () =>
      actions.allerVers(v.salle),
    );
  });
}

function barreDuHaut(etat: Etat, d: Donnees): HTMLElement {
  const r = d.reglages;
  const salle = d.salles.find((s) => s.id === etat.salle);
  const lieu = salle?.strate === 'italie' ? 'Sous la faille' : 'Cryptes de Dendérah';
  return el('header', { class: 'barre' }, [
    el('div', { class: 'barre-titre' }, [
      el('span', { class: 'titre-jeu' }, ['Le Dédale oublié']),
      el('span', { class: 'lieu', 'data-test': 'lieu' }, [`${lieu} · tour ${etat.tour}`]),
    ]),
    el('div', { class: 'jauges', role: 'group', 'aria-label': 'État du lieutenant' }, [
      creerJauge({
        nom: 'Esprit', test: 'jauge-esprit', valeur: r.esprit.depart, maximum: r.esprit.maximum,
        seuilPourcent: r.seuilAlertePourcent, motAlerte: r.motsAlerte.esprit, largeur: 150,
      }),
      creerJauge({
        nom: 'Torche', test: 'jauge-torche', valeur: etat.torche, maximum: r.torche.departTours,
        seuilPourcent: r.seuilAlertePourcent, motAlerte: r.motsAlerte.torche, largeur: 170,
      }),
    ]),
    el('div', {}, [el('button', { class: 'bouton-nuit', 'data-test': 'options' }, ['Options'])]),
  ]);
}

function pagesRecit(etat: Etat, d: Donnees, actions: Actions): HTMLElement {
  const salle = d.salles.find((s) => s.id === etat.salle);
  if (!salle) throw new Error(`Salle inconnue : ${etat.salle}`);
  const gauche = el('section', { class: 'page page-gauche', 'data-test': 'page-gauche' }, [
    creerPlanche(salle.legende, salle.image),
  ]);
  const droite = el('section', { class: 'page page-droite', 'data-test': 'page-droite' }, [
    el('p', { class: 'ecriture petite' }, [salle.lieu]),
    el('h1', { class: 'titre-page', 'data-test': 'titre-salle' }, [salle.titre]),
    el('p', { class: 'ecriture', 'data-test': 'recit' }, [salle.recit]),
    el('div', { class: 'liste-choix' }, choixDePassage(etat, d, actions)),
  ]);
  if (etat.dernierTrajet > 0) {
    droite.append(
      el('div', { class: 'pied-page', 'data-test': 'dernier-trajet' }, [
        el('span', { class: 'chiffre' }, [String(etat.dernierTrajet)]),
        el('span', {}, [`Dernier trajet · ${tours(etat.dernierTrajet)} de marche`]),
      ]),
    );
  }
  return el('div', { class: 'carnet', 'data-test': 'carnet' }, [gauche, droite]);
}

function pageVide(rubrique: Rubrique): HTMLElement {
  const nom = RUBRIQUES.find((r) => r.id === rubrique)?.nom ?? '';
  return el('div', { class: 'carnet', 'data-test': 'carnet' }, [
    el('section', { class: 'page page-gauche' }, [
      el('p', { class: 'rubrique' }, [`Carnet · ${nom.toLowerCase()}`]),
      el('p', { class: 'indication' }, ['Cette page du carnet se remplira à une prochaine étape.']),
    ]),
    el('section', { class: 'page page-droite' }),
  ]);
}

export function afficherEcranPrincipal(
  racine: HTMLElement,
  etat: Etat,
  d: Donnees,
  rubrique: Rubrique,
  actions: Actions,
): void {
  const contenu =
    rubrique === 'recit' ? pagesRecit(etat, d, actions)
    : rubrique === 'carte' ? creerCarte(etat, d, actions)
    : pageVide(rubrique);

  const signets = el('nav', { class: 'signets', 'aria-label': 'Sections du carnet' });
  for (const r of RUBRIQUES) {
    const bouton = el('button', { class: r.id === rubrique ? 'signet actif' : 'signet', 'data-test': `signet-${r.id}` }, [
      r.nom,
    ]);
    if (r.id === rubrique) bouton.setAttribute('aria-current', 'page');
    bouton.addEventListener('click', () => actions.ouvrirRubrique(r.id));
    signets.append(bouton);
  }

  racine.replaceChildren(
    el('main', { class: 'ecran', 'data-test': 'ecran-principal' }, [
      barreDuHaut(etat, d),
      el('div', { class: 'carnet-zone' }, [contenu, signets]),
    ]),
  );
}
