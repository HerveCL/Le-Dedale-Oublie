import type { Donnees, Etat } from '../moteur/types';
import { actionsPossibles, etatFolie, hallucine, peutEcrire, torcheBasse, valeurCaracteristique, voisins } from '../moteur/labyrinthe';
import { creerPageProfil } from './profil';
import { creerJauge } from './jauge';
import { creerPlanche } from './planche';
import { creerCarte } from './carte';
import { el } from './outils';
import { boutonChoix, tours } from './choix';
import { creerPageIndices } from './indices';
import { creerPageInventaire } from './inventaire';
import { placesLibres } from '../moteur/objets';
import { enigmeDeLaSalle } from '../moteur/enigmes';
import { objectifActuel, passagesFermesVisibles, sortieSansVerite } from '../moteur/recit';
import { creerPageSavoir } from './savoir';
import { creerPageEnigme, type ActionsEnigme } from './enigme';
import { bruitsProches, creerPageRencontre, jetDeRencontre, texteIssueRencontre, type ActionsRencontre } from './rencontre';

export type Rubrique = 'recit' | 'carte' | 'indices' | 'savoir' | 'inventaire' | 'profil';

const RUBRIQUES: { id: Rubrique; nom: string }[] = [
  { id: 'recit', nom: 'Récit' },
  { id: 'carte', nom: 'Carte' },
  { id: 'indices', nom: 'Indices' },
  { id: 'savoir', nom: 'Ce que je sais' },
  { id: 'inventaire', nom: 'Inventaire' },
  { id: 'profil', nom: 'Profil' },
];


export interface Actions {
  allerVers: (salle: string) => void;
  agir: (action: string) => void;
  ecrire: () => void;
  ouvrirRubrique: (rubrique: Rubrique) => void;
  prendre: (objet: string) => void;
  utiliser: (objet: string) => void;
  laisser: (objet: string) => void;
  choisirIndice: (id: string) => void;
  choisirObjet: (position: number) => void;
  ouvrirEnigme: (id: string) => void;
  enigme: ActionsEnigme;
  rencontre: ActionsRencontre;
  ouvrirOptions: () => void;
  demanderSortie: (salle: string | null) => void; // sortir sans la vérité : le jeu demande confirmation
}

/** Ce que l'interface retient entre deux dessins : l'indice et l'objet regardés. */
export interface Selection {
  indice: string | null;
  objet: number;
  enigme: string | null; // énigme ouverte (page d'énigme à la place de la rubrique)
  brouillon: string[]; // réponse en cours de construction
  sortie?: string | null; // sortie sans la vérité en attente de confirmation
}

function liste(noms: string[]): string {
  return noms.length < 2 ? noms.join('') : `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`;
}

export { boutonChoix, tours };

/** Les choix de passage depuis la salle actuelle (numérotés à partir de « depuis »). */
export function choixDePassage(etat: Etat, d: Donnees, actions: Actions, depuis = 0): HTMLElement[] {
  return voisins(etat.salle, d, etat).map((v, j) => {
    const i = depuis + j;
    const salle = d.salles.find((s) => s.id === v.salle);
    const verbe = etat.visitees.includes(v.salle) ? 'Retourner' : 'Aller';
    return boutonChoix(i, `${verbe} ${salle?.aller ?? v.salle}`, tours(v.tours), `aller-${v.salle}`, () =>
      sortieSansVerite(etat, d, v.salle) ? actions.demanderSortie(v.salle) : actions.allerVers(v.salle),
    );
  });
}

const NOMS_RESULTATS = { critique: 'Réussite critique', reussite: 'Réussite', echec: 'Échec', grave: 'Échec grave' };

