"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { GitCompare, X, Trash2, ShoppingBag } from "lucide-react";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { useCartStore } from "@/store/useCartStore";
import { useHydrated } from "@/hooks/useHydrated";
import type { SerializedProduct } from "@/lib/catalog";
import { formatPKR, GENDER_LABELS } from "@/lib/format";

export function CompareBar() {
  const { compareIds, toggleCompare, clearCompare, pushToast } =
    usePreferenceStore();
  const { addItem } = useCartStore();
  const mounted = useHydrated();
  const [openModal, setOpenModal] = useState(false);
  const [products, setProducts] = useState<SerializedProduct[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!openModal || compareIds.length === 0) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?ids=${encodeURIComponent(compareIds.join(","))}`
        );
        const data = await res.json();
        if (active && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [openModal, compareIds]);

  if (!mounted || compareIds.length === 0) return null;

  return (
    <>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full bg-[#0A0A0A]/95 text-[#F8F5EE] border border-[#C8A96A]/50 px-5 py-2.5 shadow-2xl backdrop-blur-md"
      >
        <GitCompare className="w-4 h-4 text-[#C8A96A]" />
        <span className="text-xs font-medium tracking-wide">
          {compareIds.length}{" "}
          {compareIds.length === 1 ? "Perfume" : "Perfumes"} in Compare
        </span>
        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="rounded-full bg-[#C8A96A] text-[#0A0A0A] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider hover:bg-[#E5CF9F] transition-colors cursor-pointer"
        >
          Compare Now
        </button>
        <button
          type="button"
          onClick={clearCompare}
          aria-label="Clear comparison"
          className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>

      <AnimatePresence>
        {openModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#F8F5EE] text-[#121110] rounded-3xl max-w-5xl w-full max-h-[88vh] overflow-hidden flex flex-col border border-[#C8A96A]/40 shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 bg-[#0A0A0A] text-[#F8F5EE]">
                <div className="flex items-center gap-2.5">
                  <GitCompare className="w-5 h-5 text-[#C8A96A]" />
                  <h3 className="font-serif-luxury text-2xl font-semibold">
                    Fragrance Comparison
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  aria-label="Close comparison"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-auto p-6">
                {loading ? (
                  <p className="text-sm text-center py-12 text-[#615B53]">
                    Loading fragrance notes...
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {products.map((product) => {
                      const defaultVariant = product.variants[0];
                      return (
                        <div
                          key={product.id}
                          className="rounded-2xl bg-white border border-[#E6DEC8] p-4 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex justify-end mb-2">
                              <button
                                type="button"
                                onClick={() => toggleCompare(product.id)}
                                className="text-xs text-neutral-400 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove
                              </button>
                            </div>
                            <Link
                              href={`/perfume/${product.slug}`}
                              onClick={() => setOpenModal(false)}
                              className="relative block aspect-[3/4] rounded-xl overflow-hidden bg-[#F2ECE1] mb-3"
                            >
                              <Image
                                src={product.images[0]}
                                alt={product.name}
                                fill
                                className="object-cover"
                              />
                            </Link>
                            <p className="text-[11px] uppercase tracking-widest text-[#A88642] font-semibold">
                              {product.brand.name}
                            </p>
                            <h4 className="font-serif-luxury text-xl font-semibold text-[#0A0A0A] mt-0.5">
                              {product.name}
                            </h4>
                            <p className="text-sm font-bold text-[#0A0A0A] mt-1">
                              From {formatPKR(product.minPrice)}
                            </p>

                            <dl className="mt-4 space-y-2 text-xs border-t border-[#EFE7D6] pt-3">
                              <div>
                                <dt className="text-[#615B53]">Collection</dt>
                                <dd className="font-medium">
                                  {GENDER_LABELS[product.gender]} •{" "}
                                  {product.fragranceFamily}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#615B53]">Concentration</dt>
                                <dd className="font-medium">
                                  {product.concentration}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#615B53]">Longevity</dt>
                                <dd className="font-medium">
                                  {product.longevity}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#615B53]">Top Notes</dt>
                                <dd className="font-medium">
                                  {product.topNotes.join(", ")}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#615B53]">Heart Notes</dt>
                                <dd className="font-medium">
                                  {product.heartNotes.join(", ")}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#615B53]">Base Notes</dt>
                                <dd className="font-medium">
                                  {product.baseNotes.join(", ")}
                                </dd>
                              </div>
                            </dl>
                          </div>

                          {defaultVariant && (
                            <button
                              type="button"
                              onClick={() => {
                                addItem(product, defaultVariant, 1, false);
                                pushToast({
                                  title: "Added to Bag",
                                  description: `${product.name} (${defaultVariant.sizeLabel})`,
                                });
                              }}
                              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              Add {defaultVariant.sizeLabel}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
