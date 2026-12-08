import { expect, test } from '@playwright/test';
import { capturer, surveiller } from './surveillance';
import { commencer } from './aides';

test("l'écran principal s'ouvre à l'éveil, sans erreur, comme la maquette", async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=1&rapide');

  await expect(page.getByTestId('ecran-principal')).toBeVisible();
  await expect(page.getByTestId('titre-salle')).toHaveText("La salle de l'éveil");
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 0');
  // Jauges sans chiffre (décision d'Hervé)
  await expect(page.getByTestId('jauge-esprit')).not.toContainText('%');
  await expect(page.getByTestId('jauge-torche')).not.toContainText('%');
  await expect(page.getByTestId('regle')).toHaveText("Le silence et la solitude rongent l'esprit. Les traces humaines apaisent.");
  await expect(page.getByTestId('ecran-principal')).toHaveAttribute('data-folie', 'lucide');
  await expect(page.getByTestId('planche')).toContainText('Pl. I – Salle de l');
  await expect(page.getByTestId('aller-hypostyle')).toContainText('2 tours');
  for (const id of ['recit', 'carte', 'indices', 'inventaire', 'profil']) {
    await expect(page.getByTestId(`signet-${id}`)).toBeVisible();
  }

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

  await capturer(page, '01-eveil');
  surveillance.verifier();
});

test('le bouton Options : reprendre, revoir le générique, nouvelle partie', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=1&rapide');
  await page.getByTestId('agir-examiner').click();
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 1');

  await page.getByTestId('options').click();
  await expect(page.getByTestId('options-panneau')).toBeVisible();
  await expect(page.getByTestId('options-panneau')).toContainText('ne sauvegarde pas');
  await capturer(page, '17-options');
  await page.getByTestId('options-reprendre').click();
  await expect(page.getByTestId('options-panneau')).toHaveCount(0);
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 1'); // la partie continue

  await page.getByTestId('options').click();
  await page.getByTestId('options-generique').click();
  await expect(page.getByTestId('generique')).toBeVisible();
  await page.getByTestId('passer-generique').click();
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 1'); // toujours la même partie

  await page.getByTestId('options').click();
  await page.getByTestId('options-nouvelle-partie').click();
  await expect(page.getByTestId('choix-profil')).toBeVisible();
  await page.getByTestId('choisir-agent').click();
  await page.getByTestId('descendre').click();
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 0');
  surveillance.verifier();
});
