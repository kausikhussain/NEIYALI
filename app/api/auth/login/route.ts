import { NextRequest, NextResponse } from "next/server";
import { CUSTOMER_COOKIE, isShopifyConfigured, loginShopifyCustomer } from "@/lib/shopify/client";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, isValidEmail, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`auth-login:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute before retrying." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds), ...NO_STORE_HEADERS } }
    );
  }

  if (!isShopifyConfigured) {
    return NextResponse.json(
      {
        configured: false,
        code: "SHOPIFY_NOT_CONFIGURED",
        error: "Shopify Storefront Customer Authentication is not configured yet.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = cleanText(body.email, 254);
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidEmail(email) || password.length < 5) {
    return NextResponse.json({ error: "Please enter a valid email and password." }, { status: 400 });
  }

  const result = await loginShopifyCustomer(email, password);
  if (!result.token || result.errors.length > 0) {
    return NextResponse.json(
      { error: result.errors[0]?.message || "Invalid email or password." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const res = NextResponse.json(
    { success: true, expiresAt: result.token.expiresAt },
    { headers: NO_STORE_HEADERS }
  );
  res.cookies.set(CUSTOMER_COOKIE, result.token.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(result.token.expiresAt),
  });
  return res;
}
