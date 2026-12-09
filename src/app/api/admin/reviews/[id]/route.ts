import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await request.json();
  const review = await prisma.review.update({
    where: { id },
    data: {
      isApproved: typeof body.isApproved === "boolean" ? body.isApproved : undefined,
      isFeatured: typeof body.isFeatured === "boolean" ? body.isFeatured : undefined,
    },
  });
  return NextResponse.json({ review });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await prisma.review.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
