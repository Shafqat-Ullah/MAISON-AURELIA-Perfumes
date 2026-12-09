"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { useHydrated } from "@/hooks/useHydrated";
import type { SerializedProduct } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

export function RecentlyViewedSection({
  excludeId,
  allProducts,
}: {
  excludeId?: string;
  allProducts?: SerializedProduct[];
}) {
  const { recentlyViewedIds } = usePreferenceStore();
  const mounted = useHydrated();
  const [fetchedProducts, setFetchedProducts] = useState<SerializedProduct[]>(
    []
  );

  const targetIds = useMemo(
    () => recentlyViewedIds.filter((id) => id !== excludeId).slice(0, 4),
    [recentlyViewedIds, excludeId]
  );

  useEffect(() => {
    if (!mounted || targetIds.length === 0 || allProducts) return;
    let active = true;
    fetch(`/api/products?ids=${encodeURIComponent(targetIds.join(","))}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.products)) {
          setFetchedProducts(data.products);
        }
      });
    return () => {
      active = false;
    };
  }, [mounted, targetIds, allProducts]);

  if (!mounted || targetIds.length === 0) return null;

  const list = allProducts
    ? targetIds
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is SerializedProduct => Boolean(p))
    : targetIds
        .map((id) => fetchedProducts.find((p) => p.id === id))
        .filter((p): p is SerializedProduct => Boolean(p));

  if (list.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E6DEC8]">
      <div className="flex items-center gap-2.5 mb-8">
        <Clock className="w-5 h-5 text-[#A88642]" />
        <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
          Recently Viewed Perfumes
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {list.map((product, idx) => (
          <ProductCard key={product.id} product={product} index={idx} />
        ))}
      </div>
    </section>
  );
}
