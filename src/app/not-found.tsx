import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bg-[#0A0A0A] text-[#F8F5EE] min-h-[75vh] flex items-center justify-center px-4 py-20">
      <div className="max-w-lg text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A96A]/40 bg-[#141414] px-4 py-1.5 text-xs uppercase tracking-[0.28em] text-[#C8A96A]">
          <Sparkles className="w-3.5 h-3.5" />
          404 • Scent Not Found
        </div>
        <h1 className="font-serif-luxury text-5xl sm:text-6xl font-semibold text-white">
          This Essence Has Evaporated
        </h1>
        <p className="text-sm sm:text-base text-[#C7BFAF] leading-relaxed">
          The page or fragrance edition you are looking for may have moved or
          sold out. Return to our main vault to discover your next signature.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#C8A96A] text-[#0A0A0A] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5CF9F] transition-colors"
          >
            Return Home
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-[#C8A96A]/50 text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#0A0A0A] transition-colors"
          >
            Browse Perfumes
          </Link>
        </div>
      </div>
    </div>
  );
}
