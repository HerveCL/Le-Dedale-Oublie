import { expect, type Page } from '@playwright/test';

/** Vérifie qu'aucun texte ne déborde de son cadre et que l'écran reste en 1440 × 900. */
export async function verifierMiseEnPage(page: Page): Promise<void> {
  const resultat = await page.evaluate(() => {
    const debordements: string[] = [];
    for (const n of document.querySelectorAll<HTMLElement>('.page, .choix, .carnet, .fin-bloc')) {
      if (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1) {
        debordements.push(`${n.className} « ${(n.textContent ?? '').slice(0, 40)} »`);
      }
    }
    return {
      debordements,
      largeur: document.documentElement.scrollWidth,
      hauteur: document.documentElement.scrollHeight,
    };
  });
  expect(resultat.debordements, 'Texte qui déborde').toEqual([]);
  expect([resultat.largeur, resultat.hauteur]).toEqual([1440, 900]);
}

export async function aller(page: Page, salle: string): Promise<void> {
  await page.getByTestId(`aller-${salle}`).click();
}

/** Ouvre le jeu, choisit un profil et descend dans les cryptes. */
export async function commencer(page: Page, adresse: string, profil = 'antiquaire'): Promise<void> {
  await page.goto(adresse);
  await page.getByTestId(`choisir-${profil}`).click();
  await page.getByTestId('descendre').click();
  await expect(page.getByTestId('ecran-principal')).toBeVisible();
}
