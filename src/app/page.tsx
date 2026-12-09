import { getAllActiveProducts, getCatalogMeta } from "@/lib/catalog";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, meta] = await Promise.all([
    getAllActiveProducts(),
    getCatalogMeta(),
  ]);

  const categories = meta.categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    productCount: c._count.products,
  }));

  const discounts = meta.discounts.map((d) => ({
    id: d.id,
    code: d.code,
    title: d.title,
    description: d.description,
    discountType: d.discountType,
    value: d.value,
    minOrderAmount: d.minOrderAmount,
  }));

  const testimonials = meta.featuredReviews.map((r) => ({
    id: r.id,
    authorName: r.authorName,
    authorCity: r.authorCity,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    productName: r.product.name,
    productSlug: r.product.slug,
  }));

  return (
    <HomeClient
      products={products}
      categories={categories}
      discounts={discounts}
      testimonials={testimonials}
    />
  );
}
