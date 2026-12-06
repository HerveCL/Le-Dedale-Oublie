import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import { resoudreJet } from '../../src/moteur/de';
import { actionsPossibles, agir, nouvellePartie, valeurCaracteristique } from '../../src/moteur/labyrinthe';
import { creerHasard, type Hasard } from '../../src/moteur/hasard';

const d = donneesDuJeu;
const r = d.reglages;
/** Un dé truqué qui sort toujours le même nombre (1 à 100). */
const deFixe = (n: number): Hasard => () => (n - 1) / 100;

describe('résolution du d100', () => {
  it('réussite si le dé est inférieur ou égal à la caractéristique', () => {
    expect(resoudreJet(50, 50, r)).toBe('reussite');
    expect(resoudreJet(50, 51, r)).toBe('echec');
  });
  it('réussite critique pour un très petit résultat (1 à 5)', () => {
    expect(resoudreJet(50, 1, r)).toBe('critique');
    expect(resoudreJet(50, 5, r)).toBe('critique');
    expect(resoudreJet(50, 6, r)).toBe('reussite');
  });
  it('échec grave pour un très grand résultat (96 à 100)', () => {
    expect(resoudreJet(50, 96, r)).toBe('grave');
    expect(resoudreJet(50, 100, r)).toBe('grave');
    expect(resoudreJet(50, 95, r)).toBe('echec');
  });
});

describe('les profils', () => {
  it('5 profils, chacun avec ses 6 caractéristiques', () => {
    expect(d.profils.map((p) => p.id)).toEqual(['antiquaire', 'agent', 'chirurgien', 'serrurier', 'copiste']);
    for (const p of d.profils) expect(Object.keys(p.valeurs).sort()).toEqual(d.caracteristiques.map((c) => c.id).sort());
  });
  it('les points forts sont au-dessus des points faibles (bible)', () => {
    for (const p of d.profils) {
      const minFort = Math.min(...p.forts.map((c) => p.valeurs[c]));
      const maxFaible = Math.max(...p.faibles.map((c) => p.valeurs[c]));
      expect(minFort, p.id).toBeGreaterThan(maxFaible);
      for (const c of Object.keys(p.valeurs)) {
        if (!p.forts.includes(c)) expect(p.valeurs[c], `${p.id} ${c}`).toBeLessThanOrEqual(minFort);
        if (!p.faibles.includes(c)) expect(p.valeurs[c], `${p.id} ${c}`).toBeGreaterThanOrEqual(maxFaible);
      }
    }
  });
  it("le copiste a l'Occultisme le plus élevé de tous", () => {
    const copiste = d.profils.find((p) => p.id === 'copiste')!.valeurs.occultisme;
    for (const p of d.profils) if (p.id !== 'copiste') expect(p.valeurs.occultisme).toBeLessThan(copiste);
  });
  it('chaque profil change les chances : même action, valeurs différentes', () => {
    const valeurs = d.profils.map((p) => valeurCaracteristique(nouvellePartie(d, p.id), 'intelligence', d));
    expect(new Set(valeurs).size).toBeGreaterThan(1);
  });
});

describe('actions d’enquête', () => {
  it("à l'éveil : examiner et fouiller", () => {
    expect(actionsPossibles(nouvellePartie(d, 'agent'), d)).toEqual(['examiner', 'fouiller']);
  });
  it('une action coûte un tour et lance le dé contre la caractéristique du profil', () => {
    const e = agir(nouvellePartie(d, 'agent'), 'examiner', d, deFixe(40));
    expect(e.tour).toBe(1);
    expect(e.torche).toBe(29);
    expect(e.dernierJet).toEqual({ action: 'examiner', caracteristique: 'intelligence', valeur: 65, de: 40, resultat: 'reussite' });
    expect(e.dernierTrajet).toBe(0);
  });
  it('le même dé réussit pour un profil et échoue pour un autre', () => {
    const agent = agir(nouvellePartie(d, 'agent'), 'examiner', d, deFixe(55));
    const serrurier = agir(nouvellePartie(d, 'serrurier'), 'examiner', d, deFixe(55));
    expect(agent.dernierJet?.resultat).toBe('reussite');
    expect(serrurier.dernierJet?.resultat).toBe('echec');
  });
  it('chaque action ne se tente qu’une fois par salle', () => {
    const e = agir(nouvellePartie(d, 'agent'), 'examiner', d, deFixe(40));
    expect(actionsPossibles(e, d)).toEqual(['fouiller']);
    expect(agir(e, 'examiner', d, deFixe(40))).toBe(e);
  });
  it('une action absente de la salle ne fait rien', () => {
    const e = nouvellePartie(d, 'agent');
    expect(agir(e, 'dechiffrer', d, deFixe(40))).toBe(e);
  });
  it('échec grave : la torche faiblit de 3 tours en plus du tour passé', () => {
    const e = agir(nouvellePartie(d, 'copiste'), 'fouiller', d, deFixe(99));
    expect(e.dernierJet?.resultat).toBe('grave');
    expect(e.torche).toBe(30 - 1 - 3);
  });
  it('un échec grave peut éteindre la torche : fin « L’abandon »', () => {
    const e = agir({ ...nouvellePartie(d, 'copiste'), torche: 3 }, 'fouiller', d, deFixe(99));
    expect(e.torche).toBe(0);
    expect(e.fin).toBe('abandon');
  });
  it('avec une graine, les jets se rejouent à l’identique', () => {
    const a = agir(nouvellePartie(d, 'agent'), 'examiner', d, creerHasard(9));
    const b = agir(nouvellePartie(d, 'agent'), 'examiner', d, creerHasard(9));
    expect(a.dernierJet).toEqual(b.dernierJet);
  });
});
