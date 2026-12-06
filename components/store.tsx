"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  DEFAULT_MARKET,
  formatMoney,
  type MarketCurrencyOption,
} from "@/lib/currency";
import type { ShopifyCart } from "@/types/shopify";

export type CartItem = {
  id: string;
  lineId?: string;
  variantId?: string;
  handle?: string;
  name: string;
  price: number;
  currencyCode?: string;
  qty: number;
  maxQuantity?: number | null;
  availableForSale?: boolean;
  type?: string;
  color?: string;
  size?: string;
  image?: string;
  isSpecimen?: boolean;
};

type AddResult = { ok: boolean; error?: string };

type BagContextType = {
  items: CartItem[];
  count: number;
  subtotal: number;
  taxAmount: number | null;
  total: number;
  currencyCode: string;
  countryCode: string;
  availableMarkets: MarketCurrencyOption[];
  shopifyConfigured: boolean;
  razorpayConfigured: boolean;
  checkoutUrl: string | null;
  promoCode: string | null;
  promoError: string | null;
  isBusy: boolean;
  setMarketCountry: (countryCode: string) => void;
  formatPrice: (amount: number, currencyOverride?: string) => string;
  add: (
    name: string,
    price: number,
    qty?: number,
    meta?: Partial<CartItem>
  ) => Promise<AddResult>;
  removeItem: (id: string) => Promise<void>;
  updateQty: (id: string, delta: number) => Promise<void>;
  clearBag: () => void;
  applyPromo: (code: string) => Promise<boolean>;
  removePromo: () => Promise<void>;
  liked: Set<string>;
  toggleLike: (k: string) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  isConciergeOpen: boolean;
  openConcierge: () => void;
  closeConcierge: () => void;
  isCheckoutOpen: boolean;
  openCheckout: () => void;
  closeCheckout: () => void;
  triggerToast: (msg: string) => void;
};

const Ctx = createContext<BagContextType | null>(null);

