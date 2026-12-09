"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  MessageCircle,
  CheckCircle2,
  Tag,
  ArrowRight,
  Copy,
  ExternalLink,
  ShoppingBag,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { useHydrated } from "@/hooks/useHydrated";
import {
  formatPKR,
  calculateDeliveryFee,
} from "@/lib/format";

interface SubmittedOrderResult {
  orderNumber: string;
  whatsappUrl: string;
  whatsappMessage: string;
}

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const { pushToast } = usePreferenceStore();

  const mounted = useHydrated();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    title: string;
    discountAmount: number;
  } | null>(null);
  const [applyingCode, setApplyingCode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [orderResult, setOrderResult] = useState<SubmittedOrderResult | null>(
    null
  );

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F8F5EE] flex items-center justify-center">
        <p className="text-sm text-[#615B53]">Preparing checkout...</p>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discountAmount = appliedDiscount ? appliedDiscount.discountAmount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryFee = calculateDeliveryFee(discountedSubtotal);
  const total = discountedSubtotal + deliveryFee;

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setApplyingCode(true);
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Promo Code Notice",
          description: data.error || "Invalid promo code.",
          variant: "error",
        });
      } else {
        setAppliedDiscount({
          code: data.discount.code,
          title: data.discount.title,
          discountAmount: data.discount.discountAmount,
        });
        pushToast({
          title: `Code ${data.discount.code} Applied`,
          description: `Saved ${formatPKR(data.discount.discountAmount)}`,
          variant: "success",
        });
      }
    } finally {
      setApplyingCode(false);
    }
  };

  const handlePlaceWhatsAppOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (items.length === 0) {
      setFormError("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          address,
          city,
          notes,
          discountCode: appliedDiscount?.code,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Please verify your details and try again.");
        return;
      }

      setOrderResult({
        orderNumber: data.orderNumber,
        whatsappUrl: data.whatsappUrl,
        whatsappMessage: data.whatsappMessage,
      });

      clearCart();
      pushToast({
        title: "Order Prepared for WhatsApp",
        description: "Please tap Send inside WhatsApp to confirm your order.",
        variant: "gold",
      });

      // Clearly open WhatsApp for the customer to confirm and send the order
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setFormError("Network error while creating your order. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!orderResult) return;
    await navigator.clipboard.writeText(orderResult.whatsappMessage);
    pushToast({
      title: "Order Summary Copied",
      description: "You can paste it directly into WhatsApp (+92 347 1905507).",
      variant: "success",
    });
  };

  if (orderResult) {
    return (
      <div className="bg-[#F8F5EE] min-h-screen py-16 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-[#C8A96A]/45 p-8 sm:p-10 shadow-lg">
          <div className="flex items-center gap-3 text-emerald-700 mb-3">
            <CheckCircle2 className="w-7 h-7" />
            <span className="text-xs font-bold uppercase tracking-[0.25em]">
              Order Reference {orderResult.orderNumber}
            </span>
          </div>

          <h1 className="font-serif-luxury text-4xl font-semibold text-[#0A0A0A]">
            Confirm &amp; Send via WhatsApp
          </h1>
          <p className="text-sm text-[#5A554E] mt-2 leading-relaxed">
            Your order details have been saved and formatted for our WhatsApp
            desk (<strong>+92 347 1905507</strong>). Please review and{" "}
            <strong>tap Send in WhatsApp</strong> to finalize your order—orders
            are confirmed once your WhatsApp message is sent.
          </p>

          <div className="mt-6 rounded-2xl bg-[#0A0A0A] text-[#EFE7D6] p-5 text-xs font-mono whitespace-pre-wrap leading-relaxed border border-[#C8A96A]/30">
            {orderResult.whatsappMessage}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <a
              href={orderResult.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] text-[#0A0A0A] px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] hover:brightness-95 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp to Send Order
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0A0A0A] px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-[#0A0A0A] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              Copy Message
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-[#EFE7D6] text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A88642] hover:underline"
            >
              Continue Exploring Fragrances
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-14 border-b border-[#C8A96A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            WhatsApp Concierge Checkout
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
            Complete Your Order
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E6DEC8] p-12 text-center max-w-xl mx-auto">
            <ShoppingBag className="w-10 h-10 text-[#A88642] mx-auto mb-4" />
            <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
              No Items in Your Bag
            </h2>
            <p className="text-sm text-[#615B53] mt-2">
              Add your preferred perfumes before proceeding to WhatsApp
              checkout.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-7 py-3.5 text-xs font-semibold uppercase tracking-widest"
            >
              Browse Perfumes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Customer Details Form */}
            <form
              onSubmit={handlePlaceWhatsAppOrder}
              className="lg:col-span-7 rounded-3xl bg-white border border-[#E6DEC8] p-7 sm:p-9 space-y-5 shadow-xs"
            >
              <div>
                <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
                  Delivery Information
                </h2>
                <p className="text-xs text-[#615B53] mt-1">
                  Enter your shipping details below to prepare your instant
                  WhatsApp order (+92 347 1905507).
                </p>
              </div>

              {formError && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-800">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3832] mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Hamza Tariq"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3832] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={10}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 0300 1234567"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3832] mb-1.5">
                  Complete Delivery Address *
                </label>
                <textarea
                  required
                  minLength={6}
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Flat #, Street, Sector / Block, Landmark..."
                  className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3832] mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lahore, Karachi, Islamabad"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3832] mb-1.5">
                    Gift / Delivery Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Call before delivery, gift wrap"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                  />
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0A0A0A] text-[#F8F5EE] py-4 px-8 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] disabled:opacity-50 transition-colors cursor-pointer shadow-lg"
                >
                  <MessageCircle className="w-4 h-4" />
                  {submitting
                    ? "Preparing WhatsApp Order..."
                    : "Place Order on WhatsApp"}
                </button>
                <p className="text-[11px] text-center text-[#615B53] mt-3">
                  Clicking above opens WhatsApp (+92 347 1905507) with your
                  pre-filled order message so you can confirm and send.
                </p>
              </div>
            </form>

            {/* Right: Order Summary & Promo Code */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 rounded-3xl bg-white border border-[#E6DEC8] p-7 space-y-5 shadow-sm">
                <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
                  Your Perfume Order
                </h2>

                <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center gap-3.5 pb-3.5 border-b border-[#F2ECE1]"
                    >
                      <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-[#F2ECE1] shrink-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-serif-luxury text-lg font-semibold text-[#0A0A0A] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#615B53]">
                          Size: {item.sizeLabel} • Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#0A0A0A]">
                        {formatPKR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="pt-1">
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#615B53] mb-2">
                    <Tag className="w-3.5 h-3.5 text-[#A88642]" />
                    Promo Code (Try AURELIA15)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Enter code"
                      className="flex-1 rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-3.5 py-2.5 text-xs font-semibold uppercase focus:outline-none focus:border-[#C8A96A]"
                    />
                    <button
                      type="button"
                      disabled={applyingCode}
                      onClick={handleApplyPromo}
                      className="rounded-xl bg-[#0A0A0A] text-[#F8F5EE] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
                    >
                      {applyingCode ? "..." : "Apply"}
                    </button>
                  </div>
                </div>

                {/* Totals */}
                <div className="space-y-2 text-sm border-t border-[#EFE7D6] pt-4">
                  <div className="flex justify-between text-[#615B53]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#0A0A0A]">
                      {formatPKR(subtotal)}
                    </span>
                  </div>
                  {appliedDiscount && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount ({appliedDiscount.code})</span>
                      <span>-{formatPKR(appliedDiscount.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#615B53]">
                    <span>Delivery</span>
                    <span className="font-medium text-[#0A0A0A]">
                      {deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-3 border-t border-[#EFE7D6] text-xl font-bold text-[#0A0A0A]">
                    <span>Order Total</span>
                    <span>{formatPKR(total)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
