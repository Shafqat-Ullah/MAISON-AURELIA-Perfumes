"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Star,
  Heart,
  GitCompare,
  ShoppingBag,
  Zap,
  Minus,
  Plus,
  CheckCircle2,
  Droplets,
  Sparkles,
  Clock,
  Wind,
  ChevronRight,
} from "lucide-react";
import type { SerializedProduct, SerializedReview } from "@/lib/catalog";
import { formatPKR, getDiscountPercentage, GENDER_LABELS } from "@/lib/format";
import { useCartStore } from "@/store/useCartStore";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { useHydrated } from "@/hooks/useHydrated";
import { ProductCard } from "./ProductCard";
import { RecentlyViewedSection } from "./RecentlyViewedSection";

export function ProductDetailClient({
  product,
  initialReviews,
  related,
}: {
  product: SerializedProduct;
  initialReviews: SerializedReview[];
  related: SerializedProduct[];
}) {
  const router = useRouter();
  const { addItem } = useCartStore();
  const {
    wishlistIds,
    compareIds,
    toggleWishlist,
    toggleCompare,
    recordView,
    pushToast,
  } = usePreferenceStore();

  const mounted = useHydrated();
  const [activeImage, setActiveImage] = useState(
    product.images[0] || "/images/perfumes/aurelia-signature.jpg"
  );
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.stock > 0)?.id ||
      product.variants[0]?.id ||
      ""
  );
  const [quantity, setQuantity] = useState(1);

  // Review state
  const [reviews, setReviews] = useState<SerializedReview[]>(initialReviews);
  const [authorName, setAuthorName] = useState("");
  const [authorCity, setAuthorCity] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    recordView(product.id);
  }, [product.id, recordView]);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];

  const discountPct = selectedVariant
    ? getDiscountPercentage(selectedVariant.price, selectedVariant.compareAtPrice)
    : null;

  const isWishlisted = mounted && wishlistIds.includes(product.id);
  const isCompared = mounted && compareIds.includes(product.id);

  const handleAddToCart = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, quantity, true);
    pushToast({
      title: "Added to Fragrance Bag",
      description: `${quantity} × ${product.name} (${selectedVariant.sizeLabel})`,
      variant: "gold",
    });
  };

  const handleBuyNow = () => {
    if (!selectedVariant || selectedVariant.stock <= 0) return;
    addItem(product, selectedVariant, quantity, false);
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName,
          authorCity,
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Review Error",
          description: data.error || "Please check your review fields.",
          variant: "error",
        });
      } else {
        setReviews([
          {
            id: data.review.id,
            authorName: data.review.authorName,
            authorCity: data.review.authorCity,
            rating: data.review.rating,
            title: data.review.title,
            comment: data.review.comment,
            isFeatured: false,
            createdAt: data.review.createdAt,
          },
          ...reviews,
        ]);
        setAuthorName("");
        setAuthorCity("");
        setRating(5);
        setReviewTitle("");
        setReviewComment("");
        pushToast({
          title: "Thank You for Your Review",
          description: "Your fragrance impression has been published.",
          variant: "success",
        });
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <nav className="flex items-center gap-2 text-xs text-[#615B53] flex-wrap">
          <Link href="/" className="hover:text-[#0A0A0A]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/shop" className="hover:text-[#0A0A0A]">
            Shop
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0A0A0A] font-semibold">{product.name}</span>
        </nav>
      </div>

      {/* Main Product Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-white border border-[#E6DEC8] shadow-sm">
              <Image
                src={activeImage}
                alt={product.name}
                fill
                priority
                className="object-cover"
              />
              {discountPct && (
                <span className="absolute top-5 left-5 rounded-full bg-[#0A0A0A] text-[#C8A96A] border border-[#C8A96A]/50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest">
                  Save {discountPct}%
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`relative w-20 h-24 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImage === img
                        ? "border-[#0A0A0A] shadow-md"
                        : "border-[#E6DEC8] opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info & Purchase Controls */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 flex-wrap text-xs uppercase tracking-[0.22em]">
              <span className="font-bold text-[#A88642]">
                {product.brand.name}
              </span>
              <span className="text-[#C8A96A]">•</span>
              <span className="text-[#615B53]">
                {GENDER_LABELS[product.gender]}
              </span>
              <span className="text-[#C8A96A]">•</span>
              <span className="text-[#615B53]">{product.concentration}</span>
            </div>

            <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#0A0A0A] mt-2 leading-tight">
              {product.name}
            </h1>
            <p className="text-sm sm:text-base text-[#615B53] mt-1.5">
              {product.subtitle}
            </p>

            {/* Rating */}
            <div className="flex items-center gap-3 mt-4">
              <div className="flex items-center gap-1 text-[#C8A96A]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-sm font-semibold text-[#0A0A0A]">
                {product.avgRating} / 5.0
              </span>
              <a
                href="#reviews"
                className="text-xs text-[#615B53] hover:text-[#A88642] underline"
              >
                {reviews.length}{" "}
                {reviews.length === 1 ? "Customer Review" : "Customer Reviews"}
              </a>
            </div>

            {/* Price & Stock */}
            {selectedVariant && (
              <div className="mt-6 p-5 rounded-2xl bg-white border border-[#E6DEC8] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#0A0A0A]">
                    {formatPKR(selectedVariant.price)}
                  </span>
                  {selectedVariant.compareAtPrice &&
                    selectedVariant.compareAtPrice > selectedVariant.price && (
                      <span className="text-base text-[#8A8276] line-through">
                        {formatPKR(selectedVariant.compareAtPrice)}
                      </span>
                    )}
                </div>

                <div>
                  {selectedVariant.stock > 5 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      In Stock ({selectedVariant.stock} ready)
                    </span>
                  ) : selectedVariant.stock > 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 text-xs font-semibold">
                      Low Stock — Only {selectedVariant.stock} left
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-rose-50 text-rose-800 border border-rose-200 px-3 py-1 text-xs font-semibold">
                      Out of Stock
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Description */}
            <p className="mt-6 text-sm sm:text-base text-[#3D3832] leading-relaxed">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="mt-7">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="uppercase tracking-[0.2em] font-bold text-[#0A0A0A]">
                  Select Bottle Size
                </span>
                {selectedVariant && (
                  <span className="text-[#615B53]">
                    SKU: {selectedVariant.sku}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={`rounded-2xl px-4 py-2.5 text-xs font-semibold border transition-all cursor-pointer text-left ${
                        active
                          ? "bg-[#0A0A0A] text-[#F8F5EE] border-[#0A0A0A] shadow-md"
                          : "bg-white text-[#121110] border-[#DFD4BC] hover:border-[#C8A96A]"
                      }`}
                    >
                      <span className="block">{variant.sizeLabel}</span>
                      <span
                        className={`text-[11px] ${
                          active ? "text-[#C8A96A]" : "text-[#615B53]"
                        }`}
                      >
                        {formatPKR(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex items-center justify-between sm:justify-center gap-4 rounded-full border border-[#DFD4BC] bg-white px-4 py-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-1 text-[#3D3832] hover:text-[#0A0A0A] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-bold w-6 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(Math.max(1, selectedVariant?.stock || 1), q + 1)
                    )
                  }
                  aria-label="Increase quantity"
                  className="p-1 text-[#3D3832] hover:text-[#0A0A0A] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!selectedVariant || selectedVariant.stock <= 0}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-7 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>

              <button
                type="button"
                disabled={!selectedVariant || selectedVariant.stock <= 0}
                onClick={handleBuyNow}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#C8A96A] text-[#0A0A0A] px-7 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5CF9F] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                Buy Now
              </button>
            </div>

            {/* Wishlist & Compare */}
            <div className="mt-4 flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product.id);
                  pushToast({
                    title: added
                      ? "Saved to Wishlist"
                      : "Removed from Wishlist",
                    description: product.name,
                  });
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#3D3832] hover:text-[#A88642] cursor-pointer"
              >
                <Heart
                  className="w-4 h-4 text-[#A88642]"
                  fill={isWishlisted ? "currentColor" : "none"}
                />
                {isWishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
              </button>

              <button
                type="button"
                onClick={() => {
                  const res = toggleCompare(product.id);
                  pushToast({
                    title: res.limitReached
                      ? "Compare Limit Reached (Max 4)"
                      : res.added
                        ? "Added to Compare"
                        : "Removed from Compare",
                    description: product.name,
                  });
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#3D3832] hover:text-[#A88642] cursor-pointer"
              >
                <GitCompare className="w-4 h-4 text-[#A88642]" />
                {isCompared ? "In Compare List" : "Compare Scent"}
              </button>
            </div>

            {/* Olfactory Specifications */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-[#E6DEC8]">
              <div className="p-3.5 rounded-2xl bg-white border border-[#E6DEC8]">
                <Droplets className="w-4 h-4 text-[#A88642] mb-1.5" />
                <p className="text-[10px] uppercase tracking-wider text-[#615B53]">
                  Family
                </p>
                <p className="text-xs font-semibold text-[#0A0A0A] mt-0.5">
                  {product.fragranceFamily}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-[#E6DEC8]">
                <Sparkles className="w-4 h-4 text-[#A88642] mb-1.5" />
                <p className="text-[10px] uppercase tracking-wider text-[#615B53]">
                  Concentration
                </p>
                <p className="text-xs font-semibold text-[#0A0A0A] mt-0.5">
                  {product.concentration}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-[#E6DEC8]">
                <Clock className="w-4 h-4 text-[#A88642] mb-1.5" />
                <p className="text-[10px] uppercase tracking-wider text-[#615B53]">
                  Longevity
                </p>
                <p className="text-xs font-semibold text-[#0A0A0A] mt-0.5">
                  {product.longevity}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-[#E6DEC8]">
                <Wind className="w-4 h-4 text-[#A88642] mb-1.5" />
                <p className="text-[10px] uppercase tracking-wider text-[#615B53]">
                  Sillage
                </p>
                <p className="text-xs font-semibold text-[#0A0A0A] mt-0.5">
                  {product.sillage}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Olfactory Pyramid: Top, Heart, Base Notes */}
        <div className="mt-16 rounded-3xl bg-[#0A0A0A] text-[#F8F5EE] p-8 sm:p-12 border border-[#C8A96A]/30">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
              Olfactory Architecture
            </p>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-white mt-2">
              The Fragrance Notes Pyramid
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#141414] border border-[#C8A96A]/25 p-6">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8A96A] font-bold">
                01 • Top Notes
              </span>
              <p className="text-xs text-[#9C9488] mt-1">
                First impression upon misting (0–30 mins)
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {product.topNotes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full bg-[#0A0A0A] border border-[#C8A96A]/35 px-3.5 py-1.5 text-xs font-medium text-[#EFE7D6]"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#141414] border border-[#C8A96A]/25 p-6">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8A96A] font-bold">
                02 • Heart Notes
              </span>
              <p className="text-xs text-[#9C9488] mt-1">
                Core character &amp; bloom (30 mins – 4 hrs)
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {product.heartNotes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full bg-[#0A0A0A] border border-[#C8A96A]/35 px-3.5 py-1.5 text-xs font-medium text-[#EFE7D6]"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#141414] border border-[#C8A96A]/25 p-6">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8A96A] font-bold">
                03 • Base Notes
              </span>
              <p className="text-xs text-[#9C9488] mt-1">
                Enduring drydown &amp; skin trail (4–16+ hrs)
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {product.baseNotes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full bg-[#0A0A0A] border border-[#C8A96A]/35 px-3.5 py-1.5 text-xs font-medium text-[#EFE7D6]"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Form */}
        <div
          id="reviews"
          className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#0A0A0A]">
              Customer Reviews ({reviews.length})
            </h2>

            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E6DEC8] p-8 text-sm text-[#615B53]">
                Be the first connoisseur to share your impression of{" "}
                {product.name}.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl bg-white border border-[#E6DEC8] p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-1 text-[#C8A96A]">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <span className="text-xs text-[#8A8276]">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-serif-luxury text-xl font-semibold text-[#0A0A0A] mt-2">
                      {r.title}
                    </h3>
                    <p className="text-sm text-[#5A554E] mt-1.5 leading-relaxed">
                      {r.comment}
                    </p>
                    <p className="text-xs font-semibold text-[#0A0A0A] mt-3">
                      {r.authorName}
                      {r.authorCity ? ` • ${r.authorCity}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-3xl bg-white border border-[#E6DEC8] p-7 space-y-4 shadow-xs"
            >
              <h3 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
                Share Your Impression
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your Name *"
                  className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C8A96A]"
                />
                <input
                  type="text"
                  value={authorCity}
                  onChange={(e) => setAuthorCity(e.target.value)}
                  placeholder="City (e.g. Lahore)"
                  className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C8A96A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#615B53] mb-1.5">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className="p-1.5 cursor-pointer"
                      aria-label={`Rate ${num} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          num <= rating
                            ? "fill-[#C8A96A] text-[#C8A96A]"
                            : "text-[#D6CEC0]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                required
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Review Headline *"
                className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C8A96A]"
              />

              <textarea
                required
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Describe longevity, projection, and scent character... *"
                className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm focus:outline-none focus:border-[#C8A96A]"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-full bg-[#0A0A0A] text-[#F8F5EE] py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submittingReview ? "Publishing..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20 pt-14 border-t border-[#E6DEC8]">
            <p className="text-xs uppercase tracking-[0.28em] text-[#A88642] font-semibold">
              You May Also Adore
            </p>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#0A0A0A] mt-1 mb-8">
              Complementary Fragrances
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </div>
          </div>
        )}
      </section>

      <RecentlyViewedSection excludeId={product.id} />
    </div>
  );
}
