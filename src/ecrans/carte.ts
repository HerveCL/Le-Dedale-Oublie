import type { Donnees, Etat } from '../moteur/types';
import { chemin, sallesConnues } from '../moteur/labyrinthe';
import { choixDePassage, tours, type Actions } from './ecranPrincipal';
import { el } from './outils';

const SVG = 'http://www.w3.org/2000/svg';

function svg(balise: string, attributs: Record<string, string | number> = {}, texte?: string): SVGElement {
  const n = document.createElementNS(SVG, balise);
  for (const [k, v] of Object.entries(attributs)) n.setAttribute(k, String(v));
  if (texte !== undefined) n.textContent = texte;
  return n;
}

/**
 * Rubrique Carte : le plan dessiné par le lieutenant. Les salles non visitées sont
 * entièrement voilées ; celles qu'on devine au bout d'un passage portent un « ? ».
 * Toucher une salle visitée y emmène le lieutenant par le plus court chemin.
 */
export function creerCarte(etat: Etat, d: Donnees, actions: Actions): HTMLElement {
  const connues = new Set(sallesConnues(etat, d));
  const visitees = new Set(etat.visitees);

  const dessin = svg('svg', { viewBox: '0 0 1344 756', class: 'carte-calque', role: 'img',
    'aria-label': `Salles relevées : ${etat.visitees.length} sur ${d.salles.length}` });
  const defs = svg('defs');
  const flou = svg('filter', { id: 'brume', x: '-20%', y: '-20%', width: '140%', height: '140%' });
  flou.append(svg('feGaussianBlur', { stdDeviation: 9 }));
  defs.append(flou);
  dessin.append(defs);

  const brume = svg('g', { fill: '#EEE4CC', filter: 'url(#brume)', 'data-test': 'carte-brume' });
  const pleins = svg('g', { fill: '#EEE4CC' });
  const marques = svg('g', { 'font-family': "'EB Garamond', Georgia, serif", 'font-style': 'italic' });
  for (const s of d.salles) {
    if (visitees.has(s.id)) continue;
    const [x, y, w, h] = s.carte.zone;
    // Voile flou large (bords doux) + voile net au centre : rien de la salle ne transparaît.
    brume.append(svg('rect', { x: x - 20, y: y - 20, width: w + 40, height: h + 40, rx: 24, 'data-test': `voile-${s.id}` }));
    pleins.append(svg('rect', { x: x - 4, y: y - 4, width: w + 8, height: h + 8 }));
    if (connues.has(s.id)) {
      marques.append(svg('text', { x: x + w / 2, y: y + h / 2 + 14, 'text-anchor': 'middle', 'font-size': 44,
        fill: '#5C4630', opacity: 0.7 }, '?'));
    }
  }
  dessin.append(brume, pleins, marques);

  const noms = svg('g', { 'font-family': "'EB Garamond', Georgia, serif", 'font-style': 'italic', 'font-size': 26,
    fill: '#4E2A12', stroke: '#F3E9D2', 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke' });
  for (const s of d.salles) {
    if (!visitees.has(s.id)) continue;
    const [ex, ey] = s.carte.etiquette;
    noms.append(svg('text', { x: ex, y: ey, 'text-anchor': 'middle' }, s.nom));
  }
  dessin.append(noms);

  // Zones cliquables des salles visitées (déplacement automatique)
  for (const s of d.salles) {
    if (!visitees.has(s.id) || s.id === etat.salle) continue;
    const trajet = chemin(etat, s.id, d);
    if (!trajet) continue;
    const [x, y, w, h] = s.carte.zone;
    const zone = svg('rect', { x, y, width: w, height: h, class: 'carte-zone', 'data-test': `carte-salle-${s.id}`,
      role: 'button', tabindex: 0, 'aria-label': `Aller ${s.aller} (${tours(trajet.tours)})` });
    const titre = svg('title', {}, `${s.nom} · ${tours(trajet.tours)}`);
    zone.append(titre);
    zone.addEventListener('click', () => actions.allerVers(s.id));
    zone.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter') actions.allerVers(s.id);
    });
    dessin.append(zone);
  }

  const ici = d.salles.find((s) => s.id === etat.salle);
  if (ici) {
    const [x, y, w, h] = ici.carte.zone;
    dessin.append(svg('circle', { cx: x + w / 2 - 40, cy: y + h / 2 - 20, r: 9, fill: '#7A1E14', stroke: '#F3E9D2',
      'stroke-width': 2, 'data-test': 'ma-position' }));
  }

  const image = el('img', { src: 'img/carte-dedale.jpg', alt: 'Plan du temple dessiné par le lieutenant' });
  image.addEventListener('error', () => image.remove());

  return el('div', { class: 'carnet carnet-carte', 'data-test': 'carnet' }, [
    el('div', { class: 'carte-entete' }, [
      el('p', { class: 'rubrique' }, ['Carnet · carte']),
      el('h1', { class: 'titre-page carte-titre' }, ['Les cryptes relevées']),
      el('span', { class: 'carte-legende' }, [
        el('span', { class: 'point-position' }),
        'ma position · zones voilées : pas encore relevées',
      ]),
    ]),
    el('div', { class: 'carte-cadre', 'data-test': 'carte' }, [image, dessin]),
    el('div', { class: 'carte-choix' }, choixDePassage(etat, d, actions)),
  ]);
}
