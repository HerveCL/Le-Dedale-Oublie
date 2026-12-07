import type { Donnees, Enigme, Etat } from '../moteur/types';
import { caracteristiqueEnigme, coutVision, optionsReflexion, placesFixes, reponseJouable, texteRevelation } from '../moteur/enigmes';
import { valeurCaracteristique } from '../moteur/labyrinthe';
import { boutonChoix, tours } from './choix';
import { creerPlanche } from './planche';
import { el } from './outils';

export interface ActionsEnigme {
  changer: (brouillon: string[]) => void;
  reflechir: (reponse: string[]) => void;
  lancerDe: () => void;
  vision: () => void;
  fermer: () => void;
}

const RANGS = ['premier', 'deuxième', 'troisième'];
const NOMS_RESULTATS = { reussie: 'Réussi', ratee: 'Raté', grave: 'Échec grave', atteint: 'Raté' };

/** La réponse de départ d'une énigme (anneaux au Bélier, places vides…). */
export function brouillonInitial(e: Etat, en: Enigme): string[] {
  if (en.type === 'zodiaque') return [en.signes?.[0]?.id ?? '', '1'];
  if (en.type === 'tambour') return [];
  const fixes = placesFixes(e, en);
  return en.solution.map((s, i) => (fixes.includes(i) ? s : ''));
}

function petitBouton(texte: string, test: string, action: () => void, actif = false): HTMLButtonElement {
  const b = el('button', { class: actif ? 'pion actif' : 'pion', 'data-test': test, 'aria-pressed': String(actif) }, [texte]);
  b.addEventListener('click', action);
  return b;
}

function mecanismeZodiaque(e: Etat, en: Enigme, b: string[], a: ActionsEnigme): HTMLElement {
  const signes = en.signes ?? [];
  const lit = e.profil === 'antiquaire';
  const i = Math.max(0, signes.findIndex((s) => s.id === b[0]));
  const rang = Number(b[1]) || 1;
  const tourner = (pas: number) => a.changer([signes[(i + pas + signes.length) % signes.length].id, b[1]]);
  const cran = (pas: number) => a.changer([b[0], String(((rang - 1 + pas + 3) % 3) + 1)]);
  const signe = signes[i];
  const raye = e.profil === 'agent' && rang === 1 ? ' · rayé' : '';
  return el('div', { class: 'mecanisme' }, [
    el('div', { class: 'anneau' }, [
      el('span', { class: 'anneau-nom' }, ['Anneau des figures']),
      petitBouton('‹', 'anneau-signe-moins', () => tourner(-1)),
      el('span', { class: 'ecriture anneau-valeur', 'data-test': 'valeur-signe' }, [lit ? signe.nom : signe.figure]),
      petitBouton('›', 'anneau-signe-plus', () => tourner(1)),
    ]),
    el('div', { class: 'anneau' }, [
      el('span', { class: 'anneau-nom' }, ['Anneau des crans']),
      petitBouton('‹', 'anneau-cran-moins', () => cran(-1)),
      el('span', { class: 'ecriture anneau-valeur', 'data-test': 'valeur-cran' }, [`${RANGS[rang - 1]} ${lit ? 'décan' : 'cran'}${raye}`]),
      petitBouton('›', 'anneau-cran-plus', () => cran(1)),
    ]),
  ]);
}

function mecanismeFrise(e: Etat, en: Enigme, b: string[], a: ActionsEnigme): HTMLElement {
  const options = optionsReflexion(e, en);
  const fixes = placesFixes(e, en);
  const nom = (id: string) => en.fragments?.find((f) => f.id === id)?.nom ?? id;
  const bloc = el('div', { class: 'mecanisme' });
  (en.scenes ?? []).forEach((scene, i) => {
    const ligne = el('div', { class: 'scene' }, [
      el('p', { class: 'scene-texte' }, [`${['I', 'II', 'III'][i]}. ${scene.texte}${e.profil === 'agent' ? ` ${scene.detail}` : ''}`]),
    ]);
    const places = el('div', { class: 'pions' });
    if (fixes.includes(i)) places.append(el('span', { class: 'ecriture petite' }, [`${nom(en.solution[i])} : déjà placée`]));
    else {
      for (const o of options) {
        places.append(petitBouton(nom(o), `scene-${i}-${o}`, () => a.changer(b.map((x, j) => (j === i ? (x === o ? '' : o) : x))), b[i] === o));
      }
      if (options.length === 0) places.append(el('span', { class: 'indication petite' }, ['Aucun fragment relevé.']));
    }
    ligne.append(places);
    bloc.append(ligne);
  });
  return bloc;
}

function mecanismeRegistre(e: Etat, en: Enigme, b: string[], a: ActionsEnigme): HTMLElement {
  const options = optionsReflexion(e, en);
  const effacee = e.profil === 'agent' ? 'L . . . . .   M . . c a d . . .' : 'L . . . . .   M . . . . . . . .';
  return el('div', { class: 'mecanisme' }, [
    el('p', { class: 'registre-ligne', 'data-test': 'ligne-effacee' }, [effacee]),
    el('div', { class: 'pions colonne' }, (en.noms ?? []).filter((n) => options.includes(n.id)).map((n) =>
      petitBouton(n.nom, `nom-${n.id}`, () => a.changer([n.id]), b[0] === n.id))),
  ]);
}

