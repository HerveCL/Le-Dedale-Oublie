// Parties simulées, pour chaque profil :
// - un joueur au hasard (500 parties) : aucune partie ne doit se bloquer, les fins folie, abandon et
//   sortie ignorante doivent arriver ;
// - un joueur appliqué (500 parties) : il enquête, résout les énigmes et doit sortir avec la vérité,
//   en un nombre de tours proche des repères de reglages.json.
import { donneesDuJeu } from '../../src/moteur/donnees';
import { actionsPossibles, agir, allerVers, ecrire, nouvellePartie, peutEcrire, utiliser, valeurCaracteristique, voisins } from '../../src/moteur/labyrinthe';
import { laisser, peutLaisser, peutUtiliser, placesLibres, prendre } from '../../src/moteur/objets';
import { coutVision, enigmeDeLaSalle, optionsReflexion, placesFixes, reponseJouable, tenterDe, tenterReflexion, tenterVision } from '../../src/moteur/enigmes';
import { creerHasard, type Hasard } from '../../src/moteur/hasard';
import { fuir, peutRepousser, repousser, seCacher } from '../../src/moteur/creatures';
import { positionCreature } from '../../src/moteur/rondes';
import type { Etat } from '../../src/moteur/types';

const d = donneesDuJeu;
const PARTIES_PAR_PROFIL = 500;
const LIMITE_ACTIONS = 600;
const TOLERANCE = 0.25; // écart permis autour des repères de durée
const erreurs: string[] = [];
const moyenne = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);

/** Ramasse ce qui est au sol (gratuit), en laissant parfois un objet pour faire de la place. */
function ranger(e: Etat, hasard: Hasard, toujours = false): Etat {
  const auSol = e.sol[e.salle] ?? [];
  if (auSol.length > 0 && placesLibres(e, d) === 0 && (toujours || hasard() < 0.5)) {
    const lacher = e.inventaire.find((o) => e.utilises.includes(o)) ?? (toujours ? undefined : e.inventaire.find((o) => peutLaisser(e, d, o)));
    if (lacher) e = laisser(e, d, lacher);
  }
  for (const o of [...(e.sol[e.salle] ?? [])]) e = prendre(e, d, o);
  return e;
}

/** Le joueur appliqué face à une créature : l'amulette s'il en a les moyens, sinon se cacher s'il peut risquer l'Esprit, sinon fuir. */
const rencontres: Record<string, number> = {};
function affronter(e: Etat, hasard: Hasard): Etat {
  for (let i = 0; e.rencontre && !e.fin && i < 10; i++) {
    const cle = `${e.rencontre}@${e.salle}`;
    if (peutRepousser(e) && e.esprit > 30) e = repousser(e, d);
    else if (e.esprit - (100 - valeurCaracteristique(e, 'discretion', d)) * d.reglages.creatures.atteintEsprit / 100 > 45) e = seCacher(e, d, hasard);
    else e = fuir(e, d);
    const k = `${cle}:${e.derniereRencontre?.issue ?? 'fin'}`;
    rencontres[k] = (rencontres[k] ?? 0) + 1;
  }
  return e;
}

