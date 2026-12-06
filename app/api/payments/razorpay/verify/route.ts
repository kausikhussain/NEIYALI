import { NextRequest, NextResponse } from "next/server";
import {
  fetchRazorpayPayment,
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
} from "@/lib/payments/razorpay";
import { getShopifyCart } from "@/lib/shopify/client";
import { createShopifyPaidOrderFromCart, isShopifyAdminConfigured } from "@/lib/shopify/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, isValidEmail, isValidPhone, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`razorpay-verify:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many verification requests." }, { status: 429, headers: NO_STORE_HEADERS });
  }

  if (!isRazorpayConfigured || !isShopifyAdminConfigured) {
    return NextResponse.json(
      {
        configured: false,
        error: "Razorpay gateway and Shopify Admin order sync are not both configured.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: {
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    shipping?: {
      name?: string;
      email?: string;
      phone?: string;
      address?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
      note?: string;
    };
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const orderId = cleanText(body.razorpay_order_id, 100);
  const paymentId = cleanText(body.razorpay_payment_id, 100);
  const signature = cleanText(body.razorpay_signature, 200);

  if (!orderId || !paymentId || !signature) {
    return NextResponse.json({ error: "Missing Razorpay verification fields." }, { status: 400 });
  }

  // 1. Constant-time HMAC SHA-256 signature verification
  const verified = verifyRazorpayPaymentSignature({ orderId, paymentId, signature });
  if (!verified) {
    return NextResponse.json(
      { verified: false, error: "Payment signature verification failed." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 2. Verify live payment status & amount directly with Razorpay server API
  const payment = await fetchRazorpayPayment(paymentId);
  if (
    !payment ||
    payment.order_id !== orderId ||
    payment.currency !== "INR" ||
    (payment.status !== "captured" && payment.status !== "authorized")
  ) {
    return NextResponse.json(
      {
        verified: false,
        error: "Payment status could not be confirmed as captured/authorized with Razorpay.",
      },
      { status: 402, headers: NO_STORE_HEADERS }
    );
  }

  const cartId = req.cookies.get("neiyali_cart_id")?.value;
  if (!cartId) {
    return NextResponse.json(
      { verified: false, error: "Active shopping cart missing while synchronizing order." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const cart = await getShopifyCart(cartId, "IN");
  if (!cart || cart.lines.edges.length === 0) {
    return NextResponse.json(
      { verified: false, error: "Shopify cart missing or expired during verification." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const cartPaise = Math.round(parseFloat(cart.cost.totalAmount.amount) * 100);
  if (Math.abs(payment.amount - cartPaise) > 100) {
    return NextResponse.json(
      { verified: false, error: "Paid amount mismatch with verified cart total." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const s = body.shipping || {};
  const shipName = cleanText(s.name, 120);
  const shipEmail = cleanText(s.email, 254);
  const shipPhone = cleanText(s.phone, 24);
  const shipAddr = cleanText(s.address, 220);
  const shipCity = cleanText(s.city, 80);

  if (!shipName || !isValidEmail(shipEmail) || !isValidPhone(shipPhone) || !shipAddr || !shipCity) {
    return NextResponse.json(
      { verified: false, error: "Complete shipping contact details are required to record the Shopify order." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 3. Create verified paid order in Shopify Admin (decrements real Shopify inventory)
  const adminRes = await createShopifyPaidOrderFromCart({
    cart,
    gateway: "razorpay",
    paymentId,
    orderId,
    paidAmountInr: payment.amount / 100,
    shipping: {
      name: shipName,
      email: shipEmail,
      phone: shipPhone,
      address1: shipAddr,
      city: shipCity,
      province: cleanText(s.state, 80),
      zip: cleanText(s.postalCode, 16),
      countryCode: cleanText(s.country || "IN", 4).toUpperCase(),
      note: cleanText(s.note, 250),
    },
  });

  if (!adminRes.ok) {
    return NextResponse.json(
      {
        verified: true,
        orderSynced: false,
        paymentId,
        orderId,
        error: `Payment ${paymentId} captured by Razorpay, but Shopify order creation failed: ${adminRes.error}. Please contact support with Payment ID.`,
      },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }

  const res = NextResponse.json(
    {
      verified: true,
      orderSynced: true,
      orderId,
      paymentId,
      shopifyOrderNumber: adminRes.orderNumber,
      shopifyOrderName: adminRes.name,
    },
    { headers: NO_STORE_HEADERS }
  );
  res.cookies.delete("neiyali_cart_id");
  return res;
}
