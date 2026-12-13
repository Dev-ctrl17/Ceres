import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSitemap } from './generate-sitemap.mjs';

test('promo route is excluded from the sitemap even if it is present in property records', () => {
  const sitemap = buildSitemap([{ slug: 'captain-court-promo' }]);

  assert.doesNotMatch(sitemap, /\/properties\/captain-court-promo(?:<|&)/);
});
