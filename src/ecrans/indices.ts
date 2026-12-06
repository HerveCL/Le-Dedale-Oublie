import type { Donnees, Etat, Indice } from '../moteur/types';
import { creerPlanche } from './planche';
import { el } from './outils';

/** Illustration d'un indice : la planche collée, ou un cadre vide avec sa légende si l'image manque. */
function illustration(i: Indice): HTMLElement {
  if (!i.image) return creerPlanche(i.legende, undefined, 300);
  const img = el('img', { class: 'notes-planche-image', alt: i.legende });
  const bloc = el('figure', { class: 'notes-planche', 'data-test': 'planche' }, [
    img,
    el('figcaption', { class: 'legende' }, [i.legende]),
  ]);
  img.addEventListener('error', () => bloc.replaceWith(creerPlanche(i.legende, undefined, 300)));
  img.src = i.image;
  return bloc;
}

/**
 * Rubrique Indices (« Notes ») : la liste à gauche, le détail de l'indice choisi à droite.
 * Aucune marque ne distingue les indices clés ; un faux indice s'écrit sur un feuillet taché.
 */
export function creerPageIndices(etat: Etat, d: Donnees, choisi: string | null, choisir: (id: string) => void): HTMLElement {
  const notes = etat.indices
    .map((id) => d.indices.find((i) => i.id === id))
    .filter((i): i is Indice => Boolean(i));
  const actuel = notes.find((i) => i.id === choisi) ?? notes[notes.length - 1];

  const liste = el('div', { class: 'notes-items', 'data-test': 'liste-indices' });
  for (const i of notes) {
    const titre = el('span', { class: 'notes-titre' }, [i.titre]);
    const resume = el('span', { class: 'notes-resume' }, [i.resume]);
    const bouton = el('button', {
      class: `notes-item${i.faux ? ' feuillet' : ''}${i === actuel ? ' choisi' : ''}`,
      'data-test': `indice-${i.id}`,
      'aria-pressed': String(i === actuel),
    }, i.faux
      ? [el('span', { class: 'feuillet-texte' }, [titre, resume]), el('span', { class: 'feuillet-marge' }, [i.marge ?? ''])]
      : [titre, resume]);
    if (i.faux) bouton.style.backgroundImage = "url('img/feuillet-tache.png')";
    bouton.addEventListener('click', () => choisir(i.id));
    liste.append(bouton);
  }

  const gauche = el('section', { class: 'page notes-gauche', 'data-test': 'page-gauche' }, [
    el('p', { class: 'rubrique' }, ['Carnet · indices']),
    el('h1', { class: 'titre-page' }, ['Notes']),
    notes.length > 0 ? liste : el('p', { class: 'ecriture', 'data-test': 'aucun-indice' }, ["Rien encore. Ce que je trouverai, je le noterai ici."]),
  ]);
  const droite = el('section', { class: 'page notes-droite', 'data-test': 'page-droite' });
  if (actuel) {
    droite.append(
      illustration(actuel),
      el('h2', { class: 'titre-detail', 'data-test': 'titre-indice' }, [actuel.titre]),
      el('p', { class: 'description' }, [actuel.description]),
      el('p', { class: 'ecriture' }, [actuel.note]),
    );
  }
  const carnet = el('div', { class: 'carnet carnet-notes', 'data-test': 'carnet' }, [gauche, droite]);
  carnet.style.backgroundImage = "url('img/carnet-ouvert.jpg')";
  return carnet;
}
