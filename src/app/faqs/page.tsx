"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How does WhatsApp ordering work?",
    a: "Simply add your desired perfumes and bottle sizes to your Shopping Bag, fill in your delivery details on the Checkout page, and click 'Place Order on WhatsApp'. Your complete itemized order is formatted automatically and opens WhatsApp (+92 347 1905507) so you can tap Send and confirm directly with our team.",
  },
  {
    q: "What are the delivery charges and timelines?",
    a: "Standard nationwide delivery across Pakistan is a flat Rs. 200, and complimentary (free) on orders of Rs. 8,000 or more. Major cities typically receive parcels within 2–3 working days.",
  },
  {
    q: "How long do Maison Aurelia Extraits and Attars last?",
    a: "Our Extrait de Parfum line contains 25%–35% aromatic oil concentration, delivering 10 to 16+ hours on skin and even longer on fabrics. Our alcohol-free concentrated Attar oils last 14–18+ hours.",
  },
  {
    q: "What bottle sizes are available?",
    a: "Depending on the fragrance, we offer 30ml travel sprays, 50ml, 75ml, 100ml signature bottles, 200ml collector decanters, 12ml/30ml pure attar oils, and velvet gift coffrets.",
  },
  {
    q: "Can I use promo codes with my WhatsApp order?",
    a: "Yes! Active codes such as AURELIA15 (15% off orders Rs. 6,000+) or ROYAL1000 (Rs. 1,000 off orders Rs. 10,000+) can be applied on the Checkout page before generating your WhatsApp order message.",
  },
];

export default function FaqsPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-16 border-b border-[#C8A96A]/25">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            Client Assistance
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
            Frequently Asked Questions
          </h1>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-4">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={item.q}
              className="rounded-2xl bg-white border border-[#E6DEC8] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
              >
                <span className="font-serif-luxury text-xl sm:text-2xl font-semibold text-[#0A0A0A]">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-[#A88642] shrink-0 transition-transform ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
              {open && (
                <div className="px-6 pb-6 text-sm text-[#4B463F] leading-relaxed border-t border-[#F2ECE1] pt-4">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
