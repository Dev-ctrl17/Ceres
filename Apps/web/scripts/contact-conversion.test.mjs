import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const trackingScript = readFileSync(new URL('../public/contact-conversion.js', import.meta.url), 'utf8');

class MockElement {
  constructor(tagName, { href = '', buttonLocation = '' } = {}) {
    this.tagName = tagName.toUpperCase();
    this.href = href;
    this.dataset = buttonLocation ? { buttonLocation } : {};
    this.className = '';
    this.parentElement = null;
  }

  closest(selector) {
    if (selector === 'a[href]' && this.tagName === 'A') return this;
    if (selector === '[data-button-location]' && this.dataset.buttonLocation) return this;
    return null;
  }

  getAttribute(name) {
    return name === 'href' ? this.href : null;
  }

  querySelector() {
    return null;
  }
}

function createTrackingHarness(url, title) {
  const clickListeners = [];
  const sessionValues = new Map();
  const loadedScripts = [];
  const window = {
    location: new URL(url),
    sessionStorage: {
      getItem: (key) => sessionValues.get(key) || null,
      setItem: (key, value) => sessionValues.set(key, value),
    },
    getComputedStyle: () => ({ position: 'static' }),
  };
  const document = {
    title,
    currentScript: {
      dataset: {
        googleTagId: 'GT-TEST',
        googleAdsId: 'AW-TEST',
        googleAdsConvLabel: 'TEST-LABEL',
        spaRouter: 'false',
      },
    },
    scripts: [],
    body: {},
    head: { appendChild: (element) => loadedScripts.push(element) },
    createElement: (tagName) => ({ tagName: tagName.toUpperCase() }),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (type, listener) => {
      if (type === 'click') clickListeners.push(listener);
    },
  };
  const console = { warn() {}, error() {} };

  runInNewContext(trackingScript, {
    window,
    document,
    Element: MockElement,
    URL,
    URLSearchParams,
    Date,
    console,
  });

  return {
    window,
    document,
    click: (link) => clickListeners.forEach((listener) => listener({ target: link })),
    calls: () => window.dataLayer.map((entry) => Array.from(entry)),
    storedAttribution: () => JSON.parse(sessionValues.get('_lpl_ad_attribution_v1')),
    loadedScripts,
  };
}

test('captures landing attribution and sends WhatsApp lead and Ads conversion events', () => {
  const harness = createTrackingHarness(
    'https://example.test/landing/luxury-house-for-sale-ikoyi?utm_source=google&utm_campaign=ikoyi-ad&gclid=test-click-id',
    'Luxury House for Sale in Ikoyi',
  );
  const link = new MockElement('a', {
    href: 'https://wa.me/2349056201176?text=Hi',
    buttonLocation: 'hero',
  });

  harness.click(link);

  const calls = harness.calls();
  const lead = calls.find((call) => call[0] === 'event' && call[1] === 'generate_lead')?.[2];
  const conversion = calls.find((call) => call[0] === 'event' && call[1] === 'conversion')?.[2];
  const whatsappUrl = new URL(link.href);

  assert.equal(lead.area, 'ikoyi');
  assert.equal(lead.page_path, '/landing/luxury-house-for-sale-ikoyi');
  assert.equal(lead.button_location, 'hero');
  assert.equal(lead.lead_type, 'whatsapp');
  assert.equal(conversion.send_to, 'AW-TEST/TEST-LABEL');
  assert.match(whatsappUrl.searchParams.get('text'), /Ref: google-ikoyi-ad/);
  assert.deepEqual(harness.storedAttribution(), {
    gclid: 'test-click-id',
    utm_source: 'google',
    utm_campaign: 'ikoyi-ad',
  });
  assert.equal(harness.loadedScripts.length, 1);
});

test('sends phone leads with property and area context', () => {
  const harness = createTrackingHarness(
    'https://example.test/properties/lekki-penthouse',
    'Luxury Apartment in Lekki',
  );
  const link = new MockElement('a', {
    href: 'tel:+2349056201176',
    buttonLocation: 'card',
  });

  harness.click(link);

  const lead = harness.calls().find((call) => call[0] === 'event' && call[1] === 'generate_lead')?.[2];
  assert.equal(lead.area, 'lekki');
  assert.equal(lead.page_path, '/properties/lekki-penthouse');
  assert.equal(lead.property_slug, 'lekki-penthouse');
  assert.equal(lead.button_location, 'card');
  assert.equal(lead.lead_type, 'phone');
});
