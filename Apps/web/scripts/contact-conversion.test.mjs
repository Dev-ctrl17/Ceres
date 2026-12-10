import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const trackingScript = readFileSync(new URL('../public/contact-conversion.js', import.meta.url), 'utf8');

class MockElement {
  constructor(tagName, { href = '', buttonLocation = '', whatsappNumber = '' } = {}) {
    this.tagName = tagName.toUpperCase();
    this.href = href;
    this.dataset = {};
    if (buttonLocation) this.dataset.buttonLocation = buttonLocation;
    if (whatsappNumber) this.dataset.whatsappNumber = whatsappNumber;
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
  const debugOutput = [];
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
    body: {},
    addEventListener: (type, listener) => {
      if (type === 'click') clickListeners.push(listener);
    },
  };
  const console = {
    info: (...args) => debugOutput.push(args),
    warn() {},
    error() {},
  };

  runInNewContext(trackingScript, {
    window,
    document,
    Element: MockElement,
    URL,
    URLSearchParams,
    console,
  });

  return {
    window,
    document,
    click: (link) => clickListeners.forEach((listener) => listener({ target: link })),
    events: () => window.dataLayer,
    storedAttribution: () => JSON.parse(sessionValues.get('_lpl_ad_attribution_v1')),
    debugOutput,
  };
}

