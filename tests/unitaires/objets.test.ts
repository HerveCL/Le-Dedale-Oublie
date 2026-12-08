import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import { actionsPossibles, agir, allerVers, ecrire, nouvellePartie, utiliser } from '../../src/moteur/labyrinthe';
import { laisser, peutLaisser, peutUtiliser, placesLibres, prendre } from '../../src/moteur/objets';
import { verifierDonnees } from '../../src/moteur/verifierDonnees';
import type { Etat } from '../../src/moteur/types';

// Ces règles se testent sans les créatures, qui ont leurs propres tests (creatures.test.ts).
const d = { ...donneesDuJeu, creatures: [] };
// Dés forcés : 0 → 1 (réussite critique), 0.995 → 100 (échec grave), 0.3 → 31.
const critique = () => 0;
const reussite = () => 0.2; // 21 : réussi pour toute caractéristique de 30 % ou plus
const echec = () => 0.9; // 91 : raté

function partie(profil = 'antiquaire'): Etat {
  return nouvellePartie(d, profil);
}
function a(e: Etat, salle: string): Etat {
  return { ...e, salle, visitees: [...new Set([...e.visitees, salle])] };
}

describe('données des objets et indices', () => {
  it('chaque trouvaille cite des objets, indices, actions et profils qui existent', () => {
    expect(verifierDonnees(d)).toEqual([]);
  });
  it('repère un objet inconnu dans une trouvaille', () => {
    const salles = d.salles.map((s) =>
      s.id === 'eveil' ? { ...s, trouvailles: [{ id: 'eveil-x', action: 'fouiller', objets: ['epee'], texte: '…' }] } : s,
    );
    expect(verifierDonnees({ ...d, salles })).toContain('La trouvaille « eveil-x » cite un objet inconnu : « epee »');
  });
  it('trois fioles d\'huile pour tous, une quatrième pour le Serrurier (bible)', () => {
    const huiles = (profil: string) =>
      d.salles.flatMap((s) => s.trouvailles).filter((t) => !t.profil || t.profil === profil)
        .flatMap((t) => t.objets ?? []).filter((o) => o === 'huile').length;
    expect(huiles('antiquaire')).toBe(3);
    expect(huiles('serrurier')).toBe(4);
  });
  it('les quatre objets réconfortants de la bible sont placés', () => {
    const places = d.salles.flatMap((s) => s.trouvailles).flatMap((t) => t.objets ?? []);
    for (const o of ['lettre-mere', 'tabac', 'chapelet', 'chanson']) expect(places).toContain(o);
  });
  it("aucun objet ni indice ne nomme Arcole ni l'asile, ni le nom complet de Lucien (sauf les révélations V3 et V4)", () => {
    const textes = JSON.stringify([d.objets, d.indices.filter((i) => !['nom', 'pont'].includes(i.id)), d.salles.map((s) => s.trouvailles)]);
    expect(textes).not.toMatch(/Arcole|Charenton|asile|Mercadier/i);
  });
});

