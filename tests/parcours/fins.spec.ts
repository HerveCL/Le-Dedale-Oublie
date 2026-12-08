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
  // Piste A : la faille se voit, l'objectif est écrit
  await expect(page.getByTestId('ferme-hypostyle-marais')).toContainText('un tambour');
  await expect(page.getByTestId('objectif')).toHaveText('Objectif · Trouver la sortie');
  await verifierMiseEnPage(page);
  await capturer(page, '02-hypostyle');

  await aller(page, 'hathor');
  await expect(page.getByTestId('titre-salle')).toHaveText("Le sanctuaire d'Hathor");
  await expect(page.getByTestId('aller-sortie')).toHaveCount(0); // l'escalier attend la frise
  await capturer(page, '03-hathor');
  await page.getByTestId('enigme-enigme-2').click();
  await page.getByTestId('enigme-vision').click();
  await expect(page.getByTestId('revelation')).toContainText('Celui d');
  await page.getByTestId('fermer-enigme').click();
  await expect(page.getByTestId('objectif')).toHaveText("Objectif · Comprendre qui m'appelle");

  // « Ce que je sais » : la déduction de la frise
  await page.getByTestId('signet-savoir').click();
  await expect(page.getByTestId('deduction-voix')).toHaveText("Quelque chose, en bas, a pris la voix d'un homme que je connaissais.");
  await expect(page.getByTestId('objectif-carnet')).toHaveText("Comprendre qui m'appelle");
  await verifierMiseEnPage(page);
  await capturer(page, '24-ce-que-je-sais');
  await page.getByTestId('signet-recit').click();

  // Sortir sans la vérité : le lieutenant hésite ; on reste, puis on sort quand même
  await aller(page, 'sortie');
  await expect(page.getByTestId('avertissement-sortie')).toContainText('je ne saurai jamais');
  await verifierMiseEnPage(page);
  await capturer(page, '25-avertissement-sortie');
  await page.getByTestId('rester').click();
  await expect(page.getByTestId('titre-salle')).toHaveText("Le sanctuaire d'Hathor");
  await aller(page, 'sortie');
  await page.getByTestId('confirmer-sortie').click();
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
  await commencer(page, '/?graine=2&rapide&sanscreatures', 'chirurgien');

  // En écrivant dans le carnet à chaque salle, l'Esprit tient : c'est la torche qui lâche.
  await page.getByTestId('ecrire').click();
  await expect(page.getByTestId('texte-ecrit')).toBeVisible();
  const route = ['hypostyle', 'zodiaque', 'scribes', 'zodiaque', 'offrandes', 'zodiaque', 'hypostyle', 'hathor',
    'hypostyle', 'eveil', 'hypostyle', 'eveil'];
  for (const salle of route) {
    if (salle === 'offrandes') {
      // La porte de bronze : la date du zodiaque donne la clé (Verseau, premier décan)
      await page.getByTestId('enigme-enigme-1').click();
      await page.getByTestId('anneau-signe-moins').click();
      await page.getByTestId('anneau-signe-moins').click();
      await expect(page.getByTestId('valeur-signe')).toHaveText('un homme qui verse l\'eau de deux vases');
      await page.getByTestId('reflechir').click();
      await expect(page.getByTestId('revelation')).toContainText('clé de bronze');
      await page.getByTestId('fermer-enigme').click();
    }
    await aller(page, salle);
    if (await page.getByTestId('ecrire').count()) await page.getByTestId('ecrire').click();
  }
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 25');

  await aller(page, 'hypostyle'); // tour 27 : 3 tours de torche (10 %)
  await expect(page.getByTestId('jauge-torche')).toHaveClass(/alerte/);
  await expect(page.getByTestId('jauge-torche')).toContainText('presque éteinte');
  await expect(page.getByTestId('ecran-principal')).toHaveClass(/torche-basse/);
  await capturer(page, '05-torche-presque-eteinte');

  await aller(page, 'eveil'); // tour 29
  await aller(page, 'hypostyle'); // tour 30 : éteinte en chemin
  await expect(page.getByTestId('fin-abandon')).toBeVisible();
  await expect(page.getByTestId('titre-fin')).toHaveText("La torche s'est éteinte");
  await verifierMiseEnPage(page);
  await capturer(page, '06-fin-abandon');
  surveillance.verifier();
});

test('sans jamais écrire, la folie gagne : troublé, délirant, puis fin « Folie »', async ({ page }) => {
  const surveillance = surveiller(page);
  await commencer(page, '/?graine=5&rapide&sanscreatures', 'antiquaire');
  const ecran = page.getByTestId('ecran-principal');
  let cible = 'hypostyle';
  const vus = new Set<string>();
  for (let i = 0; i < 20; i++) {
    if (await page.getByTestId('fin-folie').count()) break;
    const etat = await ecran.getAttribute('data-folie');
    if (etat && !vus.has(etat)) {
      vus.add(etat);
      if (etat !== 'lucide') {
        await verifierMiseEnPage(page);
        await capturer(page, `15-folie-${etat}`);
      }
    }
    if (await page.getByTestId('hallucination').count()) vus.add('hallucination');
    await aller(page, cible);
    cible = cible === 'hypostyle' ? 'eveil' : 'hypostyle';
  }
  expect([...vus].sort()).toEqual(['delirant', 'hallucination', 'lucide', 'trouble']);
  await expect(page.getByTestId('fin-folie')).toBeVisible();
  await expect(page.getByTestId('titre-fin')).toHaveText("Le dédale l'a gardé");
  await verifierMiseEnPage(page);
  await capturer(page, '16-fin-folie');
  surveillance.verifier();
});
