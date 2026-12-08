import { expect, test } from '@playwright/test';
import { capturer, surveiller } from './surveillance';
import { verifierMiseEnPage } from './aides';

test('choisir un profil, voir ses chances, lancer le dé', async ({ page }) => {
  const surveillance = surveiller(page);
  await page.goto('/?graine=4&rapide');

  // Générique d'ouverture : titre, contexte (an XIII), puis « Entrer dans le dédale »
  await expect(page.getByTestId('generique')).toBeVisible();
  await expect(page.getByTestId('generique')).toContainText('Le Dédale oublié');
  await expect(page.getByTestId('generique')).toContainText('an XIII');
  await expect(page.getByTestId('generique')).not.toContainText('an XIV');
  await expect(page.getByTestId('generique')).toContainText("Cette nuit, j'irai jusqu'au bout.");
  await expect(page.getByTestId('entrer')).toBeVisible();
  await verifierMiseEnPage(page);
  await capturer(page, '09-generique');
  await page.getByTestId('entrer').click();

  // Écran d'ouverture : 5 métiers, rien de choisi, on ne peut pas descendre
  await expect(page.getByTestId('choix-profil')).toBeVisible();
  await expect(page.locator('.carte-profil')).toHaveCount(5);
  await expect(page.getByTestId('descendre')).toBeDisabled();
  await verifierMiseEnPage(page);
  const vignettes = await page.locator('.profil-vignette').evaluateAll((l) =>
    l.map((v) => getComputedStyle(v).backgroundImage.includes('metier-')),
  );
  expect(vignettes).toEqual([true, true, true, true, true]);
  await capturer(page, '10-choix-profil');

  await page.getByTestId('choisir-agent').click();
  await expect(page.getByTestId('choisir-agent')).toHaveText('Choisi');
  await expect(page.getByTestId('profil-agent')).toHaveClass(/choisie/);
  await capturer(page, '11-profil-choisi');
  await page.getByTestId('descendre').click();

  // Le risque est affiché avec la caractéristique de l'agent
  await expect(page.getByTestId('agir-examiner')).toContainText('Examiner la salle');
  await expect(page.getByTestId('agir-examiner')).toContainText('Intelligence 65 %');
  await expect(page.getByTestId('agir-fouiller')).toContainText('Habileté 45 %');

  // Jet de dé : résultat lisible, une note du lieutenant, un tour de plus
  await page.getByTestId('agir-examiner').click();
  await expect(page.getByTestId('lieu')).toHaveText('Cryptes de Dendérah · tour 1');
  await expect(page.getByTestId('dernier-jet')).toContainText('Dernier jet · Intelligence 65 % · ');
  const de = Number(await page.getByTestId('chiffre-de').textContent());
  expect(de).toBeGreaterThanOrEqual(1);
  expect(de).toBeLessThanOrEqual(100);
  const attendu = de <= 5 ? 'Réussite critique' : de <= 65 ? 'Réussite' : de >= 96 ? 'Échec grave' : 'Échec';
  await expect(page.getByTestId('resultat-jet')).toHaveText(attendu);
  await expect(page.getByTestId('texte-jet')).not.toBeEmpty();
  // Réussi : la note datée est trouvée, l'action disparaît. Raté : on peut la retenter.
  await expect(page.getByTestId('agir-examiner')).toHaveCount(de <= 65 ? 0 : 1);
  await expect(page.getByTestId('etat-profil')).toHaveCount(0);
  await verifierMiseEnPage(page);
  await capturer(page, '12-jet-de-de');

  // Rubrique Profil : métier et caractéristiques, jamais l'atout
  await page.getByTestId('signet-profil').click();
  await expect(page.getByTestId('nom-profil')).toHaveText('Agent de police');
  await expect(page.getByTestId('etat-profil')).toContainText('je suis encore lucide');
  await expect(page.getByTestId('carac-intelligence')).toContainText('Intelligence ✶');
  await expect(page.getByTestId('carac-intelligence')).toContainText('65 %');
  await expect(page.getByTestId('carac-occultisme')).toContainText('Occultisme ▾');
  await expect(page.locator('body')).not.toContainText(/atout|indices cachés/i);
  await verifierMiseEnPage(page);
  await capturer(page, '13-rubrique-profil');
  surveillance.verifier();
});

test('la même graine donne le même jet ; la salle hypostyle tient sur la page avec 7 choix', async ({ page }) => {
  const jets: string[] = [];
  for (let i = 0; i < 2; i++) {
    await page.goto('/?graine=11&rapide');
    await page.getByTestId('passer-generique').click();
    await page.getByTestId('choisir-copiste').click();
    await page.getByTestId('descendre').click();
    await page.getByTestId('aller-hypostyle').click();
    await expect(page.locator('.liste-choix .choix')).toHaveCount(7); // 3 actions, écrire, 3 passages (la faille demande la cocarde)
    await verifierMiseEnPage(page);
    await page.getByTestId('agir-dechiffrer').click();
    jets.push((await page.getByTestId('dernier-jet').textContent()) ?? '');
  }
  expect(jets[0]).toContain('Occultisme 80 %');
  expect(jets[0]).toBe(jets[1]);
  await capturer(page, '14-hypostyle-jet');
});
