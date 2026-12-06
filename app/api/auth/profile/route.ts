import { NextRequest, NextResponse } from "next/server";
import { CUSTOMER_COOKIE, isShopifyConfigured, updateShopifyCustomer } from "@/lib/shopify/client";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, isValidPhone, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function PATCH(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`auth-profile:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429, headers: NO_STORE_HEADERS });
  }

  if (!isShopifyConfigured) {
    return NextResponse.json({ configured: false, error: "Shopify not configured." }, { status: 503 });
  }

  const token = req.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401, headers: NO_STORE_HEADERS });
  }

  let body: { firstName?: string; lastName?: string; phone?: string; acceptsMarketing?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const firstName = cleanText(body.firstName, 60);
  const lastName = cleanText(body.lastName, 60);
  const phone = cleanText(body.phone, 24);
  if (phone && !isValidPhone(phone)) {
    return NextResponse.json({ error: "Please provide a valid phone number including country code." }, { status: 400 });
  }

  const result = await updateShopifyCustomer(token, {
    ...(firstName ? { firstName } : {}),
    ...(lastName ? { lastName } : {}),
    ...(typeof body.phone === "string" ? { phone } : {}),
    ...(typeof body.acceptsMarketing === "boolean" ? { acceptsMarketing: body.acceptsMarketing } : {}),
  });

  if (!result.customer || result.errors.length > 0) {
    return NextResponse.json(
      { error: result.errors[0]?.message || "Could not update patron profile." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json({ success: true, customer: result.customer }, { headers: NO_STORE_HEADERS });
}
