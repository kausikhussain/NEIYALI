/**
 * Pricing & Currency Presentation Utility
 * ---------------------------------------------------------------------------
 * Primary Currency: INR.
 * International currencies are driven strictly by verified Shopify Markets
 * localization prices (@inContext). Zero hardcoded FX multipliers are used.
 */

export interface MarketCurrencyOption {
  countryCode: string; // ISO 3166-1 alpha-2 e.g. IN, US, GB, AE
  countryName: string;
  currencyCode: string; // ISO 4217 e.g. INR, USD, GBP, AED
  symbol: string;
}

export const DEFAULT_MARKET: MarketCurrencyOption = {
  countryCode: "IN",
  countryName: "India",
  currencyCode: "INR",
  symbol: "₹",
};

const LOCALE_BY_CURRENCY: Record<string, string> = {
  INR: "en-IN",
  USD: "en-US",
  GBP: "en-GB",
  EUR: "en-IE",
  AED: "en-AE",
  SGD: "en-SG",
  AUD: "en-AU",
  CAD: "en-CA",
};

/**
 * Formats an INR base amount cleanly using the official Indian numbering system (e.g. ₹1,25,000).
 */
export function formatINR(amount: number, showDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

/**
 * Formats a verified Shopify Money amount using the native locale of its currencyCode.
 * Does NOT apply arbitrary client-side exchange rate conversion.
 */
export function formatMoney(
  amount: number | string,
  currencyCode = "INR",
  showDecimals = false
): string {
  const numeric = typeof amount === "string" ? parseFloat(amount) : amount;
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const code = (currencyCode || "INR").toUpperCase();
  const locale = LOCALE_BY_CURRENCY[code] || "en-US";

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: showDecimals ? 2 : code === "INR" ? 0 : 2,
      maximumFractionDigits: showDecimals ? 2 : code === "INR" ? 0 : 2,
    }).format(safe);
  } catch {
    return `${code} ${safe.toLocaleString("en-IN")}`;
  }
}
