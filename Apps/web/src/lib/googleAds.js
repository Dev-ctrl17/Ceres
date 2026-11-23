export function reportGoogleAdsConversion() {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag_report_conversion !== 'function') {
    console.warn('Google Ads conversion tracking is not available on this page.');
    return;
  }

  window.gtag_report_conversion();
}
