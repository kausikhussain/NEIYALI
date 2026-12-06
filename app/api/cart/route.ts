import { NextRequest, NextResponse } from "next/server";
import {
  addLinesToShopifyCart,
  applyShopifyDiscountCode,
  createShopifyCart,
  getShopifyCart,
  isShopifyConfigured,
  removeShopifyCartLines,
  updateShopifyCartCheckoutContext,
  updateShopifyCartLines,
} from "@/lib/shopify/client";
import { cleanText, isAllowedOrigin, NO_STORE_HEADERS } from "@/lib/security/validate";
import { checkRateLimit } from "@/lib/security/rate-limit";

const CART_COOKIE = "neiyali_cart_id";
const COUNTRY_COOKIE = "neiyali_country";

function setCartCookie(res: NextResponse, cartId: string) {
  res.cookies.set(CART_COOKIE, cartId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

function isCartNotFoundError(messages: { message: string }[]): boolean {
  return messages.some((m) =>
    /specified cart does not exist|cart.*not found|invalid.*cart/i.test(m.message)
  );
}

export async function GET(req: NextRequest) {
  if (!isShopifyConfigured) {
    return NextResponse.json(
      { configured: false, cart: null },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const cartId = req.cookies.get(CART_COOKIE)?.value;
  const country = cleanText(
    req.nextUrl.searchParams.get("country") || req.cookies.get(COUNTRY_COOKIE)?.value || "IN",
    4
  ).toUpperCase();

  if (!cartId) {
    return NextResponse.json(
      { configured: true, cart: null },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const cart = await getShopifyCart(cartId, country);
  if (!cart) {
    // Expired or already checked-out cart in Shopify: clear stale cookie cleanly
    const res = NextResponse.json(
      { configured: true, cart: null, expiredCleared: true },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    res.cookies.delete(CART_COOKIE);
    return res;
  }

  return NextResponse.json(
    { configured: true, cart },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`cart-mut:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many cart requests." }, { status: 429 });
  }

  if (!isShopifyConfigured) {
    return NextResponse.json(
      {
        configured: false,
        code: "SHOPIFY_NOT_CONFIGURED",
        message: "Shopify Storefront credentials are not configured.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: {
    merchandiseId?: string;
    quantity?: number;
    attributes?: { key: string; value: string }[];
    country?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const merchandiseId = cleanText(body.merchandiseId, 120);
  const quantity = Math.max(1, Math.min(20, Number(body.quantity) || 1));
  const country = cleanText(
    body.country || req.cookies.get(COUNTRY_COOKIE)?.value || "IN",
    4
  ).toUpperCase();

  if (!merchandiseId || !merchandiseId.startsWith("gid://")) {
    return NextResponse.json({ error: "Valid Shopify ProductVariant ID required." }, { status: 400 });
  }

  const sanitizedAttributes = Array.isArray(body.attributes)
    ? body.attributes
        .slice(0, 6)
        .map((a) => ({
          key: cleanText(a.key, 50),
          value: cleanText(a.value, 180),
        }))
        .filter((a) => a.key && a.value)
    : undefined;

  const existingCartId = req.cookies.get(CART_COOKIE)?.value;
  const line = {
    merchandiseId,
    quantity,
    ...(sanitizedAttributes ? { attributes: sanitizedAttributes } : {}),
  };

  const result = existingCartId
    ? await addLinesToShopifyCart(existingCartId, [line])
    : await createShopifyCart([line], country);

  if (!result.cart || result.errors.length > 0) {
    // Only recreate cart if the existing cart ID was expired/deleted; never discard cart on inventory errors
    if (existingCartId && (!result.cart || isCartNotFoundError(result.errors))) {
      const recreated = await createShopifyCart([line], country);
      if (recreated.cart && recreated.errors.length === 0) {
        const res = NextResponse.json(
          { configured: true, cart: recreated.cart },
          { headers: NO_STORE_HEADERS }
        );
        setCartCookie(res, recreated.cart.id);
        return res;
      }
      return NextResponse.json(
        { error: recreated.errors[0]?.message || result.errors[0]?.message || "Unable to add item to bag." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { error: result.errors[0]?.message || "Unable to update Shopify cart." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const res = NextResponse.json(
    { configured: true, cart: result.cart },
    { headers: NO_STORE_HEADERS }
  );
  setCartCookie(res, result.cart.id);
  return res;
}

export async function PATCH(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  let body: {
    lineId?: string;
    quantity?: number;
    discountCode?: string | null;
    countryCode?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Always allow setting market preference cookie even before cart exists or Shopify connection
  if (typeof body.countryCode === "string" && body.countryCode.trim()) {
    const cleanCountry = cleanText(body.countryCode, 4).toUpperCase();
    const cartId = req.cookies.get(CART_COOKIE)?.value;
    let updatedCart = null;
    if (isShopifyConfigured && cartId) {
      const upd = await updateShopifyCartCheckoutContext(cartId, { countryCode: cleanCountry });
      updatedCart = upd.cart;
    }
    const res = NextResponse.json(
      { configured: isShopifyConfigured, countryCode: cleanCountry, cart: updatedCart },
      { headers: NO_STORE_HEADERS }
    );
    res.cookies.set(COUNTRY_COOKIE, cleanCountry, {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  }

  if (!isShopifyConfigured) {
    return NextResponse.json(
      { configured: false, error: "Shopify not configured." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const cartId = req.cookies.get(CART_COOKIE)?.value;
  if (!cartId) {
    return NextResponse.json({ error: "No active Shopify cart found." }, { status: 404 });
  }

  if (typeof body.discountCode !== "undefined") {
    const codes = body.discountCode ? [cleanText(body.discountCode, 40)] : [];
    const disc = await applyShopifyDiscountCode(cartId, codes);
    if (!disc.cart) {
      return NextResponse.json(
        { error: disc.errors[0]?.message || "Could not update discount code." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { configured: true, cart: disc.cart },
      { headers: NO_STORE_HEADERS }
    );
  }

  const lineId = cleanText(body.lineId, 160);
  const quantity = Math.max(0, Math.min(20, Number(body.quantity) ?? 1));
  if (!lineId) {
    return NextResponse.json({ error: "lineId is required." }, { status: 400 });
  }

  const result =
    quantity === 0
      ? await removeShopifyCartLines(cartId, [lineId])
      : await updateShopifyCartLines(cartId, [{ id: lineId, quantity }]);

  if (!result.cart || result.errors.length > 0) {
    return NextResponse.json(
      { error: result.errors[0]?.message || "Cart update failed." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    { configured: true, cart: result.cart },
    { headers: NO_STORE_HEADERS }
  );
}

export async function DELETE(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  if (!isShopifyConfigured) {
    return NextResponse.json(
      { configured: false, error: "Shopify not configured." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const cartId = req.cookies.get(CART_COOKIE)?.value;
  const lineId = cleanText(req.nextUrl.searchParams.get("lineId") || "", 160);

  if (!cartId || !lineId) {
    return NextResponse.json({ error: "cartId cookie and lineId query param required." }, { status: 400 });
  }

  const result = await removeShopifyCartLines(cartId, [lineId]);
  if (!result.cart || result.errors.length > 0) {
    return NextResponse.json(
      { error: result.errors[0]?.message || "Failed to remove item." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    { configured: true, cart: result.cart },
    { headers: NO_STORE_HEADERS }
  );
}
