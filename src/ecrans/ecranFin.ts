import type { Donnees, Etat, Fin } from '../moteur/types';
import { variantesFin } from '../moteur/labyrinthe';
import { el } from './outils';

/** Écran « Vrai ou inventé ? » : les fiches historiques, accessibles depuis chaque fin. */
function afficherFiches(racine: HTMLElement, d: Donnees, retour: () => void): void {
  const bouton = el('button', { class: 'bouton-nuit grand', 'data-test': 'retour-fin' }, ['Retour']);
  bouton.addEventListener('click', retour);
  racine.replaceChildren(
    el('main', { class: 'ecran-fin fin-nuit ecran-fiches', 'data-test': 'vrai-ou-invente' }, [
      el('div', { class: 'fiches-bloc' }, [
        el('span', { class: 'fin-surtitre' }, ['Ce que le jeu doit à l\'histoire']),
        el('h1', { class: 'fiches-titre' }, ['Vrai ou inventé ?']),
        el('div', { class: 'fiches-grille' }, d.fiches.map((f) =>
          el('article', { class: 'fiche', 'data-test': `fiche-${f.id}` }, [
            el('h2', { class: 'fiche-titre' }, [f.titre]),
            el('p', { class: 'fiche-verdict' }, [f.verdict]),
            el('p', { class: 'fiche-texte' }, [f.texte]),
          ]))),
        el('div', { class: 'fin-boutons' }, [bouton]),
      ]),
    ]),
  );
}

export function afficherEcranFin(racine: HTMLElement, fin: Fin, etat: Etat, d: Donnees, rejouer: () => void): void {
  const bouton = el('button', { class: 'bouton-nuit grand', 'data-test': 'rejouer' }, ['Rejouer']);
  bouton.addEventListener('click', rejouer);
  const fiches = el('button', { class: 'bouton-nuit grand', 'data-test': 'vrai-ou-invente-ouvrir' }, ['Vrai ou inventé ?']);
  fiches.addEventListener('click', () => afficherFiches(racine, d, () => afficherEcranFin(racine, fin, etat, d, rejouer)));
  const bloc = el('div', { class: 'fin-bloc' }, [
    el('span', { class: 'fin-surtitre' }, [fin.surtitre]),
    el('h1', { class: 'fin-titre', 'data-test': 'titre-fin' }, [fin.titre]),
  ]);
  if (fin.avertissement) bloc.append(el('p', { class: 'fin-avertissement' }, [fin.avertissement]));
  const variantes = variantesFin(etat, fin);
  for (const p of [...fin.paragraphes, ...variantes.flatMap((v) => v.paragraphe ?? [])]) bloc.append(el('p', { class: 'fin-texte' }, [p]));
  const ecriture = variantes.find((v) => v.ecriture)?.ecriture ?? fin.ecriture;
  if (ecriture) {
    bloc.append(el('p', { class: fin.ecritureHallucination ? 'fin-ecriture hallucination' : 'fin-ecriture', 'data-test': 'ecriture-fin' }, [ecriture]));
  }
  bloc.append(el('div', { class: 'fin-boutons' }, [fiches, bouton]));
  racine.replaceChildren(
    el('main', { class: `ecran-fin fin-${fin.ambiance}`, 'data-test': `fin-${fin.id}` }, [bloc]),
  );
}
