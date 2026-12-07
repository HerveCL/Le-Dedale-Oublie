import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import { nouvellePartie, voisins } from '../../src/moteur/labyrinthe';
import {
  caracteristiqueEnigme, coutVision, enigmeDeLaSalle, optionsReflexion, placesFixes, tenterDe, tenterReflexion, tenterVision, texteRevelation,
} from '../../src/moteur/enigmes';
import type { Etat } from '../../src/moteur/types';
import { verifierDonnees } from '../../src/moteur/verifierDonnees';

const d = donneesDuJeu;
const reussite = () => 0; // 1 : réussite critique
const echec = () => 0.9; // 91 : raté
const grave = () => 0.99; // 100 : échec grave
const en = (id: string) => d.enigmes.find((x) => x.id === id)!;

function dans(salle: string, profil = 'chirurgien', plus: Partial<Etat> = {}): Etat {
  return { ...nouvellePartie(d, profil), salle, visitees: ['eveil', salle], ...plus };
}

describe('données des énigmes', () => {
  it('4 énigmes, chacune dans sa salle, qui révèlent V1 à V4', () => {
    expect(verifierDonnees(d)).toEqual([]);
    expect(d.enigmes.map((e) => [e.salle, e.revelation.indice])).toEqual([
      ['zodiaque', 'date'], ['hathor', 'voix'], ['tente', 'nom'], ['pont', 'pont'],
    ]);
  });
  it('caractéristiques et visions de la bible : Intelligence −10, Occultisme −15, Sang-froid −15, Sang-froid −20', () => {
    expect(d.enigmes.map((e) => [e.de.caracteristique, e.vision.esprit])).toEqual([
      ['intelligence', 10], ['occultisme', 15], ['sang-froid', 15], ['sang-froid', 20],
    ]);
  });
  it('« Arcole » n\'apparaît que dans la révélation du tambour (V4)', () => {
    const sansV4 = JSON.stringify(d.enigmes.map((e) => (e.id === 'enigme-4' ? { ...e, revelation: null } : e)));
    expect(sansV4).not.toMatch(/Arcole/);
    expect(en('enigme-4').revelation.texte).toMatch(/Arcole/);
  });
});

describe('les trois voies', () => {
  it('réfléchir : la bonne date (Verseau, premier décan) donne V1 et la clé de bronze, en un tour', () => {
    const e = tenterReflexion(dans('zodiaque'), 'enigme-1', ['verseau', '1'], d);
    expect(e.enigmes).toEqual(['enigme-1']);
    expect(e.indices).toContain('date');
    expect(e.inventaire).toContain('cle-bronze');
    expect(e.tour).toBe(1);
    expect(voisins('zodiaque', d, e).map((v) => v.salle)).toContain('offrandes');
  });
  it('réfléchir : une mauvaise réponse coûte un tour, rien d\'autre', () => {
    const e = tenterReflexion(dans('zodiaque'), 'enigme-1', ['capricorne', '1'], d);
    expect(e.enigmes).toEqual([]);
    expect(e.tour).toBe(1);
    expect(e.esprit).toBe(100);
    expect(e.derniereEnigme).toMatchObject({ voie: 'reflexion', resultat: 'ratee' });
  });
  it('le dé : réussi, l\'énigme est résolue ; raté, −5 Esprit ; échec grave, −10 et la torche faiblit', () => {
    expect(tenterDe(dans('zodiaque'), 'enigme-1', d, reussite).enigmes).toEqual(['enigme-1']);
    const rate = tenterDe(dans('zodiaque'), 'enigme-1', d, echec);
    expect(rate.esprit).toBe(95);
    expect(rate.enigmes).toEqual([]);
    const pire = tenterDe(dans('zodiaque'), 'enigme-1', d, grave);
    expect(pire.esprit).toBe(90);
    expect(pire.torche).toBe(30 - 1 - d.reglages.de.echecGraveTorche);
  });
  it('la vision réussit toujours, contre de l\'Esprit', () => {
    const e = tenterVision(dans('hathor'), 'enigme-2', d);
    expect(e.enigmes).toEqual(['enigme-2']);
    expect(e.esprit).toBe(85);
    expect(voisins('hathor', d, e).map((v) => v.salle)).toContain('sortie');
  });
  it('une énigme résolue ne se tente plus', () => {
    const e = tenterVision(dans('hathor'), 'enigme-2', d);
    expect(enigmeDeLaSalle(e, d)).toBeUndefined();
    expect(tenterVision(e, 'enigme-2', d)).toBe(e);
  });
  it('on ne tente une énigme que dans sa salle', () => {
    const e = dans('hypostyle');
    expect(tenterVision(e, 'enigme-2', d)).toBe(e);
  });
});

