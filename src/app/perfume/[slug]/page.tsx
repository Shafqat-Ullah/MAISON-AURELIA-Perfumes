import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) {
    return { title: "Perfume Not Found" };
  }
  return {
    title: `${data.product.name} by ${data.product.brand.name}`,
    description: `${data.product.subtitle}. ${data.product.description.slice(0, 140)}`,
    openGraph: {
      title: `${data.product.name} | Maison Aurelia`,
      description: data.product.subtitle,
      images: data.product.images[0] ? [data.product.images[0]] : [],
    },
  };
}

export default async function PerfumeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) {
    notFound();
  }

  return (
    <ProductDetailClient
      product={data.product}
      initialReviews={data.reviews}
      related={data.related}
    />
  );
}
