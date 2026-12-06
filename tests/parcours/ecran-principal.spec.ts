import { expect, test } from '@playwright/test';
import { capturer, surveiller } from './surveillance';

test("l'écran principal s'affiche sans erreur, comme la maquette", async ({ page }) => {
  const surveillance = surveiller(page);
  await page.goto('/?graine=1&rapide');

  await expect(page.getByTestId('ecran-principal')).toBeVisible();
  await expect(page.getByTestId('carnet')).toBeVisible();
  await expect(page.getByTestId('jauge-esprit')).toContainText('Esprit');
  await expect(page.getByTestId('jauge-torche')).toContainText('Torche');
  await expect(page.getByTestId('options')).toBeVisible();
  await expect(page.getByTestId('planche')).toBeVisible();

  // Les 5 signets, Récit ouvert
  for (const id of ['recit', 'carte', 'indices', 'inventaire', 'profil']) {
    await expect(page.getByTestId(`signet-${id}`)).toBeVisible();
  }
  await expect(page.getByTestId('signet-recit')).toHaveClass(/actif/);

  // L'écran tient exactement dans 1440 × 900, sans barre de défilement
  const taille = await page.evaluate(() => ({
    largeur: document.documentElement.scrollWidth,
    hauteur: document.documentElement.scrollHeight,
  }));
  expect(taille).toEqual({ largeur: 1440, hauteur: 900 });

  // Les polices du design system sont fournies avec le jeu et se chargent
  const polices = await page.evaluate(async () => {
    const charger = async (police: string) => (await document.fonts.load(police)).length > 0;
    return {
      titre: await charger('24px "IM Fell English"'),
      choix: await charger('18px "EB Garamond"'),
      lieutenant: await charger('italic 20px "EB Garamond"'),
      legende: await charger('italic 15px "Bodoni Moda"'),
    };
  });
  expect(polices).toEqual({ titre: true, choix: true, lieutenant: true, legende: true });

  await capturer(page, '00-ecran-principal');

  // Cliquer un signet le met en avant
  await page.getByTestId('signet-carte').click();
  await expect(page.getByTestId('signet-carte')).toHaveClass(/actif/);
  await expect(page.getByTestId('signet-recit')).not.toHaveClass(/actif/);

  surveillance.verifier();
});
