import { describe, expect, it } from 'vitest';
import { creerHasard, lancerD100 } from '../../src/moteur/hasard';

describe('dé de 100', () => {
  it('donne toujours un nombre entre 1 et 100', () => {
    const hasard = creerHasard(7);
    for (let i = 0; i < 10000; i++) {
      const jet = lancerD100(hasard);
      expect(jet).toBeGreaterThanOrEqual(1);
      expect(jet).toBeLessThanOrEqual(100);
      expect(Number.isInteger(jet)).toBe(true);
    }
  });
  it('rejoue la même suite avec la même graine', () => {
    const a = creerHasard(42);
    const b = creerHasard(42);
    const suiteA = Array.from({ length: 20 }, () => lancerD100(a));
    const suiteB = Array.from({ length: 20 }, () => lancerD100(b));
    expect(suiteA).toEqual(suiteB);
  });
  it('change de suite avec une autre graine', () => {
    const a = creerHasard(1);
    const b = creerHasard(2);
    const suiteA = Array.from({ length: 20 }, () => lancerD100(a));
    const suiteB = Array.from({ length: 20 }, () => lancerD100(b));
    expect(suiteA).not.toEqual(suiteB);
  });
  it('sort chaque valeur de 1 à 100 à peu près aussi souvent', () => {
    const hasard = creerHasard(3);
    const compte = new Array(101).fill(0);
    for (let i = 0; i < 100000; i++) compte[lancerD100(hasard)]++;
    for (let v = 1; v <= 100; v++) {
      expect(compte[v]).toBeGreaterThan(800);
      expect(compte[v]).toBeLessThan(1200);
    }
  });
});
