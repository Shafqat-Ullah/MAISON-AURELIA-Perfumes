import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Maison Aurelia collects, uses, and protects your order information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-16 border-b border-[#C8A96A]/25">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            Legal Notice
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
            Privacy Policy
          </h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6 text-sm sm:text-base text-[#3D3832] leading-relaxed">
        <p>
          Maison Aurelia respects your privacy and handles your personal data
          strictly for fulfilling fragrance orders, answering concierge
          inquiries, and improving your shopping experience.
        </p>
        <h2 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
          1. Information We Collect
        </h2>
        <p>
          When you place an order via our WhatsApp checkout flow, we store your
          name, phone number, delivery address, city, and selected perfume items
          in our order database so our fulfillment team can track and confirm
          dispatch.
        </p>
        <h2 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
          2. Local Browser Storage
        </h2>
        <p>
          Your shopping bag, wishlist, product comparison selection, and
          recently viewed perfumes are saved locally in your browser so your
          selections remain intact after refreshing the page.
        </p>
        <h2 className="font-serif-luxury text-2xl font-semibold text-[#0A0A0A]">
          3. Data Protection &amp; Contact
        </h2>
        <p>
          We never sell or rent customer contact details to third parties. For
          any privacy or data removal request, please reach our concierge via
          WhatsApp at +92 347 1905507 or email concierge@maisonaurelia.pk.
        </p>
      </div>
    </div>
  );
}
