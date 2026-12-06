import { NextRequest, NextResponse } from "next/server";
import { filterAndSortProducts, getCatalogProducts } from "@/lib/catalog/service";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const country = (sp.get("country") || "IN").toUpperCase();
  const q = sp.get("q") || undefined;
  const collection = sp.get("collection") || undefined;
  const fabric = sp.get("fabric") || undefined;
  const weave = sp.get("weave") || undefined;
  const colour = sp.get("colour") || undefined;
  const occasion = sp.get("occasion") || undefined;
  const inStockOnly = sp.get("available") === "true";
  const sort = (sp.get("sort") as "featured" | "newest" | "price-asc" | "price-desc") || "featured";
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(sp.get("limit") || "12", 10) || 12));

  const { products, source } = await getCatalogProducts(country);
  const filtered = filterAndSortProducts(products, {
    q,
    collection,
    fabric,
    weave,
    colour,
    occasion,
    inStockOnly,
    sort,
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  return NextResponse.json({
    source,
    country,
    page: safePage,
    limit,
    total,
    totalPages,
    items,
  });
}
