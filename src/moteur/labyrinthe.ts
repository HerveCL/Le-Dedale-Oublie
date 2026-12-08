// Règles de déplacement, de temps et de torche. Aucun texte affiché ici.
import type { Donnees, EtatFolie, Etat, Fin, Passage, VarianteFin } from './types';
import { lancerD100, type Hasard } from './hasard';
import { resoudreJet } from './de';
import { apaisement, effacerFauxIndices, peutUtiliser, trouvaillesRestantes, trouver } from './objets';
import { verifierRencontre } from './rondes';

export function nouvellePartie(d: Donnees, profil: string): Etat {
  return {
    profil,
    salle: d.depart,
    tour: 0,
    torche: d.reglages.torche.departTours,
    esprit: d.reglages.esprit.depart,
    isolement: 0,
    visitees: [d.depart],
    dernierTrajet: 0,
    dernierJet: null,
    aEcrit: false,
    faites: [],
    fin: null,
    inventaire: [],
    sol: {},
    indices: [],
    trouvees: [],
    utilises: [],
    nouvelles: [],
    restesAuSol: [],
    objetUtilise: null,
    enigmes: [],
    essais: {},
    derniereEnigme: null,
    precedente: null,
    rencontre: null,
    ecartees: {},
    derniereRencontre: null,
  };
}

/** Au début de chaque action, on oublie ce que racontait la précédente. */
export function nouvelleAction(e: Etat): Etat {
  return {
    ...e, dernierTrajet: 0, dernierJet: null, aEcrit: false, nouvelles: [], restesAuSol: [], objetUtilise: null,
    derniereEnigme: null, derniereRencontre: null,
  };
}

/** Variantes d'une fin selon ce qu'il porte ou a trouvé (l'amulette gardée, la lettre lue). */
export function variantesFin(e: Etat, fin: Fin): VarianteFin[] {
  return (fin.variantes ?? []).filter((v) => e.inventaire.includes(v.si) || e.indices.includes(v.si));
}

/** A-t-il la vérité ? Les 4 indices des énigmes et au moins une des deux traces (bible). */
export function aLaVerite(e: Etat, d: Donnees): boolean {
  const v = d.reglages.verite;
  return v.indices.every((i) => e.indices.includes(i)) && v.traces.some((i) => e.indices.includes(i));
}

/**
 * Un passage est-il praticable ? La faille s'ouvre avec la cocarde, la porte de bronze avec la clé,
 * les autres passages quand leur énigme est résolue.
 */
export function passageOuvert(p: Passage, _d: Donnees, e: Etat): boolean {
  if (p.condition === 'libre') return true;
  if (p.condition === 'cocarde' || p.condition === 'cle-bronze') return e.inventaire.includes(p.condition);
  return e.enigmes.includes(p.condition);
}

export interface Voisin {
  salle: string;
  tours: number;
  passage: string;
}

/** Salles qu'on peut rejoindre directement depuis une salle donnée. */
export function voisins(salle: string, d: Donnees, e: Etat): Voisin[] {
  const liste: Voisin[] = [];
  for (const p of d.passages) {
    if (!passageOuvert(p, d, e)) continue;
    const [a, b] = p.entre;
    if (a === salle) liste.push({ salle: b, tours: p.tours, passage: p.id });
    else if (b === salle) liste.push({ salle: a, tours: p.tours, passage: p.id });
  }
  return liste;
}

/** Salles connues : visitées, ou vues depuis une salle visitée (au bout d'un passage ouvert). */
export function sallesConnues(etat: Etat, d: Donnees): string[] {
  const connues = new Set(etat.visitees);
  for (const s of etat.visitees) for (const v of voisins(s, d, etat)) connues.add(v.salle);
  return [...connues];
}

export interface Chemin {
  etapes: string[]; // salles traversées, sans la salle de départ, jusqu'à la cible incluse
  tours: number;
}

/**
 * Chemin le plus court (en tours) vers une salle connue, en ne passant que par des salles
 * déjà visitées. Renvoie null si la salle n'est pas joignable.
 */
