import type { Metadata } from "next";
import { getAllActiveProducts, getCatalogMeta } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Men's Perfume Collection",
  description:
    "Discover commanding woody, citrus, amber, and oud perfumes crafted for men.",
};

export default async function MensCollectionPage() {
  const [products, meta] = await Promise.all([
    getAllActiveProducts(),
    getCatalogMeta(),
  ]);

  return (
    <CatalogExplorer
      eyebrow="Pour Homme"
      title="Men's Perfume Collection"
      description="Architectural Atlas cedar, Calabrian bergamot, Haitian vetiver, and regal Arabian oud creations designed for distinction."
      initialProducts={products}
      categories={meta.categories}
      brands={meta.brands}
      lockGender="MEN"
    />
  );
}
