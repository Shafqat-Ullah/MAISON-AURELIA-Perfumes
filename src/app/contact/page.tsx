"use client";

import { useState } from "react";
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2 } from "lucide-react";
import { usePreferenceStore } from "@/store/usePreferenceStore";

export default function ContactPage() {
  const { pushToast } = usePreferenceStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Form Error",
          description: data.error || "Please complete all required fields.",
          variant: "error",
        });
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
        pushToast({
          title: "Inquiry Received",
          description: "Our fragrance concierge will reach out shortly.",
          variant: "success",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F8F5EE] min-h-screen">
      <section className="bg-[#0A0A0A] text-[#F8F5EE] py-16 border-b border-[#C8A96A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A] font-semibold">
            Private Concierge
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white mt-2">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-[#C7BFAF] mt-2 max-w-2xl">
            Need scent pairing advice, bulk wedding gift coffrets, or order
            assistance? Reach our atelier directly.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-[#0A0A0A] text-[#F8F5EE] p-8 border border-[#C8A96A]/35 space-y-6">
            <h2 className="font-serif-luxury text-3xl font-semibold text-white">
              Direct Concierge Desk
            </h2>
            <div className="space-y-4 text-sm text-[#D6CEC0]">
              <a
                href="https://wa.me/923471905507"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 hover:text-[#C8A96A] transition-colors"
              >
                <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">WhatsApp Orders &amp; Advice</p>
                  <p>+92 347 1905507 (03471905507)</p>
                </div>
              </a>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C8A96A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Client Helpline</p>
                  <p>Mon – Sat, 10:00 AM – 10:00 PM PKT</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#C8A96A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Email</p>
                  <p>concierge@maisonaurelia.pk</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C8A96A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Flagship Atelier</p>
                  <p>MM Alam Road, Gulberg III, Lahore, Pakistan</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div className="rounded-3xl bg-white border border-[#E6DEC8] p-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
                Message Received
              </h2>
              <p className="text-sm text-[#615B53] max-w-md mx-auto">
                Thank you for reaching out to Maison Aurelia. A fragrance
                specialist will reply to your email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="rounded-full bg-[#0A0A0A] text-white px-6 py-3 text-xs font-semibold uppercase tracking-widest cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl bg-white border border-[#E6DEC8] p-8 space-y-5 shadow-xs"
            >
              <h2 className="font-serif-luxury text-3xl font-semibold text-[#0A0A0A]">
                Send an Inquiry
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp (Optional)"
                  className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                />
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject *"
                  className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
                />
              </div>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what fragrance notes you love or how we can help... *"
                className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-3 text-sm focus:outline-none focus:border-[#C8A96A]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
