import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPTAIN_COURT_PROMO, createCaptainCourtPromoProperty } from './captainCourtPromo.js';

test('promo property preserves original details while replacing the listing price and slug', () => {
  const original = {
    id: 'existing-property-id',
    title: 'Original Captain Court listing',
    slug: CAPTAIN_COURT_PROMO.sourceSlug,
    price: 270000000,
    description: 'Captain Court duplex\n💰 NGN 270,000,000\n✨ Private garden',
    images: ['existing-image.webp'],
  };

  const promo = createCaptainCourtPromoProperty(original);

  assert.equal(promo.id, original.id);
  assert.equal(promo.slug, CAPTAIN_COURT_PROMO.slug);
  assert.equal(promo.title, CAPTAIN_COURT_PROMO.title);
  assert.equal(promo.price, CAPTAIN_COURT_PROMO.price);
  assert.equal(promo.description, 'Captain Court duplex\n💰 NGN 180,000,000\n✨ Private garden');
  assert.equal(promo.images, original.images);
});
