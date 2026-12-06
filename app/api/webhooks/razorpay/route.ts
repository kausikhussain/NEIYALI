import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import { NO_STORE_HEADERS } from "@/lib/security/validate";

const processedEvents = new Set<string>();

export async function POST(req: NextRequest) {
  const secret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  if (!secret) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET is not configured on the server." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const signature = req.headers.get("x-razorpay-signature");
  const eventId = req.headers.get("x-razorpay-event-id");
  const rawBody = await req.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid Razorpay webhook signature." }, { status: 401 });
  }

  if (eventId) {
    if (processedEvents.has(eventId)) {
      return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
    }
    processedEvents.add(eventId);
    if (processedEvents.size > 1000) {
      const first = processedEvents.values().next().value;
      if (first) processedEvents.delete(first);
    }
  }

  let eventName = "unknown";
  try {
    const parsed = JSON.parse(rawBody) as { event?: string };
    eventName = parsed.event || "unknown";
  } catch {
    return NextResponse.json({ error: "Invalid webhook JSON." }, { status: 400 });
  }

  return NextResponse.json({ received: true, event: eventName }, { status: 200, headers: NO_STORE_HEADERS });
}
