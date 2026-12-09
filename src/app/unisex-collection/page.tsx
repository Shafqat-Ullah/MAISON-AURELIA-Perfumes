import type { Metadata } from "next";
import { getAllActiveProducts, getCatalogMeta } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Unisex Perfume Collection",
  description:
    "Boundary-free niche extraits, aged oud, saffron, sandalwood, and concentrated attar oils.",
};

export default async function UnisexCollectionPage() {
  const [products, meta] = await Promise.all([
    getAllActiveProducts(),
    getCatalogMeta(),
  ]);

  return (
    <CatalogExplorer
      eyebrow="Artisanal Unisex"
      title="Unisex Perfume Collection"
      description="Harmonious compositions of saffron, ambergris, Mysore sandalwood, and concentrated attars balanced for any wearer."
      initialProducts={products}
      categories={meta.categories}
      brands={meta.brands}
      lockGender="UNISEX"
    />
  );
}
