"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, Mail, ArrowRight, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F8F5EE] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-[#141414] border border-[#C8A96A]/35 p-8 sm:p-10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#C8A96A]/15 border border-[#C8A96A]/40 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6 text-[#C8A96A]" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.35em] text-[#C8A96A] font-semibold">
            Maison Aurelia
          </p>
          <h1 className="font-serif-luxury text-3xl font-semibold text-white mt-1">
            Atelier Admin Portal
          </h1>
          <p className="text-xs text-[#9C9488] mt-1.5">
            Authorized store directors only.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl bg-rose-950/70 border border-rose-500/40 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#C7BFAF] mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#C8A96A] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@maisonaurelia.pk"
                className="w-full rounded-xl bg-[#0A0A0A] border border-[#C8A96A]/30 pl-11 pr-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#C8A96A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#C7BFAF] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C8A96A] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl bg-[#0A0A0A] border border-[#C8A96A]/30 pl-11 pr-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#C8A96A]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#C8A96A] text-[#0A0A0A] py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5CF9F] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? "Authenticating..." : "Sign In to Dashboard"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#C7BFAF] hover:text-[#C8A96A]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
