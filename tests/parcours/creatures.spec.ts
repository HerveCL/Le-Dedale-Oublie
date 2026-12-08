import { expect, test, type Page } from '@playwright/test';
import { capturer, surveiller } from './surveillance';
import { aller, commencer, verifierMiseEnPage } from './aides';

async function tour(page: Page): Promise<number> {
  const texte = (await page.getByTestId('lieu').textContent()) ?? '';
  return Number(/tour (\d+)/.exec(texte)?.[1]);
}

/** Passe le temps dans la salle (examiner, fouiller, écrire…) jusqu'au tour voulu. */
async function attendreTour(page: Page, voulu: number): Promise<void> {
  for (let i = 0; i < 10 && (await tour(page)) < voulu; i++) {
    const action = page.locator('[data-test^="agir-"], [data-test="ecrire"]').first();
    await action.click();
  }
  expect(await tour(page)).toBe(voulu);
}

test('le gardien fait sa ronde : on l\'entend, il surgit, on fuit', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=1&rapide', 'agent');

  // Tour 0 : le gardien est dans la salle hypostyle, juste à côté
  await expect(page.getByTestId('proche-gardien')).toContainText('griffes sur la pierre');
  await verifierMiseEnPage(page);
  await capturer(page, '40-creature-proche');

  // Tour 2 : il est passé dans la salle d'Hathor ; tour 4 : il arrive au zodiaque, en même temps que le lieutenant
  await aller(page, 'hypostyle');
  await expect(page.getByTestId('page-rencontre')).toHaveCount(0);
  await attendreTour(page, 3);
  await aller(page, 'zodiaque');
  await expect(page.getByTestId('page-rencontre')).toBeVisible();
  await expect(page.getByTestId('titre-creature')).toHaveText('Le gardien à tête de chacal');
  await expect(page.getByTestId('apparition')).toContainText('tête de chacal');
  await expect(page.getByTestId('fuir')).toContainText('2 tours');
  await expect(page.getByTestId('se-cacher')).toContainText(/Discrétion \d+ %/);
  await expect(page.getByTestId('repousser')).toHaveCount(0); // pas d'amulette
  await expect(page.locator('[data-test^="aller-"], [data-test^="agir-"]')).toHaveCount(0);
  // Les autres rubriques attendent : la créature reste en face
  await page.getByTestId('signet-carte').click();
  await expect(page.getByTestId('page-rencontre')).toBeVisible();
  await verifierMiseEnPage(page);
  await capturer(page, '41-rencontre-gardien');

  // Fuir : deux tours de course, retour à la salle précédente (l'hypostyle, tour 6). Sa ronde l'y ramène,
  // mais après une rencontre il laisse le lieutenant en paix quelque temps.
  await page.getByTestId('fuir').click();
  await expect(page.getByTestId('page-rencontre')).toHaveCount(0);
  await expect(page.getByTestId('rencontre-fuite')).toContainText('Je cours');
  await expect(page.getByTestId('titre-salle')).toHaveText(/hypostyle/i);
  expect(await tour(page)).toBe(6);
  await verifierMiseEnPage(page);
  await capturer(page, '42-fuite');
  surveillance.verifier();
});

test('se cacher : un jet de Discrétion, réussi ou raté', async ({ page }) => {
  const surveillance = surveiller(page);
  for (const [graine, issue] of [[1, 'cache'], [5, 'atteint']] as const) {
    await commencer(page, `/?graine=${graine}&rapide`, 'agent');
    await aller(page, 'hypostyle');
    await attendreTour(page, 3);
    await aller(page, 'zodiaque');
    await page.getByTestId('se-cacher').click();
    await expect(page.getByTestId('page-rencontre')).toHaveCount(0);
    await expect(page.getByTestId(`rencontre-${issue}`)).toBeVisible();
    await expect(page.getByTestId('jet-rencontre')).toContainText(issue === 'cache' ? 'Réussite' : 'Échec');
    await expect(page.getByTestId('titre-salle')).toBeVisible();
    await verifierMiseEnPage(page);
    await capturer(page, issue === 'cache' ? '43-cache' : '44-atteint');
  }
  surveillance.verifier();
});
