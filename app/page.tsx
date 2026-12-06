import StoreShell from "@/components/StoreShell";
import Hero from "@/components/Hero";
import EditorialStory from "@/components/EditorialStory";
import CollectionsShowcase from "@/components/CollectionsShowcase";
import TheRack from "@/components/TheRack";
import FeaturedArchive from "@/components/FeaturedArchive";
import CraftSection from "@/components/CraftSection";
import Weave from "@/components/Weave";
import PhilosophySection from "@/components/PhilosophySection";
import { getCatalogProducts } from "@/lib/catalog/service";
import { getRequestMarketCountry } from "@/lib/shopify/market";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const country = await getRequestMarketCountry();
  const { products, source } = await getCatalogProducts(country);

  return (
    <StoreShell withIntro>
      <main>
        <Hero />
        <EditorialStory />
        <CollectionsShowcase />
        <TheRack />
        <FeaturedArchive products={products} source={source} />
        <CraftSection />
        <Weave />
        <PhilosophySection />
      </main>
    </StoreShell>
  );
}
