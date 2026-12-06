import type { Metadata } from "next";
import StoreShell from "@/components/StoreShell";
import FullCheckoutView from "@/components/FullCheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review delivery details and complete checkout securely via configured Shopify or Razorpay gateways.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <StoreShell>
      <main className="section checkout-page-wrapper">
        <FullCheckoutView />
      </main>
    </StoreShell>
  );
}
