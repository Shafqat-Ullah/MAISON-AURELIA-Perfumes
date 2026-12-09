import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [orders, productsCount, lowStockVariants, reviewsCount, subscribersCount, contactCount] =
    await Promise.all([
      prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.count(),
      prisma.productVariant.findMany({
        where: { stock: { lte: 10 } },
        include: { product: { select: { name: true, slug: true } } },
        orderBy: { stock: "asc" },
        take: 10,
      }),
      prisma.review.count(),
      prisma.newsletterSubscriber.count(),
      prisma.contactMessage.count(),
    ]);

  const validOrders = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === "PENDING_WHATSAPP").length;

  return NextResponse.json({
    stats: {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      productsCount,
      reviewsCount,
      subscribersCount,
      contactCount,
    },
    lowStockVariants,
    recentOrders: orders.slice(0, 8),
  });
}
