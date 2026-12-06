import reglages from '../donnees/reglages.json';
import { creerJauge } from './jauge';
import { creerPlanche } from './planche';
import { el } from './outils';

const RUBRIQUES = [
  { id: 'recit', nom: 'Récit' },
  { id: 'carte', nom: 'Carte' },
  { id: 'indices', nom: 'Indices' },
  { id: 'inventaire', nom: 'Inventaire' },
  { id: 'profil', nom: 'Profil' },
];

/** Étape 0 : le carnet ouvert, encore vide. Le récit arrive à l'étape 1. */
export function afficherEcranPrincipal(racine: HTMLElement): void {
  const seuil = reglages.seuilAlertePourcent;

  const barre = el('header', { class: 'barre' }, [
    el('div', { class: 'barre-titre' }, [
      el('span', { class: 'titre-jeu' }, ['Le Dédale oublié']),
      el('span', { class: 'lieu', 'data-test': 'lieu' }, ['Cryptes de Dendérah · tour 1']),
    ]),
    el('div', { class: 'jauges', role: 'group', 'aria-label': 'État du lieutenant' }, [
      creerJauge({
        nom: 'Esprit',
        test: 'jauge-esprit',
        valeur: reglages.esprit.depart,
        maximum: reglages.esprit.maximum,
        seuilPourcent: seuil,
        motAlerte: reglages.motsAlerte.esprit,
        largeur: 150,
      }),
      creerJauge({
        nom: 'Torche',
        test: 'jauge-torche',
        valeur: reglages.torche.departTours,
        maximum: reglages.torche.departTours,
        seuilPourcent: seuil,
        motAlerte: reglages.motsAlerte.torche,
        largeur: 170,
      }),
    ]),
    el('div', {}, [el('button', { class: 'bouton-nuit', 'data-test': 'options' }, ['Options'])]),
  ]);

  const pageGauche = el('section', { class: 'page page-gauche', 'data-test': 'page-gauche' }, [
    creerPlanche('Planche à venir'),
  ]);
  const pageDroite = el('section', { class: 'page page-droite', 'data-test': 'page-droite' }, [
    el('p', { class: 'indication' }, ['Le carnet est encore vierge.']),
  ]);
  const carnet = el('div', { class: 'carnet', 'data-test': 'carnet' }, [pageGauche, pageDroite]);

  const signets = el('nav', { class: 'signets', 'aria-label': 'Sections du carnet' });
  for (const rubrique of RUBRIQUES) {
    const bouton = el('button', { class: 'signet', 'data-test': `signet-${rubrique.id}` }, [
      rubrique.nom,
    ]);
    if (rubrique.id === 'recit') bouton.classList.add('actif');
    bouton.addEventListener('click', () => {
      signets.querySelectorAll('.signet').forEach((b) => b.classList.remove('actif'));
      bouton.classList.add('actif');
    });
    signets.append(bouton);
  }

  racine.replaceChildren(
    el('main', { class: 'ecran', 'data-test': 'ecran-principal' }, [
      barre,
      el('div', { class: 'carnet-zone' }, [carnet, signets]),
    ]),
  );
}