describe('trouver en enquêtant', () => {
  it("une action réussie fait trouver ce qu'il y a : la lettre de sa mère à l'éveil", () => {
    const e = agir(partie(), 'fouiller', d, reussite);
    expect(e.inventaire).toEqual(['lettre-mere']);
    expect(e.nouvelles).toEqual(['eveil-lettre']);
  });
  it('un indice trouvé est noté dans le carnet', () => {
    const e = agir(partie(), 'examiner', d, critique);
    expect(e.indices).toEqual(['note-datee']);
  });
  it('une action ratée ne trouve rien, mais on peut la retenter (coûte un tour de plus)', () => {
    const e = agir(partie(), 'fouiller', d, echec);
    expect(e.inventaire).toEqual([]);
    expect(actionsPossibles(e, d)).toContain('fouiller');
    const f = agir(e, 'fouiller', d, reussite);
    expect(f.inventaire).toEqual(['lettre-mere']);
    expect(f.tour).toBe(2);
    expect(actionsPossibles(f, d)).not.toContain('fouiller');
  });
  it("une action sans rien à trouver ne se tente qu'une fois", () => {
    const e = agir(a(partie(), 'zodiaque'), 'examiner', d, echec);
    expect(actionsPossibles(e, d)).not.toContain('examiner');
  });
  it("une trace humaine apaise l'Isolement : les initiales L. M.", () => {
    const e = { ...a(partie(), 'hypostyle'), isolement: 20 };
    const f = agir(e, 'examiner', d, reussite);
    expect(f.indices).toContain('initiales');
    expect(f.isolement).toBe(20 + 1 - d.reglages.isolement.trace);
  });
  it("la cocarde et l'amulette se trouvent ensemble dans la crypte des offrandes", () => {
    const f = agir(a(partie(), 'offrandes'), 'fouiller', d, reussite);
    expect(f.inventaire).toEqual(['cocarde', 'amulette']);
    expect(f.indices).toContain('cocarde');
  });
  it('le coffre de la tente ne cède qu\'au Serrurier (atout caché)', () => {
    const autre = agir(a(partie('agent'), 'tente'), 'fouiller', d, reussite);
    const serrurier = agir(a(partie('serrurier'), 'tente'), 'fouiller', d, reussite);
    expect(autre.inventaire.filter((o) => o === 'huile')).toHaveLength(1);
    expect(serrurier.inventaire.filter((o) => o === 'huile')).toHaveLength(2);
  });
});

describe('paquetage limité à six places', () => {
  const plein = (): Etat => ({ ...partie(), inventaire: ['huile', 'huile', 'huile', 'amulette', 'plaque', 'tabac'] });
  it('paquetage plein : ce qu\'on trouve reste dans la salle', () => {
    const e = agir(plein(), 'fouiller', d, reussite);
    expect(e.inventaire).toHaveLength(6);
    expect(e.sol['eveil']).toEqual(['lettre-mere']);
    expect(e.restesAuSol).toEqual(['lettre-mere']);
  });
  it("laisser un objet libère une place ; on peut alors prendre ce qui est au sol, sans perdre de tour", () => {
    let e = agir(plein(), 'fouiller', d, reussite);
    expect(prendre(e, d, 'lettre-mere')).toBe(e);
    e = laisser(e, d, 'plaque');
    expect(placesLibres(e, d)).toBe(1);
    const tour = e.tour;
    e = prendre(e, d, 'lettre-mere');
    expect(e.inventaire).toContain('lettre-mere');
    expect(e.sol['eveil']).toEqual(['plaque']);
    expect(e.tour).toBe(tour);
  });
  it('la cocarde ne se laisse jamais', () => {
    const e = { ...partie(), inventaire: ['cocarde'] };
    expect(peutLaisser(e, d, 'cocarde')).toBe(false);
    expect(laisser(e, d, 'cocarde')).toBe(e);
  });
});

describe('utiliser un objet', () => {
  it("l'huile rend 17 tours de torche (sans dépasser le plein) et disparaît ; cela coûte un tour", () => {
    // 17 tours : décision d'Hervé du 8 déc. (12 au départ)
    const e = { ...partie(), torche: 10, inventaire: ['huile', 'huile'] };
    const f = utiliser(e, 'huile', d);
    expect(f.torche).toBe(Math.min(d.reglages.torche.maximum, 10 - 1 + 17));
    expect(f.inventaire).toEqual(['huile']);
    expect(f.tour).toBe(1);
    expect(utiliser({ ...e, torche: 28 }, 'huile', d).torche).toBe(d.reglages.torche.maximum);
  });
  it("un objet réconfortant apaise l'Esprit une seule fois, puis reste comme souvenir", () => {
    const e = { ...partie(), esprit: 50, inventaire: ['lettre-mere'] };
    const f = utiliser(e, 'lettre-mere', d);
    expect(f.esprit).toBe(50 + d.reglages.reconfort.esprit);
    expect(f.inventaire).toEqual(['lettre-mere']);
    expect(peutUtiliser(f, d, 'lettre-mere')).toBe(false);
    expect(utiliser(f, 'lettre-mere', d)).toBe(f);
  });
  it('le Chirurgien tire davantage d\'apaisement des objets réconfortants (atout caché)', () => {
    const e = { ...partie('chirurgien'), esprit: 50, inventaire: ['tabac'] };
    expect(utiliser(e, 'tabac', d).esprit).toBe(50 + d.reglages.reconfort.esprit + d.reglages.reconfort.bonusChirurgien);
  });
  it("l'Esprit ne dépasse jamais 100", () => {
    expect(utiliser({ ...partie(), esprit: 95, inventaire: ['chapelet'] }, 'chapelet', d).esprit).toBe(100);
  });
  it("on n'utilise ni la clé, ni l'amulette, ni les traces (pour l'instant)", () => {
    const e = { ...partie(), inventaire: ['amulette', 'plaque', 'cocarde'] };
    for (const o of e.inventaire) expect(peutUtiliser(e, d, o)).toBe(false);
  });
});

