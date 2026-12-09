import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description:
    "Hassle-free 7-day unopened return and damaged transit replacement policy at Maison Aurelia.",
};

export default function ReturnPolicyPage() {
  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-16 border-b border-[#C8A96A]/25">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            Client Guarantee
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
            Return &amp; Refund Policy
          </h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-sm sm:text-base text-[#3D3832] leading-relaxed">
        <p>
          Every Maison Aurelia bottle is inspected, sealed, and cushioned before
          leaving our atelier. If something arrives damaged or does not match
          what you ordered, we make it right immediately.
        </p>
        <h2 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
          1. 7-Day Return Window
        </h2>
        <p>
          Unopened fragrances with intact cellophane seals and original
          packaging may be returned or exchanged within 7 days of delivery.
        </p>
        <h2 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
          2. Transit Damage Replacement
        </h2>
        <p>
          If a glass flacon arrives cracked or leaking, share a quick photo
          with our WhatsApp concierge (+92 347 1905507) within 48 hours of
          receipt and we will dispatch a complimentary replacement.
        </p>
        <h2 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
          3. Refund Processing
        </h2>
        <p>
          Approved refunds are processed via bank transfer, JazzCash, or
          EasyPaisa within 3–5 working days after parcel inspection.
        </p>
      </div>
    </div>
  );
}
