import Link from "next/link";
import { Phone, Mail, MapPin, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0A0A0A] text-[#EAE2D3] border-t border-[#C8A96A]/25 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div>
              <h3 className="font-serif-luxury text-3xl font-semibold tracking-[0.14em] text-white">
                MAISON AURELIA
              </h3>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#C8A96A]">
                Haute Parfumerie
              </p>
            </div>
            <p className="text-sm text-[#B8B0A4] leading-relaxed">
              An international luxury fragrance house uniting Grasse botanical
              extraction with aged Arabian oud and pure concentrated attars.
            </p>
            <div className="space-y-2 pt-2 text-xs text-[#D6CEC0]">
              <a
                href="https://wa.me/923471905507"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[#C8A96A] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C8A96A]" />
                <span>WhatsApp Orders: +92 347 1905507</span>
              </a>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C8A96A]" />
                <span>concierge@maisonaurelia.pk</span>
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8A96A]" />
                <span>Flagship Atelier, Gulberg III, Lahore</span>
              </p>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C8A96A] mb-5">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C7BFAF]">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Perfumes
                </Link>
              </li>
              <li>
                <Link
                  href="/mens-collection"
                  className="hover:text-white transition-colors"
                >
                  Men&apos;s Perfumes
                </Link>
              </li>
              <li>
                <Link
                  href="/womens-collection"
                  className="hover:text-white transition-colors"
                >
                  Women&apos;s Perfumes
                </Link>
              </li>
              <li>
                <Link
                  href="/unisex-collection"
                  className="hover:text-white transition-colors"
                >
                  Unisex Perfumes
                </Link>
              </li>
              <li>
                <Link
                  href="/luxury-collection"
                  className="hover:text-white transition-colors"
                >
                  Luxury Extraits
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=oud-perfumes"
                  className="hover:text-white transition-colors"
                >
                  Oud &amp; Arabian Blends
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=attar-concentrated"
                  className="hover:text-white transition-colors"
                >
                  Attar &amp; Concentrated Oils
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=premium-gift-sets"
                  className="hover:text-white transition-colors"
                >
                  Premium Gift Sets
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C8A96A] mb-5">
              Client Concierge
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C7BFAF]">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Maison Aurelia
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-white transition-colors">
                  FAQs &amp; Shipping
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="hover:text-white transition-colors"
                >
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Checkout
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Portal */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C8A96A] mb-5">
              Legal &amp; Atelier
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C7BFAF]">
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/return-policy"
                  className="hover:text-white transition-colors"
                >
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[#C8A96A] hover:text-[#E5CF9F] transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </Link>
              </li>
            </ul>
            <div className="mt-6 p-4 rounded-2xl bg-[#141414] border border-[#C8A96A]/20">
              <p className="text-xs font-semibold text-white">
                Direct WhatsApp Ordering
              </p>
              <p className="text-xs text-[#B8B0A4] mt-1 leading-relaxed">
                Every order is personally confirmed on WhatsApp (+92 347
                1905507) before dispatch for complete peace of mind.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C9488]">
          <p>
            © {new Date().getFullYear()} Maison Aurelia Haute Parfumerie. All
            rights reserved.
          </p>
          <p>
            Crafted with Extrait Precision • Nationwide Delivery Rs. 200 (Free
            over Rs. 8,000)
          </p>
        </div>
      </div>
    </footer>
  );
}
