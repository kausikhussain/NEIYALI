import { NextRequest, NextResponse } from "next/server";
import { isShopifyConfigured, recoverShopifyCustomer } from "@/lib/shopify/client";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, isValidEmail, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`auth-recover:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many password reset requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds), ...NO_STORE_HEADERS } }
    );
  }

  if (!isShopifyConfigured) {
    return NextResponse.json(
      {
        configured: false,
        code: "SHOPIFY_NOT_CONFIGURED",
        error: "Password recovery requires live Shopify Storefront Customer Accounts.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = cleanText(body.email, 254);
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const result = await recoverShopifyCustomer(email);
  if (result.errors.length > 0) {
    return NextResponse.json(
      { error: result.errors[0]?.message || "Could not process recovery request." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "If an account exists for that email address, Shopify has sent a password reset link.",
    },
    { headers: NO_STORE_HEADERS }
  );
}
