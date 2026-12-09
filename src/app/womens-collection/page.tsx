import type { Metadata } from "next";
import { getAllActiveProducts, getCatalogMeta } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Women's Perfume Collection",
  description:
    "Explore luminous floral, velvety vanilla, rose extrait, and cashmere musk fragrances for women.",
};

export default async function WomensCollectionPage() {
  const [products, meta] = await Promise.all([
    getAllActiveProducts(),
    getCatalogMeta(),
  ]);

  return (
    <CatalogExplorer
      eyebrow="Pour Femme"
      title="Women's Perfume Collection"
      description="Bulgarian rose absolutes, intoxicating Sambac jasmine, salted caramel oud, and warm Madagascar vanilla elixirs."
      initialProducts={products}
      categories={meta.categories}
      brands={meta.brands}
      lockGender="WOMEN"
    />
  );
}
