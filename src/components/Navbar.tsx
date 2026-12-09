"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { usePreferenceStore } from "@/store/usePreferenceStore";
import { useHydrated } from "@/hooks/useHydrated";
import type { SerializedProduct } from "@/lib/catalog";
import { formatPKR } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/mens-collection", label: "Men's" },
  { href: "/womens-collection", label: "Women's" },
  { href: "/unisex-collection", label: "Unisex" },
  { href: "/luxury-collection", label: "Luxury" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { items, openDrawer } = useCartStore();
  const { wishlistIds } = usePreferenceStore();

  const mounted = useHydrated();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SerializedProduct[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }
    const timer = setTimeout(() => {
      setSearching(true);
      fetch(`/api/products?q=${encodeURIComponent(trimmed)}`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data.products)) {
            setResults(data.products.slice(0, 6));
          }
        })
        .finally(() => setSearching(false));
    }, 220);

    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const visibleResults = query.trim() ? results : [];

  const cartCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const wishlistCount = mounted ? wishlistIds.length : 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? "bg-[#0A0A0A]/92 backdrop-blur-md border-[#C8A96A]/30 shadow-lg"
            : "bg-[#0A0A0A] border-[#C8A96A]/20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 text-[#F8F5EE] hover:text-[#C8A96A] transition-colors cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex flex-col items-start group">
            <span className="font-serif-luxury text-2xl sm:text-3xl font-semibold tracking-[0.14em] text-[#F8F5EE] group-hover:text-[#C8A96A] transition-colors">
              MAISON AURELIA
            </span>
            <span className="text-[9px] uppercase tracking-[0.38em] text-[#C8A96A] -mt-0.5">
              Haute Parfumerie
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs uppercase tracking-[0.18em] font-medium transition-colors relative py-1 ${
                    active
                      ? "text-[#C8A96A]"
                      : "text-[#EAE2D3] hover:text-[#C8A96A]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C8A96A]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search perfumes"
              className="p-2.5 rounded-full text-[#EAE2D3] hover:text-[#C8A96A] hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2.5 rounded-full text-[#EAE2D3] hover:text-[#C8A96A] hover:bg-white/5 transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#C8A96A] text-[#0A0A0A] text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-2 rounded-full border border-[#C8A96A]/45 bg-[#141414] px-3.5 py-2 text-[#F8F5EE] hover:border-[#C8A96A] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider">
                Bag
              </span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[#C8A96A] text-[#0A0A0A] text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Live Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl bg-[#F8F5EE] text-[#121110] border border-[#C8A96A]/40 shadow-2xl overflow-hidden"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-3 px-5 py-4 bg-[#0A0A0A] text-[#F8F5EE] border-b border-[#C8A96A]/25"
              >
                <Search className="w-5 h-5 text-[#C8A96A] shrink-0" />
                <input
                  autoFocus
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by perfume name, brand, oud, rose, citrus..."
                  className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder:text-neutral-400 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-xs text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 rounded-full hover:bg-white/10 text-neutral-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>

              <div className="p-5 max-h-[65vh] overflow-y-auto">
                {!query.trim() ? (
                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#615B53] font-semibold">
                      Popular Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Oud",
                        "Aurelia",
                        "Velvet Rose",
                        "Attar",
                        "Saffron",
                        "Bergamot",
                        "Gift Set",
                      ].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="rounded-full bg-[#EFE7D6] hover:bg-[#C8A96A] hover:text-[#0A0A0A] px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : searching ? (
                  <p className="text-sm text-[#615B53] py-6 text-center">
                    Searching atelier vault...
                  </p>
                ) : visibleResults.length === 0 ? (
                  <p className="text-sm text-[#615B53] py-6 text-center">
                    No fragrances matched &ldquo;{query}&rdquo;. Try searching
                    for Oud, Rose, Cedar, or Attar.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {visibleResults.map((p) => (
                      <Link
                        key={p.id}
                        href={`/perfume/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-4 p-2.5 rounded-2xl hover:bg-white border border-transparent hover:border-[#E6DEC8] transition-all"
                      >
                        <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-[#F2ECE1] shrink-0">
                          <Image
                            src={p.images[0]}
                            alt={p.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] uppercase tracking-wider text-[#A88642] font-semibold">
                            {p.brand.name}
                          </p>
                          <p className="font-serif-luxury text-lg font-semibold text-[#0A0A0A] truncate">
                            {p.name}
                          </p>
                          <p className="text-xs text-[#615B53] truncate">
                            {p.fragranceFamily} • {p.concentration}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#0A0A0A] shrink-0">
                          From {formatPKR(p.minPrice)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full mt-2 flex items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] py-2.5 text-xs font-semibold uppercase tracking-widest hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
                    >
                      View All Results for &ldquo;{query}&rdquo;
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-80 bg-[#0A0A0A] text-[#F8F5EE] border-r border-[#C8A96A]/25 flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#C8A96A]/20">
                <div>
                  <p className="font-serif-luxury text-2xl font-semibold tracking-wider">
                    MAISON AURELIA
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8A96A]">
                    Haute Parfumerie
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-neutral-300 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-6 py-6 space-y-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block py-3 px-4 rounded-xl text-sm uppercase tracking-[0.18em] font-medium transition-colors ${
                      pathname === link.href
                        ? "bg-[#C8A96A]/15 text-[#C8A96A]"
                        : "text-[#EAE2D3] hover:bg-white/5"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-4 mt-4 border-t border-white/10 space-y-2">
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 px-4 text-sm text-[#D6CEC0] hover:text-[#C8A96A]"
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                  <Link
                    href="/faqs"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 px-4 text-sm text-[#D6CEC0] hover:text-[#C8A96A]"
                  >
                    FAQs & Delivery
                  </Link>
                </div>
              </nav>
              <div className="p-6 border-t border-[#C8A96A]/20 text-xs text-[#C8A96A] flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>WhatsApp Concierge: +92 347 1905507</span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
