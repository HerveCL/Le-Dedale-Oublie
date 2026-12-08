// Les 4 énigmes : trois voies (réfléchir, le dé, la vision). Aucun texte affiché ici.
import type { Donnees, Enigme, Etat, TentativeEnigme, Voie } from './types';
import { lancerD100, type Hasard } from './hasard';
import { resoudreJet } from './de';
import { nouvelleAction, passerUnTour, perdreEsprit, valeurCaracteristique } from './labyrinthe';
import { effacerFauxIndices, ramasser } from './objets';
import { verifierRencontre } from './rondes';

export function enigme(d: Donnees, id: string): Enigme | undefined {
  return d.enigmes.find((x) => x.id === id);
}

/** L'énigme de la salle actuelle, si elle n'est pas encore résolue. */
export function enigmeDeLaSalle(e: Etat, d: Donnees): Enigme | undefined {
  if (e.fin || e.rencontre) return undefined;
  return d.enigmes.find((x) => x.salle === e.salle && !e.enigmes.includes(x.id));
}

/** Caractéristique du dé pour ce profil (le Serrurier peut jouer l'Habileté). */
export function caracteristiqueEnigme(e: Etat, en: Enigme): string {
  return en.de.profils?.[e.profil] ?? en.de.caracteristique;
}

/** Coût de la vision pour ce profil (le Copiste lit la frise à moindre prix). */
export function coutVision(e: Etat, en: Enigme): number {
  return en.vision.profils?.[e.profil] ?? en.vision.esprit;
}

/** Places déjà remplies d'office (l'Antiquaire déchiffre un fragment de la frise). */
export function placesFixes(e: Etat, en: Enigme): number[] {
  return en.fixes?.[e.profil] ?? [];
}

/** Ce que le joueur peut placer ou choisir en réfléchissant. */
export function optionsReflexion(e: Etat, en: Enigme): string[] {
  if (en.type === 'zodiaque') return (en.signes ?? []).map((s) => s.id);
  if (en.type === 'frise') return (en.fragments ?? []).filter((f) => e.indices.includes(f.id)).map((f) => f.id);
  if (en.type === 'registre') {
    const ecartes = en.ecartes?.[e.profil] ?? [];
    return (en.noms ?? []).filter((n) => !ecartes.includes(n.id)).map((n) => n.id);
  }
  return ['coup', 'roulement'];
}

/** La réponse proposée est-elle jouable (bonne longueur, seulement des fragments relevés) ? */
export function reponseJouable(e: Etat, en: Enigme, reponse: string[]): boolean {
  if (reponse.length !== en.solution.length) return false;
  if (en.type === 'zodiaque') return optionsReflexion(e, en).includes(reponse[0]) && ['1', '2', '3'].includes(reponse[1]);
  const fixes = placesFixes(e, en);
  const options = optionsReflexion(e, en);
  return reponse.every((r, i) => (fixes.includes(i) ? r === en.solution[i] : options.includes(r)));
}

function resoudre(etat: Etat, en: Enigme, d: Donnees): Etat {
  let e: Etat = { ...etat, enigmes: [...etat.enigmes, en.id], essais: { ...etat.essais, [en.id]: 0 } };
  if (!e.indices.includes(en.revelation.indice)) e = { ...e, indices: [...e.indices, en.revelation.indice] };
  if (en.revelation.objet) e = ramasser(e, d, en.revelation.objet);
  return e;
}

/** Un essai raté rapproche le camarade sans visage, au tambour ; au 3e, il l'atteint. */
function rater(etat: Etat, en: Enigme, d: Donnees, perte: number, t: TentativeEnigme): Etat {
  let e = perdreEsprit({ ...etat, derniereEnigme: t }, perte);
  if (e.fin || en.type !== 'tambour') return e;
  const essais = (e.essais[en.id] ?? 0) + 1;
  if (essais < d.reglages.enigmes.tambourEssais) return { ...e, essais: { ...e.essais, [en.id]: essais } };
  e = perdreEsprit({ ...e, derniereEnigme: { ...t, resultat: 'atteint' } }, d.reglages.enigmes.tambourAtteintEsprit);
  return { ...e, essais: { ...e.essais, [en.id]: 0 } };
}

