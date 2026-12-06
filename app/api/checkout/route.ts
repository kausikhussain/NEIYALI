import { NextRequest, NextResponse } from "next/server";
import {
  getShopifyCart,
  isShopifyConfigured,
  updateShopifyCartCheckoutContext,
} from "@/lib/shopify/client";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, isValidEmail, isValidPhone, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`checkout:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please try again in a moment." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    countryCode?: string;
    giftPackaging?: boolean;
    note?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 254);
  const phone = cleanText(body.phone, 24);
  const address = cleanText(body.address, 220);
  const city = cleanText(body.city, 80);
  const state = cleanText(body.state, 80);
  const postalCode = cleanText(body.postalCode, 16);
  const countryCode = cleanText(body.countryCode || "IN", 4).toUpperCase();

  if (!name || !isValidEmail(email) || !isValidPhone(phone)) {
    return NextResponse.json(
      { error: "Please provide a valid full name, email address, and contact phone number." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!isShopifyConfigured) {
    return NextResponse.json(
      {
        configured: false,
        code: "SHOPIFY_CHECKOUT_NOT_CONFIGURED",
        message:
          "Live checkout is currently inactive because Shopify Storefront and Payment Provider credentials are not configured in this environment. No payment has been processed.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const cartId = req.cookies.get("neiyali_cart_id")?.value;
  if (!cartId) {
    return NextResponse.json(
      { error: "No active Shopify cart found. Please add items to your bag first." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const existing = await getShopifyCart(cartId, countryCode);
  if (!existing || existing.lines.edges.length === 0) {
    const res = NextResponse.json(
      { error: "Your Shopify bag is empty or checkout session expired. Please refresh your bag." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
    if (!existing) res.cookies.delete("neiyali_cart_id");
    return res;
  }

  // Verify live inventory availability across all cart lines prior to hosted handoff
  for (const { node } of existing.lines.edges) {
    if (node.merchandise.availableForSale === false) {
      return NextResponse.json(
        { error: `"${node.merchandise.product.title}" is currently out of stock.` },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    if (
      typeof node.merchandise.quantityAvailable === "number" &&
      node.quantity > node.merchandise.quantityAvailable
    ) {
      return NextResponse.json(
        {
          error: `Only ${node.merchandise.quantityAvailable} available for "${node.merchandise.product.title}". Adjust bag quantity before checkout.`,
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
  }

  const nameParts = name.split(/\s+/);
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";

  const combinedNote = [
    `Patron: ${name}`,
    `Phone: ${phone}`,
    body.giftPackaging ? "Presentation: Unbleached muslin heirloom box requested" : null,
    body.note ? `Notes: ${cleanText(body.note, 250)}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const updated = await updateShopifyCartCheckoutContext(cartId, {
    email,
    countryCode,
    note: combinedNote,
    ...(address && city
      ? {
          deliveryAddress: {
            firstName,
            lastName,
            address1: address,
            city,
            province: state,
            zip: postalCode,
            country: countryCode,
            phone,
          },
        }
      : {}),
  });

  if (!updated.cart?.checkoutUrl) {
    return NextResponse.json(
      { error: updated.errors[0]?.message || "Could not prepare Shopify checkout session." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      configured: true,
      checkoutUrl: updated.cart.checkoutUrl,
      cart: updated.cart,
    },
    { headers: NO_STORE_HEADERS }
  );
}
