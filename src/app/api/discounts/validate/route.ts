import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const validateSchema = z.object({
  code: z.string().trim().min(1, "Enter a promo code"),
  subtotal: z.number().nonnegative(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const discount = await prisma.discount.findUnique({
      where: { code: parsed.data.code.toUpperCase() },
    });

    if (!discount || !discount.isActive) {
      return NextResponse.json(
        { error: "Promo code is invalid or inactive." },
        { status: 404 }
      );
    }

    if (discount.expiresAt && discount.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "This promo code has expired." },
        { status: 400 }
      );
    }

    if (parsed.data.subtotal < discount.minOrderAmount) {
      return NextResponse.json(
        {
          error: `Minimum order of Rs. ${discount.minOrderAmount.toLocaleString("en-PK")} required for ${discount.code}.`,
        },
        { status: 400 }
      );
    }

    const discountAmount =
      discount.discountType === "PERCENTAGE"
        ? Math.round((parsed.data.subtotal * discount.value) / 100)
        : Math.min(discount.value, parsed.data.subtotal);

    return NextResponse.json({
      discount: {
        code: discount.code,
        title: discount.title,
        discountType: discount.discountType,
        value: discount.value,
        discountAmount,
      },
    });
  } catch (error) {
    console.error("POST /api/discounts/validate error:", error);
    return NextResponse.json(
      { error: "Failed to validate promo code." },
      { status: 500 }
    );
  }
}
