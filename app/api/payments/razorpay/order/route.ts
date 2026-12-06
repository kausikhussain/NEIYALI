import { NextRequest, NextResponse } from "next/server";
import { createRazorpayOrder, isRazorpayConfigured, type RazorpayOrderResponse } from "@/lib/payments/razorpay";
import { getShopifyCart, isShopifyConfigured } from "@/lib/shopify/client";
import { isShopifyAdminConfigured } from "@/lib/shopify/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, NO_STORE_HEADERS } from "@/lib/security/validate";

const recentOrderIdempotency = new Map<string, { order: RazorpayOrderResponse; ts: number }>();

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`razorpay-order:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429, headers: NO_STORE_HEADERS });
  }

  if (!isRazorpayConfigured) {
    return NextResponse.json(
      {
        configured: false,
        code: "RAZORPAY_NOT_CONFIGURED",
        message: "Direct Razorpay gateway credentials are not configured on the server.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  if (!isShopifyConfigured || !isShopifyAdminConfigured) {
    return NextResponse.json(
      {
        configured: false,
        code: "SHOPIFY_ADMIN_REQUIRED",
        message:
          "Shopify Storefront and Admin API credentials are required so captured Razorpay payments create binding Shopify orders.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const cartId = req.cookies.get("neiyali_cart_id")?.value;
  if (!cartId) {
    return NextResponse.json({ error: "No active Shopify cart found." }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const idemKey = cleanText(req.headers.get("x-idempotency-key") || "", 80);
  if (idemKey) {
    const cached = recentOrderIdempotency.get(`${cartId}:${idemKey}`);
    if (cached && Date.now() - cached.ts < 5 * 60_000) {
      return NextResponse.json(
        {
          configured: true,
          keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
          order: cached.order,
        },
        { headers: NO_STORE_HEADERS }
      );
    }
  }

  const cart = await getShopifyCart(cartId, "IN");
  if (!cart || cart.lines.edges.length === 0) {
    return NextResponse.json({ error: "Cart is empty or expired." }, { status: 400, headers: NO_STORE_HEADERS });
  }

  for (const { node } of cart.lines.edges) {
    if (node.merchandise.availableForSale === false) {
      return NextResponse.json(
        { error: `"${node.merchandise.product.title}" is out of stock.` },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    if (
      typeof node.merchandise.quantityAvailable === "number" &&
      node.quantity > node.merchandise.quantityAvailable
    ) {
      return NextResponse.json(
        { error: `Only ${node.merchandise.quantityAvailable} available for "${node.merchandise.product.title}".` },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
  }

  if (cart.cost.totalAmount.currencyCode !== "INR") {
    return NextResponse.json(
      {
        error:
          "Direct Razorpay checkout only accepts INR-denominated carts; use Shopify Hosted Checkout for international currencies.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const verifiedTotal = parseFloat(cart.cost.totalAmount.amount);
  let body: { customerName?: string; email?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  try {
    const order = await createRazorpayOrder({
      amountInInr: verifiedTotal,
      receipt: `ney_${Date.now()}`,
      notes: {
        shopifyCartId: cart.id,
        patronName: cleanText(body.customerName, 80),
        patronEmail: cleanText(body.email, 120),
      },
    });
    if (idemKey) {
      recentOrderIdempotency.set(`${cartId}:${idemKey}`, { order, ts: Date.now() });
      if (recentOrderIdempotency.size > 500) {
        const first = recentOrderIdempotency.keys().next().value;
        if (first) recentOrderIdempotency.delete(first);
      }
    }
    return NextResponse.json(
      {
        configured: true,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
        order,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to initialize payment order." },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }
}
