"use client";
import { useBag } from "./store";

/**
 * Shopify Markets Region & Verified Currency Selector.
 * Renders only countries configured in Shopify Markets (defaults strictly to India / INR).
 */
export default function CurrencySelector() {
  const { countryCode, availableMarkets, setMarketCountry } = useBag();

  return (
    <div className="curr-select-wrap">
      <select
        aria-label="Select region and currency"
        value={countryCode}
        onChange={(e) => setMarketCountry(e.target.value)}
        className="curr-select"
        title="Shipping region & verified currency"
      >
        {availableMarkets.map((m) => (
          <option key={m.countryCode} value={m.countryCode}>
            {m.countryName} ({m.currencyCode} {m.symbol})
          </option>
        ))}
      </select>
    </div>
  );
}
