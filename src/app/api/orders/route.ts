import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateDeliveryFee } from "@/lib/format";
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const orderItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(25),
});

const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(100),
  customerPhone: z
    .string()
    .trim()
    .min(10, "Valid phone number is required")
    .max(20),
  address: z.string().trim().min(6, "Complete delivery address is required").max(300),
  city: z.string().trim().min(2, "City is required").max(80),
  notes: z.string().trim().max(300).optional(),
  discountCode: z.string().trim().max(40).optional(),
  items: z.array(orderItemSchema).min(1, "Your cart is empty"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const { customerName, customerPhone, address, city, notes, discountCode, items } =
      parsed.data;

    const variantIds = items.map((i) => i.variantId);
    const dbVariants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: { select: { id: true, name: true, isActive: true } } },
    });

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));

    let subtotal = 0;
    const resolvedItems: Array<{
      productId: string;
      variantId: string;
      productName: string;
      sizeLabel: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
    }> = [];

    for (const item of items) {
      const variant = variantMap.get(item.variantId);
      if (!variant || !variant.product.isActive || variant.productId !== item.productId) {
        return NextResponse.json(
          { error: "One or more selected perfumes are no longer available." },
          { status: 400 }
        );
      }
      if (variant.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Only ${variant.stock} left in stock for ${variant.product.name} (${variant.sizeLabel}).`,
          },
          { status: 400 }
        );
      }

      const lineTotal = variant.price * item.quantity;
      subtotal += lineTotal;
      resolvedItems.push({
        productId: variant.product.id,
        variantId: variant.id,
        productName: variant.product.name,
        sizeLabel: variant.sizeLabel,
        quantity: item.quantity,
        unitPrice: variant.price,
        lineTotal,
      });
    }

    let appliedCode: string | null = null;
    let discountAmount = 0;

    if (discountCode) {
      const discount = await prisma.discount.findUnique({
        where: { code: discountCode.toUpperCase() },
      });
      if (
        discount &&
        discount.isActive &&
        (!discount.expiresAt || discount.expiresAt >= new Date()) &&
        subtotal >= discount.minOrderAmount
      ) {
        appliedCode = discount.code;
        discountAmount =
          discount.discountType === "PERCENTAGE"
            ? Math.round((subtotal * discount.value) / 100)
            : Math.min(discount.value, subtotal);
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const deliveryFee = calculateDeliveryFee(discountedSubtotal);
    const total = discountedSubtotal + deliveryFee;

    const suffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ORD-${new Date().getFullYear()}-${suffix}`;

    const whatsappMessage = buildWhatsAppOrderMessage({
      orderNumber,
      customerName,
      customerPhone,
      address,
      city,
      notes,
      discountCode: appliedCode,
      discountAmount,
      subtotal,
      deliveryFee,
      total,
      items: resolvedItems,
    });

    const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

    const createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          customerPhone,
          address,
          city,
          notes: notes || null,
          discountCode: appliedCode,
          discountAmount,
          subtotal,
          deliveryFee,
          total,
          status: "PENDING_WHATSAPP",
          whatsappMessage,
          items: {
            create: resolvedItems,
          },
        },
        include: { items: true },
      });

      for (const item of resolvedItems) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
        await tx.product.update({
          where: { id: item.productId },
          data: { popularityScore: { increment: item.quantity } },
        });
      }

      return order;
    });

    return NextResponse.json(
      {
        order: createdOrder,
        orderNumber: createdOrder.orderNumber,
        whatsappMessage,
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Unable to create order. Please try again." },
      { status: 500 }
    );
  }
}
