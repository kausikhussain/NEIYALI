import type { Metadata } from "next";
import StoreShell from "@/components/StoreShell";
import AccountView from "@/components/AccountView";

export const metadata: Metadata = {
  title: "Patron Account",
  description:
    "Sign in to access your NEIYALI Shopify orders, delivery coordinates, and saved wishlist items.",
  alternates: { canonical: "/account" },
};

export default function AccountPage() {
  return (
    <StoreShell>
      <main className="section account-page-wrapper">
        <AccountView />
      </main>
    </StoreShell>
  );
}
