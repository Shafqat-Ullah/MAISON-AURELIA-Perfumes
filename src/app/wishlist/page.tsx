"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { useHydrated } from "@/hooks/useHydrated";
import type { SerializedProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { ProductCardSkeleton } from "@/components/ProductCardSkeleton";

export default function WishlistPage() {
  const { wishlistIds } = usePreferenceStore();
  const mounted = useHydrated();
  const [products, setProducts] = useState<SerializedProduct[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!mounted || wishlistIds.length === 0) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?ids=${encodeURIComponent(wishlistIds.join(","))}`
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
  }, [mounted, wishlistIds]);

  const visibleProducts = wishlistIds.length === 0 ? [] : products;

  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-14 border-b border-[#C8A96A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            Private Curation
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
            Your Fragrance Wishlist
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {!mounted || loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E6DEC8] p-12 text-center max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-[#F2ECE1] flex items-center justify-center mx-auto mb-4">
              <Heart className="w-7 h-7 text-[#A88642]" />
            </div>
            <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
              Your Wishlist Is Empty
            </h2>
            <p className="text-sm text-[#615B53] mt-2 leading-relaxed">
              Tap the heart icon on any fragrance to save your favorite oud,
              floral, and signature bottles here.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-7 py-3.5 text-xs font-semibold uppercase tracking-widest hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors"
            >
              Explore Perfumes
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
