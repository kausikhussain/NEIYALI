"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useBag } from "./store";
import { Close, Search, ArrowR } from "./Icons";
import type { CatalogProduct } from "@/lib/data";

export default function SearchModal() {
  const { isSearchOpen, closeSearch, formatPrice, countryCode } = useBag();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      setResults([]);
      return;
    }

    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(clean)}&country=${encodeURIComponent(countryCode)}`
        );
        const data = await res.json();
        setResults(Array.isArray(data.results) ? data.results : []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(handle);
  }, [query, countryCode]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search NEIYALI Archive"
      onClick={closeSearch}
    >
      <div className="modal-container search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="eyebrow">SEARCH ARCHIVE</span>
            <h3 className="modal-title">Explore Weaves, Hues &amp; Silks</h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={closeSearch}
            aria-label="Close search"
          >
            <Close size={20} />
          </button>
        </div>

        <div className="search-modal-body">
          <div className="search-input-bar">
            <Search size={18} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by weave (Korvai, check, brocade), shade (wine, ivory, emerald)..."
              aria-label="Search sarees and weaves"
            />
          </div>

          {!query.trim() && (
            <div className="search-quick-tags">
              <span className="search-hint-label">Popular Enquiries:</span>
              {["Temple", "Check", "Brocade", "Ivory", "Bridal"].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="promo-chip"
                >
                  {term}
                </button>
              ))}
            </div>
          )}

          {loading && <p className="search-status">Searching NEIYALI catalog…</p>}

          {!loading && query.trim() && results.length === 0 && (
            <div className="search-empty">
              <p>No garments or specimens matched “{query}”.</p>
              <Link href="/shop" onClick={closeSearch} className="btn btn-white btn-sm">
                <span>Browse Full Catalog</span>
                <ArrowR size={14} />
              </Link>
            </div>
          )}

          {!loading && results.length > 0 && (
            <ul className="search-results-list">
              {results.map((item) => (
                <li key={item.handle}>
                  <Link
                    href={`/product/${item.handle}`}
                    onClick={closeSearch}
                    className="search-result-row"
                  >
                    <div
                      className="cart-card-swatch sm"
                      style={{ background: item.colors[0] }}
                    >
                      {item.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.images[0].url}
                          alt={item.images[0].altText}
                          className="search-result-img"
                        />
                      ) : (
                        <span aria-hidden="true">❖</span>
                      )}
                    </div>
                    <div className="search-result-meta">
                      <small>
                        {item.category} · {item.weave}
                      </small>
                      <strong>{item.name}</strong>
                      <span>{formatPrice(item.price, item.currencyCode)}</span>
                    </div>
                    <ArrowR size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
