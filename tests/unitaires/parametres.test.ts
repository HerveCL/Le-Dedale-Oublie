import { describe, expect, it } from 'vitest';
import { lireParametres } from '../../src/moteur/parametres';

describe("options de test dans l'adresse", () => {
  it('lit la graine et le mode rapide', () => {
    expect(lireParametres('?graine=12&rapide')).toEqual({ graine: 12, rapide: true, sansCreatures: false });
    expect(lireParametres('?graine=3&rapide&sanscreatures').sansCreatures).toBe(true);
  });
  it('sans option : hasard libre, animations normales', () => {
    expect(lireParametres('')).toEqual({ graine: undefined, rapide: false, sansCreatures: false });
  });
  it('ignore une graine invalide', () => {
    expect(lireParametres('?graine=abc').graine).toBeUndefined();
    expect(lireParametres('?graine=-3').graine).toBeUndefined();
  });
});
