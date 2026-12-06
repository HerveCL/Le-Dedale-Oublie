import type { Donnees } from '../moteur/types';
import { el } from './outils';

/** Écran d'ouverture (asile) : le joueur choisit l'ancien métier du lieutenant. */
export function afficherChoixProfil(racine: HTMLElement, d: Donnees, commencer: (profil: string) => void): void {
  let choisi: string | null = null;
  const nom = (id: string) => d.caracteristiques.find((c) => c.id === id)?.nom ?? id;

  const descendre = el('button', { class: 'bouton-flamme', 'data-test': 'descendre', disabled: '' }, [
    'Descendre dans les cryptes',
  ]);
  descendre.addEventListener('click', () => {
    if (choisi) commencer(choisi);
  });

  const cartes = d.profils.map((p) => {
    const bouton = el('button', { class: 'bouton-profil', 'data-test': `choisir-${p.id}`, 'aria-pressed': 'false' }, [
      'Choisir',
    ]);
    const vignette = el('div', { class: 'profil-vignette' }, [
      el('span', { class: 'profil-planche' }, [p.planche]),
    ]);
    const img = new Image();
    img.onload = () => {
      vignette.style.backgroundImage = `url('${p.image}')`;
    };
    img.src = p.image;
    const carte = el('div', { class: 'carte-profil', 'data-test': `profil-${p.id}` }, [
      vignette,
      el('div', { class: 'profil-corps' }, [
        el('div', { class: 'profil-noms' }, [
          el('span', { class: 'profil-nom' }, [p.nom]),
          el('span', { class: 'profil-sous-titre' }, [p.sousTitre || ' ']),
        ]),
        el('div', { class: 'profil-ligne' }, [el('strong', {}, ['Forts']), ` · ${p.fortsTexte ?? p.forts.map(nom).join(', ')}`]),
        el('div', { class: 'profil-ligne' }, [el('strong', {}, ['Faible']), ` · ${p.faibles.map(nom).join(', ')}`]),
        el('div', { class: 'profil-espace' }),
        bouton,
      ]),
    ]);
    bouton.addEventListener('click', () => {
      choisi = p.id;
      for (const c of racine.querySelectorAll('.carte-profil')) c.classList.remove('choisie');
      for (const b of racine.querySelectorAll<HTMLButtonElement>('.bouton-profil')) {
        b.textContent = 'Choisir';
        b.setAttribute('aria-pressed', 'false');
      }
      carte.classList.add('choisie');
      bouton.textContent = 'Choisi';
      bouton.setAttribute('aria-pressed', 'true');
      descendre.removeAttribute('disabled');
    });
    return carte;
  });

  racine.replaceChildren(
    el('main', { class: 'ecran ecran-profils', 'data-test': 'choix-profil' }, [
      el('div', { class: 'profils-entete' }, [
        el('span', { class: 'profils-surtitre' }, ['Charenton, an XIII · Le lieutenant ne parle plus']),
        el('h1', { class: 'profils-titre' }, ['Qui étiez-vous avant la guerre ?']),
        el('p', { class: 'profils-intro' }, [
          "Votre ancien métier fixe vos forces et votre faiblesse. L'histoire du soldat reste la même.",
        ]),
      ]),
      el('div', { class: 'profils-grille' }, cartes),
      el('div', { class: 'profils-pied' }, [descendre]),
    ]),
  );
}
