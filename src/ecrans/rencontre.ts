// Rencontre avec une créature : elle occupe tout le carnet tant qu'il n'a pas réagi.
import type { Donnees, Etat } from '../moteur/types';
import { creatureEnFace, creaturesProches, peutRepousser } from '../moteur/creatures';
import { valeurCaracteristique, voisins } from '../moteur/labyrinthe';
import { el } from './outils';
import { boutonChoix, tours } from './choix';
import { creerPlanche } from './planche';

export interface ActionsRencontre {
  fuir: () => void;
  seCacher: () => void;
  repousser: () => void;
}

/** La page de rencontre : la planche de la créature à gauche, les trois réactions à droite. */
export function creerPageRencontre(etat: Etat, d: Donnees, a: ActionsRencontre): HTMLElement {
  const c = creatureEnFace(etat, d);
  if (!c) throw new Error(`Créature inconnue : ${etat.rencontre}`);
  const r = d.reglages.creatures;
  const salle = d.salles.find((s) => s.id === etat.salle);
  const gauche = el('section', { class: 'page page-gauche', 'data-test': 'page-gauche' }, [
    creerPlanche(c.legende, c.image),
  ]);
  const discretion = valeurCaracteristique(etat, 'discretion', d);
  const nomDiscretion = d.caracteristiques.find((x) => x.id === 'discretion')?.nom ?? 'Discrétion';
  const choix = [
    boutonChoix(0, 'Fuir', tours(r.fuirTours), 'fuir', a.fuir),
    boutonChoix(1, 'Se cacher', `${nomDiscretion} ${discretion} %`, 'se-cacher', a.seCacher),
  ];
  if (peutRepousser(etat)) {
    const libelle = d.objets.find((o) => o.id === 'amulette')?.utiliser ?? "Brandir l'amulette";
    choix.push(boutonChoix(2, libelle, `−${r.repousserEsprit} Esprit`, 'repousser', a.repousser));
  }
  const droite = el('section', { class: 'page page-droite', 'data-test': 'page-rencontre' }, [
    el('p', { class: 'ecriture petite' }, [salle?.lieu ?? '']),
    el('h1', { class: 'titre-page', 'data-test': 'titre-creature' }, [c.nom]),
    el('p', { class: 'ecriture', 'data-test': 'apparition' }, [c.apparition]),
    el('p', { class: 'indication regle' }, ['Il faut réagir avant toute autre chose.']),
    el('div', { class: 'liste-choix' }, choix),
  ]);
  return el('div', { class: 'carnet rencontre', 'data-test': 'carnet-rencontre' }, [gauche, droite]);
}

const NOMS = { critique: 'Réussite critique', reussite: 'Réussite', echec: 'Échec', grave: 'Échec grave' };

/** Ce qui s'est passé à la dernière rencontre, écrit par le lieutenant (page gauche du récit). */
export function texteIssueRencontre(etat: Etat, d: Donnees): HTMLElement[] {
  const issue = etat.derniereRencontre;
  if (!issue) return [];
  const c = d.creatures.find((x) => x.id === issue.creature);
  if (!c) return [];
  const textes = issue.issue === 'souffle' ? [c.atteint, c.souffle] : [c[issue.issue]];
  return textes.map((t) => el('p', { class: 'ecriture note-jet', 'data-test': `rencontre-${issue.issue}` }, [t]));
}

/** Le jet de Discrétion de la dernière rencontre, en pied de page (comme les autres jets). */
export function jetDeRencontre(etat: Etat, d: Donnees): HTMLElement | null {
  const issue = etat.derniereRencontre;
  if (!issue || issue.de === undefined || issue.valeur === undefined) return null;
  const nom = d.caracteristiques.find((x) => x.id === 'discretion')?.nom ?? 'Discrétion';
  const resultat = issue.issue === 'cache' ? (issue.de <= d.reglages.de.critiqueJusqua ? 'critique' : 'reussite')
    : issue.issue === 'souffle' ? 'grave' : 'echec';
  return el('div', { class: 'pied-page', 'data-test': 'jet-rencontre' }, [
    el('span', { class: 'chiffre' }, [String(issue.de)]),
    el('span', {}, [`Se cacher · ${nom} ${issue.valeur} % · `, el('strong', {}, [NOMS[resultat]])]),
  ]);
}

/** Une créature dans une salle voisine : on l'entend avant de la voir. */
export function bruitsProches(etat: Etat, d: Donnees): HTMLElement[] {
  if (etat.rencontre) return [];
  const autour = voisins(etat.salle, d, etat).map((v) => v.salle);
  return creaturesProches(etat, d, autour).map((c) =>
    el('p', { class: 'ecriture note-proche', 'data-test': `proche-${c.id}` }, [c.proche]),
  );
}
