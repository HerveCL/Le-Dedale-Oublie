import { expect, test } from '@playwright/test';
import { capturer, surveiller } from './surveillance';
import { aller, commencer, ouvrirPorteDeBronze, verifierMiseEnPage } from './aides';

test('la carte voile les salles non visitées et emmène le lieutenant au clic', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=3&rapide&sanscreatures');

  const jaugeDepart = await page.getByTestId('jauge-esprit').boundingBox();
  await page.getByTestId('signet-carte').click();
  await expect(page.getByTestId('carte')).toBeVisible();
  await expect(page.getByTestId('signet-carte')).toHaveClass(/actif/);
  // Au départ, seule l'éveil est relevée : les 9 autres salles sont voilées
  await expect(page.locator('[data-test^="voile-"]')).toHaveCount(9);
  await expect(page.getByTestId('voile-eveil')).toHaveCount(0);
  const image = await page.locator('[data-test="carte"] img').evaluate((i: HTMLImageElement) => i.naturalWidth);
  expect(image).toBe(1344);
  await verifierMiseEnPage(page);
  await capturer(page, '07-carte-depart');

  // Explorer depuis le récit, puis revenir à l'éveil d'un clic sur la carte
  await page.getByTestId('signet-recit').click();
  await aller(page, 'hypostyle');
  await aller(page, 'zodiaque');
  await aller(page, 'scribes');
  await page.getByTestId('signet-carte').click();
  await expect(page.locator('[data-test^="voile-"]')).toHaveCount(6);
  await capturer(page, '08-carte-quatre-salles');

  await page.getByTestId('carte-salle-eveil').click();
  await expect(page.getByTestId('titre-salle')).toHaveText("La salle de l'éveil");
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 8');
  await expect(page.getByTestId('dernier-trajet')).toContainText('4 tours de marche');

  // La strate Italie (sous la faille) : il faut d'abord trouver la cocarde
  await aller(page, 'hypostyle');
  await expect(page.getByTestId('aller-marais')).toHaveCount(0);
  await aller(page, 'zodiaque');
  await ouvrirPorteDeBronze(page);
  await aller(page, 'offrandes');
  while (await page.getByTestId('agir-fouiller').count()) await page.getByTestId('agir-fouiller').click();
  await aller(page, 'zodiaque');
  await aller(page, 'hypostyle');
  await aller(page, 'marais');
  await expect(page.getByTestId('lieu')).toHaveText(/^Sous la faille · tour \d+$/);
  // Les jauges ne bougent pas quand le nom du lieu change de longueur
  expect((await page.getByTestId('jauge-esprit').boundingBox())?.x).toBe(jaugeDepart?.x);
  await verifierMiseEnPage(page);
  await capturer(page, '09-marais');
  surveillance.verifier();
});
