"use client";

import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  Truck,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useHydrated } from "@/hooks/useHydrated";
import {
  formatPKR,
  calculateDeliveryFee,
  FREE_DELIVERY_THRESHOLD,
} from "@/lib/format";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    removeItem,
    updateQuantity,
    changeVariant,
  } = useCartStore();
  const mounted = useHydrated();

  if (!mounted) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const total = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[#F8F5EE] text-[#121110] shadow-2xl flex flex-col border-l border-[#C8A96A]/30"
            aria-label="Shopping Cart Drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 bg-[#0A0A0A] text-[#F8F5EE] border-b border-[#C8A96A]/25">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#C8A96A]" />
                <div>
                  <h2 className="font-serif-luxury text-xl font-semibold tracking-wide">
                    Your Fragrance Bag
                  </h2>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#C8A96A]">
                    {items.reduce((acc, i) => acc + i.quantity, 0)} Items Selected
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart"
                className="p-2 rounded-full text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#F2ECE1] border-b border-[#C8A96A]/20">
                <div className="flex items-center gap-2 text-xs font-medium text-[#3D3832] mb-2">
                  <Truck className="w-4 h-4 text-[#A88642] shrink-0" />
                  {remainingForFree === 0 ? (
                    <span className="text-emerald-800 font-semibold">
                      Complimentary nationwide delivery unlocked!
                    </span>
                  ) : (
                    <span>
                      Add{" "}
                      <strong className="text-[#0A0A0A]">
                        {formatPKR(remainingForFree)}
                      </strong>{" "}
                      more for complimentary delivery
                    </span>
                  )}
                </div>
                <div className="w-full h-1.5 bg-[#E2D8C5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#A88642] to-[#D6B87A] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#EFE7D6] border border-[#C8A96A]/35 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#A88642]" />
                  </div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
                    Your Bag Is Empty
                  </h3>
                  <p className="text-sm text-[#615B53] mt-2 max-w-xs leading-relaxed">
                    Explore our artisanal extraits, aged Arabian oud, and pure
                    concentrated attars to craft your signature wardrobe.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors"
                  >
                    Continue Shopping
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 p-3.5 rounded-2xl bg-white border border-[#E6DEC8] shadow-xs"
                  >
                    <Link
                      href={`/perfume/${item.slug}`}
                      onClick={closeDrawer}
                      className="relative w-20 h-24 rounded-xl overflow-hidden bg-[#F2ECE1] shrink-0"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/perfume/${item.slug}`}
                            onClick={closeDrawer}
                            className="font-serif-luxury text-lg font-semibold text-[#0A0A0A] leading-tight hover:text-[#A88642] transition-colors line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="text-neutral-400 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-[11px] uppercase tracking-wider text-[#615B53]">
                          {item.brandName}
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
                        {item.availableVariants.length > 1 ? (
                          <select
                            aria-label="Select perfume size"
                            value={item.variantId}
                            onChange={(e) => {
                              const next = item.availableVariants.find(
                                (v) => v.id === e.target.value
                              );
                              if (next) changeVariant(item.key, next);
                            }}
                            className="text-xs bg-[#F8F5EE] border border-[#DFD4BC] rounded-lg px-2 py-1 font-medium text-[#121110] focus:outline-none focus:border-[#C8A96A]"
                          >
                            {item.availableVariants.map((v) => (
                              <option
                                key={v.id}
                                value={v.id}
                                disabled={v.stock <= 0}
                              >
                                {v.sizeLabel} ({formatPKR(v.price)})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#F2ECE1] text-[#3D3832] font-medium">
                            {item.sizeLabel}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5 border border-[#DFD4BC] rounded-full px-1.5 py-0.5 bg-[#F8F5EE]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-1 text-[#3D3832] hover:text-[#0A0A0A] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-1 text-[#3D3832] hover:text-[#0A0A0A] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="text-[#615B53]">
                          {formatPKR(item.price)} each
                        </span>
                        <span className="font-semibold text-[#0A0A0A] text-sm">
                          {formatPKR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-6 bg-white border-t border-[#E6DEC8] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#615B53]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[#121110]">
                      {formatPKR(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#615B53]">
                    <span>Delivery Charges</span>
                    <span className="font-medium text-[#121110]">
                      {deliveryFee === 0 ? "Free" : formatPKR(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#EFE7D6] text-base font-bold text-[#0A0A0A]">
                    <span>Total</span>
                    <span>{formatPKR(total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="flex items-center justify-center rounded-full border border-[#0A0A0A] py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#0A0A0A] hover:bg-[#F2ECE1] transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[#0A0A0A] py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#F8F5EE] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors"
                  >
                    Checkout
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
