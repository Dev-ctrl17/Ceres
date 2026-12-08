export function reportGoogleAdsConversion() {
  if (typeof window === 'undefined') return;
  if (typeof window.trackLeadConversion !== 'function') {
    console.error('[tracking] Lead conversion tracking is not available on this page.');
    return;
  }

  window.trackLeadConversion({ leadType: 'form' });
}