export function chemin(etat: Etat, cible: string, d: Donnees): Chemin | null {
  if (cible === etat.salle) return null;
  if (!sallesConnues(etat, d).includes(cible)) return null;
  const visitees = new Set(etat.visitees);
  const distance = new Map<string, number>([[etat.salle, 0]]);
  const precedent = new Map<string, string>();
  const aTraiter = new Set<string>([etat.salle]);
  while (aTraiter.size > 0) {
    let courant = '';
    let meilleure = Infinity;
    for (const s of aTraiter) {
      const dist = distance.get(s) ?? Infinity;
      if (dist < meilleure) {
        meilleure = dist;
        courant = s;
      }
    }
    aTraiter.delete(courant);
    if (courant === cible) break;
    if (courant !== etat.salle && !visitees.has(courant)) continue; // on ne traverse que du connu
    for (const v of voisins(courant, d, etat)) {
      const nouvelle = meilleure + v.tours;
      if (nouvelle < (distance.get(v.salle) ?? Infinity)) {
        distance.set(v.salle, nouvelle);
        precedent.set(v.salle, courant);
        aTraiter.add(v.salle);
      }
    }
  }
  if (!distance.has(cible)) return null;
  const etapes: string[] = [];
  for (let s = cible; s !== etat.salle; s = precedent.get(s) as string) etapes.unshift(s);
  return { etapes, tours: distance.get(cible) as number };
}

/** La fin que donnent les jauges (l'Esprit passe avant la torche), ou celle déjà acquise. */
export function finSelonJauges(e: Etat): Etat {
  if (e.fin) return e;
  if (e.esprit <= 0) return { ...e, esprit: 0, fin: 'folie' };
  if (e.torche <= 0) return { ...e, torche: 0, fin: 'abandon' };
  return e;
}

/** La torche est-elle sous le seuil d'alerte ? */
export function torcheBasse(e: Etat, d: Donnees): boolean {
  return (e.torche / d.reglages.torche.departTours) * 100 < d.reglages.seuilAlertePourcent;
}

/** Retire de l'Esprit (jamais sous zéro) et vérifie la fin. */
export function perdreEsprit(e: Etat, perte: number): Etat {
  return finSelonJauges({ ...e, esprit: Math.max(0, e.esprit - perte) });
}

/**
 * Fait passer un tour : le temps avance, la torche baisse, la solitude pèse (Isolement caché),
 * et l'Esprit s'use selon l'Isolement et le noir.
 */
export function passerUnTour(etat: Etat, d: Donnees): Etat {
  const r = d.reglages;
  let e: Etat = {
    ...etat,
    tour: etat.tour + 1,
    torche: Math.max(0, etat.torche - r.torche.parTour),
    isolement: etat.isolement + r.isolement.parTour,
  };
  const perte = Math.floor(e.isolement / r.isolement.palier) + (torcheBasse(e, d) ? r.esprit.noirParTour : 0);
  e = { ...e, esprit: Math.max(0, e.esprit - perte) };
  return finSelonJauges(e);
}

/** État de folie selon l'Esprit : lucide, troublé, délirant. */
export function etatFolie(e: Etat, d: Donnees): EtatFolie {
  if (e.esprit < d.reglages.folie.delirantSous) return 'delirant';
  if (e.esprit < d.reglages.folie.troubleSous) return 'trouble';
  return 'lucide';
}

/** L'Isolement est-il assez haut pour provoquer des hallucinations ? */
export function hallucine(e: Etat, d: Donnees): boolean {
  return e.isolement >= d.reglages.isolement.seuilHallucinations;
}

/** Écrire dans le carnet : un tour, sans dé ; l'Isolement baisse. Une fois par salle. */
export function ecrire(etat: Etat, d: Donnees): Etat {
  if (!peutEcrire(etat)) return etat;
  let e: Etat = { ...nouvelleAction(etat), faites: [...etat.faites, `${etat.salle}:ecrire`] };
  e = passerUnTour(e, d);
  e = { ...e, isolement: Math.max(0, e.isolement - d.reglages.isolement.ecrire), aEcrit: true };
  return verifierRencontre(effacerFauxIndices(e, d), d);
}

export function peutEcrire(etat: Etat): boolean {
  return !etat.fin && !etat.rencontre && !etat.faites.includes(`${etat.salle}:ecrire`);
}

/**
 * Le lieutenant se rend seul dans la salle choisie, passage après passage.
 * Chaque tour de marche consomme la torche ; si elle s'éteint en chemin, il s'arrête : fin « L'abandon ».
 * S'il atteint la sortie, la partie se termine (sans les indices clés : « Sortir ignorant »).
 */
