import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/catalog";
import { Gender, FragranceType, Prisma } from "@/generated/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const brand = searchParams.get("brand")?.trim() || "";
    const gender = searchParams.get("gender")?.trim().toUpperCase() || "";
    const fragranceType = searchParams.get("fragranceType")?.trim().toUpperCase() || "";
    const inStock = searchParams.get("inStock") === "true";
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const sort = searchParams.get("sort") || "popular";
    const idsParam = searchParams.get("ids")?.trim() || "";

    const where: Prisma.ProductWhereInput = { isActive: true };

    if (idsParam) {
      const ids = idsParam.split(",").map((s) => s.trim()).filter(Boolean);
      if (ids.length > 0) where.id = { in: ids };
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { subtitle: { contains: q, mode: "insensitive" } },
        { fragranceFamily: { contains: q, mode: "insensitive" } },
        { brand: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    if (category) {
      where.categories = { some: { slug: category } };
    }

    if (brand) {
      where.brand = { slug: brand };
    }

    if (gender && gender in Gender) {
      where.gender = gender as Gender;
    }

    if (fragranceType && fragranceType in FragranceType) {
      where.fragranceType = fragranceType as FragranceType;
    }

    const rawProducts = await prisma.product.findMany({
      where,
      include: {
        brand: { select: { id: true, name: true, slug: true, country: true } },
        categories: { select: { id: true, name: true, slug: true } },
        variants: true,
        reviews: { select: { rating: true, isApproved: true } },
      },
    });

    let serialized = rawProducts.map(serializeProduct);

    if (inStock) {
      serialized = serialized.filter((p) => p.totalStock > 0);
    }

    if (minPrice > 0) {
      serialized = serialized.filter((p) => p.minPrice >= minPrice);
    }

    if (maxPrice > 0) {
      serialized = serialized.filter((p) => p.minPrice <= maxPrice);
    }

    switch (sort) {
      case "price-asc":
        serialized.sort((a, b) => a.minPrice - b.minPrice);
        break;
      case "price-desc":
        serialized.sort((a, b) => b.minPrice - a.minPrice);
        break;
      case "newest":
        serialized.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        break;
      case "popular":
      default:
        serialized.sort((a, b) => b.popularityScore - a.popularityScore);
        break;
    }

    return NextResponse.json({ products: serialized });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products." },
      { status: 500 }
    );
  }
}
