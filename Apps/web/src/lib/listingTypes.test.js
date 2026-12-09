import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  LISTING_TYPES,
  buildListingTypeQueryFilter,
  getListingTypeLabel,
  matchesListingType,
  normalizeListingType,
} from './listingTypes.js';

test('normalizes known listing type aliases, case, and whitespace', () => {
  assert.equal(normalizeListingType(' Buy '), LISTING_TYPES.SALE);
  assert.equal(normalizeListingType('FOR SALE'), LISTING_TYPES.SALE);
  assert.equal(normalizeListingType(' Rent '), LISTING_TYPES.RENT);
  assert.equal(normalizeListingType('For Lease'), LISTING_TYPES.LEASE);
  assert.equal(normalizeListingType('Shor stay'), LISTING_TYPES.SHORT_STAY);
});

test('keeps missing and unknown database values out of sale, rent, and lease', () => {
  for (const value of [null, '', 'Commercial Leasehold', 'Unknown']) {
    assert.equal(normalizeListingType(value), LISTING_TYPES.OTHER);
    assert.equal(matchesListingType(value, LISTING_TYPES.SALE), false);
    assert.equal(matchesListingType(value, LISTING_TYPES.RENT), false);
    assert.equal(matchesListingType(value, LISTING_TYPES.LEASE), false);
    assert.equal(matchesListingType(value, LISTING_TYPES.OTHER), true);
  }
});

test('builds a candidate query for all database aliases and exposes the same badge labels', () => {
  assert.equal(
    buildListingTypeQueryFilter(LISTING_TYPES.SALE),
    'purpose.ilike.*sale*,purpose.ilike.*buy*,purpose.ilike.*for sale*',
  );
  assert.equal(getListingTypeLabel('Buy'), 'For Sale');
  assert.equal(getListingTypeLabel('For Lease'), 'For Lease');
});

test('All includes each normalized category without defaulting values to sale', () => {
  const values = ['Buy', 'Sale', 'Rent', 'For Lease', 'Shor stay', null];
  const categories = [
    LISTING_TYPES.SALE,
    LISTING_TYPES.RENT,
    LISTING_TYPES.LEASE,
    LISTING_TYPES.SHORT_STAY,
    LISTING_TYPES.OTHER,
  ];
  assert.equal(values.filter((value) => matchesListingType(value, LISTING_TYPES.ALL)).length, values.length);
  assert.equal(
    categories.reduce((total, category) => total + values.filter((value) => matchesListingType(value, category)).length, 0),
    values.length,
  );
});