describe('le tambour du marais et les faux indices', () => {
  const versMarais = (esprit: number): Etat => {
    let e: Etat = { ...a(partie(), 'hypostyle'), esprit, inventaire: ['cocarde'] };
    e = allerVers(e, 'marais', d);
    return e;
  };
  it('Esprit haut : le carnet note le vrai rythme', () => {
    const e = versMarais(100);
    expect(e.indices).toContain('tambour');
    expect(e.indices).not.toContain('tambour-faux');
  });
  it("Esprit bas : faux rythme sur un feuillet taché, qui s'efface quand l'Esprit remonte", () => {
    let e = versMarais(50);
    expect(e.indices).toContain('tambour-faux');
    expect(e.indices).not.toContain('tambour');
    e = utiliser({ ...e, inventaire: [...e.inventaire, 'lettre-mere'], esprit: 55 }, 'lettre-mere', d);
    expect(e.indices).not.toContain('tambour-faux');
  });
  it("revenir au marais lucide fait entendre le vrai rythme", () => {
    let e = versMarais(50);
    e = allerVers(e, 'tente', d);
    e = { ...e, esprit: 100 };
    e = allerVers(e, 'marais', d);
    expect(e.indices).toContain('tambour');
  });
  it('écrire dans le carnet ne fait rien trouver', () => {
    expect(ecrire(partie(), d).indices).toEqual([]);
  });
});

describe('tout est trouvable', () => {
  it('un joueur soigneux et chanceux trouve les 10 vrais indices, pour chaque profil', () => {
    for (const profil of d.profils.map((p) => p.id)) {
      let e = partie(profil);
      const ranger = () => {
        for (const o of [...e.inventaire]) {
          if (o === 'huile' && e.torche <= 18) e = utiliser(e, o, d);
          else if (peutUtiliser(e, d, o) && o !== 'huile' && e.esprit < 85) e = utiliser(e, o, d);
          if (e.utilises.includes(o)) e = laisser(e, d, o);
        }
        for (const o of [...(e.sol[e.salle] ?? [])]) e = prendre(e, d, o);
      };
      const enqueter = () => {
        for (const act of actionsPossibles(e, d)) e = agir(e, act, d, critique);
        ranger();
      };
      for (const salle of ['eveil', 'hypostyle', 'zodiaque', 'scribes', 'offrandes', 'hathor', 'marais', 'tente']) {
        if (salle === 'offrandes') e = { ...e, inventaire: [...e.inventaire, 'cle-bronze'] }; // (énigme 1 : voir enigmes.test.ts)
        e = allerVers(e, salle, d);
        enqueter();
      }
      expect(e.fin, profil).toBeNull();
      const vrais = d.indices.filter((i) => !i.faux && !d.enigmes.some((en) => en.revelation.indice === i.id)).map((i) => i.id);
      expect([...e.indices].sort(), profil).toEqual([...vrais].sort());
    }
  });
});