// ---------- Joueur au hasard ----------
function partieAuHasard(profil: string, n: number): { e: Etat; erreur?: string } {
  const hasard = creerHasard(n + 1);
  const deDuJeu = creerHasard(100000 + n);
  let e: Etat = nouvellePartie(d, profil);
  for (let actions = 0; !e.fin; actions++) {
    if (actions > LIMITE_ACTIONS) return { e, erreur: 'ne se termine jamais' };
    e = ranger(e, hasard);
    const en = enigmeDeLaSalle(e, d);
    const choix = e.rencontre
      ? [{ type: 'fuir' as const, id: e.rencontre }, { type: 'cacher' as const, id: e.rencontre },
        ...(peutRepousser(e) ? [{ type: 'repousser' as const, id: e.rencontre }] : [])]
      : [
      ...actionsPossibles(e, d).map((a) => ({ type: 'agir' as const, id: a })),
      ...voisins(e.salle, d, e).map((v) => ({ type: 'aller' as const, id: v.salle })),
      ...(peutEcrire(e) ? [{ type: 'ecrire' as const, id: 'ecrire' }] : []),
      ...[...new Set(e.inventaire)].filter((o) => peutUtiliser(e, d, o)).map((o) => ({ type: 'utiliser' as const, id: o })),
      ...(en ? (['reflexion', 'de', 'vision'] as const).map((v) => ({ type: v, id: en.id })) : []),
    ];
    if (choix.length === 0) return { e, erreur: `bloquée dans « ${e.salle} »` };
    const c = choix[Math.floor(hasard() * choix.length)];
    const avant = e;
    if (c.type === 'reflexion' && en) {
      const options = optionsReflexion(e, en);
      const reponse = en.type === 'zodiaque'
        ? [options[Math.floor(hasard() * options.length)], String(1 + Math.floor(hasard() * 3))]
        : en.solution.map((s, i) => (placesFixes(e, en).includes(i) ? s : options[Math.floor(hasard() * options.length)]));
      if (!reponseJouable(e, en, reponse)) continue;
      e = tenterReflexion(e, en.id, reponse, d);
    } else if (c.type === 'fuir') e = fuir(e, d);
    else if (c.type === 'cacher') e = seCacher(e, d, deDuJeu);
    else if (c.type === 'repousser') e = repousser(e, d);
    else if (c.type === 'de') e = tenterDe(e, c.id, d, deDuJeu);
    else if (c.type === 'vision') e = tenterVision(e, c.id, d);
    else if (c.type === 'agir') e = agir(e, c.id, d, deDuJeu);
    else if (c.type === 'ecrire') e = ecrire(e, d);
    else if (c.type === 'utiliser') e = utiliser(e, c.id, d);
    else e = allerVers(e, c.id, d);
    if (e === avant || e.tour <= avant.tour) return { e, erreur: `le choix « ${c.type} ${c.id} » ne fait rien` };
  }
  return { e };
}

// ---------- Joueur appliqué ----------
// Ce qu'il cherche dans chaque salle (il ne fouille pas tout : la torche ne le permet pas).
const CHERCHE: Record<string, string[]> = {
  eveil: ['examiner', 'fouiller'], hypostyle: ['fouiller', 'dechiffrer', 'examiner'], scribes: ['examiner', 'fouiller', 'dechiffrer'],
  offrandes: ['fouiller', 'examiner'], marais: ['fouiller'], tente: ['fouiller'],
};
const ROUTE = ['eveil', 'hypostyle', 'zodiaque', 'scribes', 'zodiaque', 'offrandes', 'zodiaque', 'hypostyle', 'hathor',
  'hypostyle', 'marais', 'tente', 'pont', 'sortie'];

function soigner(e: Etat): Etat {
  for (const o of [...new Set(e.inventaire)]) {
    if (e.fin) return e;
    if (o === 'huile' && e.torche <= d.reglages.torche.maximum - d.reglages.torche.huileTours && peutUtiliser(e, d, o)) e = utiliser(e, o, d);
    else if (o !== 'huile' && e.esprit < 70 && peutUtiliser(e, d, o)) e = utiliser(e, o, d);
  }
  return e;
}

