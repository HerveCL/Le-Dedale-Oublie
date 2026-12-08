import { expect, test, type Page } from '@playwright/test';
import { capturer, surveiller } from './surveillance';
import { aller as allerSeul, commencer, faireFace, ouvrirPorteDeBronze, verifierMiseEnPage } from './aides';

/** Les créatures rôdent : ce parcours les affronte en chemin. */
const rencontres: string[] = [];
async function aller(page: Page, salle: string): Promise<void> {
  await allerSeul(page, salle);
  rencontres.push(...(await faireFace(page)));
}

async function reussir(page: Page, action: string): Promise<void> {
  for (let i = 0; i < 10 && (await page.getByTestId(`agir-${action}`).count()); i++) {
    await page.getByTestId(`agir-${action}`).click();
    rencontres.push(...(await faireFace(page)));
  }
  await expect(page.getByTestId(`agir-${action}`)).toHaveCount(0);
}

async function verserHuile(page: Page): Promise<void> {
  await page.getByTestId('signet-inventaire').click();
  await page.getByTestId('objet-huile').first().click();
  await page.getByTestId('utiliser').click();
}

test('les 4 énigmes, puis « Sortir avec la vérité » et « Vrai ou inventé ? »', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=12&rapide', 'antiquaire');
  await reussir(page, 'examiner'); // la note datée
  await aller(page, 'hypostyle');
  await reussir(page, 'fouiller'); // huile
  await aller(page, 'zodiaque');

  // Énigme 1 : la page d'énigme, ses trois voies ; l'Antiquaire lit le nom des signes
  await page.getByTestId('enigme-enigme-1').click();
  await expect(page.getByTestId('titre-enigme')).toHaveText('Le zodiaque');
  await expect(page.getByTestId('valeur-signe')).toHaveText('le Bélier');
  await expect(page.getByTestId('valeur-cran')).toHaveText('premier décan');
  await expect(page.getByTestId('enigme-de')).toContainText('Intelligence 50 %');
  await expect(page.getByTestId('enigme-vision')).toContainText('−10 Esprit');
  await page.getByTestId('reflechir').click(); // le Bélier : faux
  await expect(page.getByTestId('texte-echec')).toContainText('Ce n\'est pas le bon ciel');
  await verifierMiseEnPage(page);
  await capturer(page, '30-enigme-zodiaque');
  await page.getByTestId('fermer-enigme').click();
  await ouvrirPorteDeBronze(page);
  await aller(page, 'offrandes');
  await reussir(page, 'fouiller'); // cocarde et amulette
  await aller(page, 'zodiaque');
  await aller(page, 'hypostyle');
  await verserHuile(page);
  await aller(page, 'hathor');

  // Énigme 2 : sans fragments, la vision
  await page.getByTestId('enigme-enigme-2').click();
  await expect(page.getByTestId('aide-enigme')).toContainText('bouche');
  await verifierMiseEnPage(page);
  await capturer(page, '31-enigme-frise');
  await page.getByTestId('enigme-vision').click();
  await expect(page.getByTestId('revelation')).toContainText('Je ne veux pas savoir d');
  await page.getByTestId('fermer-enigme').click();
  await expect(page.getByTestId('aller-sortie')).toBeVisible();

  await aller(page, 'hypostyle');
  await aller(page, 'marais');
  await expect(page.getByTestId('lieu')).toHaveText(/^Sous la faille/);
  await aller(page, 'tente');

  // Énigme 3 : le registre ; « Arcole » n'est encore écrit nulle part
  await page.getByTestId('enigme-enigme-3').click();
  expect(await page.locator('body').textContent()).not.toMatch(/Arcole/);
  await page.getByTestId('nom-lucien-mercadier').click();
  await verifierMiseEnPage(page);
  await capturer(page, '32-enigme-registre');
  await page.getByTestId('reflechir').click();
  await expect(page.getByTestId('revelation')).toContainText('Mercadier, Lucien, tambour');
  await page.getByTestId('fermer-enigme').click();
  await aller(page, 'pont');

  // Énigme 4 : le tambour ; un essai raté rapproche la silhouette
  await page.getByTestId('enigme-enigme-4').click();
  for (const f of ['coup', 'roulement', 'coup', 'coup']) await page.getByTestId(`frappe-${f}`).click();
  await page.getByTestId('reflechir').click();
  await expect(page.getByTestId('texte-echec')).toContainText('la silhouette fait un pas de plus');
  await expect(page.getByTestId('essais')).toContainText('Encore 2 essais');
  for (const f of ['coup', 'coup', 'roulement', 'coup']) await page.getByTestId(`frappe-${f}`).click();
  await expect(page.getByTestId('sequence')).toHaveText('coup · coup · roulement · coup');
  await verifierMiseEnPage(page);
  await capturer(page, '33-enigme-tambour');
  await page.getByTestId('reflechir').click();
  await expect(page.getByTestId('revelation')).toContainText('Le pont d\'Arcole');
  await page.getByTestId('fermer-enigme').click();
  await expect(page.getByTestId('lieu')).toHaveText(/^Arcole · tour \d+$/);
  await page.getByTestId('signet-indices').click();
  await expect(page.getByTestId('indice-pont')).toBeVisible();
  await page.getByTestId('signet-recit').click();

  // La sortie, avec la vérité
  await aller(page, 'sortie');
  await expect(page.getByTestId('fin-verite')).toBeVisible();
  await expect(page.getByTestId('titre-fin')).toHaveText('Le tambour s\'est tu');
  await expect(page.getByTestId('fin-verite')).toContainText('Charenton, 1805');
  await expect(page.getByTestId('ecriture-fin')).toContainText('amulette'); // il l'a gardée
  await verifierMiseEnPage(page);
  await capturer(page, '34-fin-verite');

  await page.getByTestId('vrai-ou-invente-ouvrir').click();
  await expect(page.locator('[data-test^="fiche-"]')).toHaveCount(9);
  await expect(page.getByTestId('fiche-zodiaque')).toContainText('Vrai, mais déplacé');
  await verifierMiseEnPage(page);
  await capturer(page, '35-vrai-ou-invente');
  await page.getByTestId('retour-fin').click();
  await expect(page.getByTestId('fin-verite')).toBeVisible();
  await page.getByTestId('rejouer').click();
  await expect(page.getByTestId('choix-profil')).toBeVisible();
  expect(rencontres, 'le parcours croise au moins une créature').not.toEqual([]);
  surveillance.verifier();
});
