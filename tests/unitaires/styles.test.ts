import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tokensVersCss } from '../../scripts/tokens-vers-css.mjs';

describe('variables de couleurs et polices', () => {
  const tokens = JSON.parse(readFileSync('docs/tokens.json', 'utf8'));
  const css = readFileSync('src/styles/tokens.css', 'utf8');

  it('tokens.css est à jour avec le design system (sinon : npm run styles)', () => {
    expect(css).toBe(tokensVersCss(tokens));
  });
  it('contient les couleurs qui ont un sens dans le jeu', () => {
    for (const nom of ['flamme', 'lapis', 'sang', 'abime', 'alerte']) {
      expect(css).toMatch(new RegExp(`--${nom}: #`));
    }
  });
  it("n'utilise plus Italianno et garde l'encre sépia du lieutenant", () => {
    expect(css).not.toMatch(/Italianno/);
    expect(css).toMatch(/--encre-carnet: #4E2A12/);
  });
});
