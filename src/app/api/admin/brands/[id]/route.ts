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
  const updated = await prisma.brand.update({
    where: { id },
    data: {
      name: body.name,
      country: body.country,
      description: body.description,
      isFeatured: body.isFeatured,
    },
  });
  return NextResponse.json({ brand: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const count = await prisma.product.count({ where: { brandId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: "Cannot delete a brand that still has perfumes assigned." },
      { status: 400 }
    );
  }
  await prisma.brand.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