test('captures landing attribution and pushes contextual WhatsApp and lead events', () => {
  const harness = createTrackingHarness(
    'https://example.test/landing/luxury-house-for-sale-ikoyi?utm_source=google&utm_campaign=ikoyi-ad&utm_medium=cpc&gclid=test-gclid&gbraid=test-gbraid&wbraid=test-wbraid',
    'Luxury House for Sale in Ikoyi | Luxury Properties Ltd',
  );
  const link = new MockElement('a', {
    href: 'https://wa.me/2349056201176?text=Hello%20Luxury%20Properties',
    buttonLocation: 'hero',
  });

  harness.click(link);

  const events = harness.events();
  const click = events.find((event) => event.event === 'whatsapp_click');
  const lead = events.find((event) => event.event === 'generate_lead');
  const whatsappUrl = new URL(link.href);
  const message = whatsappUrl.searchParams.get('text');

  assert.equal(click.area, 'ikoyi');
  assert.equal(click.page_path, '/landing/luxury-house-for-sale-ikoyi');
  assert.equal(click.button_location, 'hero');
  assert.match(click.link_url, /^https:\/\/wa\.me\//);
  assert.equal(lead.lead_type, 'whatsapp');
  assert.equal(lead.area, 'ikoyi');
  assert.equal(lead.button_location, 'hero');
  assert.equal(lead.gclid, 'test-gclid');
  assert.equal(lead.gbraid, 'test-gbraid');
  assert.equal(lead.wbraid, 'test-wbraid');
  assert.equal(lead.utm_source, 'google');
  assert.equal(lead.utm_campaign, 'ikoyi-ad');
  assert.equal(lead.utm_medium, 'cpc');
  assert.match(message, /I'm interested in Luxury House for Sale in Ikoyi/);
  assert.match(message, /Ref: ikoyi-ad/);
  assert.match(message, /UTM source\/campaign: google-ikoyi-ad/);
  assert.deepEqual(harness.storedAttribution(), {
    gclid: 'test-gclid',
    gbraid: 'test-gbraid',
    wbraid: 'test-wbraid',
    utm_source: 'google',
    utm_campaign: 'ikoyi-ad',
    utm_medium: 'cpc',
  });
  assert.equal(harness.window.gtag, undefined);
  assert.ok(harness.debugOutput.some(([label, event]) => (
    label === '[tracking] dataLayer.push' && event.event === 'whatsapp_click'
  )));
});

test('dispatches WhatsApp and form conversions through dataLayer without direct gtag calls', () => {
  const harness = createTrackingHarness(
    'https://example.test/landing/luxury-house-for-sale-ikoyi',
    'Luxury Houses for Sale in Ikoyi',
  );
  const gtagCalls = [];
  harness.window.gtag = (...args) => gtagCalls.push(args);
  const link = new MockElement('a', { href: 'https://wa.me/2349056201176' });

  harness.click(link);
  harness.window.trackLeadConversion({ leadType: 'form' });

  assert.deepEqual(gtagCalls, []);
  assert.deepEqual(
    Array.from(harness.events(), (event) => event.event),
    ['whatsapp_click', 'generate_lead', 'generate_lead'],
  );
  assert.equal(harness.events()[2].lead_type, 'form');
  assert.doesNotMatch(trackingScript, /\bgtag\b|AW-\d+/i);
});

test('preserves a page-specific WhatsApp reference and adds campaign attribution', () => {
  const harness = createTrackingHarness(
    'https://example.test/landing/banana-island-luxury-properties?utm_source=google&utm_campaign=banana-island-search',
    'Banana Island Homes for Sale',
  );
  const link = new MockElement('a', {
    href: 'https://wa.me/2349056201176?text=Hi%2C%20I%27m%20interested%20(ref%3A%20banana-island-ad)',
    buttonLocation: 'sticky',
  });

  harness.click(link);

  const text = new URL(link.href).searchParams.get('text');
  assert.match(text, /ref: banana-island-ad/i);
  assert.match(text, /UTM source\/campaign: google-banana-island-search/i);
});

test('pushes exactly one WhatsApp click and lead event per activation', () => {
  const harness = createTrackingHarness(
    'https://example.test/landing/luxury-house-for-sale-ikoyi',
    'Luxury Houses for Sale in Ikoyi',
  );
  const link = new MockElement('a', { href: 'https://wa.me/2349056201176' });

  harness.click(link);
  harness.click(link);

  assert.deepEqual(
    Array.from(harness.events(), (event) => event.event),
    ['whatsapp_click', 'generate_lead', 'whatsapp_click', 'generate_lead'],
  );
});

test('creates a contextual message and reference on pages without an area', () => {
  const harness = createTrackingHarness(
    'https://example.test/contact',
    'Contact Luxury Properties Ltd | Lagos Real Estate',
  );
  const link = new MockElement('a', { href: 'https://wa.me/2349056201176' });

  harness.click(link);

  const message = new URL(link.href).searchParams.get('text');
  assert.match(message, /interested in contacting Luxury Properties Ltd/i);
  assert.match(message, /Ref: other-ad/);
});

test('preserves hyphenated property names in WhatsApp messages', () => {
  const harness = createTrackingHarness(
    'https://example.test/properties/4-bedroom-house-in-lekki',
    '4-Bedroom Detached Home in Lekki | Luxury Properties Ltd',
  );
  const link = new MockElement('a', { href: 'https://wa.me/2349056201176' });

  harness.click(link);

  const message = new URL(link.href).searchParams.get('text');
  assert.match(message, /4-Bedroom Detached Home in Lekki/);
});

test('pushes call_click and generate_lead with property context', () => {
  const harness = createTrackingHarness(
    'https://example.test/properties/lekki-penthouse?gclid=call-click-id',
    'Luxury Apartment in Lekki',
  );
  const link = new MockElement('a', {
    href: 'tel:+2349056201176',
    buttonLocation: 'card',
  });

  harness.click(link);

  const events = harness.events();
  const click = events.find((event) => event.event === 'call_click');
  const lead = events.find((event) => event.event === 'generate_lead');
  assert.equal(click.page_path, '/properties/lekki-penthouse');
  assert.equal(click.link_url, 'tel:+2349056201176');
  assert.equal(lead.area, 'lekki');
  assert.equal(lead.property_slug, 'lekki-penthouse');
  assert.equal(lead.button_location, 'card');
  assert.equal(lead.lead_type, 'phone');
  assert.equal(lead.gclid, 'call-click-id');
});

test('pushes SPA virtual page views and form leads through dataLayer', () => {
  const harness = createTrackingHarness(
    'https://example.test/contact?utm_source=google',
    'Contact Luxury Properties Ltd',
  );

  harness.window.trackPageView('/properties');
  harness.window.trackLeadConversion({ leadType: 'form' });

  const events = harness.events();
  const pageView = events.find((event) => event.event === 'virtual_page_view');
  const lead = events.find((event) => event.event === 'generate_lead');
  assert.equal(pageView.page_path, '/properties');
  assert.equal(pageView.page_title, 'Contact Luxury Properties Ltd');
  assert.equal(pageView.utm_source, 'google');
  assert.equal(lead.lead_type, 'form');
});
