import type { Donnees, Etat } from '../moteur/types';
import { creerPlanche } from './planche';
import { etatFolie } from '../moteur/labyrinthe';
import { el } from './outils';

/** Rubrique Profil : le métier et les six caractéristiques (jamais l'atout). */
export function creerPageProfil(etat: Etat, d: Donnees): HTMLElement {
  const p = d.profils.find((x) => x.id === etat.profil);
  if (!p) throw new Error(`Profil inconnu : ${etat.profil}`);
  const lignes = Object.entries(p.valeurs)
    .sort((a, b) => b[1] - a[1])
    .map(([id, valeur]) => {
      const nom = d.caracteristiques.find((c) => c.id === id)?.nom ?? id;
      const marque = p.forts.includes(id) ? ' ✶' : p.faibles.includes(id) ? ' ▾' : '';
      return el('div', { class: 'carac', 'data-test': `carac-${id}` }, [
        el('span', { class: 'ecriture' }, [nom + marque]),
        el('div', { class: 'carac-barre' }, [el('div', { class: 'carac-remplissage', style: `width:${valeur}%` })]),
        el('span', { class: 'ecriture carac-valeur' }, [`${valeur} %`]),
      ]);
    });
  return el('div', { class: 'carnet', 'data-test': 'carnet' }, [
    el('section', { class: 'page page-gauche page-profil' }, [
      creerPlanche("Pl. II – Lieutenant d'infanterie, armée d'Orient.", undefined, 330),
      el('p', { class: 'ecriture', 'data-test': 'note-profil' }, [p.note]),
    ]),
    el('section', { class: 'page page-droite page-profil' }, [
      el('p', { class: 'rubrique' }, ['Carnet · profil']),
      el('h1', { class: 'titre-page', 'data-test': 'nom-profil' }, [p.nom]),
      el('p', { class: 'ecriture petite', 'data-test': 'etat-profil' }, [[p.sousTitre, d.textes.etatsProfil[etatFolie(etat, d)]].filter(Boolean).join(' · ')]),
      el('div', { class: 'caracs' }, lignes),
      el('p', { class: 'ecriture petite' }, ['✶ ce que je fais bien · ▾ ce que je fais mal']),
    ]),
  ]);
}
