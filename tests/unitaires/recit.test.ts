import { describe, expect, it } from 'vitest';
import { donneesDuJeu } from '../../src/moteur/donnees';
import { nouvellePartie } from '../../src/moteur/labyrinthe';
import { deductions, objectifActuel, passagesFermesVisibles, sortieSansVerite } from '../../src/moteur/recit';
import { verifierDonnees } from '../../src/moteur/verifierDonnees';

const d = donneesDuJeu;
const partie = () => nouvellePartie(d, 'agent');

describe('aides de lecture (piste A)', () => {
  it('données valables', () => {
    expect(verifierDonnees(d)).toEqual([]);
  });
  it("l'objectif évolue avec les indices : sortie, voix, nom, pont", () => {
    expect(objectifActuel(partie(), d)).toBe('Trouver la sortie');
    expect(objectifActuel({ ...partie(), indices: ['voix'] }, d)).toBe("Comprendre qui m'appelle");
    expect(objectifActuel({ ...partie(), indices: ['voix', 'nom'] }, d)).toBe('Retrouver le pont');
    expect(objectifActuel({ ...partie(), indices: ['nom', 'voix', 'pont'] }, d)).toBe('Remonter vers la sortie');
  });
  it('« Ce que je sais » : une déduction par indice clé ou trace, dans l\'ordre trouvé, rien pour les autres', () => {
    expect(deductions(partie(), d)).toEqual([]);
    const e = { ...partie(), indices: ['note-datee', 'voix', 'cocarde', 'date'] };
    expect(deductions(e, d).map((i) => i.id)).toEqual(['voix', 'cocarde', 'date']);
    for (const id of [...d.reglages.verite.indices, ...d.reglages.verite.traces]) {
      expect(d.indices.find((i) => i.id === id)?.deduction, id).toBeTruthy();
    }
  });
  it('la faille se voit dans la salle hypostyle tant que la cocarde manque', () => {
    const e = { ...partie(), salle: 'hypostyle' };
    expect(passagesFermesVisibles(e, d).map((p) => p.id)).toEqual(['hypostyle-marais']);
    expect(passagesFermesVisibles({ ...e, inventaire: ['cocarde'] }, d)).toEqual([]);
    expect(passagesFermesVisibles(partie(), d)).toEqual([]); // rien à l'éveil
  });
  it('sortir sans la vérité demande confirmation ; avec la vérité, non', () => {
    expect(sortieSansVerite(partie(), d, 'sortie')).toBe(true);
    expect(sortieSansVerite(partie(), d, 'hypostyle')).toBe(false);
    const verite = { ...partie(), indices: ['date', 'voix', 'nom', 'pont', 'cocarde'] };
    expect(sortieSansVerite(verite, d, 'sortie')).toBe(false);
  });
});
