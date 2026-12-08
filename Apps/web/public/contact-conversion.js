(function () {
  if (window.__luxuryTrackingInitialized) return;
  window.__luxuryTrackingInitialized = true;

  const scriptElement = document.currentScript
    || [...document.scripts].find((item) => item.src.includes('/contact-conversion.js'));
  const readConfig = (key) => {
    const value = scriptElement?.dataset[key]?.trim() || '';
    return value.startsWith('%') && value.endsWith('%') ? '' : value;
  };
  const googleTagId = readConfig('googleTagId') || readConfig('legacyGoogleTagId');
  const googleAdsId = readConfig('googleAdsId');
  const googleAdsConversionLabel = readConfig('googleAdsConvLabel');
  const isSpaRouter = scriptElement?.dataset.spaRouter === 'true';
  const attributionStorageKey = '_lpl_ad_attribution_v1';
  const attributionKeys = new Set(['gclid', 'gbraid', 'wbraid']);
  const validButtonLocations = new Set(['hero', 'sticky', 'card', 'footer']);
  let hasWarnedAboutStorage = false;
  let hasWarnedAboutAdsConfig = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function (...args) {
    window.dataLayer.push(args);
  };

  function readAttribution() {
    try {
      const saved = window.sessionStorage.getItem(attributionStorageKey);
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
        : window.__luxuryAdAttribution || {};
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
    const searchParams = new URLSearchParams(window.location.search);
    const keys = new Set([
      ...attributionKeys,
      ...[...searchParams.keys()].filter((key) => key.toLowerCase().startsWith('utm_')),
    ]);

    keys.forEach((key) => {
      const value = searchParams.get(key);
      if (value) attribution[key.toLowerCase()] = value;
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

  function getPropertySlug() {
    const match = window.location.pathname.match(/^\/properties\/([^/]+)\/?$/);
    return match && match[1] !== 'page' ? decodeURIComponent(match[1]) : undefined;
  }

  function getPageLocation() {
    const url = new URL(window.location.href);
    const utmParams = new URLSearchParams();
    url.searchParams.forEach((value, key) => {
      if (key.toLowerCase().startsWith('utm_')) utmParams.set(key, value);
    });
    const search = utmParams.toString();
    return `${url.origin}${url.pathname}${search ? `?${search}` : ''}`;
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

  function buildTrackedWhatsAppUrl(href, message) {
    let url;
    try {
      url = new URL(href, window.location.href);
    } catch (error) {
      console.error('[tracking] Could not construct WhatsApp URL.', error);
      return href;
    }

    const attribution = captureAttribution();
    const existingText = url.searchParams.get('text') || message || '';
    const refParts = [attribution.utm_source, attribution.utm_campaign].filter(Boolean);
    const ref = refParts.join('-').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-|-$/g, '');
    const text = ref && !/\bref\s*:/i.test(existingText)
      ? `${existingText.trim()}${existingText.trim() ? '\n' : ''}Ref: ${ref}`
      : existingText;

    if (text) url.searchParams.set('text', text);
    return url.toString();
  }

  function trackLeadConversion({ leadType = 'whatsapp', buttonLocation, link = null } = {}) {
    const attribution = captureAttribution();
    const eventParams = {
      page_path: window.location.pathname,
      area: getArea(),
      button_location: validButtonLocations.has(buttonLocation)
        ? buttonLocation
        : link
          ? getButtonLocation(link)
          : 'hero',
      lead_type: leadType,
    };
    const propertySlug = getPropertySlug();
    if (propertySlug) eventParams.property_slug = propertySlug;
    if (attribution.utm_source) eventParams.utm_source = attribution.utm_source;
    if (attribution.utm_campaign) eventParams.utm_campaign = attribution.utm_campaign;

    window.gtag('event', 'generate_lead', eventParams);

    if (googleAdsId && googleAdsConversionLabel) {
      window.gtag('event', 'conversion', {
        send_to: `${googleAdsId}/${googleAdsConversionLabel}`,
        ...eventParams,
      });
    } else if (!hasWarnedAboutAdsConfig) {
      console.warn('[tracking] Google Ads conversion is disabled until GOOGLE_ADS_ID and GOOGLE_ADS_CONV_LABEL are configured.');
      hasWarnedAboutAdsConfig = true;
    }

    return eventParams;
  }

  function trackPageView(pagePath) {
    window.gtag('event', 'page_view', {
      page_path: pagePath || window.location.pathname,
      page_title: document.title,
      page_location: getPageLocation(),
    });
  }

  if (googleTagId) {
    window.gtag('js', new Date());
    window.gtag('config', googleTagId, { send_page_view: false });

    if (
      googleAdsId
      && document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').length === 0
    ) {
      window.gtag('config', googleAdsId, { send_page_view: false });
    }

    if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
      const tagScript = document.createElement('script');
      tagScript.async = true;
      tagScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleTagId)}`;
      document.head.appendChild(tagScript);
    }
  } else {
    console.error('[tracking] Google tag is not configured; analytics events will not be sent.');
  }

  if (!googleAdsId || !googleAdsConversionLabel) {
    console.warn('[tracking] Configure GOOGLE_ADS_ID and GOOGLE_ADS_CONV_LABEL to enable Ads conversions.');
  }

  window.captureAdAttribution = captureAttribution;
  window.trackPageView = trackPageView;
  window.trackLeadConversion = trackLeadConversion;
  window.buildTrackedWhatsAppUrl = buildTrackedWhatsAppUrl;
  window.gtag_report_conversion = function () {
    trackLeadConversion({ leadType: 'whatsapp', buttonLocation: 'sticky' });
    return false;
  };

  captureAttribution();
  if (!isSpaRouter) trackPageView();

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;

    const href = link.getAttribute('href') || '';
    if (/^(?:https?:\/\/(?:www\.)?(?:wa\.me|api\.whatsapp\.com)(?:\/|$))/i.test(href)) {
      link.href = buildTrackedWhatsAppUrl(link.href);
      trackLeadConversion({ leadType: 'whatsapp', buttonLocation: getButtonLocation(link), link });
    } else if (/^tel:/i.test(href)) {
      trackLeadConversion({ leadType: 'phone', buttonLocation: getButtonLocation(link), link });
    }
  }, true);
})();
