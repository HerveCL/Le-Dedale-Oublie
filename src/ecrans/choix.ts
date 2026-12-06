import { el } from './outils';

const CHIFFRES_ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function tours(n: number): string {
  return n > 1 ? `${n} tours` : `${n} tour`;
}

/** Un choix numéroté en chiffres romains, en lapis, avec son coût en brun clair. */
export function boutonChoix(numero: number, libelle: string, cout: string, test: string, action: () => void) {
  const bouton = el('button', { class: 'choix', 'data-test': test }, [
    `${CHIFFRES_ROMAINS[numero] ?? numero + 1}. ${libelle} `,
    el('span', { class: 'cout' }, [`· ${cout}`]),
  ]);
  bouton.addEventListener('click', action);
  return bouton;
}