describe('la frise d\'Hathor', () => {
  const fragments = ['fragment-bouche', 'fragment-autre', 'fragment-oreille'];
  it('réfléchir demande les fragments relevés ; bouche, l\'autre, oreille', () => {
    const sans = dans('hathor');
    expect(optionsReflexion(sans, en('enigme-2'))).toEqual([]);
    expect(tenterReflexion(sans, 'enigme-2', fragments, d)).toBe(sans);
    const avec = dans('hathor', 'chirurgien', { indices: fragments });
    expect(tenterReflexion(avec, 'enigme-2', fragments, d).indices).toContain('voix');
    expect(tenterReflexion(avec, 'enigme-2', [fragments[1], fragments[0], fragments[2]], d).enigmes).toEqual([]);
  });
  it('l\'Antiquaire a déjà placé la bouche : deux fragments suffisent', () => {
    const e = dans('hathor', 'antiquaire', { indices: ['fragment-autre', 'fragment-oreille'] });
    expect(placesFixes(e, en('enigme-2'))).toEqual([0]);
    expect(tenterReflexion(e, 'enigme-2', fragments, d).enigmes).toEqual(['enigme-2']);
  });
  it('le Copiste lit l\'inscription pour 5 d\'Esprit seulement', () => {
    expect(coutVision(dans('hathor', 'copiste'), en('enigme-2'))).toBe(5);
    expect(tenterVision(dans('hathor', 'copiste'), 'enigme-2', d).esprit).toBe(95);
  });
});

describe("l'appel des absents", () => {
  it('Lucien Mercadier est le bon nom ; un mauvais nom coûte un tour et 5 d\'Esprit', () => {
    expect(tenterReflexion(dans('tente'), 'enigme-3', ['lucien-mercadier'], d).indices).toContain('nom');
    const faux = tenterReflexion(dans('tente'), 'enigme-3', ['louis-mercier'], d);
    expect(faux.esprit).toBe(95);
    expect(faux.tour).toBe(1);
  });
  it('le Copiste écarte deux noms', () => {
    expect(optionsReflexion(dans('tente', 'copiste'), en('enigme-3'))).toEqual(['louis-mercier', 'lucien-mercadier']);
    expect(optionsReflexion(dans('tente'), en('enigme-3'))).toHaveLength(4);
  });
  it('le nom fait apparaître le pont', () => {
    const e = tenterVision(dans('tente'), 'enigme-3', d);
    expect(voisins('tente', d, e).map((v) => v.salle)).toContain('pont');
  });
});

describe('le tambour', () => {
  it('coup, coup, roulement, coup ; le faux rythme échoue', () => {
    expect(tenterReflexion(dans('pont'), 'enigme-4', ['coup', 'coup', 'roulement', 'coup'], d).indices).toContain('pont');
    expect(tenterReflexion(dans('pont'), 'enigme-4', ['coup', 'roulement', 'coup', 'coup'], d).enigmes).toEqual([]);
  });
  it('au 3e essai raté, le camarade sans visage l\'atteint (−20 Esprit), puis tout recommence', () => {
    let e = dans('pont');
    const faux = ['coup', 'roulement', 'coup', 'coup'];
    e = tenterReflexion(e, 'enigme-4', faux, d);
    e = tenterReflexion(e, 'enigme-4', faux, d);
    expect(e.essais['enigme-4']).toBe(2);
    const avant = e.esprit;
    e = tenterReflexion(e, 'enigme-4', faux, d);
    expect(e.derniereEnigme?.resultat).toBe('atteint');
    expect(e.essais['enigme-4']).toBe(0);
    expect(avant - e.esprit).toBeGreaterThanOrEqual(20);
  });
  it('le Serrurier peut jouer le dé en Habileté', () => {
    expect(caracteristiqueEnigme(dans('pont', 'serrurier'), en('enigme-4'))).toBe('habilete');
    expect(caracteristiqueEnigme(dans('pont', 'chirurgien'), en('enigme-4'))).toBe('sang-froid');
  });
  it('la révélation du pont ouvre la sortie', () => {
    const e = tenterVision(dans('pont'), 'enigme-4', d);
    expect(voisins('pont', d, e).map((v) => v.salle)).toContain('sortie');
  });
});

describe('révélation de la frise', () => {
  it('« C\'était sa voix. Celle de Lucien. » seulement si le nom était déjà connu', () => {
    const avant = tenterVision(dans('hathor'), 'enigme-2', d);
    expect(texteRevelation(avant, en('enigme-2'))).toMatch(/Je ne veux pas savoir/);
    const apres = tenterVision(dans('hathor', 'chirurgien', { indices: ['nom'] }), 'enigme-2', d);
    expect(texteRevelation(apres, en('enigme-2'))).toMatch(/Celle de Lucien/);
  });
});
