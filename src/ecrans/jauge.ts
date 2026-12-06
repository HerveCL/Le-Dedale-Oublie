import { etatJauge } from '../moteur/jauges';
import { el } from './outils';

export function creerJauge(options: {
  nom: string;
  test: string;
  valeur: number;
  maximum: number;
  seuilPourcent: number;
  motAlerte: string;
  largeur: number;
}): HTMLElement {
  const etat = etatJauge(options.valeur, options.maximum, options.seuilPourcent);
  // Pas de chiffre (décision d'Hervé) : seulement le mot d'alerte sous 20 %.
  const texte = etat.alerte ? options.motAlerte : '';
  return el(
    'div',
    {
      class: etat.alerte ? 'jauge alerte' : 'jauge',
      'data-test': options.test,
      style: `width:${options.largeur}px`,
    },
    [
      el('div', { class: 'jauge-ligne' }, [
        el('span', {}, [options.nom]),
        el('span', { class: 'jauge-valeur' }, [texte]),
      ]),
      el('div', { class: 'jauge-barre' }, [
        el('div', { class: 'jauge-remplissage', style: `width:${etat.pourcent}%` }),
      ]),
    ],
  );
}
