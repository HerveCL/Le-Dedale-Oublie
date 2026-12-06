import { expect, test } from '@playwright/test';
import { capturer, surveiller } from './surveillance';
import { aller, commencer, verifierMiseEnPage } from './aides';

test('parcours vers la sortie : fin « Sortir ignorant »', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=1&rapide');

  await aller(page, 'hypostyle');
  await expect(page.getByTestId('titre-salle')).toHaveText('La salle hypostyle');
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 2');
  await expect(page.getByTestId('dernier-trajet')).toContainText('2 tours de marche');
  await expect(page.getByTestId('aller-eveil')).toContainText('Retourner');
  await verifierMiseEnPage(page);
  await capturer(page, '02-hypostyle');

  await aller(page, 'hathor');
  await expect(page.getByTestId('titre-salle')).toHaveText("Le sanctuaire d'Hathor");
  await capturer(page, '03-hathor');

  await aller(page, 'sortie');
  await expect(page.getByTestId('fin-sortir-ignorant')).toBeVisible();
  await expect(page.getByTestId('titre-fin')).toHaveText('Une rémission fragile');
  await verifierMiseEnPage(page);
  await capturer(page, '04-fin-sortir-ignorant');

  await page.getByTestId('rejouer').click();
  await expect(page.getByTestId('choix-profil')).toBeVisible();
  await page.getByTestId('choisir-chirurgien').click();
  await page.getByTestId('descendre').click();
  await expect(page.getByTestId('titre-salle')).toHaveText("La salle de l'éveil");
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 0');
  surveillance.verifier();
});

test('la torche baisse puis s’éteint : fin « L’abandon »', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=2&rapide');

  // 12 allers-retours de 2 tours = 24 tours : il reste 6 tours de torche (20 %)
  for (let i = 0; i < 6; i++) {
    await aller(page, 'hypostyle');
    await aller(page, 'eveil');
  }
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 24');
  await expect(page.getByTestId('jauge-torche')).toContainText('20 %');
  await expect(page.getByTestId('jauge-torche')).not.toHaveClass(/alerte/);

  await aller(page, 'hypostyle'); // tour 26 : 4 tours restants, 13 %
  await expect(page.getByTestId('jauge-torche')).toHaveClass(/alerte/);
  await expect(page.getByTestId('jauge-torche')).toContainText('presque éteinte');
  await capturer(page, '05-torche-presque-eteinte');

  await aller(page, 'eveil'); // tour 28
  await aller(page, 'hypostyle'); // tour 30 : éteinte
  await expect(page.getByTestId('fin-abandon')).toBeVisible();
  await expect(page.getByTestId('titre-fin')).toHaveText("La torche s'est éteinte");
  await verifierMiseEnPage(page);
  await capturer(page, '06-fin-abandon');
  surveillance.verifier();
});
