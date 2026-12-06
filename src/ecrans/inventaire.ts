import type { Donnees, Etat, Objet } from '../moteur/types';
import { peutLaisser, peutUtiliser } from '../moteur/objets';
import { boutonChoix, tours } from './choix';
import { creerPlanche } from './planche';
import { el } from './outils';

const NOMBRES = ['Aucune', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix'];

export interface ActionsInventaire {
  choisir: (position: number) => void;
  utiliser: (objet: string) => void;
  laisser: (objet: string) => void;
}

function etiquette(o: Objet, etat: Etat): string {
  return o.categorie === 'reconfort' && etat.utilises.includes(o.id) ? 'souvenir' : o.etiquette;
}

/** Grande image de l'objet choisi, ou cadre vide avec son nom si l'image manque. */
function grandeImage(o: Objet): HTMLElement {
  if (!o.image) return creerPlanche(o.nom, undefined, 240);
  const img = el('img', { class: 'paquetage-image', alt: o.nom, 'data-test': 'image-objet' });
  img.addEventListener('error', () => img.replaceWith(creerPlanche(o.nom, undefined, 240)));
  img.src = o.image;
  return img;
}

/** Rubrique Inventaire (« Paquetage ») : six places à gauche, l'objet choisi et ses usages à droite. */
export function creerPageInventaire(etat: Etat, d: Donnees, choisi: number, actions: ActionsInventaire): HTMLElement {
  const places = d.reglages.inventaire.places;
  const objets = etat.inventaire.map((id) => d.objets.find((o) => o.id === id)).filter((o): o is Objet => Boolean(o));
  const position = Math.min(Math.max(0, choisi), objets.length - 1);

  const grille = el('div', { class: 'paquetage-grille' });
  objets.forEach((o, i) => {
    const vignette = el('span', { class: 'paquetage-vignette', 'aria-hidden': 'true' });
    if (o.image) vignette.style.backgroundImage = `url('${o.image}')`;
    const bouton = el('button', {
      class: `paquetage-case${i === position ? ' choisie' : ''}`,
      'data-test': `objet-${o.id}`,
      'aria-pressed': String(i === position),
    }, [
      vignette,
      el('span', { class: 'paquetage-nom' }, [o.nom]),
      el('span', { class: 'paquetage-etiquette' }, [etiquette(o, etat)]),
    ]);
    bouton.addEventListener('click', () => actions.choisir(i));
    grille.append(bouton);
  });
  for (let i = objets.length; i < places; i++) {
    grille.append(el('div', { class: 'paquetage-libre', 'data-test': 'place-libre' }, ['place libre']));
  }
  const n = objets.length;
  const mot = (k: number) => (NOMBRES[k] ?? String(k));
  const compte = n === 0
    ? `Le paquetage est vide : ${mot(places).toLowerCase()} places.`
    : `${mot(n)} place${n > 1 ? 's' : ''} sur ${mot(places).toLowerCase()}.` +
      (n >= places - 1 ? ' Pour prendre autre chose, il faudra laisser quelque chose.' : '');

  const gauche = el('section', { class: 'page page-gauche paquetage-gauche', 'data-test': 'page-gauche' }, [
    el('p', { class: 'rubrique' }, ['Carnet · inventaire']),
    el('h1', { class: 'titre-page' }, ['Paquetage']),
    grille,
    el('p', { class: 'indication', 'data-test': 'places' }, [compte]),
  ]);

  const droite = el('section', { class: 'page paquetage-droite', 'data-test': 'page-droite' });
  const o = objets[position];
  if (o) {
    const choix: HTMLElement[] = [];
    if (peutUtiliser(etat, d, o.id) && o.utiliser) {
      choix.push(boutonChoix(choix.length, o.utiliser, tours(d.reglages.objets.toursUtiliser), 'utiliser', () => actions.utiliser(o.id)));
    }
    if (peutLaisser(etat, d, o.id)) {
      choix.push(boutonChoix(choix.length, "Laisser l'objet ici", 'aucun tour', 'laisser', () => actions.laisser(o.id)));
    }
    droite.append(
      grandeImage(o),
      el('h2', { class: 'titre-detail', 'data-test': 'titre-objet' }, [o.nom]),
      el('p', { class: 'description' }, [o.description]),
      el('div', { class: 'liste-choix' }, choix),
      el('p', { class: 'ecriture' }, [o.note]),
    );
  } else {
    droite.append(el('p', { class: 'ecriture' }, ['Je n\'ai rien sur moi que ce carnet et ma torche.']));
  }
  return el('div', { class: 'carnet', 'data-test': 'carnet' }, [gauche, droite]);
}