function mecanismeTambour(e: Etat, en: Enigme, b: string[], a: ActionsEnigme, d: Donnees): HTMLElement {
  const frappes = en.solution.length;
  const restants = d.reglages.enigmes.tambourEssais - (e.essais[en.id] ?? 0);
  const ajouter = (f: string) => b.length < frappes && a.changer([...b, f]);
  return el('div', { class: 'mecanisme' }, [
    el('p', { class: 'registre-ligne', 'data-test': 'sequence' }, [
      Array.from({ length: frappes }, (_, i) => b[i] ?? '…').join(' · '),
    ]),
    el('div', { class: 'pions' }, [
      petitBouton('Coup', 'frappe-coup', () => ajouter('coup')),
      petitBouton('Roulement', 'frappe-roulement', () => ajouter('roulement')),
      petitBouton('Effacer', 'frappe-effacer', () => a.changer([])),
    ]),
    el('p', { class: 'indication petite', 'data-test': 'essais' }, [
      restants > 1 ? `La silhouette approche. Encore ${restants} essais avant qu'elle n'arrive.` : 'La silhouette est tout près. Dernier essai.',
    ]),
  ]);
}

/** Ce que raconte la dernière tentative sur cette énigme. */
function recitTentative(e: Etat, en: Enigme, d: Donnees): HTMLElement[] {
  const t = e.derniereEnigme;
  if (!t || t.enigme !== en.id) return [];
  const lignes: HTMLElement[] = [];
  if (t.voie === 'de' && t.de !== undefined) {
    const carac = d.caracteristiques.find((c) => c.id === t.caracteristique)?.nom ?? t.caracteristique;
    lignes.push(el('p', { class: 'indication', 'data-test': 'jet-enigme' }, [`Dé · ${carac} ${t.valeur} % · ${t.de} · ${NOMS_RESULTATS[t.resultat]}`]));
  }
  if (t.voie === 'vision' && t.resultat === 'reussie') lignes.push(el('p', { class: 'ecriture' }, [en.vision.texte]));
  if (t.resultat === 'reussie') {
    lignes.push(el('p', { class: 'ecriture', 'data-test': 'revelation' }, [texteRevelation(e, en)]));
  } else if (t.resultat === 'atteint') lignes.push(el('p', { class: 'ecriture', 'data-test': 'texte-echec' }, [en.atteint?.texte ?? en.echec.texte]));
  else lignes.push(el('p', { class: 'ecriture', 'data-test': 'texte-echec' }, [en.echec.texte]));
  return lignes;
}

/** Page d'énigme : la scène à gauche, le mécanisme et les trois voies à droite. */
export function creerPageEnigme(e: Etat, en: Enigme, d: Donnees, brouillon: string[], a: ActionsEnigme): HTMLElement {
  const resolue = e.enigmes.includes(en.id);
  const aide = en.aides[e.profil];
  const gauche = el('section', { class: 'page page-gauche page-enigme', 'data-test': 'page-gauche' }, [
    creerPlanche(en.legende, undefined, 250),
    el('p', { class: 'ecriture', 'data-test': 'intro-enigme' }, [en.intro]),
    ...(aide && !resolue ? [el('p', { class: 'ecriture petite', 'data-test': 'aide-enigme' }, [aide])] : []),
  ]);
  const droite = el('section', { class: 'page page-droite page-enigme', 'data-test': 'page-droite' }, [
    el('p', { class: 'rubrique' }, ['Carnet · énigme']),
    el('h1', { class: 'titre-page', 'data-test': 'titre-enigme' }, [en.titre]),
  ]);
  const choix: HTMLElement[] = [];
  if (!resolue && !e.fin) {
    droite.append(
      en.type === 'zodiaque' ? mecanismeZodiaque(e, en, brouillon, a)
      : en.type === 'frise' ? mecanismeFrise(e, en, brouillon, a)
      : en.type === 'registre' ? mecanismeRegistre(e, en, brouillon, a)
      : mecanismeTambour(e, en, brouillon, a, d),
    );
    const n = d.reglages.enigmes.tours;
    if (reponseJouable(e, en, brouillon)) {
      choix.push(boutonChoix(choix.length, 'Proposer cette réponse', tours(n), 'reflechir', () => a.reflechir(brouillon)));
    }
    const carac = caracteristiqueEnigme(e, en);
    const nomCarac = d.caracteristiques.find((c) => c.id === carac)?.nom ?? carac;
    choix.push(boutonChoix(choix.length, 'Lancer le dé', `${nomCarac} ${valeurCaracteristique(e, carac, d)} %`, 'enigme-de', a.lancerDe));
    choix.push(boutonChoix(choix.length, 'Avoir une vision', `−${coutVision(e, en)} Esprit`, 'enigme-vision', a.vision));
  }
  choix.push(boutonChoix(choix.length, 'Revenir au récit', 'aucun tour', 'fermer-enigme', a.fermer));
  droite.append(el('div', { class: 'liste-choix' }, choix));
  const recit = recitTentative(e, en, d);
  if (recit.length) gauche.append(...recit);
  return el('div', { class: 'carnet', 'data-test': 'carnet' }, [gauche, droite]);
}
