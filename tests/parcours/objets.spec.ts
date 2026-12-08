import { expect, test, type Page } from '@playwright/test';
import { capturer, surveiller } from './surveillance';
import { aller, commencer, ouvrirPorteDeBronze, verifierMiseEnPage } from './aides';

/** Tente une action jusqu'à ce qu'elle réussisse (elle disparaît quand tout est trouvé). */
async function reussir(page: Page, action: string): Promise<void> {
  for (let i = 0; i < 8 && (await page.getByTestId(`agir-${action}`).count()); i++) {
    await page.getByTestId(`agir-${action}`).click();
  }
  await expect(page.getByTestId(`agir-${action}`)).toHaveCount(0);
}

/** Valeur de la jauge, lue sur la longueur de la barre (aucun chiffre n'est affiché). */
async function jauge(page: Page, nom: 'esprit' | 'torche'): Promise<number> {
  const largeur = await page.getByTestId(`jauge-${nom}`).locator('.jauge-remplissage').evaluate((n) => (n as HTMLElement).style.width);
  return parseFloat(largeur);
}

test('objets, traces et indices : trouver, noter, utiliser, laisser', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=3&rapide&sanscreatures', 'serrurier');

  // Les rubriques sont vides au début
  await page.getByTestId('signet-indices').click();
  await expect(page.getByTestId('aucun-indice')).toBeVisible();
  await page.getByTestId('signet-inventaire').click();
  await expect(page.getByTestId('place-libre')).toHaveCount(6);
  await page.getByTestId('signet-recit').click();

  // Éveil : la note datée et la lettre de sa mère
  await reussir(page, 'examiner');
  await expect(page.getByTestId('texte-trouvaille')).toContainText('4 pluviôse an VII');
  await expect(page.getByTestId('trouvailles')).toContainText('Noté dans le carnet : La note datée.');
  await reussir(page, 'fouiller');
  await expect(page.getByTestId('trouvailles')).toContainText('Dans le paquetage : Lettre de sa mère.');
  await verifierMiseEnPage(page);
  await capturer(page, '20-trouvaille');

  // Hypostyle : pas encore de faille sans la cocarde
  await aller(page, 'hypostyle');
  await expect(page.getByTestId('aller-marais')).toHaveCount(0);
  await reussir(page, 'examiner');
  await reussir(page, 'fouiller');
  await reussir(page, 'dechiffrer');
  await aller(page, 'zodiaque');
  await ouvrirPorteDeBronze(page);
  await aller(page, 'offrandes');
  await reussir(page, 'examiner');
  await reussir(page, 'fouiller');
  await expect(page.getByTestId('trouvailles')).toContainText('Cocarde et Amulette d');
  await aller(page, 'zodiaque');
  await aller(page, 'hypostyle');
  await expect(page.getByTestId('aller-marais')).toBeVisible();

  // Notes : liste à gauche, détail à droite ; le plus récent est montré d'abord
  await page.getByTestId('signet-indices').click();
  await expect(page.getByTestId('liste-indices').locator('button')).toHaveCount(6); // dont « La date » du zodiaque
  await expect(page.getByTestId('titre-indice')).toHaveText('La cocarde');
  await page.getByTestId('indice-initiales').click();
  await expect(page.getByTestId('titre-indice')).toHaveText('Initiales L. M.');
  await expect(page.getByTestId('indice-initiales')).toHaveAttribute('aria-pressed', 'true');
  await verifierMiseEnPage(page);
  await capturer(page, '21-notes');
  await page.getByTestId('indice-note-datee').click(); // indice sans planche : cadre vide avec sa légende
  await expect(page.getByTestId('page-droite').getByTestId('planche')).toContainText('Feuillet manuscrit');
  await verifierMiseEnPage(page);

  // Paquetage : lettre, huile, clé de bronze, cocarde, amulette
  await page.getByTestId('signet-inventaire').click();
  await expect(page.getByTestId('place-libre')).toHaveCount(1);
  await expect(page.getByTestId('places')).toHaveText('Cinq places sur six. Pour prendre autre chose, il faudra laisser quelque chose.');
  await page.getByTestId('objet-amulette').click();
  await expect(page.getByTestId('titre-objet')).toHaveText("Amulette d'Hathor");
  await expect(page.getByTestId('utiliser')).toHaveCount(0);
  await expect(page.getByTestId('laisser')).toBeVisible();
  await verifierMiseEnPage(page);
  await capturer(page, '22-paquetage');
  await page.getByTestId('objet-cocarde').click();
  await expect(page.getByTestId('laisser')).toHaveCount(0); // la cocarde ne se laisse pas

  // Utiliser l'huile : un tour, la torche remonte
  const torcheAvant = await jauge(page, 'torche');
  await page.getByTestId('objet-huile').click();
  await expect(page.getByTestId('utiliser')).toContainText('1 tour');
  await page.getByTestId('utiliser').click();
  await expect(page.getByTestId('titre-salle')).toBeVisible();
  await expect(page.getByTestId('texte-objet')).toContainText('La flamme reprend');
  expect(await jauge(page, 'torche')).toBeGreaterThan(torcheAvant);

  // Relire la lettre : une seule fois, puis elle reste comme souvenir
  await page.getByTestId('signet-inventaire').click();
  await page.getByTestId('objet-lettre-mere').click();
  await page.getByTestId('utiliser').click();
  await expect(page.getByTestId('texte-objet')).toContainText('Je relis la lettre');
  await page.getByTestId('signet-inventaire').click();
  await page.getByTestId('objet-lettre-mere').click();
  await expect(page.getByTestId('utiliser')).toHaveCount(0);
  await expect(page.getByTestId('objet-lettre-mere')).toContainText('souvenir');

  // Laisser l'amulette ici, puis la reprendre depuis le récit
  await page.getByTestId('objet-amulette').click();
  await page.getByTestId('laisser').click();
  await expect(page.getByTestId('objet-amulette')).toHaveCount(0);
  await page.getByTestId('signet-recit').click();
  await page.getByTestId('prendre-amulette').click();
  await expect(page.getByTestId('prendre-amulette')).toHaveCount(0);
  await page.getByTestId('signet-inventaire').click();
  await expect(page.getByTestId('objet-amulette')).toBeVisible();
  surveillance.verifier();
});

