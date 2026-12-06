import type { Fin } from '../moteur/types';
import { el } from './outils';

export function afficherEcranFin(racine: HTMLElement, fin: Fin, rejouer: () => void): void {
  const bouton = el('button', { class: 'bouton-nuit grand', 'data-test': 'rejouer' }, ['Rejouer']);
  bouton.addEventListener('click', rejouer);
  const bloc = el('div', { class: 'fin-bloc' }, [
    el('span', { class: 'fin-surtitre' }, [fin.surtitre]),
    el('h1', { class: 'fin-titre', 'data-test': 'titre-fin' }, [fin.titre]),
  ]);
  if (fin.avertissement) bloc.append(el('p', { class: 'fin-avertissement' }, [fin.avertissement]));
  for (const p of fin.paragraphes) bloc.append(el('p', { class: 'fin-texte' }, [p]));
  if (fin.ecriture) {
    bloc.append(el('p', { class: fin.ecritureHallucination ? 'fin-ecriture hallucination' : 'fin-ecriture' }, [fin.ecriture]));
  }
  bloc.append(el('div', { class: 'fin-boutons' }, [bouton]));
  racine.replaceChildren(
    el('main', { class: `ecran-fin fin-${fin.ambiance}`, 'data-test': `fin-${fin.id}` }, [bloc]),
  );
}
