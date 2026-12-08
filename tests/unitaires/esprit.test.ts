import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import {
  agir, allerVers, ecrire, etatFolie, hallucine, nouvellePartie, passerUnTour, peutEcrire,
} from '../../src/moteur/labyrinthe';
import type { Hasard } from '../../src/moteur/hasard';
import type { Etat } from '../../src/moteur/types';

// Ces règles se testent sans les créatures, qui ont leurs propres tests (creatures.test.ts).
const d = { ...donneesDuJeu, creatures: [] };
const deFixe = (n: number): Hasard => () => (n - 1) / 100;
const partie = (): Etat => nouvellePartie(d, 'antiquaire');

describe('Esprit et Isolement', () => {
  it("départ : Esprit plein, Isolement nul", () => {
    expect(partie()).toMatchObject({ esprit: 100, isolement: 0 });
  });
  it("chaque tour sans trace humaine, l'Isolement monte d'un cran", () => {
    let e = partie();
    for (let i = 0; i < 3; i++) e = passerUnTour(e, d);
    expect(e.isolement).toBe(3);
    expect(e.esprit).toBe(100); // sous le palier de 4 : pas encore de perte
  });
  it("l'Isolement élevé ronge l'Esprit de plus en plus vite", () => {
    let e = partie();
    const pertes: number[] = [];
    for (let i = 0; i < 12; i++) {
      const avant = e.esprit;
      e = passerUnTour(e, d);
      pertes.push(avant - e.esprit);
    }
    expect(pertes).toEqual([0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3]);
  });
  it('le noir use l’Esprit quand la torche est presque éteinte', () => {
    const e = passerUnTour({ ...partie(), torche: 6 }, d); // 5 tours restants : 17 %
    expect(e.esprit).toBe(100 - 1);
  });
  it("écrire dans le carnet coûte un tour, sans dé, et apaise l'Isolement", () => {
    let e = partie();
    for (let i = 0; i < 14; i++) e = passerUnTour(e, d);
    e = ecrire(e, d);
    expect(e.tour).toBe(15);
    expect(e.isolement).toBe(5);
    expect(e.dernierJet).toBeNull();
    expect(e.aEcrit).toBe(true);
    expect(peutEcrire(e)).toBe(false); // une fois par salle
    expect(ecrire(e, d)).toBe(e);
  });
  it('sans jamais écrire, l’Esprit cède avant la torche : fin « Folie » au tour 29', () => {
    let e = partie();
    let cible = 'hypostyle';
    while (!e.fin) {
      e = allerVers(e, cible, d);
      cible = cible === 'hypostyle' ? 'eveil' : 'hypostyle';
    }
    expect(e.fin).toBe('folie');
    expect(e.tour).toBe(29);
    expect(e.esprit).toBe(0);
    expect(e.torche).toBeGreaterThan(0);
  });
  it("l'impossible : passer sous la faille la première fois coûte 5 d'Esprit, une seule fois", () => {
    const base = { ...allerVers(partie(), 'hypostyle', d), inventaire: ['cocarde'] };
    const versHathor = allerVers(base, 'hathor', d); // même durée (2 tours), sans faille
    const versMarais = allerVers(base, 'marais', d);
    expect(versHathor.esprit - versMarais.esprit).toBe(5);
    const tente = allerVers(versMarais, 'tente', d);
    const retour = allerVers(allerVers(tente, 'marais', d), 'tente', d);
    // aucune nouvelle perte « impossible » : seules l'Isolement et le noir comptent ensuite
    let attendu = tente;
    for (let i = 0; i < 2; i++) attendu = passerUnTour(attendu, d);
    expect(retour.esprit).toBe(attendu.esprit);
  });
});

describe("l'occulte et les échecs graves", () => {
  it("déchiffrer abîme toujours un peu l'Esprit, même réussi", () => {
    const base = allerVers(partie(), 'hypostyle', d);
    const reussi = agir(base, 'dechiffrer', d, deFixe(30));
    expect(reussi.dernierJet?.resultat).toBe('reussite');
    expect(base.esprit - reussi.esprit).toBe(2);
    const rate = agir(base, 'dechiffrer', d, deFixe(80));
    expect(base.esprit - rate.esprit).toBe(4);
    const critique = agir(base, 'dechiffrer', d, deFixe(2));
    expect(base.esprit - critique.esprit).toBe(0);
  });
  it("échec grave : perte d'Esprit et torche affaiblie", () => {
    const e = agir(partie(), 'examiner', d, deFixe(99));
    expect(e.esprit).toBe(95);
    expect(e.torche).toBe(30 - 1 - 3);
  });
  it("si l'Esprit et la torche tombent ensemble, c'est la folie qui l'emporte", () => {
    const e = agir({ ...partie(), esprit: 4, torche: 3 }, 'examiner', d, deFixe(99));
    expect(e.fin).toBe('folie');
  });
});

describe('états de folie et hallucinations', () => {
  it('lucide à 60 et plus, troublé de 30 à 59, délirant sous 30', () => {
    expect(etatFolie({ ...partie(), esprit: 60 }, d)).toBe('lucide');
    expect(etatFolie({ ...partie(), esprit: 59 }, d)).toBe('trouble');
    expect(etatFolie({ ...partie(), esprit: 30 }, d)).toBe('trouble');
    expect(etatFolie({ ...partie(), esprit: 29 }, d)).toBe('delirant');
  });
  it("hallucinations à partir d'un Isolement de 12", () => {
    expect(hallucine({ ...partie(), isolement: 11 }, d)).toBe(false);
    expect(hallucine({ ...partie(), isolement: 12 }, d)).toBe(true);
  });
});