function mapShopifyCartToItems(cart: ShopifyCart): CartItem[] {
  return cart.lines.edges.map(({ node }) => {
    const blouseAttr = node.attributes?.find((a) => a.key === "Tailoring")?.value;
    return {
      id: node.id,
      lineId: node.id,
      variantId: node.merchandise.id,
      handle: node.merchandise.product.handle,
      name: node.merchandise.product.title,
      price: parseFloat(node.merchandise.price.amount || "0"),
      currencyCode: node.merchandise.price.currencyCode,
      qty: node.quantity,
      maxQuantity: node.merchandise.quantityAvailable ?? null,
      availableForSale: node.merchandise.availableForSale ?? true,
      type: node.merchandise.title !== "Default Title" ? node.merchandise.title : "SAREE",
      size: blouseAttr,
      image: node.merchandise.product.featuredImage?.url,
      isSpecimen: false,
    };
  });
}

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [shopifyConfigured, setShopifyConfigured] = useState(false);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [shopifyCart, setShopifyCart] = useState<ShopifyCart | null>(null);
  const [availableMarkets, setAvailableMarkets] = useState<MarketCurrencyOption[]>([
    DEFAULT_MARKET,
  ]);
  const [countryCode, setCountryCode] = useState<string>("IN");
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeMarket =
    availableMarkets.find((m) => m.countryCode === countryCode) || DEFAULT_MARKET;
  const currencyCode =
    shopifyCart?.cost.totalAmount.currencyCode || activeMarket.currencyCode || "INR";

  const triggerToast = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  // Hydrate wishlist, local specimen cart fallback, live Shopify cart, Markets & gateway flags
  useEffect(() => {
    try {
      const savedLikes = localStorage.getItem("neiyali_wishlist");
      if (savedLikes) setLiked(new Set(JSON.parse(savedLikes)));

      const savedCountry = localStorage.getItem("neiyali_country");
      if (savedCountry) setCountryCode(savedCountry);

      const savedCart = localStorage.getItem("neiyali_cart");
      if (savedCart) setItems(JSON.parse(savedCart));
    } catch {
      // Ignore unavailable storage
    }

    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => {
        if (data?.integrations) {
          setRazorpayConfigured(Boolean(data.integrations.razorpay));
        }
      })
      .catch(() => {});

    fetch("/api/localization")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.countries) && data.countries.length > 0) {
          setAvailableMarkets(data.countries);
        }
      })
      .catch(() => {});

    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => {
        if (data.configured) {
          setShopifyConfigured(true);
          if (data.cart) {
            setShopifyCart(data.cart);
            setItems(mapShopifyCartToItems(data.cart));
            const applied = data.cart.discountCodes?.find(
              (d: { code: string; applicable: boolean }) => d.applicable
            );
            setPromoCode(applied ? applied.code : null);
          } else {
            setShopifyCart(null);
            setItems([]);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!shopifyConfigured) {
      try {
        localStorage.setItem("neiyali_cart", JSON.stringify(items));
      } catch {}
    }
  }, [items, shopifyConfigured]);

  useEffect(() => {
    try {
      localStorage.setItem("neiyali_wishlist", JSON.stringify(Array.from(liked)));
    } catch {}
  }, [liked]);

  const setMarketCountry = useCallback(async (nextCountry: string) => {
    setCountryCode(nextCountry);
    try {
      localStorage.setItem("neiyali_country", nextCountry);
    } catch {}

    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countryCode: nextCountry }),
      });
      const data = await res.json();
      if (data.cart) {
        setShopifyCart(data.cart);
        setItems(mapShopifyCartToItems(data.cart));
      }
    } catch {}
  }, []);

  const formatPrice = useCallback(
    (amount: number, currencyOverride?: string) => {
      return formatMoney(amount, currencyOverride || currencyCode);
    },
    [currencyCode]
  );

  const add = useCallback(
    async (name: string, price: number, qty = 1, meta?: Partial<CartItem>): Promise<AddResult> => {
      if (meta?.availableForSale === false) {
        const msg = `${name} is currently out of stock.`;
        triggerToast(msg);
        return { ok: false, error: msg };
      }

      if (
        typeof meta?.maxQuantity === "number" &&
        meta.maxQuantity >= 0 &&
        qty > meta.maxQuantity
      ) {
        const msg = `Only ${meta.maxQuantity} available for ${name}.`;
        triggerToast(msg);
        return { ok: false, error: msg };
      }

      // Real Shopify Storefront Cart flow when connected and valid variant GID exists
      if (shopifyConfigured && meta?.variantId && meta.variantId.startsWith("gid://")) {
        setIsBusy(true);
        try {
          const attributes = meta.size ? [{ key: "Tailoring", value: meta.size }] : undefined;
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              merchandiseId: meta.variantId,
              quantity: qty,
              attributes,
              country: countryCode,
            }),
          });
          const data = await res.json();
          if (res.ok && data.cart) {
            setShopifyCart(data.cart);
            setItems(mapShopifyCartToItems(data.cart));
            triggerToast(`${name} added to bag`);
            return { ok: true };
          }
          const msg = data.error || "Unable to add item to bag.";
          triggerToast(msg);
          return { ok: false, error: msg };
        } finally {
          setIsBusy(false);
        }
      }

      // Local specimen bag fallback (respects stock cap if provided)
      const id = meta?.id || meta?.handle || name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const cartKey = meta?.size ? `${id}::${meta.size}` : id;
      let capError: string | undefined;

      setItems((prev) => {
        const idx = prev.findIndex((i) => i.id === cartKey);
        if (idx > -1) {
          const updated = [...prev];
          const maxQ = updated[idx].maxQuantity;
          const desired = updated[idx].qty + qty;
          if (typeof maxQ === "number" && desired > maxQ) {
            capError = `Maximum available quantity (${maxQ}) reached.`;
            return prev;
          }
          updated[idx] = { ...updated[idx], qty: desired };
          return updated;
        }
        return [
          ...prev,
          {
            id: cartKey,
            handle: meta?.handle || id,
            variantId: meta?.variantId,
            name,
            price,
            currencyCode: meta?.currencyCode || "INR",
            qty,
            maxQuantity: meta?.maxQuantity ?? null,
            availableForSale: meta?.availableForSale ?? true,
            type: meta?.type || "SAREE",
            color: meta?.color,
            size: meta?.size,
            image: meta?.image,
            isSpecimen: meta?.isSpecimen ?? true,
          },
        ];
      });

      if (capError) {
        triggerToast(capError);
        return { ok: false, error: capError };
      }

      triggerToast(`${name} added to bag`);
      return { ok: true };
    },
    [shopifyConfigured, countryCode, triggerToast]
  );

  const removeItem = useCallback(
    async (id: string) => {
      if (shopifyConfigured && id.startsWith("gid://")) {
        setIsBusy(true);
        try {
          const res = await fetch(`/api/cart?lineId=${encodeURIComponent(id)}`, {
            method: "DELETE",
          });
          const data = await res.json();
          if (res.ok && data.cart) {
            setShopifyCart(data.cart);
            setItems(mapShopifyCartToItems(data.cart));
          } else if (data.error) {
            triggerToast(data.error);
          }
        } finally {
          setIsBusy(false);
        }
        return;
      }

      setItems((prev) => prev.filter((i) => i.id !== id));
    },
    [shopifyConfigured, triggerToast]
  );

  const updateQty = useCallback(
    async (id: string, delta: number) => {
      const target = items.find((i) => i.id === id);
      if (!target) return;
      const nextQty = target.qty + delta;

      if (delta > 0 && typeof target.maxQuantity === "number" && nextQty > target.maxQuantity) {
        triggerToast(`Only ${target.maxQuantity} available in inventory.`);
        return;
      }

      if (shopifyConfigured && id.startsWith("gid://")) {
        setIsBusy(true);
        try {
          const res = await fetch("/api/cart", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lineId: id, quantity: Math.max(0, nextQty) }),
          });
          const data = await res.json();
          if (res.ok && data.cart) {
            setShopifyCart(data.cart);
            setItems(mapShopifyCartToItems(data.cart));
          } else if (data.error) {
            triggerToast(data.error);
          }
        } finally {
          setIsBusy(false);
        }
        return;
      }

      setItems((prev) =>
        prev
          .map((i) => (i.id === id ? (nextQty > 0 ? { ...i, qty: nextQty } : null) : i))
          .filter(Boolean) as CartItem[]
      );
    },
    [items, shopifyConfigured, triggerToast]
  );

  const clearBag = useCallback(() => {
    setItems([]);
    setShopifyCart(null);
    setPromoCode(null);
    setPromoError(null);
    try {
      localStorage.removeItem("neiyali_cart");
    } catch {}
  }, []);

  const applyPromo = useCallback(
    async (code: string) => {
      const clean = code.trim().toUpperCase();
      if (!clean) return false;

      if (!shopifyConfigured) {
        setPromoError(
          "Discount codes are verified live when Shopify Storefront API credentials are configured."
        );
        return false;
      }

      setIsBusy(true);
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ discountCode: clean }),
        });
        const data = await res.json();
        if (res.ok && data.cart) {
          setShopifyCart(data.cart);
          setItems(mapShopifyCartToItems(data.cart));
          const match = data.cart.discountCodes?.find(
            (d: { code: string; applicable: boolean }) => d.code.toUpperCase() === clean
          );
          if (match?.applicable) {
            setPromoCode(clean);
            setPromoError(null);
            return true;
          }
          setPromoError("Discount code is invalid or not applicable to these items.");
          return false;
        }
        setPromoError(data.error || "Unable to verify discount code.");
        return false;
      } finally {
        setIsBusy(false);
      }
    },
    [shopifyConfigured]
  );

  const removePromo = useCallback(async () => {
    setPromoCode(null);
    setPromoError(null);
    if (shopifyConfigured) {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ discountCode: null }),
      }).catch(() => null);
      if (res?.ok) {
        const data = await res.json();
        if (data.cart) setShopifyCart(data.cart);
      }
    }
  }, [shopifyConfigured]);

  const toggleLike = useCallback((k: string) => {
    setLiked((s) => {
      const n = new Set(s);
      n.has(k) ? n.delete(k) : n.add(k);
      return n;
    });
  }, []);

  const count = items.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = shopifyCart
    ? parseFloat(shopifyCart.cost.subtotalAmount.amount || "0")
    : items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const taxAmount = shopifyCart?.cost.totalTaxAmount
    ? parseFloat(shopifyCart.cost.totalTaxAmount.amount)
    : null;
  const total = shopifyCart
    ? parseFloat(shopifyCart.cost.totalAmount.amount || "0")
    : subtotal;

  return (
    <Ctx.Provider
      value={{
        items,
        count,
        subtotal,
        taxAmount,
        total,
        currencyCode,
        countryCode,
        availableMarkets,
        shopifyConfigured,
        razorpayConfigured,
        checkoutUrl: shopifyCart?.checkoutUrl || null,
        promoCode,
        promoError,
        isBusy,
        setMarketCountry,
        formatPrice,
        add,
        removeItem,
        updateQty,
        clearBag,
        applyPromo,
        removePromo,
        liked,
        toggleLike,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        isWishlistOpen,
        openWishlist: () => setIsWishlistOpen(true),
        closeWishlist: () => setIsWishlistOpen(false),
        isSearchOpen,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        isConciergeOpen,
        openConcierge: () => setIsConciergeOpen(true),
        closeConcierge: () => setIsConciergeOpen(false),
        isCheckoutOpen,
        openCheckout: () => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        },
        closeCheckout: () => setIsCheckoutOpen(false),
        triggerToast,
      }}
    >
      {children}
      <div
        className={`toast ${toast ? "show" : ""}`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>
    </Ctx.Provider>
  );
}

export const useBag = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBag must be used inside BagProvider");
  return c;
};
