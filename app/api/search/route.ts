import { NextRequest, NextResponse } from "next/server";
import { filterAndSortProducts, getCatalogProducts } from "@/lib/catalog/service";
import { cleanText } from "@/lib/security/validate";

export async function GET(req: NextRequest) {
  const q = cleanText(req.nextUrl.searchParams.get("q") || "", 80);
  const country = cleanText(req.nextUrl.searchParams.get("country") || "IN", 4).toUpperCase();

  if (!q) {
    return NextResponse.json({ query: "", results: [], source: "none" });
  }

  const { products, source } = await getCatalogProducts(country);
  const matches = filterAndSortProducts(products, { q }).slice(0, 8);

  return NextResponse.json({
    query: q,
    source,
    results: matches,
  });
}
