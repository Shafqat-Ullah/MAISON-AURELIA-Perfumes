"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, GitCompare, ShoppingBag, Star } from "lucide-react";
import type { SerializedProduct } from "@/lib/catalog";
import { formatPKR, getDiscountPercentage, GENDER_LABELS } from "@/lib/format";
import { useCartStore } from "@/store/useCartStore";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { useHydrated } from "@/hooks/useHydrated";

export function ProductCard({
  product,
  index = 0,
}: {
  product: SerializedProduct;
  index?: number;
}) {
  const { addItem } = useCartStore();
  const { wishlistIds, compareIds, toggleWishlist, toggleCompare, pushToast } =
    usePreferenceStore();
  const mounted = useHydrated();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || ""
  );

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];

  const discountPct = selectedVariant
    ? getDiscountPercentage(selectedVariant.price, selectedVariant.compareAtPrice)
    : null;

  const isWishlisted = mounted && wishlistIds.includes(product.id);
  const isCompared = mounted && compareIds.includes(product.id);

  const handleAdd = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, 1, true);
    pushToast({
      title: "Added to Fragrance Bag",
      description: `${product.name} (${selectedVariant.sizeLabel})`,
      variant: "gold",
    });
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    pushToast({
      title: added ? "Saved to Wishlist" : "Removed from Wishlist",
      description: product.name,
    });
  };

  const handleCompare = () => {
    const res = toggleCompare(product.id);
    if (res.limitReached) {
      pushToast({
        title: "Compare Limit Reached",
        description: "You can compare up to 4 perfumes at once.",
        variant: "error",
      });
      return;
    }
    pushToast({
      title: res.added ? "Added to Compare" : "Removed from Compare",
      description: product.name,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="group rounded-3xl bg-white border border-[#E7DFCE] overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-[#C8A96A]/60 transition-all duration-300"
    >
      <div>
        {/* Image Frame */}
        <div className="relative aspect-[4/5] bg-[#F2ECE1] overflow-hidden">
          <Link href={`/perfume/${product.slug}`} className="block w-full h-full">
            <Image
              src={product.images[0] || "/images/perfumes/aurelia-signature.jpg"}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </Link>

          {/* Top Left Badges */}
          <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 pointer-events-none">
            {discountPct && (
              <span className="inline-flex items-center rounded-full bg-[#0A0A0A] text-[#C8A96A] border border-[#C8A96A]/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest">
                {discountPct}% Off
              </span>
            )}
            {product.isBestSeller && (
              <span className="inline-flex items-center rounded-full bg-[#C8A96A] text-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest">
                Best Seller
              </span>
            )}
            {!product.isBestSeller && product.isNewArrival && (
              <span className="inline-flex items-center rounded-full bg-white/90 text-[#0A0A0A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-xs">
                New Arrival
              </span>
            )}
          </div>

          {/* Top Right Quick Actions */}
          <div className="absolute top-3.5 right-3.5 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer ${
                isWishlisted
                  ? "bg-[#0A0A0A] text-[#C8A96A] border-[#C8A96A]"
                  : "bg-white/85 text-[#121110] border-white/60 hover:bg-[#0A0A0A] hover:text-[#C8A96A]"
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </button>

            <button
              type="button"
              onClick={handleCompare}
              aria-label="Compare perfume"
              className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer ${
                isCompared
                  ? "bg-[#0A0A0A] text-[#C8A96A] border-[#C8A96A]"
                  : "bg-white/85 text-[#121110] border-white/60 hover:bg-[#0A0A0A] hover:text-[#C8A96A]"
              }`}
            >
              <GitCompare className="w-4 h-4" />
            </button>
          </div>

          {/* Out of stock overlay */}
          {product.totalStock <= 0 && (
            <div className="absolute inset-x-0 bottom-0 bg-black/75 text-white text-center py-2 text-xs uppercase tracking-widest font-semibold">
              Currently Out of Stock
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-5 pb-3">
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em]">
            <span className="font-semibold text-[#A88642] truncate">
              {product.brand.name}
            </span>
            <span className="text-[#615B53] shrink-0">
              {GENDER_LABELS[product.gender]}
            </span>
          </div>

          <Link href={`/perfume/${product.slug}`} className="block mt-1.5">
            <h3 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A] group-hover:text-[#A88642] transition-colors leading-tight line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[#615B53] mt-1 line-clamp-1">
            {product.fragranceFamily} • {product.longevity}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-[#3D3832]">
            <Star className="w-3.5 h-3.5 fill-[#C8A96A] text-[#C8A96A]" />
            <span className="font-semibold">{product.avgRating}</span>
            <span className="text-[#8A8276]">
              ({product.reviewCount > 0 ? `${product.reviewCount} reviews` : "Curated"})
            </span>
          </div>

          {/* Size Pills */}
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariant?.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0A0A0A] text-[#F8F5EE] border-[#0A0A0A]"
                      : "bg-[#F8F5EE] text-[#3D3832] border-[#E2D8C5] hover:border-[#C8A96A]"
                  }`}
                >
                  {variant.sizeLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Price & Add to Cart */}
      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
        <div>
          {selectedVariant ? (
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-lg font-bold text-[#0A0A0A]">
                {formatPKR(selectedVariant.price)}
              </span>
              {selectedVariant.compareAtPrice &&
                selectedVariant.compareAtPrice > selectedVariant.price && (
                  <span className="text-xs text-[#8A8276] line-through">
                    {formatPKR(selectedVariant.compareAtPrice)}
                  </span>
                )}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          disabled={!selectedVariant || selectedVariant.stock <= 0}
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-[#C8A96A] hover:text-[#0A0A0A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
    </motion.article>
  );
}