function debutEssai(etat: Etat, d: Donnees): Etat {
  let e = nouvelleAction(etat);
  for (let i = 0; i < d.reglages.enigmes.tours; i++) e = passerUnTour(e, d);
  return e;
}

function peutTenter(e: Etat, id: string, d: Donnees): Enigme | undefined {
  const en = enigmeDeLaSalle(e, d);
  return en && en.id === id ? en : undefined;
}

/** Réfléchir : gratuit, un tour par essai. La bonne réponse résout l'énigme. */
export function tenterReflexion(etat: Etat, id: string, reponse: string[], d: Donnees): Etat {
  const en = peutTenter(etat, id, d);
  if (!en || !reponseJouable(etat, en, reponse)) return etat;
  let e = debutEssai(etat, d);
  const t: TentativeEnigme = { enigme: id, voie: 'reflexion', resultat: 'reussie' };
  if (e.fin) return { ...e, derniereEnigme: t };
  const juste = reponse.every((r, i) => r === en.solution[i]);
  e = juste ? { ...resoudre(e, en, d), derniereEnigme: t } : rater(e, en, d, en.echec.esprit, { ...t, resultat: 'ratee' });
  return verifierRencontre(effacerFauxIndices(e, d), d);
}

/** Lancer le dé sur la caractéristique de l'énigme. Raté : −5 Esprit ; échec grave : −10 et la torche faiblit. */
export function tenterDe(etat: Etat, id: string, d: Donnees, hasard: Hasard): Etat {
  const en = peutTenter(etat, id, d);
  if (!en) return etat;
  let e = debutEssai(etat, d);
  const caracteristique = caracteristiqueEnigme(etat, en);
  const valeur = valeurCaracteristique(etat, caracteristique, d);
  const de = lancerD100(hasard);
  const res = resoudreJet(valeur, de, d.reglages);
  const t: TentativeEnigme = { enigme: id, voie: 'de', resultat: 'reussie', de, valeur, caracteristique };
  if (e.fin) return { ...e, derniereEnigme: { ...t, resultat: res === 'grave' ? 'grave' : res === 'echec' ? 'ratee' : 'reussie' } };
  const r = d.reglages.enigmes;
  if (res === 'critique' || res === 'reussite') e = { ...resoudre(e, en, d), derniereEnigme: t };
  else if (res === 'echec') e = rater(e, en, d, r.deEchecEsprit, { ...t, resultat: 'ratee' });
  else {
    e = { ...e, torche: Math.max(0, e.torche - d.reglages.de.echecGraveTorche) };
    e = rater(e, en, d, r.deGraveEsprit, { ...t, resultat: 'grave' });
  }
  return verifierRencontre(effacerFauxIndices(e, d), d);
}

/** La vision occulte : réussit toujours, mais coûte de l'Esprit. */
export function tenterVision(etat: Etat, id: string, d: Donnees): Etat {
  const en = peutTenter(etat, id, d);
  if (!en) return etat;
  let e = debutEssai(etat, d);
  const t: TentativeEnigme = { enigme: id, voie: 'vision', resultat: 'reussie' };
  e = perdreEsprit({ ...e, derniereEnigme: t }, coutVision(etat, en));
  if (e.fin) return e;
  return verifierRencontre(effacerFauxIndices(resoudre(e, en, d), d), d);
}

/** Le texte de la révélation : variante si l'indice était connu avant (Lucien nommé avant la frise). */
export function texteRevelation(e: Etat, en: Enigme): string {
  const v = en.revelation;
  const connu = v.texteSiIndice ? e.indices.indexOf(v.texteSiIndice.indice) : -1;
  return v.texteSiIndice && connu >= 0 && connu < e.indices.indexOf(v.indice) ? v.texteSiIndice.texte : v.texte;
}

/** Toutes les voies, pour le joueur automatique. */
export function voies(): Voie[] {
  return ['reflexion', 'de', 'vision'];
}
