import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import { verifierDonnees } from '../../src/moteur/verifierDonnees';

describe('cohérence des données', () => {
  it('toutes les salles citées existent, identifiants bien formés', () => {
    expect(verifierDonnees(donneesDuJeu)).toEqual([]);
  });
  it('repère une salle inconnue dans un passage', () => {
    const casse = {
      ...donneesDuJeu,
      passages: [...donneesDuJeu.passages, { id: 'eveil-nulle-part', entre: ['eveil', 'nulle-part'], tours: 1, condition: 'libre' }],
    };
    expect(verifierDonnees(casse)).toContain('Le passage « eveil-nulle-part » cite une salle inconnue : « nulle-part »');
  });
  it('repère un identifiant avec accent ou majuscule', () => {
    const casse = { ...donneesDuJeu, salles: [...donneesDuJeu.salles, { ...donneesDuJeu.salles[0], id: 'Éveil' }] };
    expect(verifierDonnees(casse)[0]).toMatch(/mal formé/);
  });
  it("aucune salle ne nomme Arcole ni l'asile (règle de narration)", () => {
    const textes = JSON.stringify(donneesDuJeu.salles);
    expect(textes).not.toMatch(/Arcole|Charenton|asile/i);
  });
  it('chaque salle a un récit, sauf la sortie', () => {
    for (const s of donneesDuJeu.salles) if (!s.sortie) expect(s.recit.length).toBeGreaterThan(20);
  });
});
