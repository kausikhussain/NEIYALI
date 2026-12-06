import type { ShopifyCart } from "@/types/shopify";

/**
 * Server-Only Shopify Admin REST Client
 * Handles verified external-gateway order creation (Razorpay INR captures) & newsletter consent sync.
 * Never import into Client Components.
 */

const domain = (process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN || "").trim();
const adminToken = (process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || "").trim();
const adminVersion = (process.env.NEXT_PUBLIC_SHOPIFY_API_VERSION || "2025-10").trim();

export const isShopifyAdminConfigured = Boolean(domain && adminToken);

function numericVariantId(gid: string): number | null {
  const match = gid.match(/(\d+)$/);
  return match ? Number(match[1]) : null;
}

export interface VerifiedShippingAddress {
  name: string;
  email: string;
  phone: string;
  address1: string;
  city: string;
  province?: string;
  zip: string;
  countryCode: string;
  note?: string;
}

export async function createShopifyPaidOrderFromCart({
  cart,
  shipping,
  gateway,
  paymentId,
  orderId,
  paidAmountInr,
}: {
  cart: ShopifyCart;
  shipping: VerifiedShippingAddress;
  gateway: "razorpay";
  paymentId: string;
  orderId: string;
  paidAmountInr: number;
}): Promise<{
  ok: boolean;
  shopifyOrderId?: number;
  orderNumber?: number;
  name?: string;
  error?: string;
}> {
  if (!isShopifyAdminConfigured) {
    return {
      ok: false,
      error: "SHOPIFY_ADMIN_ACCESS_TOKEN is required to record external payment orders in Shopify Admin.",
    };
  }

  const lineItems = cart.lines.edges
    .map(({ node }) => {
      const variantId = numericVariantId(node.merchandise.id);
      if (!variantId) return null;
      return {
        variant_id: variantId,
        quantity: node.quantity,
        properties: (node.attributes || []).map((a) => ({
          name: a.key,
          value: a.value,
        })),
      };
    })
    .filter(Boolean);

  if (lineItems.length === 0) {
    return { ok: false, error: "Cart contains no resolvable Shopify variant IDs." };
  }

  const nameParts = shipping.name.trim().split(/\s+/);
  const firstName = nameParts[0] || "Patron";
  const lastName = nameParts.slice(1).join(" ") || "-";

  const payload = {
    order: {
      email: shipping.email,
      phone: shipping.phone,
      currency: "INR",
      financial_status: "paid",
      send_receipt: true,
      send_fulfillment_receipt: true,
      inventory_behaviour: "decrement_obeying_policy",
      note: [
        `Paid via Razorpay (${paymentId}, order ${orderId})`,
        shipping.note ? `Patron Note: ${shipping.note}` : null,
      ]
        .filter(Boolean)
        .join(" | "),
      line_items: lineItems,
      shipping_address: {
        first_name: firstName,
        last_name: lastName,
        address1: shipping.address1,
        city: shipping.city,
        province: shipping.province || "",
        zip: shipping.zip,
        country_code: shipping.countryCode || "IN",
        phone: shipping.phone,
      },
      transactions: [
        {
          kind: "sale",
          status: "success",
          amount: paidAmountInr.toFixed(2),
          currency: "INR",
          gateway,
          authorization: paymentId,
        },
      ],
    },
  };

  try {
    const endpoint = `https://${domain}/admin/api/${adminVersion}/orders.json`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": adminToken,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await res.json();
    if (!res.ok || !data.order) {
      const msg =
        typeof data.errors === "string"
          ? data.errors
          : data.errors
            ? JSON.stringify(data.errors)
            : `Shopify Admin returned HTTP ${res.status}`;
      return { ok: false, error: msg };
    }

    return {
      ok: true,
      shopifyOrderId: data.order.id,
      orderNumber: data.order.order_number,
      name: data.order.name,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed connecting to Shopify Admin Orders API.",
    };
  }
}
