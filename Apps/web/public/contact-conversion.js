(function () {
  if (window.__luxuryTrackingInitialized) return;
  window.__luxuryTrackingInitialized = true;

  const attributionStorageKey = '_lpl_ad_attribution_v1';
  const attributionKeys = new Set(['gclid', 'gbraid', 'wbraid']);
  const validButtonLocations = new Set(['hero', 'sticky', 'card', 'footer', 'form']);
  let hasWarnedAboutStorage = false;

  window.dataLayer = window.dataLayer || [];

  function readAttribution() {
    try {
      const saved = window.sessionStorage.getItem(attributionStorageKey);
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : {};
    } catch (error) {
      if (!hasWarnedAboutStorage) {
        console.warn('[tracking] Could not read click attribution from sessionStorage.', error);
        hasWarnedAboutStorage = true;
      }
      return {};
    }
  }

  function captureAttribution() {
    const attribution = readAttribution();

    new URLSearchParams(window.location.search).forEach((value, key) => {
      const normalizedKey = key.toLowerCase();
      if (attributionKeys.has(normalizedKey) || normalizedKey.startsWith('utm_')) {
        attribution[normalizedKey] = value;
      }
    });

    try {
      window.sessionStorage.setItem(attributionStorageKey, JSON.stringify(attribution));
    } catch (error) {
      if (!hasWarnedAboutStorage) {
        console.warn('[tracking] Could not save click attribution to sessionStorage.', error);
        hasWarnedAboutStorage = true;
      }
    }

    window.__luxuryAdAttribution = attribution;
    return attribution;
  }

  function getArea() {
    const pageContext = `${window.location.pathname} ${document.title}`
      .toLowerCase()
      .replace(/\s+/g, '-');
    if (pageContext.includes('banana-island')) return 'banana-island';
    if (pageContext.includes('victoria-island')) return 'victoria-island';
    if (pageContext.includes('ikoyi')) return 'ikoyi';
    if (pageContext.includes('lekki')) return 'lekki';
    return 'other';
  }

  function getPagePath() {
    return window.location.pathname;
  }

  function getPropertySlug() {
    const match = window.location.pathname.match(/^\/properties\/([^/]+)\/?$/);
    return match && match[1] !== 'page' ? decodeURIComponent(match[1]) : undefined;
  }

  function getButtonLocation(link) {
    const explicitLocation = link?.closest('[data-button-location]')?.dataset.buttonLocation
      || link?.dataset.buttonLocation;
    if (validButtonLocations.has(explicitLocation)) return explicitLocation;

    let node = link;
    while (node && node !== document.body) {
      const tagName = node.tagName?.toLowerCase();
      const className = typeof node.className === 'string' ? node.className.toLowerCase() : '';
      if (tagName === 'footer') return 'footer';
      if (
        tagName === 'article'
        || className.includes('property-card')
        || className.includes('propertycard')
      ) return 'card';
      if (
        className.includes('sticky')
        || className.split(/\s+/).includes('fixed')
        || (node instanceof Element && window.getComputedStyle(node).position === 'fixed')
      ) return 'sticky';
      if (
        className.includes('hero')
        || tagName === 'header'
        || (tagName === 'section' && node.querySelector('h1'))
      ) return 'hero';
      node = node.parentElement;
    }
    return 'hero';
  }

  function getContextualWhatsAppMessage() {
    const area = getArea();
    const title = document.title
      .split(/\s+(?:\||—|–|-)\s+/)
      .shift()
      .replace(/\bLuxury Properties Ltd\b/i, '')
      .trim();
    const pageLabel = /^contact$/i.test(title)
      ? 'contacting Luxury Properties Ltd'
      : title || window.location.pathname.split('/').filter(Boolean).pop() || 'real estate in Lagos';
    return `Hi, I'm interested in ${pageLabel}. Ref: ${area}-ad`;
  }

  function buildTrackedWhatsAppUrl(href, message) {
    let url;
    try {
      url = new URL(href, window.location.href);
    } catch (error) {
      console.error('[tracking] Could not construct WhatsApp URL.', error);
      return href;
    }

    const attribution = captureAttribution();
    const existingText = url.searchParams.get('text') || '';
    const isGenericMessage = /^\s*(?:hello|hi)\s+luxury properties\b/i.test(existingText);
    let text = isGenericMessage ? '' : existingText.trim();
    if (!text) text = message || getContextualWhatsAppMessage();

    if (!/\bref\s*:/i.test(text)) {
      text = `${text}${text ? '\n' : ''}Ref: ${getArea()}-ad`;
    }

    const campaignRef = [attribution.utm_source, attribution.utm_campaign]
      .filter(Boolean)
      .join('-')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (campaignRef && !/\butm\s+source\/campaign\s*:/i.test(text)) {
      text = `${text}${text ? '\n' : ''}UTM source/campaign: ${campaignRef}`;
    }

    url.searchParams.set('text', text);
    return url.toString();
  }

  function pushDataLayerEvent(eventName, parameters = {}) {
    const event = {
      ...captureAttribution(),
      ...parameters,
      event: eventName,
    };
    window.dataLayer.push(event);
    console.info('[tracking] dataLayer.push', event);
    return event;
  }

  function getLeadParameters({ leadType, buttonLocation, linkUrl } = {}) {
    const parameters = {
      page_path: getPagePath(),
      area: getArea(),
      lead_type: leadType || 'other',
    };
    if (linkUrl) parameters.link_url = linkUrl;
    if (buttonLocation) parameters.button_location = buttonLocation;
    const propertySlug = getPropertySlug();
    if (propertySlug) parameters.property_slug = propertySlug;
    return parameters;
  }

  function trackLeadConversion({ leadType = 'other', buttonLocation = 'hero', linkUrl } = {}) {
    return pushDataLayerEvent(
      'generate_lead',
      getLeadParameters({ leadType, buttonLocation, linkUrl }),
    );
  }

  function trackPageView(pagePath) {
    return pushDataLayerEvent('virtual_page_view', {
      page_path: pagePath || getPagePath(),
      page_title: document.title,
    });
  }

  window.captureAdAttribution = captureAttribution;
  window.trackPageView = trackPageView;
  window.trackLeadConversion = trackLeadConversion;
  window.buildTrackedWhatsAppUrl = buildTrackedWhatsAppUrl;

  captureAttribution();

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;

    const href = link.getAttribute('href') || link.href || '';
    if (/wa\.me/i.test(href)) {
      link.href = buildTrackedWhatsAppUrl(
        link.href || href,
        link.dataset.whatsappNumber ? getContextualWhatsAppMessage() : undefined,
      );
      const buttonLocation = getButtonLocation(link);
      const clickParameters = {
        link_url: link.href,
        page_path: getPagePath(),
        area: getArea(),
        button_location: buttonLocation,
      };
      pushDataLayerEvent('whatsapp_click', clickParameters);
      pushDataLayerEvent('generate_lead', {
        ...getLeadParameters({
          leadType: 'whatsapp',
          buttonLocation,
          linkUrl: link.href,
        }),
      });
    } else if (/^tel:/i.test(href)) {
      const buttonLocation = getButtonLocation(link);
      pushDataLayerEvent('call_click', {
        link_url: href,
        page_path: getPagePath(),
      });
      pushDataLayerEvent('generate_lead', {
        ...getLeadParameters({
          leadType: 'phone',
          buttonLocation,
          linkUrl: href,
        }),
      });
    }
  }, true);
})();
