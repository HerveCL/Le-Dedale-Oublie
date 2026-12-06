import type { Donnees, Etat } from '../moteur/types';
import { actionsPossibles, etatFolie, hallucine, peutEcrire, torcheBasse, valeurCaracteristique, voisins } from '../moteur/labyrinthe';
import { creerPageProfil } from './profil';
import { creerJauge } from './jauge';
import { creerPlanche } from './planche';
import { creerCarte } from './carte';
import { el } from './outils';

export type Rubrique = 'recit' | 'carte' | 'indices' | 'inventaire' | 'profil';

const RUBRIQUES: { id: Rubrique; nom: string }[] = [
  { id: 'recit', nom: 'Récit' },
  { id: 'carte', nom: 'Carte' },
  { id: 'indices', nom: 'Indices' },
  { id: 'inventaire', nom: 'Inventaire' },
  { id: 'profil', nom: 'Profil' },
];

const CHIFFRES_ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export interface Actions {
  allerVers: (salle: string) => void;
  agir: (action: string) => void;
  ecrire: () => void;
  ouvrirRubrique: (rubrique: Rubrique) => void;
}

export function tours(n: number): string {
  return n > 1 ? `${n} tours` : `${n} tour`;
}

export function boutonChoix(numero: number, libelle: string, cout: string, test: string, action: () => void) {
  const bouton = el('button', { class: 'choix', 'data-test': test }, [
    `${CHIFFRES_ROMAINS[numero] ?? numero + 1}. ${libelle} `,
    el('span', { class: 'cout' }, [`· ${cout}`]),
  ]);
  bouton.addEventListener('click', action);
  return bouton;
}

/** Les choix de passage depuis la salle actuelle (numérotés à partir de « depuis »). */
export function choixDePassage(etat: Etat, d: Donnees, actions: Actions, depuis = 0): HTMLElement[] {
  return voisins(etat.salle, d).map((v, j) => {
    const i = depuis + j;
    const salle = d.salles.find((s) => s.id === v.salle);
    const verbe = etat.visitees.includes(v.salle) ? 'Retourner' : 'Aller';
    return boutonChoix(i, `${verbe} ${salle?.aller ?? v.salle}`, tours(v.tours), `aller-${v.salle}`, () =>
      actions.allerVers(v.salle),
    );
  });
}

const NOMS_RESULTATS = { critique: 'Réussite critique', reussite: 'Réussite', echec: 'Échec', grave: 'Échec grave' };

/** Les actions d'enquête de la salle, avec la caractéristique et sa valeur (le risque). */
function choixDAction(etat: Etat, d: Donnees, actions: Actions): HTMLElement[] {
  return actionsPossibles(etat, d).map((id, i) => {
    const a = d.actions.find((x) => x.id === id);
    if (!a) throw new Error(`Action inconnue : ${id}`);
    const carac = d.caracteristiques.find((c) => c.id === a.caracteristique)?.nom ?? a.caracteristique;
    const valeur = valeurCaracteristique(etat, a.caracteristique, d);
    return boutonChoix(i, a.libelle, `${carac} ${valeur} %`, `agir-${id}`, () => actions.agir(id));
  });
}

function blocDernierJet(etat: Etat, d: Donnees, animer: boolean): HTMLElement | null {
  const jet = etat.dernierJet;
  if (!jet) return null;
  const carac = d.caracteristiques.find((c) => c.id === jet.caracteristique)?.nom ?? jet.caracteristique;
  const chiffre = el('span', { class: 'chiffre', 'data-test': 'chiffre-de' }, [String(jet.de)]);
  const resultat = el('strong', { 'data-test': 'resultat-jet' }, [NOMS_RESULTATS[jet.resultat]]);
  const ligne = el('span', {}, [`Dernier jet · ${carac} ${jet.valeur} % · `, resultat]);
  if (animer) {
    // Le chiffre se trace : quelques valeurs défilent avant le résultat.
    ligne.style.visibility = 'hidden';
    let n = 0;
    const minuteur = window.setInterval(() => {
      chiffre.textContent = String(1 + ((jet.de * 37 + n * 53) % 100));
      if (++n >= 8) {
        window.clearInterval(minuteur);
        chiffre.textContent = String(jet.de);
        ligne.style.visibility = 'visible';
      }
    }, 60);
  }
  return el('div', { class: 'pied-page', 'data-test': 'dernier-jet' }, [chiffre, ligne]);
}

function barreDuHaut(etat: Etat, d: Donnees): HTMLElement {
  const r = d.reglages;
  const salle = d.salles.find((s) => s.id === etat.salle);
  const lieu = salle?.strate === 'italie' ? 'Sous la faille' : 'Cryptes de Dendérah';
  return el('header', { class: 'barre' }, [
    el('div', { class: 'barre-titre' }, [
      el('span', { class: 'titre-jeu' }, ['Le Dédale oublié']),
      el('span', { class: 'lieu', 'data-test': 'lieu' }, [`${lieu} · tour ${etat.tour}`]),
    ]),
    el('div', { class: 'jauges', role: 'group', 'aria-label': 'État du lieutenant' }, [
      creerJauge({
        nom: 'Esprit', test: 'jauge-esprit', valeur: etat.esprit, maximum: r.esprit.maximum,
        seuilPourcent: r.seuilAlertePourcent, motAlerte: r.motsAlerte.esprit, largeur: 150,
      }),
      creerJauge({
        nom: 'Torche', test: 'jauge-torche', valeur: etat.torche, maximum: r.torche.departTours,
        seuilPourcent: r.seuilAlertePourcent, motAlerte: r.motsAlerte.torche, largeur: 170,
      }),
    ]),
    el('div', {}, [el('button', { class: 'bouton-nuit', 'data-test': 'options' }, ['Options'])]),
  ]);
}

