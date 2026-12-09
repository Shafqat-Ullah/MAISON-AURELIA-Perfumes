import { formatPKR } from "./format";

export const WHATSAPP_ORDER_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923471905507";

export interface WhatsAppOrderItemInput {
  productName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface WhatsAppOrderPayload {
  orderNumber?: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  notes?: string;
  discountCode?: string | null;
  discountAmount?: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  items: WhatsAppOrderItemInput[];
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const lines: string[] = [];

  lines.push("NEW PERFUME ORDER");
  if (payload.orderNumber) {
    lines.push(`Order Ref: ${payload.orderNumber}`);
  }
  lines.push("");
  lines.push(`Customer Name: ${payload.customerName}`);
  lines.push(`Phone: ${payload.customerPhone}`);
  lines.push(`Address: ${payload.address}`);
  lines.push(`City: ${payload.city}`);
  if (payload.notes?.trim()) {
    lines.push(`Delivery Note: ${payload.notes.trim()}`);
  }
  lines.push("");
  lines.push("ORDER DETAILS:");
  for (const item of payload.items) {
    lines.push(`- Perfume: ${item.productName}`);
    lines.push(`- Size: ${item.sizeLabel}`);
    lines.push(`- Quantity: ${item.quantity}`);
    lines.push(`- Price: ${formatPKR(item.unitPrice)}`);
    lines.push("");
  }

  lines.push(`Subtotal: ${formatPKR(payload.subtotal)}`);
  if (payload.discountAmount && payload.discountAmount > 0) {
    lines.push(
      `Discount${payload.discountCode ? ` (${payload.discountCode})` : ""}: -${formatPKR(payload.discountAmount)}`
    );
  }
  lines.push(
    `Delivery: ${payload.deliveryFee === 0 ? "Free" : formatPKR(payload.deliveryFee)}`
  );
  lines.push(`Total: ${formatPKR(payload.total)}`);
  lines.push("");
  lines.push("Please confirm this order.");

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string): string {
  const digitsOnly = WHATSAPP_ORDER_NUMBER.replace(/[^0-9]/g, "");
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}
