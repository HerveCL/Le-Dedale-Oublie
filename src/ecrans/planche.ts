import { el } from './outils';

/**
 * Cadre de planche gravée. Si l'image manque (pas de chemin, ou fichier introuvable),
 * on garde le cadre vide avec sa légende : jamais d'erreur visible.
 */
export function creerPlanche(legende: string, image?: string, hauteur?: number): HTMLElement {
  const cadre = el('div', { class: 'planche-image', 'data-test': 'planche-image' });
  if (hauteur) cadre.style.height = `${hauteur}px`;
  if (image) {
    const img = el('img', { alt: legende });
    img.addEventListener('error', () => img.remove());
    img.src = image;
    cadre.append(img);
  }
  return el('figure', { class: 'planche', 'data-test': 'planche', style: 'margin:0' }, [
    cadre,
    el('figcaption', { class: 'legende' }, [legende]),
  ]);
}
