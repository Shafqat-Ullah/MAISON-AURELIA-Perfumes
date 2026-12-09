import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/format";

const schema = z.object({
  name: z.string().trim().min(2),
  country: z.string().trim().optional(),
  description: z.string().trim().optional(),
  isFeatured: z.boolean().default(false),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json({ brands });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid brand details." }, { status: 400 });
  }

  const baseSlug = slugify(parsed.data.name);
  const exists = await prisma.brand.findUnique({ where: { slug: baseSlug } });
  const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-3)}` : baseSlug;

  const brand = await prisma.brand.create({
    data: {
      name: parsed.data.name,
      slug,
      country: parsed.data.country || null,
      description: parsed.data.description || null,
      isFeatured: parsed.data.isFeatured,
    },
  });

  return NextResponse.json({ brand }, { status: 201 });
}
