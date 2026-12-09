import type { Metadata } from "next";
import { getAllActiveProducts, getCatalogMeta } from "@/lib/catalog";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Perfumes",
  description:
    "Explore the complete Maison Aurelia fragrance catalog including Oud, Arabian, Attar, Floral, Woody, Citrus, and Luxury Extraits.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    gender?: string;
    fragranceType?: string;
    q?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const [products, meta] = await Promise.all([
    getAllActiveProducts(),
    getCatalogMeta(),
  ]);

  return (
    <CatalogExplorer
      eyebrow="Complete Archive"
      title="All Signature Perfumes"
      description="Filter across 15 curated fragrance families—from aged Cambodian oud and alcohol-free attars to luminous Mediterranean citruses and gift coffrets."
      initialProducts={products}
      categories={meta.categories}
      brands={meta.brands}
      initialCategory={params.category || ""}
      initialGender={params.gender || ""}
      initialFragranceType={params.fragranceType || ""}
      initialQuery={params.q || ""}
      initialSort={params.sort || "popular"}
    />
  );
}