function pagesRecit(etat: Etat, d: Donnees, actions: Actions, animer: boolean): HTMLElement {
  const salle = d.salles.find((s) => s.id === etat.salle);
  if (!salle) throw new Error(`Salle inconnue : ${etat.salle}`);
  const gauche = el('section', { class: 'page page-gauche', 'data-test': 'page-gauche' }, [
    creerPlanche(salle.legende, salle.image),
  ]);
  const jet = etat.dernierJet;
  if (jet) {
    const texte = d.actions.find((a) => a.id === jet.action)?.textes[jet.resultat];
    if (texte) gauche.append(el('p', { class: 'ecriture note-jet', 'data-test': 'texte-jet' }, [texte]));
  }
  if (etat.aEcrit) gauche.append(el('p', { class: 'ecriture note-jet', 'data-test': 'texte-ecrit' }, [d.textes.ecrire.texte]));
  if (hallucine(etat, d) && !etat.aEcrit) {
    const h = d.textes.hallucinations[etat.tour % d.textes.hallucinations.length];
    gauche.append(el('p', { class: 'ecriture note-hallucination', 'data-test': 'hallucination' }, [h]));
  }
  const choixActions = choixDAction(etat, d, actions);
  if (peutEcrire(etat)) {
    choixActions.push(
      boutonChoix(choixActions.length, d.textes.ecrire.libelle, tours(d.reglages.actions.tours), 'ecrire', actions.ecrire),
    );
  }
  const droite = el('section', { class: 'page page-droite', 'data-test': 'page-droite' }, [
    el('p', { class: 'ecriture petite' }, [salle.lieu]),
    el('h1', { class: 'titre-page', 'data-test': 'titre-salle' }, [salle.titre]),
    el('p', { class: 'ecriture', 'data-test': 'recit' }, [salle.recit]),
    ...(etat.tour === 0 ? [el('p', { class: 'indication regle', 'data-test': 'regle' }, [d.textes.regle])] : []),
    el('div', { class: 'liste-choix' }, [...choixActions, ...choixDePassage(etat, d, actions, choixActions.length)]),
  ]);
  const blocJet = blocDernierJet(etat, d, animer);
  if (blocJet) droite.append(blocJet);
  if (etat.dernierTrajet > 0) {
    droite.append(
      el('div', { class: 'pied-page', 'data-test': 'dernier-trajet' }, [
        el('span', { class: 'chiffre' }, [String(etat.dernierTrajet)]),
        el('span', {}, [`Dernier trajet · ${tours(etat.dernierTrajet)} de marche`]),
      ]),
    );
  }
  return el('div', { class: 'carnet', 'data-test': 'carnet' }, [gauche, droite]);
}

function pageVide(rubrique: Rubrique): HTMLElement {
  const nom = RUBRIQUES.find((r) => r.id === rubrique)?.nom ?? '';
  return el('div', { class: 'carnet', 'data-test': 'carnet' }, [
    el('section', { class: 'page page-gauche' }, [
      el('p', { class: 'rubrique' }, [`Carnet · ${nom.toLowerCase()}`]),
      el('p', { class: 'indication' }, ['Cette page du carnet se remplira à une prochaine étape.']),
    ]),
    el('section', { class: 'page page-droite' }),
  ]);
}

export function afficherEcranPrincipal(
  racine: HTMLElement,
  etat: Etat,
  d: Donnees,
  rubrique: Rubrique,
  actions: Actions,
  animerDe = false,
): void {
  const contenu =
    rubrique === 'recit' ? pagesRecit(etat, d, actions, animerDe)
    : rubrique === 'carte' ? creerCarte(etat, d, actions)
    : rubrique === 'profil' ? creerPageProfil(etat, d)
    : pageVide(rubrique);
  // La lumière de la torche et l'état de folie se voient sur le carnet.
  contenu.style.setProperty('--lumiere', String(Math.max(0, Math.min(1, etat.torche / d.reglages.torche.departTours))));

  const signets = el('nav', { class: 'signets', 'aria-label': 'Sections du carnet' });
  for (const r of RUBRIQUES) {
    const bouton = el('button', { class: r.id === rubrique ? 'signet actif' : 'signet', 'data-test': `signet-${r.id}` }, [
      r.nom,
    ]);
    if (r.id === rubrique) bouton.setAttribute('aria-current', 'page');
    bouton.addEventListener('click', () => actions.ouvrirRubrique(r.id));
    signets.append(bouton);
  }

  racine.replaceChildren(
    el('main', {
      class: `ecran folie-${etatFolie(etat, d)}${torcheBasse(etat, d) ? ' torche-basse' : ''}`,
      'data-test': 'ecran-principal',
      'data-folie': etatFolie(etat, d),
    }, [
      barreDuHaut(etat, d),
      el('div', { class: 'carnet-zone' }, [contenu, signets]),
    ]),
  );
}
