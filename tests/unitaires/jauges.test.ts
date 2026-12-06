import { describe, expect, it } from 'vitest';
import { etatJauge } from '../../src/moteur/jauges';
import reglages from '../../src/donnees/reglages.json';

const seuil = reglages.seuilAlertePourcent;

describe('jauges', () => {
  it('pleine au départ, sans alerte', () => {
    expect(etatJauge(reglages.esprit.depart, reglages.esprit.maximum, seuil)).toEqual({
      pourcent: 100,
      alerte: false,
    });
  });
  it('passe en alerte sous 20 %', () => {
    expect(etatJauge(19, 100, seuil).alerte).toBe(true);
    expect(etatJauge(20, 100, seuil).alerte).toBe(false);
  });
  it('calcule le pourcentage de la torche en tours', () => {
    expect(etatJauge(15, 30, seuil)).toEqual({ pourcent: 50, alerte: false });
    expect(etatJauge(5, 30, seuil)).toEqual({ pourcent: 17, alerte: true });
  });
  it('reste entre 0 et 100', () => {
    expect(etatJauge(-5, 100, seuil).pourcent).toBe(0);
    expect(etatJauge(150, 100, seuil).pourcent).toBe(100);
    expect(etatJauge(3, 0, seuil).pourcent).toBe(0);
  });
  it('le seuil et les mots d’alerte viennent des réglages', () => {
    expect(seuil).toBe(20);
    expect(reglages.motsAlerte.torche).toBe('presque éteinte');
  });
});
