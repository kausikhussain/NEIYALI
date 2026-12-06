import { NextResponse } from "next/server";
import { fetchShopifyMarkets, isShopifyConfigured } from "@/lib/shopify/client";
import { DEFAULT_MARKET } from "@/lib/currency";

export async function GET() {
  if (!isShopifyConfigured) {
    return NextResponse.json({
      configured: false,
      countries: [DEFAULT_MARKET],
    });
  }

  const countries = await fetchShopifyMarkets();
  return NextResponse.json({
    configured: true,
    countries,
  });
}
