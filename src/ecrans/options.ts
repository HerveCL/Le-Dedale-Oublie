// Panneau Options, posé sur le carnet : reprendre, revoir le générique, recommencer (pas de sauvegarde en v1).
import { el } from './outils';

export interface ActionsOptions {
  reprendre: () => void;
  generique: () => void;
  nouvellePartie: () => void;
}

export function creerPanneauOptions(a: ActionsOptions): HTMLElement {
  const bouton = (texte: string, test: string, action: () => void, classe = 'bouton-nuit grand') => {
    const b = el('button', { class: classe, 'data-test': test }, [texte]);
    b.addEventListener('click', action);
    return b;
  };
  return el('div', { class: 'options-voile', 'data-test': 'options-panneau', role: 'dialog', 'aria-label': 'Options' }, [
    el('div', { class: 'options-cadre' }, [
      el('h2', { class: 'options-titre' }, ['Options']),
      bouton('Reprendre la partie', 'options-reprendre', a.reprendre, 'bouton-lapis'),
      bouton('Revoir le générique', 'options-generique', a.generique),
      bouton('Nouvelle partie', 'options-nouvelle-partie', a.nouvellePartie),
      el('p', { class: 'options-note' }, ['Une nouvelle partie efface celle-ci : le jeu ne sauvegarde pas.']),
    ]),
  ]);
}
