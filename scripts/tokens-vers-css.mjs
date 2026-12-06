// Transforme docs/tokens.json (design system) en variables CSS : src/styles/tokens.css.
// Lancer avec : npm run styles
import { readFileSync, writeFileSync } from 'node:fs';

export function tokensVersCss(tokens) {
  const lignes = [];
  for (const t of tokens.color.tokens) lignes.push(`  --${t.name}: ${t.value};`);
  for (const t of tokens.spacing.tokens) lignes.push(`  --${t.name}: ${t.value};`);
  for (const t of tokens.radius.tokens) lignes.push(`  --${t.name}: ${t.value};`);
  for (const t of tokens.shadow.tokens) lignes.push(`  --${t.name}: ${t.value};`);
  // Polices : Italianno est abandonnée, l'écriture du lieutenant est en EB Garamond italique.
  lignes.push(`  --police-titre: "IM Fell English", Georgia, serif;`);
  lignes.push(`  --police-recit: "EB Garamond", Georgia, serif;`);
  lignes.push(`  --police-legende: "Bodoni Moda", Didot, serif;`);
  lignes.push(`  --encre-carnet: #4E2A12;`);
  return `/* Fichier généré par scripts/tokens-vers-css.mjs à partir de docs/tokens.json. Ne pas modifier à la main. */\n:root {\n${lignes.join('\n')}\n}\n`;
}

if (process.argv[1] && process.argv[1].endsWith('tokens-vers-css.mjs')) {
  const tokens = JSON.parse(readFileSync('docs/tokens.json', 'utf8'));
  writeFileSync('src/styles/tokens.css', tokensVersCss(tokens));
  console.log('src/styles/tokens.css mis à jour.');
}
