// Audits curated editorial campaign assets present under public/images/campaign/
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const campaignAssets = [
  "public/images/campaign/hero-editorial.jpg",
  "public/images/campaign/art-of-silk.jpg",
  "public/images/campaign/poetry-of-the-loom.jpg",
  "public/images/campaign/craftsmanship-loom.jpg",
  "public/images/campaign/collections-bridal.jpg",
  "public/images/campaign/collections-kanchipuram.jpg",
  "public/images/campaign/collections-zari.jpg",
  "public/images/campaign/collections-festive.jpg",
];

let missing = 0;
console.log("\nNEIYALI Campaign Asset Check:");
for (const rel of campaignAssets) {
  const ok = existsSync(join(root, rel));
  if (!ok) missing++;
  console.log(`  ${ok ? "✓" : "✗"} ${rel}`);
}
console.log(`\n${campaignAssets.length - missing}/${campaignAssets.length} editorial campaign assets verified.`);
if (missing > 0) process.exit(1);
