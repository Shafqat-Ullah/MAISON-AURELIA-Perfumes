import { prisma } from "@/lib/prisma";
import type { Gender, FragranceType } from "@/generated/prisma/client";

export interface SerializedVariant {
  id: string;
  sizeLabel: string;
  sizeMl: number;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku: string;
}

export interface SerializedReview {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  title: string;
  comment: string;
  isFeatured: boolean;
  createdAt: string;
}

export interface SerializedProduct {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  brand: {
    id: string;
    name: string;
    slug: string;
    country: string | null;
  };
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  gender: Gender;
  fragranceType: FragranceType;
  fragranceFamily: string;
  concentration: string;
  longevity: string;
  sillage: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  images: string[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isLuxury: boolean;
  isAffordable: boolean;
  isLongLasting: boolean;
  isActive: boolean;
  popularityScore: number;
  variants: SerializedVariant[];
  avgRating: number;
  reviewCount: number;
  minPrice: number;
  maxPrice: number;
  hasDiscount: boolean;
  totalStock: number;
}

export function serializeProduct(
  p: {
    id: string;
    name: string;
    slug: string;
    subtitle: string;
    description: string;
    brand: { id: string; name: string; slug: string; country: string | null };
    categories: Array<{ id: string; name: string; slug: string }>;
    gender: Gender;
    fragranceType: FragranceType;
    fragranceFamily: string;
    concentration: string;
    longevity: string;
    sillage: string;
    topNotes: string[];
    heartNotes: string[];
    baseNotes: string[];
    images: string[];
    isFeatured: boolean;
    isBestSeller: boolean;
    isNewArrival: boolean;
    isLuxury: boolean;
    isAffordable: boolean;
    isLongLasting: boolean;
    isActive: boolean;
    popularityScore: number;
    variants: Array<{
      id: string;
      sizeLabel: string;
      sizeMl: number;
      price: number;
      compareAtPrice: number | null;
      stock: number;
      sku: string;
    }>;
    reviews?: Array<{ rating: number; isApproved: boolean }>;
  }
): SerializedProduct {
  const sortedVariants = [...p.variants].sort((a, b) => a.sizeMl - b.sizeMl);
  const prices = sortedVariants.map((v) => v.price);
  const approvedReviews = (p.reviews ?? []).filter((r) => r.isApproved);
  const avgRating =
    approvedReviews.length > 0
      ? Number(
          (
            approvedReviews.reduce((acc, r) => acc + r.rating, 0) /
            approvedReviews.length
          ).toFixed(1)
        )
      : 4.9;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    subtitle: p.subtitle,
    description: p.description,
    brand: p.brand,
    categories: p.categories,
    gender: p.gender,
    fragranceType: p.fragranceType,
    fragranceFamily: p.fragranceFamily,
    concentration: p.concentration,
    longevity: p.longevity,
    sillage: p.sillage,
    topNotes: p.topNotes,
    heartNotes: p.heartNotes,
    baseNotes: p.baseNotes,
    images: p.images,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    isLuxury: p.isLuxury,
    isAffordable: p.isAffordable,
    isLongLasting: p.isLongLasting,
    isActive: p.isActive,
    popularityScore: p.popularityScore,
    variants: sortedVariants,
    avgRating,
    reviewCount: approvedReviews.length,
    minPrice: prices.length > 0 ? Math.min(...prices) : 0,
    maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
    hasDiscount: sortedVariants.some(
      (v) => v.compareAtPrice !== null && v.compareAtPrice > v.price
    ),
    totalStock: sortedVariants.reduce((sum, v) => sum + v.stock, 0),
  };
}

export async function getAllActiveProducts(): Promise<SerializedProduct[]> {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      brand: { select: { id: true, name: true, slug: true, country: true } },
      categories: { select: { id: true, name: true, slug: true } },
      variants: true,
      reviews: { select: { rating: true, isApproved: true } },
    },
    orderBy: [{ popularityScore: "desc" }, { createdAt: "desc" }],
  });

  return products.map(serializeProduct);
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: { select: { id: true, name: true, slug: true, country: true } },
      categories: { select: { id: true, name: true, slug: true } },
      variants: { orderBy: { sizeMl: "asc" } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product || !product.isActive) return null;

  const relatedRaw = await prisma.product.findMany({
    where: {
      isActive: true,
      id: { not: product.id },
      OR: [
        { fragranceType: product.fragranceType },
        { gender: product.gender },
        { brandId: product.brandId },
      ],
    },
    include: {
      brand: { select: { id: true, name: true, slug: true, country: true } },
      categories: { select: { id: true, name: true, slug: true } },
      variants: true,
      reviews: { select: { rating: true, isApproved: true } },
    },
    orderBy: { popularityScore: "desc" },
    take: 4,
  });

  return {
    product: serializeProduct(product),
    reviews: product.reviews.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      authorCity: r.authorCity,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      isFeatured: r.isFeatured,
      createdAt: r.createdAt.toISOString(),
    })),
    related: relatedRaw.map(serializeProduct),
  };
}

export async function getCatalogMeta() {
  const [categories, brands, discounts, featuredReviews] = await Promise.all([
    prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    }),
    prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    }),
    prisma.discount.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.findMany({
      where: { isApproved: true, isFeatured: true },
      include: {
        product: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  return { categories, brands, discounts, featuredReviews };
}
