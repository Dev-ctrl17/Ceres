export const LISTING_TYPES = Object.freeze({
  ALL: 'all',
  SALE: 'sale',
  RENT: 'rent',
  LEASE: 'lease',
  SHORT_STAY: 'short-stay',
  OTHER: 'other',
});

export const LISTING_TYPE_OPTIONS = Object.freeze([
  { value: LISTING_TYPES.ALL, label: 'All listings' },
  { value: LISTING_TYPES.SALE, label: 'For Sale' },
  { value: LISTING_TYPES.RENT, label: 'For Rent' },
  { value: LISTING_TYPES.LEASE, label: 'For Lease' },
  { value: LISTING_TYPES.SHORT_STAY, label: 'Short Stay' },
  { value: LISTING_TYPES.OTHER, label: 'Other / unconfirmed' },
]);

const normalizeKey = (value) => String(value ?? '')
  .trim()
  .toLocaleLowerCase()
  .replace(/[_-]+/g, ' ')
  .replace(/\s+/g, ' ');

const aliases = new Map([
  ['sale', LISTING_TYPES.SALE],
  ['buy', LISTING_TYPES.SALE],
  ['for sale', LISTING_TYPES.SALE],
  ['rent', LISTING_TYPES.RENT],
  ['for rent', LISTING_TYPES.RENT],
  ['lease', LISTING_TYPES.LEASE],
  ['for lease', LISTING_TYPES.LEASE],
  ['short stay', LISTING_TYPES.SHORT_STAY],
  ['shor stay', LISTING_TYPES.SHORT_STAY],
  ['shortlet', LISTING_TYPES.SHORT_STAY],
  ['short let', LISTING_TYPES.SHORT_STAY],
  ['all', LISTING_TYPES.ALL],
  ['other', LISTING_TYPES.OTHER],
]);

const queryAliases = Object.freeze({
  [LISTING_TYPES.SALE]: ['sale', 'buy', 'for sale'],
  [LISTING_TYPES.RENT]: ['rent', 'for rent'],
  [LISTING_TYPES.LEASE]: ['lease', 'for lease'],
  [LISTING_TYPES.SHORT_STAY]: ['short stay', 'shor stay', 'shortlet', 'short let'],
  [LISTING_TYPES.OTHER]: [],
});

/** @param {unknown} value */
export function normalizeListingType(value) {
  const key = normalizeKey(value);
  return aliases.get(key) || LISTING_TYPES.OTHER;
}

/** @param {unknown} value */
export function isListingTypeValue(value) {
  return aliases.has(normalizeKey(value));
}

/** @param {unknown} value */
export function getListingTypeLabel(value) {
  const type = normalizeListingType(value);
  return LISTING_TYPE_OPTIONS.find((option) => option.value === type)?.label || 'Other / unconfirmed';
}

/** @param {unknown} value */
export function getListingTypeQueryAliases(value) {
  const type = normalizeListingType(value);
  return queryAliases[type] || [];
}

/** @param {unknown} value */
export function buildListingTypeQueryFilter(value) {
  return getListingTypeQueryAliases(value)
    .map((alias) => `purpose.ilike.*${alias}*`)
    .join(',');
}

/** @param {unknown} value @param {unknown} requestedType */
export function matchesListingType(value, requestedType) {
  const requested = normalizeListingType(requestedType);
  return requested === LISTING_TYPES.ALL || normalizeListingType(value) === requested;
}
