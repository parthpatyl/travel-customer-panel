const CURRENCY_LOCALES = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'en-IE',
};

export const DEFAULT_INR_TO_USD_RATE = 83.5;
export const DEFAULT_EUR_TO_INR_RATE = 92;
const SUPPORTED_CURRENCIES = ['INR', 'USD', 'EUR'];

/**
 * Resolves valid agency FX multipliers, falling back to defaults if missing or non-positive.
 */
function resolveFxRates(settings = {}) {
  const rawUsd = Number(settings?.inrToUsdRate);
  const rawEur = Number(settings?.eurToInrRate);
  return {
    inrToUsdRate: Number.isFinite(rawUsd) && rawUsd > 0 ? rawUsd : DEFAULT_INR_TO_USD_RATE,
    eurToInrRate: Number.isFinite(rawEur) && rawEur > 0 ? rawEur : DEFAULT_EUR_TO_INR_RATE,
  };
}

/**
 * Returns the currency symbol for a given ISO currency code.
 *
 * @param {string} currency - Currency code ('INR', 'USD', 'EUR')
 * @returns {string} Currency symbol ('₹', '$', '€')
 */
export function getCurrencySymbol(currency = 'INR') {
  const code = String(currency || 'INR').trim().toUpperCase();
  if (code === 'USD') return '$';
  if (code === 'EUR') return '€';
  return '₹';
}

/**
 * Formats a numeric price in the package's native currency.
 *
 * @param {number|string} price - Numeric price value
 * @param {string} currency - Currency code ('INR', 'USD', 'EUR')
 * @param {Intl.NumberFormatOptions} options - Optional locale formatting options
 * @returns {string} Formatted currency string (e.g. ₹3,98,400, $4,799, €1,250)
 */
export function formatCurrency(price, currency = 'INR', options = {}) {
  if (price === null || price === undefined || price === '') return '';
  const num = Number(price);
  if (Number.isNaN(num)) return '';
  const code = String(currency || 'INR').trim().toUpperCase();
  const locale = CURRENCY_LOCALES[code] || 'en-IN';
  const symbol = getCurrencySymbol(code);
  return `${symbol}${num.toLocaleString(locale, options)}`;
}

/**
 * Computes strikethrough compare-at discount metadata when compareAtPrice > price > 0.
 */
export function getDiscountInfo(price, compareAtPrice) {
  const p = Number(price);
  const c = Number(compareAtPrice);
  if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(c) || c <= p) {
    return { hasDiscount: false, compareAtPrice: null, discountPercent: 0 };
  }
  const discountPercent = Math.round(((c - p) / c) * 100);
  return {
    hasDiscount: discountPercent > 0,
    compareAtPrice: c,
    discountPercent,
  };
}

/**
 * Formats a numeric price to INR string with Indian locale formatting (lakhs/crores).
 *
 * @param {number} price - The price value (already in INR)
 * @returns {string} The formatted INR price string (e.g. ₹3,98,400)
 */
export function formatINR(price) {
  return `₹${Number(price).toLocaleString('en-IN')}`;
}

/**
 * Formats a numeric price to USD string with US locale formatting.
 *
 * @param {number} price - The price value (already in USD)
 * @returns {string} The formatted USD price string (e.g. $4,799.00)
 */
