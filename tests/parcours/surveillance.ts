import { expect, type Page } from '@playwright/test';

/** Relève toute erreur console et toute image ou police qui ne charge pas. */
export function surveiller(page: Page): { verifier: () => void } {
  const problemes: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problemes.push(`Erreur console : ${m.text()}`);
  });
  page.on('pageerror', (e) => problemes.push(`Erreur de page : ${e.message}`));
  page.on('requestfailed', (r) => problemes.push(`Chargement raté : ${r.url()}`));
  page.on('response', (r) => {
    if (r.status() >= 400) problemes.push(`Fichier introuvable (${r.status()}) : ${r.url()}`);
  });
  return { verifier: () => expect(problemes, problemes.join('\n')).toEqual([]) };
}

export async function capturer(page: Page, nom: string): Promise<void> {
  await page.mouse.move(1430, 890); // pas de survol sur les captures
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `tests/captures/${nom}.png` });
}