export function allerVers(etat: Etat, cible: string, d: Donnees): Etat {
  if (etat.fin || etat.rencontre) return etat;
  const trajet = chemin(etat, cible, d);
  if (!trajet) return etat;
  let e: Etat = nouvelleAction(etat);
  for (const salle of trajet.etapes) {
    const pas = voisins(e.salle, d, e).find((v) => v.salle === salle) as Voisin;
    for (let t = 0; t < pas.tours; t++) {
      e = passerUnTour(e, d);
      e.dernierTrajet += 1;
      if (e.fin) return e;
    }
    const dejaSousLaFaille = e.visitees.some((v) => d.salles.find((s) => s.id === v)?.strate === 'italie');
    e.precedente = e.salle;
    e.salle = salle;
    if (!e.visitees.includes(salle)) e.visitees = [...e.visitees, salle];
    // L'impossible : la pierre devient boue, la première fois qu'il passe sous la faille.
    if (!dejaSousLaFaille && d.salles.find((s) => s.id === salle)?.strate === 'italie') {
      e = perdreEsprit(e, d.reglages.esprit.impossible);
      if (e.fin) return e;
    }
    if (d.salles.find((s) => s.id === salle)?.sortie) return { ...e, fin: aLaVerite(e, d) ? 'verite' : 'sortir-ignorant' };
    // Ce qu'on entend ou voit en arrivant (le tambour du marais).
    e = trouver(e, d, 'arrivee');
    // Une créature dans la salle l'arrête en chemin.
    e = verifierRencontre(e, d);
    if (e.rencontre) break;
  }
  return effacerFauxIndices(e, d);
}

/**
 * Actions d'enquête encore possibles dans la salle actuelle. Une action se tente une fois ;
 * ratée, on peut la retenter tant qu'il reste quelque chose à trouver.
 */
export function actionsPossibles(etat: Etat, d: Donnees): string[] {
  const salle = d.salles.find((s) => s.id === etat.salle);
  if (!salle || etat.fin || etat.rencontre) return [];
  return salle.actions.filter(
    (a) => !etat.faites.includes(`${etat.salle}:${a}`) || trouvaillesRestantes(etat, d, a).length > 0,
  );
}

/** Valeur (en %) de la caractéristique du profil choisi. */
export function valeurCaracteristique(etat: Etat, carac: string, d: Donnees): number {
  return d.profils.find((p) => p.id === etat.profil)?.valeurs[carac] ?? 0;
}

/**
 * Tente une action d'enquête : coûte un tour (la torche baisse), lance le d100 contre la
 * caractéristique du profil. Échec grave : la torche faiblit en plus.
 */
export function agir(etat: Etat, actionId: string, d: Donnees, hasard: Hasard): Etat {
  if (!actionsPossibles(etat, d).includes(actionId)) return etat;
  const action = d.actions.find((a) => a.id === actionId);
  if (!action) return etat;
  const faites = etat.faites.includes(`${etat.salle}:${actionId}`) ? etat.faites : [...etat.faites, `${etat.salle}:${actionId}`];
  let e: Etat = { ...nouvelleAction(etat), faites };
  for (let t = 0; t < d.reglages.actions.tours; t++) e = passerUnTour(e, d);
  const valeur = valeurCaracteristique(etat, action.caracteristique, d);
  const de = lancerD100(hasard);
  const resultat = resoudreJet(valeur, de, d.reglages);
  e.dernierJet = { action: actionId, caracteristique: action.caracteristique, valeur, de, resultat };
  if (e.fin) return e;
  if (resultat === 'critique' || resultat === 'reussite') e = trouver(e, d, actionId);
  // L'occulte abîme toujours un peu ; un échec grave coûte de l'esprit et affaiblit la torche.
  let perte = actionId === 'dechiffrer' ? d.reglages.esprit.dechiffrer[resultat] : 0;
  if (resultat === 'grave') {
    perte = Math.max(perte, d.reglages.esprit.echecGrave);
    e = { ...e, torche: Math.max(0, e.torche - d.reglages.de.echecGraveTorche) };
  }
  return verifierRencontre(effacerFauxIndices(perdreEsprit(e, perte), d), d);
}

/**
 * Utiliser un objet (un tour) : l'huile ranime la torche, un objet réconfortant apaise l'Esprit
 * une fois (il reste ensuite comme souvenir).
 */
export function utiliser(etat: Etat, objet: string, d: Donnees): Etat {
  if (!peutUtiliser(etat, d, objet)) return etat;
  const o = d.objets.find((x) => x.id === objet);
  let e: Etat = { ...nouvelleAction(etat), objetUtilise: objet };
  for (let t = 0; t < d.reglages.objets.toursUtiliser; t++) e = passerUnTour(e, d);
  if (e.fin) return e;
  if (o?.categorie === 'huile') {
    const i = e.inventaire.indexOf(objet);
    e = {
      ...e,
      torche: Math.min(d.reglages.torche.maximum, e.torche + d.reglages.torche.huileTours),
      inventaire: [...e.inventaire.slice(0, i), ...e.inventaire.slice(i + 1)],
    };
  } else {
    e = {
      ...e,
      esprit: Math.min(d.reglages.esprit.maximum, e.esprit + apaisement(etat, d)),
      utilises: [...e.utilises, objet],
    };
  }
  return verifierRencontre(effacerFauxIndices(e, d), d);
}
