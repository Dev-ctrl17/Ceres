import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pushGoogleFormLeadAfterResponse } from '../src/lib/googleFormTracking.js';

test('each paid-search landing page has its matching form area and adjacent WhatsApp link', () => {
  const pages = [
    ['luxury-house-for-sale-ikoyi.html', 'ikoyi'],
    ['banana-island-luxury-properties.html', 'banana-island'],
    ['apartment-for-sale-victoria-island.html', 'victoria-island'],
    ['house-for-sale-lekki.html', 'lekki'],
    ['buy-luxury-property-lekki.html', 'lekki'],
  ];

  for (const [file, area] of pages) {
    const html = readFileSync(new URL(`../public/landing/${file}`, import.meta.url), 'utf8');
    assert.match(
      html,
      new RegExp(`<div data-lead-form data-area="${area}"><\\/div>\\s*<a class="button button-whatsapp" data-button-location="form" href="https://wa\\.me/`),
      `${file} should mount the correct area form beside its WhatsApp link`,
    );
  }
});

test('Google Form lead event fires only on the second iframe load', () => {
  const loadCount = { current: 0 };
  const dataLayer = [];

  pushGoogleFormLeadAfterResponse(loadCount, {
    area: 'ikoyi',
    pagePath: '/landing/luxury-house-for-sale-ikoyi',
    dataLayer,
  });
  assert.deepEqual(dataLayer, []);

  pushGoogleFormLeadAfterResponse(loadCount, {
    area: 'ikoyi',
    pagePath: '/landing/luxury-house-for-sale-ikoyi',
    dataLayer,
  });
  assert.deepEqual(dataLayer, [{
    event: 'generate_lead',
    source: 'google_form',
    area: 'ikoyi',
    page_path: '/landing/luxury-house-for-sale-ikoyi',
  }]);

  pushGoogleFormLeadAfterResponse(loadCount, {
    area: 'ikoyi',
    pagePath: '/landing/luxury-house-for-sale-ikoyi',
    dataLayer,
  });
  assert.equal(dataLayer.length, 1);
});
