// Rubrique « Ce que je sais » (piste A) : le fil de l'enquête, écrit par le lieutenant.
import type { Donnees, Etat } from '../moteur/types';
import { deductions, objectifActuel } from '../moteur/recit';
import { el } from './outils';

export function creerPageSavoir(etat: Etat, d: Donnees): HTMLElement {
  const r = d.textes.recit.ceQueJeSais;
  const liste = deductions(etat, d);
  const gauche = el('section', { class: 'page page-gauche', 'data-test': 'page-savoir' }, [
    el('p', { class: 'rubrique' }, ['Carnet · fil de l\'enquête']),
    el('h1', { class: 'titre-page' }, [r.titre]),
    ...(liste.length
      ? liste.map((i) => el('p', { class: 'ecriture deduction', 'data-test': `deduction-${i.id}` }, [i.deduction ?? '']))
      : [el('p', { class: 'ecriture deduction', 'data-test': 'savoir-vide' }, [r.vide])]),
  ]);
  const droite = el('section', { class: 'page page-droite' }, [
    el('p', { class: 'rubrique' }, ['Ce que je cherche']),
    el('p', { class: 'ecriture objectif-carnet', 'data-test': 'objectif-carnet' }, [objectifActuel(etat, d)]),
  ]);
  return el('div', { class: 'carnet', 'data-test': 'carnet-savoir' }, [gauche, droite]);
}