test('Esprit bas au marais : le faux rythme du tambour, sur un feuillet taché', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=4&rapide&sanscreatures', 'serrurier');
  await aller(page, 'hypostyle');
  await reussir(page, 'fouiller'); // une fiole d'huile
  await aller(page, 'zodiaque');
  await ouvrirPorteDeBronze(page);
  await aller(page, 'offrandes');
  await reussir(page, 'fouiller'); // la cocarde
  await aller(page, 'zodiaque');
  await aller(page, 'hypostyle');
  // Le temps passe dans la solitude : l'Esprit s'use
  while ((await jauge(page, 'esprit')) > 62) {
    if ((await jauge(page, 'torche')) < 30 && (await page.getByTestId('signet-inventaire').count())) {
      await page.getByTestId('signet-inventaire').click();
      if (await page.getByTestId('objet-huile').count()) {
        await page.getByTestId('objet-huile').click();
        await page.getByTestId('utiliser').click();
      } else await page.getByTestId('signet-recit').click();
    }
    await aller(page, 'eveil');
    await aller(page, 'hypostyle');
  }
  await aller(page, 'marais');
  await expect(page.getByTestId('texte-trouvaille')).toContainText('Le tambour bat');
  await page.getByTestId('signet-indices').click();
  await expect(page.getByTestId('indice-tambour-faux')).toContainText('coup, roulement, coup, coup');
  await expect(page.getByTestId('indice-tambour-faux')).toContainText('Ai-je vraiment entendu cela ?');
  await expect(page.getByTestId('indice-tambour')).toHaveCount(0);
  await verifierMiseEnPage(page);
  await capturer(page, '23-faux-indice');
  surveillance.verifier();
});
