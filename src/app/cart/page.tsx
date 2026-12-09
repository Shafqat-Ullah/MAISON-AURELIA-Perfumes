"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useHydrated } from "@/hooks/useHydrated";
import {
  formatPKR,
  calculateDeliveryFee,
  FREE_DELIVERY_THRESHOLD,
} from "@/lib/format";

export default function CartPage() {
  const { items, removeItem, updateQuantity, changeVariant } = useCartStore();
  const mounted = useHydrated();

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F8F5EE] flex items-center justify-center">
        <p className="text-sm text-[#615B53]">Loading your shopping bag...</p>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;

  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-14 border-b border-[#C8A96A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            Fragrance Selection
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
            Shopping Bag
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E6DEC8] p-14 text-center max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-full bg-[#F2ECE1] flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="w-7 h-7 text-[#A88642]" />
            </div>
            <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
              Your Shopping Bag Is Empty
            </h2>
            <p className="text-sm text-[#615B53] mt-2 leading-relaxed">
              Discover our curated collection of luxury extraits, Arabian oud,
              and pure attars to begin your order.
            </p>
            <Link
              href="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors"
            >
              Continue Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="rounded-3xl bg-white border border-[#E6DEC8] p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center shadow-xs"
                >
                  <Link
                    href={`/perfume/${item.slug}`}
                    className="relative w-24 h-28 rounded-2xl overflow-hidden bg-[#F2ECE1] shrink-0"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#A88642] font-semibold">
                      {item.brandName}
                    </p>
                    <Link
                      href={`/perfume/${item.slug}`}
                      className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A] hover:text-[#A88642] transition-colors"
                    >
                      {item.name}
                    </Link>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {item.availableVariants.length > 1 ? (
                        <select
                          aria-label={`Select size for ${item.name}`}
                          value={item.variantId}
                          onChange={(e) => {
                            const next = item.availableVariants.find(
                              (v) => v.id === e.target.value
                            );
                            if (next) changeVariant(item.key, next);
                          }}
                          className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-3 py-1.5 text-xs font-semibold text-[#121110]"
                        >
                          {item.availableVariants.map((v) => (
                            <option
                              key={v.id}
                              value={v.id}
                              disabled={v.stock <= 0}
                            >
                              {v.sizeLabel} — {formatPKR(v.price)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="rounded-full bg-[#F2ECE1] px-3 py-1 text-xs font-medium">
                          {item.sizeLabel}
                        </span>
                      )}

                      <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD4BC] bg-[#F8F5EE] px-2.5 py-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="p-1 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="p-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                    <span className="text-lg font-bold text-[#0A0A0A]">
                      {formatPKR(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#615B53] hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0A0A0A] hover:text-[#A88642] pt-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 rounded-3xl bg-white border border-[#E6DEC8] p-7 space-y-5 shadow-sm">
                <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm border-b border-[#EFE7D6] pb-4">
                  <div className="flex justify-between text-[#615B53]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#0A0A0A]">
                      {formatPKR(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#615B53]">
                    <span>Delivery Charges</span>
                    <span className="font-semibold text-[#0A0A0A]">
                      {deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}
                    </span>
                  </div>
                  {deliveryFee > 0 && (
                    <p className="text-xs text-[#A88642]">
                      Complimentary delivery on orders above{" "}
                      {formatPKR(FREE_DELIVERY_THRESHOLD)}.
                    </p>
                  )}
                </div>

                <div className="flex justify-between items-baseline text-lg font-bold text-[#0A0A0A]">
                  <span>Total</span>
                  <span>{formatPKR(total)}</span>
                </div>

                <Link
                  href="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="flex items-start gap-2.5 text-xs text-[#615B53] pt-2">
                  <ShieldCheck className="w-4 h-4 text-[#A88642] shrink-0 mt-0.5" />
                  <span>
                    Orders are confirmed directly via WhatsApp (+92 347 1905507)
                    with Cash on Delivery across Pakistan.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
