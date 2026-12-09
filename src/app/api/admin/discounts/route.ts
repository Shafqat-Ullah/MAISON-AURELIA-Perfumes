import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { DiscountType } from "@/generated/prisma/client";

const schema = z.object({
  code: z.string().trim().min(3).max(30),
  title: z.string().trim().min(3),
  description: z.string().trim().optional(),
  discountType: z.nativeEnum(DiscountType),
  value: z.number().int().min(1),
  minOrderAmount: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const discounts = await prisma.discount.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ discounts });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid discount details." }, { status: 400 });
  }

  const discount = await prisma.discount.create({
    data: {
      code: parsed.data.code.toUpperCase(),
      title: parsed.data.title,
      description: parsed.data.description || null,
      discountType: parsed.data.discountType,
      value: parsed.data.value,
      minOrderAmount: parsed.data.minOrderAmount,
      isActive: parsed.data.isActive,
    },
  });

  return NextResponse.json({ discount }, { status: 201 });
}
