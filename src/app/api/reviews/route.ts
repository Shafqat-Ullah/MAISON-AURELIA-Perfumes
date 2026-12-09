import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().trim().min(2, "Please enter your name").max(80),
  authorCity: z.string().trim().max(60).optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Please enter a review headline").max(120),
  comment: z.string().trim().min(10, "Please write at least 10 characters").max(1200),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review submission" },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: parsed.data.productId },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Perfume not found." }, { status: 404 });
    }

    const review = await prisma.review.create({
      data: {
        productId: parsed.data.productId,
        authorName: parsed.data.authorName,
        authorCity: parsed.data.authorCity || null,
        rating: parsed.data.rating,
        title: parsed.data.title,
        comment: parsed.data.comment,
        isApproved: true,
        isFeatured: false,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "Unable to submit review right now." },
      { status: 500 }
    );
  }
}
