"use client";

import { useState, useEffect } from "react";
import { Sparkles, X } from "lucide-react";

const ANNOUNCEMENTS = [
  "Complimentary Nationwide Delivery on Orders Above Rs. 8,000",
  "Private Atelier Privilege: Use Code AURELIA15 for 15% Off (Orders Rs. 6,000+)",
  "Instant WhatsApp Fragrance Concierge & Checkout: +92 347 1905507",
];

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  if (dismissed) return null;

  return (
    <div className="relative bg-[#0A0A0A] text-[#F8F5EE] border-b border-[#C8A96A]/25 px-4 py-2 text-xs tracking-wide">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 pr-6 text-center">
        <Sparkles className="w-3.5 h-3.5 text-[#C8A96A] shrink-0" />
        <p className="font-medium text-[#EFE7D6] transition-opacity duration-300">
          {ANNOUNCEMENTS[index]}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C8A96A]/70 hover:text-[#C8A96A] transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
