import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import { allerVers, chemin, ecrire, nouvellePartie, passerUnTour, sallesConnues, voisins } from '../../src/moteur/labyrinthe';

// Ces règles se testent sans les créatures, qui ont leurs propres tests (creatures.test.ts).
const d = { ...donneesDuJeu, creatures: [] };
const sansCocarde = nouvellePartie(d, 'antiquaire');
const avecCocarde = { ...sansCocarde, inventaire: ['cocarde', 'cle-bronze'], enigmes: ['enigme-1', 'enigme-2', 'enigme-3', 'enigme-4'] };

describe('début de partie', () => {
  it("commence à l'éveil, tour 0, torche à 30 tours", () => {
    const e = nouvellePartie(d, 'antiquaire');
    expect(e).toMatchObject({ profil: 'antiquaire', salle: 'eveil', tour: 0, torche: 30, visitees: ['eveil'], dernierJet: null, fin: null });
  });
});

describe('plan du labyrinthe (bible)', () => {
  it('compte 10 salles et 10 passages', () => {
    expect(d.salles).toHaveLength(10);
    expect(d.passages).toHaveLength(10);
  });
  it("depuis l'hypostyle : éveil 2, zodiaque 1, Hathor 2, marais 2", () => {
    const v = Object.fromEntries(voisins('hypostyle', d, avecCocarde).map((x) => [x.salle, x.tours]));
    expect(v).toEqual({ eveil: 2, zodiaque: 1, hathor: 2, marais: 2 });
  });
  it('les scribes ne se rejoignent que par le zodiaque', () => {
    expect(voisins('scribes', d, avecCocarde).map((x) => x.salle)).toEqual(['zodiaque']);
  });
  it('au début, les passages fermés (bronze, faille, pont, sorties) restent fermés', () => {
    expect(voisins('hypostyle', d, sansCocarde).map((x) => x.salle).sort()).toEqual(['eveil', 'hathor', 'zodiaque']);
    expect(voisins('hathor', d, sansCocarde).map((x) => x.salle)).toEqual(['hypostyle']);
    expect(voisins('zodiaque', d, sansCocarde).map((x) => x.salle).sort()).toEqual(['hypostyle', 'scribes']);
    expect(voisins('tente', d, sansCocarde).map((x) => x.salle)).toEqual(['marais']);
  });
  it('chaque énigme ouvre son passage ; la clé de bronze ouvre la porte des offrandes', () => {
    const avec = (enigmes: string[], inventaire: string[] = []) => ({ ...sansCocarde, enigmes, inventaire });
    expect(voisins('zodiaque', d, avec([], ['cle-bronze'])).map((x) => x.salle)).toContain('offrandes');
    expect(voisins('hathor', d, avec(['enigme-2'])).map((x) => x.salle)).toContain('sortie');
    expect(voisins('tente', d, avec(['enigme-3'])).map((x) => x.salle)).toContain('pont');
    expect(voisins('pont', d, avec(['enigme-4'])).map((x) => x.salle)).toContain('sortie');
  });
  it('la faille vers le marais ne s\'ouvre que si le lieutenant porte la cocarde', () => {
    expect(voisins('hypostyle', d, sansCocarde).map((x) => x.salle)).not.toContain('marais');
    expect(voisins('hypostyle', d, avecCocarde).map((x) => x.salle)).toContain('marais');
  });
});

describe('déplacement et temps', () => {
  it("aller à l'hypostyle coûte 2 tours de marche et 2 tours de torche", () => {
    const e = allerVers(nouvellePartie(d, 'antiquaire'), 'hypostyle', d);
    expect(e).toMatchObject({ salle: 'hypostyle', tour: 2, torche: 28, dernierTrajet: 2, fin: null });
    expect(e.visitees).toEqual(['eveil', 'hypostyle']);
  });
  it('on ne connaît que les salles visitées et celles au bout de leurs passages', () => {
    const e = nouvellePartie(d, 'antiquaire');
    expect(sallesConnues(e, d).sort()).toEqual(['eveil', 'hypostyle']);
    expect(chemin(e, 'zodiaque', d)).toBeNull();
  });
  it('le déplacement automatique prend le plus court chemin par les salles visitées', () => {
    let e = nouvellePartie(d, 'antiquaire');
    e = allerVers(e, 'hypostyle', d);
    e = allerVers(e, 'zodiaque', d);
    e = allerVers(e, 'scribes', d);
    expect(e.tour).toBe(4);
    const c = chemin(e, 'eveil', d);
    expect(c).toEqual({ etapes: ['zodiaque', 'hypostyle', 'eveil'], tours: 4 });
    e = allerVers(e, 'eveil', d);
    expect(e).toMatchObject({ salle: 'eveil', tour: 8, torche: 22, dernierTrajet: 4 });
  });
  it('on ne traverse pas une salle jamais visitée pour aller plus loin', () => {
    let e = allerVers({ ...nouvellePartie(d, 'antiquaire'), enigmes: ['enigme-2'] }, 'hypostyle', d);
    expect(chemin(e, 'scribes', d)).toBeNull(); // il faut d'abord passer par le zodiaque
    e = allerVers(e, 'hathor', d);
    expect(chemin(e, 'sortie', d)).toEqual({ etapes: ['sortie'], tours: 2 });
  });
  it('rien ne se passe si la salle est inconnue ou si on y est déjà', () => {
    const e = nouvellePartie(d, 'antiquaire');
    expect(allerVers(e, 'pont', d)).toBe(e);
    expect(allerVers(e, 'eveil', d)).toBe(e);
  });
});

