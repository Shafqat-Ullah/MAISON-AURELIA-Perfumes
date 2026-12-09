import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { Gender, FragranceType } from "@/generated/prisma/client";

const variantInputSchema = z.object({
  id: z.string().optional(),
  sizeLabel: z.string().trim().min(1),
  sizeMl: z.number().int().min(1),
  price: z.number().int().min(100),
  compareAtPrice: z.number().int().nullable().optional(),
  stock: z.number().int().min(0),
  sku: z.string().trim().min(2),
});

const productSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().optional(),
  subtitle: z.string().trim().min(2),
  description: z.string().trim().min(10),
  brandId: z.string().min(1),
  categoryIds: z.array(z.string()).min(1),
  gender: z.nativeEnum(Gender),
  fragranceType: z.nativeEnum(FragranceType),
  fragranceFamily: z.string().trim().min(2),
  concentration: z.string().trim().min(2),
  longevity: z.string().trim().min(2),
  sillage: z.string().trim().min(2),
  topNotes: z.array(z.string()).min(1),
  heartNotes: z.array(z.string()).min(1),
  baseNotes: z.array(z.string()).min(1),
  images: z.array(z.string()).min(1),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isLuxury: z.boolean().default(false),
  isAffordable: z.boolean().default(false),
  isLongLasting: z.boolean().default(false),
  isActive: z.boolean().default(true),
  variants: z.array(variantInputSchema).min(1),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    include: {
      brand: true,
      categories: true,
      variants: { orderBy: { sizeMl: "asc" } },
      _count: { select: { reviews: true, orderItems: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = slugify(data.slug || data.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const created = await prisma.product.create({
      data: {
        name: data.name,
        slug: finalSlug,
        subtitle: data.subtitle,
        description: data.description,
        brandId: data.brandId,
        gender: data.gender,
        fragranceType: data.fragranceType,
        fragranceFamily: data.fragranceFamily,
        concentration: data.concentration,
        longevity: data.longevity,
        sillage: data.sillage,
        topNotes: data.topNotes,
        heartNotes: data.heartNotes,
        baseNotes: data.baseNotes,
        images: data.images,
        isFeatured: data.isFeatured,
        isBestSeller: data.isBestSeller,
        isNewArrival: data.isNewArrival,
        isLuxury: data.isLuxury,
        isAffordable: data.isAffordable,
        isLongLasting: data.isLongLasting,
        isActive: data.isActive,
        categories: {
          connect: data.categoryIds.map((id) => ({ id })),
        },
        variants: {
          create: data.variants.map((v) => ({
            sizeLabel: v.sizeLabel,
            sizeMl: v.sizeMl,
            price: v.price,
            compareAtPrice: v.compareAtPrice ?? null,
            stock: v.stock,
            sku: v.sku,
          })),
        },
      },
      include: {
        brand: true,
        categories: true,
        variants: true,
      },
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to create perfume. Ensure SKUs are unique." },
      { status: 500 }
    );
  }
}
