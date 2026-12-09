import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ShieldCheck, Droplets, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Maison Aurelia",
  description:
    "Discover the story, craftsmanship, and botanical sourcing behind Maison Aurelia Haute Parfumerie.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-20 border-b border-[#C8A96A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            Our Heritage
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-6xl font-semibold text-white mt-2 max-w-3xl leading-tight">
            Crafted for Those Who Remember a Room by Its Scent
          </h1>
          <p className="text-base text-[#C7BFAF] mt-5 max-w-2xl leading-relaxed">
            Maison Aurelia bridges classic French perfume architecture with the
            richness of Arabian agarwood, crimson saffron, and pure alcohol-free
            attars.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-[#E6DEC8] shadow-md">
            <Image
              src="/images/atelier-craft.jpg"
              alt="Maison Aurelia Perfumery Bench"
              fill
              className="object-cover"
            />
          </div>
          <div className="space-y-5">
            <h2 className="font-serif-luxury text-4xl font-semibold text-[#0A0A0A]">
              Slow Maceration. Honest Ingredients.
            </h2>
            <p className="text-sm sm:text-base text-[#4B463F] leading-relaxed">
              Every composition in our archive is produced in controlled small
              batches and macerated patiently before bottling. Rather than
              diluting oils for mass volume, our house focuses on 20% to 38%
              aromatic concentrations designed to perform gracefully in both
              warm climates and evening air.
            </p>
            <p className="text-sm sm:text-base text-[#4B463F] leading-relaxed">
              We stand for complete transparency: each bottle carries our own
              curated house formulations and partner blends from Grasse, Milan,
              Riyadh, and Dubai—never making misleading claims about third-party
              designer labels.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4">
                <Droplets className="w-5 h-5 text-[#A88642] mb-2" />
                <p className="font-semibold text-sm">Extrait Purity</p>
                <p className="text-xs text-[#615B53] mt-1">
                  High-oil concentrations up to 38% for 12–16h wear.
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4">
                <ShieldCheck className="w-5 h-5 text-[#A88642] mb-2" />
                <p className="font-semibold text-sm">IFRA Standards</p>
                <p className="text-xs text-[#615B53] mt-1">
                  Skin-safe cosmetic grade carrier oils &amp; botanicals.
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4">
                <Sparkles className="w-5 h-5 text-[#A88642] mb-2" />
                <p className="font-semibold text-sm">Velvet Packaging</p>
                <p className="text-xs text-[#615B53] mt-1">
                  Weighted glass flacons ready for milestone gifting.
                </p>
              </div>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors mt-4"
            >
              Explore Our Fragrances
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
