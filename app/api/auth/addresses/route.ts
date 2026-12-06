import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  createShopifyCustomerAddress,
  deleteShopifyCustomerAddress,
  isShopifyConfigured,
  setDefaultShopifyCustomerAddress,
  updateShopifyCustomerAddress,
} from "@/lib/shopify/client";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`auth-addr:${ip}`, 15, 60_000);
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

  let body: {
    firstName?: string;
    lastName?: string;
    address1?: string;
    address2?: string;
    city?: string;
    province?: string;
    zip?: string;
    country?: string;
    phone?: string;
    makeDefault?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const address1 = cleanText(body.address1, 200);
  const city = cleanText(body.city, 80);
  const zip = cleanText(body.zip, 20);
  const country = cleanText(body.country || "India", 80);

  if (!address1 || !city || !zip || !country) {
    return NextResponse.json(
      { error: "Street address, city, PIN/postal code, and country are required." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const created = await createShopifyCustomerAddress(token, {
    firstName: cleanText(body.firstName, 60) || undefined,
    lastName: cleanText(body.lastName, 60) || undefined,
    address1,
    address2: cleanText(body.address2, 160) || undefined,
    city,
    province: cleanText(body.province, 80) || undefined,
    zip,
    country,
    phone: cleanText(body.phone, 24) || undefined,
  });

  if (!created.address || created.errors.length > 0) {
    return NextResponse.json(
      { error: created.errors[0]?.message || "Could not save address." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (body.makeDefault) {
    await setDefaultShopifyCustomerAddress(token, created.address.id);
  }

  return NextResponse.json({ success: true, address: created.address }, { headers: NO_STORE_HEADERS });
}

export async function PATCH(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  if (!isShopifyConfigured) {
    return NextResponse.json({ configured: false, error: "Shopify not configured." }, { status: 503 });
  }

  const token = req.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401, headers: NO_STORE_HEADERS });
  }

  let body: {
    id?: string;
    setDefaultOnly?: boolean;
    firstName?: string;
    lastName?: string;
    address1?: string;
    city?: string;
    province?: string;
    zip?: string;
    country?: string;
    phone?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = cleanText(body.id, 180);
  if (!id) {
    return NextResponse.json({ error: "Address ID is required." }, { status: 400 });
  }

  if (body.setDefaultOnly) {
    const def = await setDefaultShopifyCustomerAddress(token, id);
    if (def.errors.length > 0) {
      return NextResponse.json({ error: def.errors[0]?.message }, { status: 400 });
    }
    return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  }

  const address1 = cleanText(body.address1, 200);
  const city = cleanText(body.city, 80);
  const zip = cleanText(body.zip, 20);
  const country = cleanText(body.country || "India", 80);

  const updated = await updateShopifyCustomerAddress(token, id, {
    firstName: cleanText(body.firstName, 60) || undefined,
    lastName: cleanText(body.lastName, 60) || undefined,
    address1,
    city,
    province: cleanText(body.province, 80) || undefined,
    zip,
    country,
    phone: cleanText(body.phone, 24) || undefined,
  });

  if (updated.errors.length > 0) {
    return NextResponse.json({ error: updated.errors[0]?.message }, { status: 400 });
  }

  return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
}

export async function DELETE(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  if (!isShopifyConfigured) {
    return NextResponse.json({ configured: false, error: "Shopify not configured." }, { status: 503 });
  }

  const token = req.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const id = cleanText(req.nextUrl.searchParams.get("id") || "", 180);
  if (!id) {
    return NextResponse.json({ error: "Address ID required." }, { status: 400 });
  }

  const removed = await deleteShopifyCustomerAddress(token, id);
  if (removed.errors.length > 0) {
    return NextResponse.json({ error: removed.errors[0]?.message }, { status: 400 });
  }

  return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
}
