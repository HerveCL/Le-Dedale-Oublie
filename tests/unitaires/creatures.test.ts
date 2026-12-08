import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import { actionsPossibles, agir, allerVers, ecrire, nouvellePartie, peutEcrire } from '../../src/moteur/labyrinthe';
import { creaturesProches, fuir, peutRepousser, repousser, seCacher } from '../../src/moteur/creatures';
import { positionCreature } from '../../src/moteur/rondes';
import { enigmeDeLaSalle } from '../../src/moteur/enigmes';
import type { Etat } from '../../src/moteur/types';
import { verifierDonnees } from '../../src/moteur/verifierDonnees';

const d = donneesDuJeu;
const gardien = d.creatures.find((c) => c.id === 'gardien')!;
const camarade = d.creatures.find((c) => c.id === 'camarade')!;
const reussite = () => 0; // 1
const echec = () => 0.9; // 91
const grave = () => 0.99; // 100

/** Le lieutenant dans une salle, au tour donné, face au gardien (ou non). */
function face(salle: string, tour: number, plus: Partial<Etat> = {}): Etat {
  return { ...nouvellePartie(d, 'agent'), salle, tour, precedente: 'eveil', visitees: ['eveil', 'hypostyle', salle], rencontre: 'gardien', ...plus };
}

describe('les créatures et leur ronde', () => {
  it('données valables ; chacune reste dans sa strate (bible)', () => {
    expect(verifierDonnees(d)).toEqual([]);
    expect([...new Set(gardien.ronde)].sort()).toEqual(['hathor', 'hypostyle', 'zodiaque']);
    expect([...new Set(camarade.ronde)].sort()).toEqual(['marais', 'tente']);
  });
  it('elles avancent d\'un pas tous les 2 tours', () => {
    const lieux = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => positionCreature(gardien, t, d));
    expect(lieux).toEqual(['hypostyle', 'hypostyle', 'hathor', 'hathor', 'zodiaque', 'zodiaque', 'hypostyle', 'hypostyle', 'hathor']);
  });
  it('arriver dans la salle d\'une créature déclenche la rencontre, et arrête la marche', () => {
    // Tour 6 : le gardien revient dans l'hypostyle
    let e = { ...nouvellePartie(d, 'agent'), tour: 4 };
    e = allerVers(e, 'hypostyle', d);
    expect(e.tour).toBe(6);
    expect(e.rencontre).toBe('gardien');
    expect(e.precedente).toBe('eveil');
  });
  it('pendant une rencontre, on ne peut que fuir, se cacher ou repousser', () => {
    const e = face('hypostyle', 4);
    expect(actionsPossibles(e, d)).toEqual([]);
    expect(peutEcrire(e)).toBe(false);
    expect(allerVers(e, 'zodiaque', d)).toBe(e);
    expect(enigmeDeLaSalle({ ...e, salle: 'hathor' }, d)).toBeUndefined();
  });
  it('une créature voisine s\'entend avant de se voir', () => {
    const e = { ...nouvellePartie(d, 'agent'), tour: 0 };
    expect(creaturesProches(e, d, ['hypostyle']).map((c) => c.id)).toEqual(['gardien']);
  });
});

describe('fuir, se cacher, repousser', () => {
  it('fuir : 2 tours de course jusqu\'à la salle précédente ; une rencontre coûte toujours', () => {
    const e = fuir(face('hypostyle', 4), d);
    expect(e.rencontre).toBeNull();
    expect(e.salle).toBe('eveil');
    expect(e.tour).toBe(6);
    expect(e.torche).toBe(30 - 2);
    expect(e.derniereRencontre?.issue).toBe('fuite');
  });
  it('se cacher réussi : rien, sauf le tour passé ; la créature ne revient pas avant quelques tours', () => {
    const e = seCacher(face('hypostyle', 0), d, reussite);
    expect(e.derniereRencontre).toMatchObject({ issue: 'cache', valeur: 60 });
    expect(e.esprit).toBe(100);
    expect(e.tour).toBe(1);
    expect(e.rencontre).toBeNull(); // le gardien est encore là, mais il est passé
    // Tour 6 : sa ronde le ramène dans l'hypostyle, mais il le laisse en paix (répit de 16 tours)
    expect(ecrire({ ...e, tour: 5 }, d).rencontre).toBeNull();
    // Tour 18 : le répit est fini et sa ronde le ramène : il le retrouve
    expect(ecrire({ ...e, tour: 17 }, d).rencontre).toBe('gardien');
  });
  it('se cacher raté : la créature le trouve, grosse perte d\'Esprit', () => {
    const e = seCacher(face('hypostyle', 4), d, echec);
    expect(e.derniereRencontre?.issue).toBe('atteint');
    expect(100 - e.esprit).toBeGreaterThanOrEqual(d.reglages.creatures.atteintEsprit);
  });
  it('échec grave : le souffle glacé frappe aussi la torche', () => {
    const e = seCacher(face('hypostyle', 4), d, grave);
    expect(e.derniereRencontre?.issue).toBe('souffle');
    expect(e.torche).toBe(30 - 1 - d.reglages.creatures.souffleTorche);
  });
  it('repousser demande l\'amulette ; −5 Esprit, toujours efficace', () => {
    expect(peutRepousser(face('hypostyle', 4))).toBe(false);
    expect(repousser(face('hypostyle', 4), d).rencontre).toBe('gardien');
    const e = repousser(face('hypostyle', 4, { inventaire: ['amulette'] }), d);
    expect(e.derniereRencontre?.issue).toBe('repousse');
    expect(e.esprit).toBe(100 - d.reglages.creatures.repousserEsprit);
    expect(e.inventaire).toEqual(['amulette']); // elle sert encore
  });
  it('le camarade sans visage hante le marais et la tente', () => {
    const e = { ...nouvellePartie(d, 'agent'), salle: 'marais', tour: 0, visitees: ['tente', 'marais'], inventaire: ['cocarde'] };
    const f = agir(e, 'examiner', d, echec); // tour 1 : il est encore dans la tente
    expect(f.rencontre).toBeNull();
    expect(ecrire(f, d).rencontre).toBe('camarade'); // tour 2 : il arrive au marais
  });
});