export function formatUSD(price) {
  if (price === null || price === undefined) return '';
  return `$${Number(price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Resolves a package's INR and USD prices using its configured currency and agency exchange rates.
 */
export function resolvePackagePrices(pkg, settings = {}) {
  const raw = Number(pkg?.price ?? pkg?.basePrice ?? 0);
  const currency = String(pkg?.currency || 'INR').toUpperCase();
  const inrToUsdRate = Number(settings?.inrToUsdRate || 0);
  const eurToInrRate = Number(settings?.eurToInrRate || 0);
  const round2 = (n) => Math.round(n * 100) / 100;

  // If backend already converted price to INR and provided originalPrice/usdPrice, respect it
  if (pkg?.originalPrice !== undefined && pkg?.price !== undefined) {
    return {
      inrPrice: Number(pkg.price),
      usdPrice: pkg.usdPrice ?? (inrToUsdRate > 0 ? round2(Number(pkg.price) / inrToUsdRate) : null),
    };
  }

  if (currency === 'USD') {
    const inrPrice = inrToUsdRate > 0 ? round2(raw * inrToUsdRate) : raw;
    return { inrPrice, usdPrice: raw };
  }
  if (currency === 'EUR') {
    const inrPrice = eurToInrRate > 0 ? round2(raw * eurToInrRate) : raw;
    const usdPrice = (eurToInrRate > 0 && inrToUsdRate > 0) ? round2(inrPrice / inrToUsdRate) : null;
    return { inrPrice, usdPrice };
  }

  return {
    inrPrice: raw,
    usdPrice: pkg?.usdPrice ?? (inrToUsdRate > 0 ? round2(raw / inrToUsdRate) : null),
  };
}

/**
 * Converts an amount from its native currency into the other two supported currencies
 * (INR, USD, EUR), rounded to whole numbers using agency FX rates.
 */
export function getEquivalentPrices(amount, nativeCurrency = 'INR', settings = {}) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return [];

  const upper = String(nativeCurrency || 'INR').trim().toUpperCase();
  const native = SUPPORTED_CURRENCIES.includes(upper) ? upper : 'INR';
  const { inrToUsdRate, eurToInrRate } = resolveFxRates(settings);

  let amountInInr = num;
  if (native === 'USD') amountInInr = num * inrToUsdRate;
  else if (native === 'EUR') amountInInr = num * eurToInrRate;

  return SUPPORTED_CURRENCIES
    .filter((code) => code !== native)
    .map((code) => {
      let converted = amountInInr;
      if (code === 'USD') converted = amountInInr / inrToUsdRate;
      else if (code === 'EUR') converted = amountInInr / eurToInrRate;
      const rounded = Math.round(converted);
      return {
        currency: code,
        amount: rounded,
        formatted: formatCurrency(rounded, code),
      };
    });
}

/**
 * Formats inline secondary currency equivalents (e.g. "₹1,32,765 · €1,443").
 */
export function formatEquivalentPricesText(amount, nativeCurrency = 'INR', settings = {}) {
  const items = getEquivalentPrices(amount, nativeCurrency, settings);
  if (items.length === 0) return '';
  return items.map((item) => item.formatted).join(' · ');
}

/**
 * Formats package duration consistently as zero-padded "XX Days / YY Nights".
 */
export function formatDurationDisplay(duration, itinerary = [], explicitDays = null, explicitNights = null) {
  const str = String(duration || '');
  const dayMatch = str.match(/(\d+)\s*Days?/i);
  const nightMatch = str.match(/(\d+)\s*Nights?/i);
  const parsedDays = explicitDays != null ? Number(explicitDays) : (dayMatch ? parseInt(dayMatch[1], 10) : null);
  const itineraryDays = Array.isArray(itinerary) && itinerary.length > 0 ? itinerary.length : null;
  const days = Math.max(parsedDays || 0, itineraryDays || 0) || parsedDays || 1;
  const nights = explicitNights != null
    ? Number(explicitNights)
    : (nightMatch ? parseInt(nightMatch[1], 10) : Math.max(0, days - 1));
  return `${String(days).padStart(2, '0')} Days / ${String(nights).padStart(2, '0')} Nights`;
}

/**
 * Formats the starting-price and tax subtitle displayed beneath card prices.
 */
export function getPerPersonTaxLabel(taxRate, taxInclusive = true) {
  const rate = Number(taxRate);
  if (Number.isFinite(rate) && rate > 0) {
    return taxInclusive ? 'Price starting from incl. taxes' : `Price starting from + ${rate}% GST`;
  }
  return 'Price starting from';
}
