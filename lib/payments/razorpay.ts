import crypto from "crypto";

/**
 * Server-Only Razorpay Integration Utility (India UPI, Cards, NetBanking)
 * Never import this module into Client Components.
 */

const keyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "").trim();
const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

export const isRazorpayConfigured = Boolean(keyId && keySecret);

export interface RazorpayOrderResponse {
  id: string;
  entity: "order";
  amount: number; // paise
  currency: string;
  receipt: string;
  status: string;
}

export async function fetchRazorpayPayment(paymentId: string): Promise<{
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  captured: boolean;
  method?: string;
} | null> {
  if (!isRazorpayConfigured || !paymentId) return null;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: "GET",
    headers: {
      Authorization: `Basic ${auth}`,
    },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function createRazorpayOrder({
  amountInInr,
  receipt,
  notes = {},
}: {
  amountInInr: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrderResponse> {
  if (!isRazorpayConfigured) {
    throw new Error("Razorpay merchant credentials are not configured on the server.");
  }

  const amountPaise = Math.round(amountInInr * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    throw new Error("Order amount must be at least ₹1.00 (100 paise).");
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: receipt.slice(0, 40),
      notes,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay order API failed (${res.status}): ${errText}`);
  }

  return res.json();
}

/**
 * Constant-time HMAC SHA-256 verification of Razorpay Checkout payment signature.
 */
export function verifyRazorpayPaymentSignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  if (!keySecret || !orderId || !paymentId || !signature) return false;
  const payload = `${orderId}|${paymentId}`;
  const expected = crypto.createHmac("sha256", keySecret).update(payload, "utf8").digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

/**
 * Timing-safe verification of incoming Razorpay webhook payloads.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  headerSignature: string | null
): boolean {
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  if (!webhookSecret || !headerSignature) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  const a = Buffer.from(headerSignature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
