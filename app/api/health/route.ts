import { NextResponse } from "next/server";
import { isShopifyConfigured } from "@/lib/shopify/client";
import { isShopifyAdminConfigured } from "@/lib/shopify/admin";
import { isRazorpayConfigured } from "@/lib/payments/razorpay";
import { NO_STORE_HEADERS } from "@/lib/security/validate";

export async function GET() {
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const resendAudienceConfigured = Boolean(process.env.RESEND_AUDIENCE_ID?.trim());
  const shiprocketConfigured = Boolean(
    process.env.SHIPROCKET_EMAIL?.trim() && process.env.SHIPROCKET_PASSWORD?.trim()
  );
  const webhookConfigured = Boolean(process.env.SHOPIFY_WEBHOOK_SECRET?.trim());
  const razorpayWebhookConfigured = Boolean(process.env.RAZORPAY_WEBHOOK_SECRET?.trim());

  return NextResponse.json(
    {
      brand: "NEIYALI",
      status: "ok",
      integrations: {
        shopifyStorefront: isShopifyConfigured,
        shopifyAdmin: isShopifyAdminConfigured,
        razorpay: isRazorpayConfigured && isShopifyAdminConfigured,
        razorpayKeysPresent: isRazorpayConfigured,
        razorpayWebhook: razorpayWebhookConfigured,
        shiprocket: shiprocketConfigured,
        resendEmail: resendConfigured,
        resendAudience: resendAudienceConfigured,
        shopifyWebhooks: webhookConfigured,
      },
    },
    { headers: NO_STORE_HEADERS }
  );
}
