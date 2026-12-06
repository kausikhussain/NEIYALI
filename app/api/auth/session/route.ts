import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  fetchShopifyCustomer,
  isShopifyConfigured,
  revokeShopifyCustomerToken,
} from "@/lib/shopify/client";
import { cleanText, isAllowedOrigin, isValidEmail, isValidPhone, NO_STORE_HEADERS } from "@/lib/security/validate";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function GET(req: NextRequest) {
  if (!isShopifyConfigured) {
    return NextResponse.json(
      {
        configured: false,
        authenticated: false,
        customer: null,
      },
      { headers: NO_STORE_HEADERS }
    );
  }

  const token = req.cookies.get(CUSTOMER_COOKIE)?.value;
  if (!token) {
    return NextResponse.json(
      {
        configured: true,
        authenticated: false,
        customer: null,
      },
      { headers: NO_STORE_HEADERS }
    );
  }

  const customer = await fetchShopifyCustomer(token);
  if (!customer) {
    const res = NextResponse.json(
      {
        configured: true,
        authenticated: false,
        customer: null,
      },
      { headers: NO_STORE_HEADERS }
    );
    res.cookies.delete(CUSTOMER_COOKIE);
    return res;
  }

  return NextResponse.json(
    {
      configured: true,
      authenticated: true,
      customer,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function DELETE(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }
  const token = req.cookies.get(CUSTOMER_COOKIE)?.value;
  if (token) {
    await revokeShopifyCustomerToken(token).catch(() => {});
  }
  const res = NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
  res.cookies.delete(CUSTOMER_COOKIE);
  return res;
}
