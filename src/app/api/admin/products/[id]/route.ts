import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { Gender, FragranceType } from "@/generated/prisma/client";

const variantUpdateSchema = z.object({
  id: z.string().optional(),
  sizeLabel: z.string().trim().min(1),
  sizeMl: z.number().int().min(1),
  price: z.number().int().min(100),
  compareAtPrice: z.number().int().nullable().optional(),
  stock: z.number().int().min(0),
  sku: z.string().trim().min(2),
});

const updateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  subtitle: z.string().trim().min(2).optional(),
  description: z.string().trim().min(10).optional(),
  brandId: z.string().min(1).optional(),
  categoryIds: z.array(z.string()).min(1).optional(),
  gender: z.nativeEnum(Gender).optional(),
  fragranceType: z.nativeEnum(FragranceType).optional(),
  fragranceFamily: z.string().trim().min(2).optional(),
  concentration: z.string().trim().min(2).optional(),
  longevity: z.string().trim().min(2).optional(),
  sillage: z.string().trim().min(2).optional(),
  topNotes: z.array(z.string()).optional(),
  heartNotes: z.array(z.string()).optional(),
  baseNotes: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isLuxury: z.boolean().optional(),
  isAffordable: z.boolean().optional(),
  isLongLasting: z.boolean().optional(),
  isActive: z.boolean().optional(),
  variants: z.array(variantUpdateSchema).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (data.variants) {
        const keepIds = data.variants.map((v) => v.id).filter((v): v is string => Boolean(v));
        // Only delete variants that aren't referenced by historical order items
        const existingVariants = await tx.productVariant.findMany({
          where: { productId: id },
          include: { _count: { select: { orderItems: true } } },
        });
        for (const ev of existingVariants) {
          if (!keepIds.includes(ev.id) && ev._count.orderItems === 0) {
            await tx.productVariant.delete({ where: { id: ev.id } });
          }
        }
        for (const v of data.variants) {
          if (v.id) {
            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                sizeLabel: v.sizeLabel,
                sizeMl: v.sizeMl,
                price: v.price,
                compareAtPrice: v.compareAtPrice ?? null,
                stock: v.stock,
                sku: v.sku,
              },
            });
          } else {
            await tx.productVariant.create({
              data: {
                productId: id,
                sizeLabel: v.sizeLabel,
                sizeMl: v.sizeMl,
                price: v.price,
                compareAtPrice: v.compareAtPrice ?? null,
                stock: v.stock,
                sku: v.sku,
              },
            });
          }
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          name: data.name,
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
          categories: data.categoryIds
            ? { set: data.categoryIds.map((cid) => ({ id: cid })) }
            : undefined,
        },
        include: {
          brand: true,
          categories: true,
          variants: { orderBy: { sizeMl: "asc" } },
        },
      });
    });

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update perfume." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const orderRefs = await prisma.orderItem.count({ where: { productId: id } });
    if (orderRefs > 0) {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        archived: true,
        message: "Product has past orders and was deactivated from storefront.",
      });
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete perfume." },
      { status: 500 }
    );
  }
}
