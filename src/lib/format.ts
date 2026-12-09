export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

export const FREE_DELIVERY_THRESHOLD = 8000;
export const STANDARD_DELIVERY_FEE = 200;

export function calculateDeliveryFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
}

export function getDiscountPercentage(
  price: number,
  compareAtPrice?: number | null
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export const GENDER_LABELS: Record<string, string> = {
  MEN: "Men's",
  WOMEN: "Women's",
  UNISEX: "Unisex",
};

export const FRAGRANCE_TYPE_LABELS: Record<string, string> = {
  OUD: "Oud",
  ARABIAN: "Arabian",
  ATTAR: "Attar & Oil",
  FLORAL: "Floral",
  WOODY: "Woody",
  FRESH_CITRUS: "Fresh & Citrus",
  SWEET_VANILLA: "Sweet & Vanilla",
  LUXURY: "Luxury Extrait",
  DESIGNER: "Designer",
  GIFT_SET: "Premium Gift Set",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_WHATSAPP: "Pending WhatsApp",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};
