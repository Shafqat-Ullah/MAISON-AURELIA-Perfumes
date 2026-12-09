import type { Metadata } from "next";
import { getAllActiveProducts, getCatalogMeta } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Luxury Extrait Collection",
  description:
    "High-oil Extrait de Parfum creations and Imperial Discovery Coffrets by Maison Aurelia.",
};

export default async function LuxuryCollectionPage() {
  const [products, meta] = await Promise.all([
    getAllActiveProducts(),
    getCatalogMeta(),
  ]);

  return (
    <CatalogExplorer
      eyebrow="Private Reserve"
      title="Luxury Perfume Collection"
      description="Our highest-concentration extraits and velvet gift coffrets featuring rare Cambodian agarwood, red saffron, and Florentine iris."
      initialProducts={products}
      categories={meta.categories}
      brands={meta.brands}
      lockLuxuryOnly={true}
    />
  );
}
