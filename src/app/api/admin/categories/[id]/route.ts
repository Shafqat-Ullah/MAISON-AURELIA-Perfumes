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
  const updated = await prisma.category.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      imageUrl: body.imageUrl,
      isFeatured: body.isFeatured,
      displayOrder: typeof body.displayOrder === "number" ? body.displayOrder : undefined,
    },
  });

  return NextResponse.json({ category: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
