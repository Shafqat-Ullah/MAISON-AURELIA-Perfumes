"use client";

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, X, RotateCcw } from "lucide-react";
import type { SerializedProduct } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { FRAGRANCE_TYPE_LABELS, GENDER_LABELS, formatPKR } from "@/lib/format";

interface FilterCategory {
  id: string;
  name: string;
  slug: string;
}

interface FilterBrand {
  id: string;
  name: string;
  slug: string;
}

export function CatalogExplorer({
  title,
  eyebrow,
  description,
  initialProducts,
  categories,
  brands,
  initialCategory = "",
  initialGender = "",
  initialFragranceType = "",
  initialQuery = "",
  initialSort = "popular",
  lockGender,
  lockLuxuryOnly = false,
}: {
  title: string;
  eyebrow: string;
  description: string;
  initialProducts: SerializedProduct[];
  categories: FilterCategory[];
  brands: FilterBrand[];
  initialCategory?: string;
  initialGender?: string;
  initialFragranceType?: string;
  initialQuery?: string;
  initialSort?: string;
  lockGender?: "MEN" | "WOMEN" | "UNISEX";
  lockLuxuryOnly?: boolean;
}) {
  const [search, setSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedGender, setSelectedGender] = useState(
    lockGender || initialGender
  );
  const [selectedType, setSelectedType] = useState(initialFragranceType);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [maxPrice, setMaxPrice] = useState<number>(30000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = initialProducts.filter((p) => {
      if (lockGender && p.gender !== lockGender) return false;
      if (lockLuxuryOnly && !p.isLuxury) return false;

      if (q) {
        const hay = `${p.name} ${p.brand.name} ${p.fragranceFamily} ${p.subtitle} ${p.topNotes.join(" ")} ${p.heartNotes.join(" ")} ${p.baseNotes.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (
        selectedCategory &&
        !p.categories.some((c) => c.slug === selectedCategory)
      ) {
        return false;
      }

      if (selectedGender && p.gender !== selectedGender) {
        return false;
      }

      if (selectedType && p.fragranceType !== selectedType) {
        return false;
      }

      if (selectedBrand && p.brand.slug !== selectedBrand) {
        return false;
      }

      if (p.minPrice > maxPrice) {
        return false;
      }

      if (inStockOnly && p.totalStock <= 0) {
        return false;
      }

      return true;
    });

    list = [...list];
    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => a.minPrice - b.minPrice);
        break;
      case "price-desc":
        list.sort((a, b) => b.minPrice - a.minPrice);
        break;
      case "newest":
        list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
        break;
      case "popular":
      default:
        list.sort((a, b) => b.popularityScore - a.popularityScore);
        break;
    }

    return list;
  }, [
    initialProducts,
    lockGender,
    lockLuxuryOnly,
    search,
    selectedCategory,
    selectedGender,
    selectedType,
    selectedBrand,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSelectedGender(lockGender || "");
    setSelectedType("");
    setSelectedBrand("");
    setMaxPrice(30000);
    setInStockOnly(false);
    setSortBy("popular");
  };

  const FilterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-[0.22em] text-[#0A0A0A]">
          Refine Selection
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs text-[#A88642] hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#615B53] mb-2">
          Category
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full rounded-xl border border-[#DFD4BC] bg-white px-3 py-2.5 text-sm text-[#121110] focus:outline-none focus:border-[#C8A96A]"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Gender */}
      {!lockGender && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#615B53] mb-2">
            Gender
          </label>
          <div className="grid grid-cols-2 gap-2">
            {["", "MEN", "WOMEN", "UNISEX"].map((g) => (
              <button
                key={g || "ALL"}
                type="button"
                onClick={() => setSelectedGender(g)}
                className={`rounded-xl px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                  selectedGender === g
                    ? "bg-[#0A0A0A] text-[#F8F5EE] border-[#0A0A0A]"
                    : "bg-white text-[#3D3832] border-[#DFD4BC] hover:border-[#C8A96A]"
                }`}
              >
                {g ? GENDER_LABELS[g] : "All"}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Fragrance Type */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#615B53] mb-2">
          Fragrance Type
        </label>
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="w-full rounded-xl border border-[#DFD4BC] bg-white px-3 py-2.5 text-sm text-[#121110] focus:outline-none focus:border-[#C8A96A]"
        >
          <option value="">All Fragrance Types</option>
          {Object.entries(FRAGRANCE_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#615B53] mb-2">
          Perfume House / Brand
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full rounded-xl border border-[#DFD4BC] bg-white px-3 py-2.5 text-sm text-[#121110] focus:outline-none focus:border-[#C8A96A]"
        >
          <option value="">All Houses</option>
          {brands.map((b) => (
            <option key={b.id} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold uppercase tracking-wider text-[#615B53]">
            Max Starting Price
          </span>
          <span className="font-bold text-[#0A0A0A]">{formatPKR(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={2500}
          max={30000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#C8A96A] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#8A8276] mt-1">
          <span>Rs. 2,500</span>
          <span>Rs. 30,000</span>
        </div>
      </div>

      {/* Availability */}
      <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="w-4 h-4 accent-[#0A0A0A] rounded"
        />
        <span className="text-sm font-medium text-[#121110]">
          In Stock Only
        </span>
      </label>
    </div>
  );

  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      {/* Page Banner */}
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-16 border-b border-[#C8A96A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            {eyebrow}
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-6xl font-semibold text-white mt-2">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-[#C7BFAF] mt-3 max-w-2xl leading-relaxed">
            {description}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Top Search & Sort Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8 bg-white p-4 rounded-2xl border border-[#E6DEC8] shadow-xs">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A88642] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by perfume name, brand, or scent notes (e.g. oud, saffron, rose)..."
              className="w-full rounded-xl bg-[#F8F5EE] border border-[#E2D8C5] pl-11 pr-4 py-2.5 text-sm text-[#121110] placeholder:text-[#8A8276] focus:outline-none focus:border-[#C8A96A]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0A0A0A] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#615B53] hidden sm:inline">
                Sort by:
              </span>
              <select
                aria-label="Sort perfumes"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-[#E2D8C5] bg-[#F8F5EE] px-3.5 py-2.5 text-xs font-semibold text-[#0A0A0A] focus:outline-none focus:border-[#C8A96A]"
              >
                <option value="popular">Popularity</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 rounded-3xl bg-[#F2ECE1] border border-[#E6DEC8] p-6">
              {FilterPanel}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="flex items-center justify-between mb-6 text-xs text-[#615B53]">
              <span>
                Showing <strong className="text-[#0A0A0A]">{filtered.length}</strong>{" "}
                {filtered.length === 1 ? "fragrance" : "fragrances"}
              </span>
              {(selectedCategory || selectedType || selectedBrand || search) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[#A88642] font-semibold hover:underline cursor-pointer"
                >
                  Clear active filters
                </button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#E6DEC8] p-12 text-center">
                <h3 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
                  No Fragrances Match Your Filters
                </h3>
                <p className="text-sm text-[#615B53] mt-2 max-w-md mx-auto">
                  Try widening your price range or clearing your category and
                  note filters to explore our full vault.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-7 py-3 text-xs font-semibold uppercase tracking-widest hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
                >
                  Show All Perfumes
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((product, idx) => (
                  <ProductCard key={product.id} product={product} index={idx} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs lg:hidden flex justify-end">
          <div className="w-full max-w-xs bg-[#F8F5EE] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E6DEC8]">
              <span className="font-serif-luxury text-2xl font-semibold">
                Filters
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-2 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-8 w-full rounded-full bg-[#0A0A0A] text-white py-3 text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              View {filtered.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
