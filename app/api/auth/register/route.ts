import { NextRequest, NextResponse } from "next/server";
import { CUSTOMER_COOKIE, isShopifyConfigured, loginShopifyCustomer, registerShopifyCustomer } from "@/lib/shopify/client";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, isValidEmail, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`auth-register:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds), ...NO_STORE_HEADERS } }
    );
  }

  if (!isShopifyConfigured) {
    return NextResponse.json(
      {
        configured: false,
        code: "SHOPIFY_NOT_CONFIGURED",
        error: "Customer accounts require Shopify Storefront API configuration.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: { email?: string; password?: string; firstName?: string; lastName?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = cleanText(body.email, 254);
  const firstName = cleanText(body.firstName, 60);
  const lastName = cleanText(body.lastName, 60);
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidEmail(email) || password.length < 8) {
    return NextResponse.json(
      { error: "Valid email and password (minimum 8 characters) are required." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const created = await registerShopifyCustomer({ email, password, firstName, lastName });
  if (!created.customer || created.errors.length > 0) {
    return NextResponse.json(
      { error: created.errors[0]?.message || "Account creation failed." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const login = await loginShopifyCustomer(email, password);
  const res = NextResponse.json(
    { success: true, customer: created.customer },
    { headers: NO_STORE_HEADERS }
  );
  if (login.token) {
    res.cookies.set(CUSTOMER_COOKIE, login.token.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(login.token.expiresAt),
    });
  }
  return res;
}
