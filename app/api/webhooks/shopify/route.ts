import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import crypto from "crypto";

// Bounded idempotency tracker for recent webhook delivery IDs
const processedDeliveries = new Set<string>();

/**
 * Timing-safe HMAC SHA-256 verification of incoming Shopify webhook payloads.
 */
function verifyShopifyHmac(rawBody: string, hmacHeader: string | null, secret: string): boolean {
  if (!hmacHeader || !secret) return false;

  try {
    const generatedHash = crypto
      .createHmac("sha256", secret)
      .update(rawBody, "utf8")
      .digest("base64");

    const hmacBuffer = Buffer.from(hmacHeader, "base64");
    const generatedBuffer = Buffer.from(generatedHash, "base64");

    if (hmacBuffer.length !== generatedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(hmacBuffer, generatedBuffer);
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  const secret = (process.env.SHOPIFY_WEBHOOK_SECRET || "").trim();

  // Fail closed when SHOPIFY_WEBHOOK_SECRET is absent so unauthenticated POSTs cannot spoof events
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook verification secret (SHOPIFY_WEBHOOK_SECRET) is not configured." },
      { status: 503 }
    );
  }

  const hmacHeader = req.headers.get("x-shopify-hmac-sha256");
  const topic = req.headers.get("x-shopify-topic") || "unknown";
  const deliveryId = req.headers.get("x-shopify-delivery-id");

  const rawBody = await req.text();
  if (!verifyShopifyHmac(rawBody, hmacHeader, secret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  if (deliveryId) {
    if (processedDeliveries.has(deliveryId)) {
      return NextResponse.json({ message: "Duplicate webhook delivery acknowledged" }, { status: 200 });
    }
    processedDeliveries.add(deliveryId);
    if (processedDeliveries.size > 1000) {
      const first = processedDeliveries.values().next().value;
      if (first) processedDeliveries.delete(first);
    }
  }

  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  switch (topic) {
    case "products/create":
    case "products/update":
    case "products/delete":
    case "inventory_levels/update": {
      revalidateTag("products");
      if (typeof payload.handle === "string") {
        revalidateTag(`product-${payload.handle}`);
      }
      break;
    }
    case "collections/create":
    case "collections/update":
    case "collections/delete": {
      revalidateTag("collections");
      if (typeof payload.handle === "string") {
        revalidateTag(`collection-${payload.handle}`);
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ success: true, topic, deliveryId }, { status: 200 });
}