describe('torche et fin « L’abandon »', () => {
  it('la torche baisse d’un cran par tour', () => {
    const e = passerUnTour(nouvellePartie(d, 'antiquaire'), d);
    expect(e.torche).toBe(29);
    expect(e.tour).toBe(1);
  });
  it('torche éteinte : fin « L’abandon », le lieutenant s’arrête en chemin', () => {
    let e = { ...nouvellePartie(d, 'antiquaire'), torche: 1 };
    e = allerVers(e, 'hypostyle', d);
    expect(e.fin).toBe('abandon');
    expect(e.torche).toBe(0);
    expect(e.salle).toBe('eveil'); // il n'est pas arrivé
  });
  it('la torche ne descend jamais sous zéro et plus rien ne bouge après la fin', () => {
    let e = { ...nouvellePartie(d, 'antiquaire'), torche: 1 };
    e = allerVers(e, 'hypostyle', d);
    const apres = allerVers(e, 'hypostyle', d);
    expect(apres).toBe(e);
    expect(passerUnTour(e, d).torche).toBe(0);
  });
  it('en écrivant dans le carnet à chaque salle, la torche s’éteint au tour 30 : « L’abandon »', () => {
    let e = ecrire({ ...nouvellePartie(d, 'chirurgien'), inventaire: ['cle-bronze'] }, d);
    const route = ['hypostyle', 'zodiaque', 'scribes', 'zodiaque', 'offrandes', 'zodiaque', 'hypostyle', 'hathor',
      'hypostyle', 'eveil', 'hypostyle', 'eveil', 'hypostyle', 'eveil', 'hypostyle'];
    for (const s of route) {
      if (e.fin) break;
      e = allerVers(e, s, d);
      if (!e.fin) e = ecrire(e, d);
    }
    expect(e.fin).toBe('abandon');
    expect(e.tour).toBe(30);
    expect(e.esprit).toBeGreaterThan(0);
  });
});

describe('sortie', () => {
  it('atteindre la sortie sans indices clés : fin « Sortir ignorant »', () => {
    let e = { ...nouvellePartie(d, 'antiquaire'), enigmes: ['enigme-2'] };
    for (const s of ['hypostyle', 'hathor', 'sortie']) e = allerVers(e, s, d);
    expect(e.fin).toBe('sortir-ignorant');
    expect(e.tour).toBe(6);
    expect(e.torche).toBe(24);
  });
  it('si la torche s’éteint au dernier pas avant la sortie, c’est l’abandon', () => {
    let e = { ...nouvellePartie(d, 'antiquaire'), enigmes: ['enigme-2'] };
    for (const s of ['hypostyle', 'hathor']) e = allerVers(e, s, d);
    e = { ...e, torche: 2 };
    e = allerVers(e, 'sortie', d);
    expect(e.fin).toBe('abandon');
  });
  it('atteindre la sortie avec les 4 indices des énigmes et une trace : « Sortir avec la vérité »', () => {
    const base = { ...nouvellePartie(d, 'antiquaire'), enigmes: ['enigme-2'], indices: ['date', 'voix', 'nom', 'pont'] };
    const aller = (e: typeof base) => ['hypostyle', 'hathor', 'sortie'].reduce((x, s) => allerVers(x, s, d), e);
    expect(aller(base).fin).toBe('sortir-ignorant'); // sans trace
    expect(aller({ ...base, indices: [...base.indices, 'cocarde'] }).fin).toBe('verite');
    expect(aller({ ...base, indices: ['date', 'voix', 'nom', 'lettre-lucien'] }).fin).toBe('sortir-ignorant'); // sans V4
  });
});
