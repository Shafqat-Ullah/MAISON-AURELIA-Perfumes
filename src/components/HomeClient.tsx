"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Crown,
  ShieldCheck,
  Truck,
  MessageCircle,
  Tag,
  Copy,
  Star,
} from "lucide-react";
import type { SerializedProduct } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { NewsletterSection } from "./NewsletterSection";
import { RecentlyViewedSection } from "./RecentlyViewedSection";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { formatPKR } from "@/lib/format";

interface HomeCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  productCount: number;
}

interface HomeDiscount {
  id: string;
  code: string;
  title: string;
  description: string | null;
  discountType: string;
  value: number;
  minOrderAmount: number;
}

interface HomeTestimonial {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  title: string;
  comment: string;
  productName: string;
  productSlug: string;
}

export function HomeClient({
  products,
  categories,
  discounts,
  testimonials,
}: {
  products: SerializedProduct[];
  categories: HomeCategory[];
  discounts: HomeDiscount[];
  testimonials: HomeTestimonial[];
}) {
  const { pushToast } = usePreferenceStore();

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const mensCollection = products.filter((p) => p.gender === "MEN").slice(0, 4);
  const womensCollection = products
    .filter((p) => p.gender === "WOMEN")
    .slice(0, 4);
  const unisexCollection = products
    .filter((p) => p.gender === "UNISEX")
    .slice(0, 4);
  const luxuryCollection = products.filter((p) => p.isLuxury).slice(0, 4);
  const affordableCollection = products
    .filter((p) => p.isAffordable)
    .slice(0, 4);
  const discountedProducts = products.filter((p) => p.hasDiscount).slice(0, 4);

  const featuredCategories = categories.slice(0, 8);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      pushToast({
        title: `Promo Code ${code} Copied`,
        description: "Apply it at checkout for instant savings.",
        variant: "gold",
      });
    } catch {
      pushToast({
        title: `Use Code: ${code}`,
        description: "Enter this code on the checkout page.",
      });
    }
  };

  return (
    <div className="bg-[#F8F5EE]">
      {/* 1. LUXURY HERO SECTION */}
      <section className="relative bg-[#0A0A0A] text-[#F8F5EE] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-perfume.jpg"
            alt="Maison Aurelia Signature Extrait Flacon"
            fill
            priority
            className="object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A96A]/45 bg-[#0A0A0A]/70 backdrop-blur-md px-4 py-1.5 text-[11px] uppercase tracking-[0.28em] text-[#C8A96A] mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Haute Parfumerie • Extrait De Parfum
            </div>

            <h1 className="font-serif-luxury text-5xl sm:text-6xl lg:text-7xl font-semibold text-white leading-[1.05] tracking-tight">
              Discover Your{" "}
              <span className="italic text-[#E5CF9F] font-normal">
                Signature
              </span>{" "}
              Scent.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#D6CEC0] leading-relaxed max-w-xl">
              From aged Cambodian oud and pure concentrated attars to luminous
              Grasse florals and modern woody colognes—experience artisanal
              perfumery crafted for unforgettable longevity.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#C8A96A] text-[#0A0A0A] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5CF9F] transition-all shadow-lg shadow-[#C8A96A]/15"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/luxury-collection"
                className="inline-flex items-center gap-2.5 rounded-full border border-[#C8A96A]/60 bg-white/5 backdrop-blur-md text-white px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#0A0A0A] transition-all"
              >
                Explore Collection
              </Link>
            </div>

            {/* Trust Pillars */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-white/15 text-xs text-[#D6CEC0]">
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4 text-[#C8A96A] shrink-0" />
                <span>25%–38% Extrait Concentration</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#C8A96A] shrink-0" />
                <span>Free Delivery Over Rs. 8,000</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#C8A96A] shrink-0" />
                <span>Instant WhatsApp Concierge</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURED PERFUME COLLECTIONS & 15 CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#A88642] font-semibold">
              Olfactory Wardrobe
            </p>
            <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#0A0A0A] mt-2">
              Featured Perfume Collections
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#A88642] transition-colors"
          >
            Browse All 15 Categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredCategories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
            >
              <Link
                href={`/shop?category=${cat.slug}`}
                className="group relative block rounded-3xl overflow-hidden aspect-[4/5] bg-[#141414] border border-[#E6DEC8]"
              >
                <Image
                  src={cat.imageUrl || "/images/perfumes/aurelia-signature.jpg"}
                  alt={cat.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#C8A96A] font-semibold">
                    {cat.productCount} Fragrances
                  </p>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-white mt-1">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#D6CEC0] mt-1.5 line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* All 15 Categories Pill Navigator */}
        <div className="mt-8 flex flex-wrap gap-2.5 justify-center">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="rounded-full bg-white border border-[#DFD4BC] px-4 py-2 text-xs font-medium text-[#2A2622] hover:bg-[#0A0A0A] hover:text-[#F8F5EE] hover:border-[#0A0A0A] transition-colors"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* 3. BEST-SELLING PERFUMES */}
      <CollectionSection
        eyebrow="Most Coveted"
        title="Best-Selling Perfumes"
        subtitle="Beloved signature creations consistently chosen for their projection, depth, and unmistakable elegance."
        href="/shop?sort=popular"
        linkLabel="View All Best Sellers"
        products={bestSellers}
        variant="ivory"
      />

      {/* 4. SPECIAL OFFERS & DISCOUNTS BANNER */}
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-20 border-y border-[#C8A96A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#C8A96A] font-semibold">
                <Tag className="w-4 h-4" />
                Seasonal Privileges
              </div>
              <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
                Special Offers &amp; Curated Savings
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-[#C8A96A] text-[#0A0A0A] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] hover:bg-[#E5CF9F] transition-colors w-fit"
            >
              Shop Discounted Scents
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Active Promo Codes */}
          {discounts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-12">
              {discounts.map((d) => (
                <div
                  key={d.id}
                  className="rounded-3xl bg-[#141414] border border-[#C8A96A]/35 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="inline-block rounded-full bg-[#C8A96A]/15 text-[#C8A96A] border border-[#C8A96A]/30 px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
                      {d.discountType === "PERCENTAGE"
                        ? `${d.value}% OFF`
                        : `${formatPKR(d.value)} OFF`}
                    </span>
                    <h3 className="font-serif-luxury text-2xl font-semibold text-white mt-2.5">
                      {d.title}
                    </h3>
                    <p className="text-xs text-[#B8B0A4] mt-1">
                      {d.description ||
                        `Minimum order ${formatPKR(d.minOrderAmount)}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(d.code)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#C8A96A] bg-[#0A0A0A] px-5 py-3 text-sm font-mono font-bold text-[#E5CF9F] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors cursor-pointer shrink-0"
                  >
                    <span>{d.code}</span>
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Discounted Bottles Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {discountedProducts.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. NEW ARRIVALS */}
      <CollectionSection
        eyebrow="Fresh From Grasse & Dubai"
        title="New Arrivals"
        subtitle="Our newest small-batch extraits, artisanal oud reserves, and seasonal botanical creations."
        href="/shop?sort=newest"
        linkLabel="Explore New Arrivals"
        products={newArrivals}
        variant="cream"
      />

      {/* 6. MEN'S PERFUME COLLECTION */}
      <CollectionSection
        eyebrow="For Him"
        title="Men's Perfume Collection"
        subtitle="Smoked Atlas cedar, Haitian vetiver, Calabrian bergamot, and commanding Arabian woods."
        href="/mens-collection"
        linkLabel="Shop Men's Collection"
        products={mensCollection}
        variant="ivory"
      />

      {/* 7. WOMEN'S PERFUME COLLECTION */}
      <CollectionSection
        eyebrow="For Her"
        title="Women's Perfume Collection"
        subtitle="Dewy Bulgarian rose, Sambac jasmine, whipped Madagascar vanilla, and cashmere silk musk."
        href="/womens-collection"
        linkLabel="Shop Women's Collection"
        products={womensCollection}
        variant="cream"
      />

      {/* 8. UNISEX PERFUME COLLECTION */}
      <CollectionSection
        eyebrow="Beyond Boundaries"
        title="Unisex Perfume Collection"
        subtitle="Architectural amber, saffron, sandalwood, and pure alcohol-free attars tailored for every skin."
        href="/unisex-collection"
        linkLabel="Shop Unisex Collection"
        products={unisexCollection}
        variant="ivory"
      />

      {/* 9. LUXURY PERFUME COLLECTION */}
      <section className="bg-[#121110] text-[#F8F5EE] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
                Private Reserve
              </p>
              <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
                Luxury Extrait Collection
              </h2>
              <p className="text-sm sm:text-base text-[#C7BFAF] mt-3 max-w-2xl leading-relaxed">
                High-oil extraits aged in small batches using rare Cambodian
                agarwood, red saffron, Florentine iris, and crystal ambergris
                for 14+ hour sillage.
              </p>
            </div>
            <div className="lg:col-span-5 flex lg:justify-end">
              <Link
                href="/luxury-collection"
                className="inline-flex items-center gap-2 rounded-full border border-[#C8A96A] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E5CF9F] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors"
              >
                Enter Luxury Vault
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {luxuryCollection.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 10. AFFORDABLE PERFUME COLLECTION */}
      <CollectionSection
        eyebrow="Everyday Elegance"
        title="Affordable Signature Collection"
        subtitle="Refined daily perfumes and concentrated attars crafted for lasting freshness at accessible prices."
        href="/shop?category=affordable-perfumes"
        linkLabel="Shop Affordable Scents"
        products={affordableCollection}
        variant="cream"
      />

      {/* 11. ATELIER STORYTELLING BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-3xl overflow-hidden bg-white border border-[#E6DEC8] grid grid-cols-1 lg:grid-cols-2 shadow-sm">
          <div className="relative min-h-[340px] lg:min-h-[460px]">
            <Image
              src="/images/atelier-craft.jpg"
              alt="Maison Aurelia Artisanal Perfumery Atelier"
              fill
              className="object-cover"
            />
          </div>
          <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.28em] text-[#A88642] font-semibold">
              Our Craftsmanship
            </p>
            <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#0A0A0A] mt-2 leading-tight">
              Where Botanical Artistry Meets Timeless Oud
            </h2>
            <p className="text-sm sm:text-base text-[#5A554E] mt-4 leading-relaxed">
              Every Maison Aurelia bottle is macerated patiently to allow
              delicate top citruses, noble rose absolutes, and smoky resins to
              marry seamlessly—ensuring smooth projection without harshness.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-xs text-[#2A2622]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#A88642]" />
                <span>IFRA-Compliant Essences</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#A88642]" />
                <span>Small-Batch Maceration</span>
              </div>
            </div>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors w-fit"
            >
              Read Our Story
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 12. CUSTOMER TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="bg-[#F2ECE1] py-20 border-t border-[#E6DEC8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-xs uppercase tracking-[0.28em] text-[#A88642] font-semibold">
                Verified Impressions
              </p>
              <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#0A0A0A] mt-2">
                Loved by Connoisseurs Nationwide
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {testimonials.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="rounded-3xl bg-white border border-[#E6DEC8] p-6 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#C8A96A] mb-3">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <h3 className="font-serif-luxury text-xl font-semibold text-[#0A0A0A]">
                      &ldquo;{t.title}&rdquo;
                    </h3>
                    <p className="text-xs text-[#5A554E] mt-2.5 leading-relaxed">
                      {t.comment}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#F2ECE1]">
                    <p className="text-xs font-bold text-[#0A0A0A]">
                      {t.authorName}
                      {t.authorCity ? ` • ${t.authorCity}` : ""}
                    </p>
                    <Link
                      href={`/perfume/${t.productSlug}`}
                      className="text-[11px] text-[#A88642] hover:underline mt-0.5 inline-block"
                    >
                      Reviewed: {t.productName}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RECENTLY VIEWED */}
      <RecentlyViewedSection allProducts={products} />

      {/* 13. NEWSLETTER SUBSCRIPTION */}
      <NewsletterSection />
    </div>
  );
}

function CollectionSection({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel,
  products,
  variant,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  href: string;
  linkLabel: string;
  products: SerializedProduct[];
  variant: "ivory" | "cream";
}) {
  if (products.length === 0) return null;
  return (
    <section
      className={`py-20 ${
        variant === "cream"
          ? "bg-[#F2ECE1] border-y border-[#E6DEC8]"
          : "bg-[#F8F5EE]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#A88642] font-semibold">
              {eyebrow}
            </p>
            <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#0A0A0A] mt-2">
              {title}
            </h2>
            <p className="text-sm text-[#5A554E] mt-2 max-w-2xl">{subtitle}</p>
          </div>
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0A0A0A] hover:text-[#A88642] transition-colors shrink-0"
          >
            {linkLabel}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