/** Les actions d'enquête de la salle, avec la caractéristique et sa valeur (le risque). */
function choixDAction(etat: Etat, d: Donnees, actions: Actions, depuis = 0): HTMLElement[] {
  return actionsPossibles(etat, d).map((id, j) => {
    const i = depuis + j;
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

function boutonOptions(ouvrir: () => void): HTMLElement {
  const b = el('button', { class: 'bouton-nuit', 'data-test': 'options' }, ['Options']);
  b.addEventListener('click', ouvrir);
  return b;
}

function barreDuHaut(etat: Etat, d: Donnees, ouvrirOptions: () => void): HTMLElement {
  const r = d.reglages;
  const salle = d.salles.find((s) => s.id === etat.salle);
  // « Arcole » n'apparaît qu'avec l'indice du pont (V4).
  const lieu = salle?.strate === 'italie' ? (etat.indices.includes('pont') ? 'Arcole' : 'Sous la faille') : 'Cryptes de Dendérah';
  return el('header', { class: 'barre' }, [
    el('div', { class: 'barre-titre' }, [
      el('span', { class: 'titre-jeu' }, ['Le Dédale oublié']),
      el('div', { class: 'barre-lieux' }, [
        el('span', { class: 'lieu', 'data-test': 'lieu' }, [`${lieu} · tour ${etat.tour}`]),
        el('span', { class: 'objectif', 'data-test': 'objectif' }, [
          el('span', { class: 'objectif-nom' }, ['Objectif']), ` · ${objectifActuel(etat, d)}`,
        ]),
      ]),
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
    el('div', {}, [boutonOptions(ouvrirOptions)]),
  ]);
}

/** Avant de sortir sans la vérité, le lieutenant hésite : le joueur confirme ou reste. */
function avertissementSortie(d: Donnees, salle: string, actions: Actions): HTMLElement {
  const t = d.textes.recit.sortieSansVerite;
  return el('div', { class: 'avertissement-sortie', 'data-test': 'avertissement-sortie' }, [
    el('p', { class: 'ecriture' }, [t.texte]),
    el('div', { class: 'liste-choix' }, [
      boutonChoix(0, t.confirmer, t.cout, 'confirmer-sortie', () => actions.allerVers(salle)),
      boutonChoix(1, t.rester, 'aucun tour', 'rester', () => actions.demanderSortie(null)),
    ]),
  ]);
}

function pagesRecit(etat: Etat, d: Donnees, actions: Actions, animer: boolean, sortie: string | null = null): HTMLElement {
  const salle = d.salles.find((s) => s.id === etat.salle);
  if (!salle) throw new Error(`Salle inconnue : ${etat.salle}`);
  const gauche = el('section', { class: 'page page-gauche', 'data-test': 'page-gauche' }, [
    creerPlanche(salle.legende, salle.image),
  ]);
  const jet = etat.dernierJet;
  const nouvelles = etat.nouvelles
    .map((id) => salle.trouvailles.find((t) => t.id === id))
    .filter((t) => t !== undefined);
  if (jet && (nouvelles.length === 0 || jet.resultat === 'echec' || jet.resultat === 'grave')) {
    const texte = d.actions.find((a) => a.id === jet.action)?.textes[jet.resultat];
    if (texte) gauche.append(el('p', { class: 'ecriture note-jet', 'data-test': 'texte-jet' }, [texte]));
  }
  for (const t of nouvelles) gauche.append(el('p', { class: 'ecriture note-jet', 'data-test': 'texte-trouvaille' }, [t.texte]));
  const nomObjet = (id: string) => d.objets.find((o) => o.id === id)?.nom ?? id;
  const notes = etat.indices.filter((i) => nouvelles.some((t) => t.indices?.includes(i) || t.fauxIndice === i));
  const pris = nouvelles.flatMap((t) => (etat.trouvees.includes(t.id) ? t.objets ?? [] : []));
  const gardes = [...pris];
  for (const o of etat.restesAuSol) if (gardes.includes(o)) gardes.splice(gardes.indexOf(o), 1);
  const lignes: string[] = [];
  if (notes.length) lignes.push(`Noté dans le carnet : ${liste(notes.map((i) => d.indices.find((x) => x.id === i)?.titre ?? i))}.`);
  if (gardes.length) lignes.push(`Dans le paquetage : ${liste(gardes.map(nomObjet))}.`);
  if (etat.restesAuSol.length) lignes.push(`Paquetage plein : ${liste(etat.restesAuSol.map(nomObjet))} reste ici.`);
  if (lignes.length) gauche.append(el('p', { class: 'indication trouvailles', 'data-test': 'trouvailles' }, [lignes.join(' ')]));
  const utilise = d.objets.find((o) => o.id === etat.objetUtilise);
  if (utilise?.texteUtilise) gauche.append(el('p', { class: 'ecriture note-jet', 'data-test': 'texte-objet' }, [utilise.texteUtilise]));
  gauche.append(...texteIssueRencontre(etat, d));
  if (etat.aEcrit) gauche.append(el('p', { class: 'ecriture note-jet', 'data-test': 'texte-ecrit' }, [d.textes.ecrire.texte]));
  if (hallucine(etat, d) && !etat.aEcrit) {
    const h = d.textes.hallucinations[etat.tour % d.textes.hallucinations.length];
    gauche.append(el('p', { class: 'ecriture note-hallucination', 'data-test': 'hallucination' }, [h]));
  }
  gauche.append(...bruitsProches(etat, d));
  for (const p of passagesFermesVisibles(etat, d)) {
    gauche.append(el('p', { class: 'ecriture note-jet', 'data-test': `ferme-${p.id}` }, [p.texteFerme ?? '']));
  }
  const en = enigmeDeLaSalle(etat, d);
  const choixActions: HTMLElement[] = en
    ? [boutonChoix(0, en.choix, `${tours(d.reglages.enigmes.tours)} par essai`, `enigme-${en.id}`, () => actions.ouvrirEnigme(en.id))]
    : [];
  choixActions.push(...choixDAction(etat, d, actions, choixActions.length));
  if (peutEcrire(etat)) {
    choixActions.push(
      boutonChoix(choixActions.length, d.textes.ecrire.libelle, tours(d.reglages.actions.tours), 'ecrire', actions.ecrire),
    );
  }
  const auSol = etat.sol[etat.salle] ?? [];
  const libre = placesLibres(etat, d) > 0;
  for (const o of libre ? [...new Set(auSol)] : []) {
    choixActions.push(boutonChoix(choixActions.length, `Prendre : ${nomObjet(o).toLowerCase()}`, 'aucun tour', `prendre-${o}`, () => actions.prendre(o)));
  }
  const droite = el('section', { class: 'page page-droite', 'data-test': 'page-droite' }, [
    el('p', { class: 'ecriture petite' }, [salle.lieu]),
    el('h1', { class: 'titre-page', 'data-test': 'titre-salle' }, [salle.titre]),
    el('p', { class: 'ecriture', 'data-test': 'recit' }, [salle.recit]),
    ...(etat.tour === 0 ? [el('p', { class: 'indication regle', 'data-test': 'regle' }, [d.textes.regle])] : []),
    sortie ? avertissementSortie(d, sortie, actions)
      : el('div', { class: 'liste-choix' }, [...choixActions, ...choixDePassage(etat, d, actions, choixActions.length)]),
  ]);
  if (!libre && auSol.length) {
    droite.append(el('p', { class: 'indication', 'data-test': 'au-sol' }, [`Ici : ${liste([...new Set(auSol)].map(nomObjet))}. Paquetage plein.`]));
  }
  const blocJet = blocDernierJet(etat, d, animer) ?? jetDeRencontre(etat, d);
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

export function afficherEcranPrincipal(
  racine: HTMLElement,
  etat: Etat,
  d: Donnees,
  rubrique: Rubrique,
  actions: Actions,
  animerDe = false,
  selection: Selection = { indice: null, objet: 0, enigme: null, brouillon: [] },
): void {
  // Une créature face à lui passe avant tout le reste : rubriques et énigmes attendront.
  const enigmeOuverte = etat.rencontre ? undefined : d.enigmes.find((x) => x.id === selection.enigme);
  if (etat.rencontre) rubrique = 'recit';
  const contenu =
    etat.rencontre ? creerPageRencontre(etat, d, actions.rencontre)
    : enigmeOuverte ? creerPageEnigme(etat, enigmeOuverte, d, selection.brouillon, actions.enigme)
    : rubrique === 'recit' ? pagesRecit(etat, d, actions, animerDe, selection.sortie ?? null)
    : rubrique === 'carte' ? creerCarte(etat, d, actions)
    : rubrique === 'profil' ? creerPageProfil(etat, d)
    : rubrique === 'savoir' ? creerPageSavoir(etat, d)
    : rubrique === 'indices' ? creerPageIndices(etat, d, selection.indice, actions.choisirIndice)
    : creerPageInventaire(etat, d, selection.objet, {
        choisir: actions.choisirObjet, utiliser: actions.utiliser, laisser: actions.laisser,
      });
  // La lumière de la torche et l'état de folie se voient sur le carnet.
  contenu.style.setProperty('--lumiere', String(Math.max(0, Math.min(1, etat.torche / d.reglages.torche.departTours))));

  const signets = el('nav', { class: 'signets', 'aria-label': 'Sections du carnet' });
  for (const r of RUBRIQUES) {
    const actif = r.id === rubrique && !enigmeOuverte;
    const bouton = el('button', { class: actif ? 'signet actif' : 'signet', 'data-test': `signet-${r.id}` }, [
      r.nom,
    ]);
    if (actif) bouton.setAttribute('aria-current', 'page');
    bouton.addEventListener('click', () => actions.ouvrirRubrique(r.id));
    signets.append(bouton);
  }

  racine.replaceChildren(
    el('main', {
      class: `ecran folie-${etatFolie(etat, d)}${torcheBasse(etat, d) ? ' torche-basse' : ''}`,
      'data-test': 'ecran-principal',
      'data-folie': etatFolie(etat, d),
    }, [
      barreDuHaut(etat, d, actions.ouvrirOptions),
      el('div', { class: 'carnet-zone' }, [contenu, signets]),
    ]),
  );
}
