"use client";

import { useState } from "react";
import { Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import { usePreferenceStore } from "@/store/usePreferenceStore";

export function NewsletterSection() {
  const { pushToast } = usePreferenceStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Subscription Notice",
          description: data.error || "Please enter a valid email.",
          variant: "error",
        });
      } else {
        setSubscribed(true);
        setEmail("");
        pushToast({
          title: "Welcome to Maison Aurelia",
          description: "You are now on our Private Atelier release list.",
          variant: "success",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-[#0A0A0A] text-[#F8F5EE] py-20 border-t border-[#C8A96A]/20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A96A]/40 bg-[#141414] px-4 py-1.5 text-[11px] uppercase tracking-[0.25em] text-[#C8A96A] mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          Private Atelier List
        </div>
        <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white">
          Receive Early Access to Limited Extraits
        </h2>
        <p className="text-sm sm:text-base text-[#C7BFAF] mt-4 max-w-2xl mx-auto leading-relaxed">
          Join our fragrance circle for seasonal oud harvests, limited gift
          coffret drops, and private member-only privileges.
        </p>

        {subscribed ? (
          <div className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-[#141414] border border-[#C8A96A]/50 px-6 py-3.5 text-sm text-[#E5CF9F]">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>You are subscribed to the Maison Aurelia Private List.</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-xl mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address..."
              aria-label="Email address for newsletter"
              className="flex-1 rounded-full bg-[#141414] border border-[#C8A96A]/35 px-6 py-4 text-sm text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#C8A96A]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C8A96A] text-[#0A0A0A] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] hover:bg-[#E5CF9F] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {loading ? "Joining..." : "Subscribe"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
