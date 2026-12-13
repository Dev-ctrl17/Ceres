export const CAPTAIN_COURT_PROMO = Object.freeze({
  slug: 'captain-court-promo',
  sourceSlug: 'governors-consent-captain-court-lekki-palm-city-estate-lekki-ajah-lagos-0-bedroom-villa',
  title: '5-Bedroom Fully Detached Duplex, Captain Court, Lekki Palm City: One-Week Promo',
  banner: '1-WEEK PROMO: from NGN 270,000,000 to NGN 180,000,000. Save NGN 90 million. Valid Sunday 13 December to Saturday 19 December 2026.',
  price: 180000000,
  originalPrice: 270000000,
  expiresAt: Date.parse('2026-12-19T23:00:00.000Z'),
  whatsappMessage: 'Hi, I am interested in the Captain Court 5-bedroom duplex promo (NGN 180m).',
});

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function getPriceVariants(value) {
  const numericPrice = Number(String(value || '').replace(/[^\d.]/g, ''));
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) return [];

  const wholePrice = String(Math.round(numericPrice));
  const groupedPrice = wholePrice.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return [...new Set([wholePrice, groupedPrice])].map(escapeRegExp);
}

export function createCaptainCourtPromoProperty(property) {
  const oldPriceVariants = [
    ...getPriceVariants(property.price),
    ...getPriceVariants(CAPTAIN_COURT_PROMO.originalPrice),
  ];
  const description = String(property.description || '');
  const rewrittenDescription = oldPriceVariants.length
    ? description.replace(
      new RegExp(`(^|[^\\d])((?:NGN\\s*|₦\\s*)?(?:${oldPriceVariants.join('|')}))(?=$|[^\\d])`, 'gi'),
      (_match, prefix) => `${prefix}NGN 180,000,000`,
    )
    : description;
  const finalDescription = rewrittenDescription.replace(
    /^(\s*(?:💰|price\s*:?)\s*).*$/gim,
    '$1NGN 180,000,000',
  );

  return {
    ...property,
    slug: CAPTAIN_COURT_PROMO.slug,
    title: CAPTAIN_COURT_PROMO.title,
    price: CAPTAIN_COURT_PROMO.price,
    description: finalDescription,
  };
}