function partieAppliquee(profil: string, n: number): Etat {
  const hasard = creerHasard(200000 + n);
  let e = nouvellePartie(d, profil);
  for (const salle of ROUTE) {
    if (e.fin) break;
    // Il entend la créature dans la salle voisine : il attend un peu (en écrivant, ou en fouillant encore) avant d'y entrer.
    for (let attente = 0; attente < 2 && !e.fin && d.creatures.some((c) => positionCreature(c, e.tour, d) === salle && e.tour >= (e.ecartees[c.id] ?? 0)); attente++) {
      const ici = actionsPossibles(e, d)[0];
      if (peutEcrire(e)) e = affronter(ecrire(e, d), hasard);
      else if (ici) e = affronter(agir(e, ici, d, hasard), hasard);
      else break;
    }
    for (let essais = 0; salle !== e.salle && !e.fin && essais < 5; essais++) e = affronter(allerVers(e, salle, d), hasard);
    for (const action of CHERCHE[salle] ?? []) {
      for (let essais = 0; !e.fin && essais < (action === 'dechiffrer' ? 2 : 6) && actionsPossibles(e, d).includes(action); essais++) {
        e = soigner(ranger(affronter(agir(e, action, d, hasard), hasard), hasard, true));
      }
    }
    if (!e.fin && e.isolement >= 8 && peutEcrire(e)) e = affronter(ecrire(e, d), hasard);
    for (let essais = 0; !e.fin && enigmeDeLaSalle(e, d) && essais < 20; essais++) {
      const en = enigmeDeLaSalle(e, d)!;
      // Il connaît la réponse s'il a les indices ; sinon la vision s'il a l'Esprit pour, ou le dé.
      const sait = en.type === 'zodiaque' ? e.indices.includes('note-datee') && (e.indices.includes('almanach') || profil === 'copiste')
        : en.type === 'tambour' ? e.indices.includes('tambour') || e.indices.includes('lettre-lucien')
        : reponseJouable(e, en, en.solution);
      if (sait) e = tenterReflexion(e, en.id, en.solution, d);
      else if (e.esprit < coutVision(e, en) + 30 && essais < 2) e = tenterDe(e, en.id, d, hasard);
      else e = tenterVision(e, en.id, d);
      e = soigner(ranger(affronter(e, hasard), hasard, true));
    }
  }
  return e;
}

// ---------- Rapport ----------
for (const profil of d.profils) {
  const fins: Record<string, number[]> = {};
  for (let n = 0; n < PARTIES_PAR_PROFIL; n++) {
    const { e, erreur } = partieAuHasard(profil.id, n);
    if (erreur) erreurs.push(`${profil.id}, partie au hasard ${n + 1} : ${erreur}`);
    if (e.fin) (fins[e.fin] ??= []).push(e.tour);
  }
  for (const attendue of ['folie', 'abandon', 'sortir-ignorant']) {
    if (!fins[attendue]) erreurs.push(`${profil.id} : la fin « ${attendue} » n'est jamais atteinte au hasard`);
  }
  const appliquees: Record<string, number[]> = {};
  for (let n = 0; n < PARTIES_PAR_PROFIL; n++) {
    const e = partieAppliquee(profil.id, n);
    (appliquees[e.fin ?? 'aucune'] ??= []).push(e.tour);
  }
  const verite = appliquees['verite'] ?? [];
  if (verite.length < PARTIES_PAR_PROFIL / 2) {
    erreurs.push(`${profil.id} : le joueur appliqué ne sort avec la vérité que ${verite.length} fois sur ${PARTIES_PAR_PROFIL}`);
  }
  const repere = d.reglages.dureesReperes.sortieVerite;
  if (verite.length && Math.abs(moyenne(verite) - repere) > repere * TOLERANCE) {
    erreurs.push(`${profil.id} : vérité en ${moyenne(verite).toFixed(1)} tours en moyenne, loin du repère (${repere})`);
  }
  const resume = (f: Record<string, number[]>) =>
    Object.entries(f).map(([k, l]) => `${k} ${l.length} (${moyenne(l).toFixed(1)} t.)`).join(' · ');
  console.log(`${profil.nom.padEnd(16)} au hasard : ${resume(fins)}`);
  console.log(`${''.padEnd(16)} appliqué  : ${resume(appliquees)}`);
}
if (process.env.DIAG) console.log(Object.entries(rencontres).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / (PARTIES_PAR_PROFIL * d.profils.length)).toFixed(2)}`).join("\n"));
console.log(`Parties simulées : ${PARTIES_PAR_PROFIL * 2} par profil, ${PARTIES_PAR_PROFIL * 2 * d.profils.length} au total.`);
console.log(`Repères : sortie ignorante ~${d.reglages.dureesReperes.sortieIgnorant} tours, vérité ~${d.reglages.dureesReperes.sortieVerite} tours (tolérance ${TOLERANCE * 100} %).`);
if (erreurs.length > 0) {
  console.error(`ÉCHEC :\n${[...new Set(erreurs)].slice(0, 20).join('\n')}`);
  process.exit(1);
}
console.log('OK.');
