// Générique d'ouverture : la flamme s'allume, le titre, puis le contexte ligne à ligne (maquette Generique.html).
import type { Donnees } from '../moteur/types';
import { el } from './outils';

export function afficherGenerique(racine: HTMLElement, d: Donnees, suite: () => void): void {
  const g = d.textes.generique;
  const passer = el('button', { class: 'bouton-nuit generique-passer', 'data-test': 'passer-generique' }, [g.passer]);
  const entrer = el('button', { class: 'bouton-lapis generique-entrer', 'data-test': 'entrer' }, [g.entrer]);
  passer.addEventListener('click', suite);
  entrer.addEventListener('click', suite);
  racine.replaceChildren(
    el('main', { class: 'generique', 'data-test': 'generique' }, [
      el('div', { class: 'generique-lueur', 'aria-hidden': 'true' }, [el('div', { class: 'generique-flamme' })]),
      el('div', { class: 'generique-haut' }, [passer]),
      el('div', { class: 'generique-titres' }, [
        el('h1', { class: 'generique-titre' }, [g.titre]),
        el('p', { class: 'generique-sous-titre' }, [g.sousTitre]),
      ]),
      el('div', { class: 'generique-texte' }, [
        el('p', { class: 'generique-lieu ligne-0' }, [g.lieu]),
        ...g.lignes.map((l, i) => el('p', { class: `generique-ligne ligne-${i + 1}` }, [l])),
        el('p', { class: `generique-ecriture ligne-${g.lignes.length + 1}` }, [g.ecriture]),
        entrer,
      ]),
    ]),
  );
}
