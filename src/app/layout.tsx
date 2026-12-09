import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./globals.css";
import { StoreShell } from "@/components/StoreShell";

export const metadata: Metadata = {
  title: {
    default: "Maison Aurelia | Haute Parfumerie & Luxury Fragrances",
    template: "%s | Maison Aurelia",
  },
  description:
    "Discover your signature scent with Maison Aurelia. Luxury Eau de Parfum, aged Arabian Oud, pure Attar oils, and curated gift coffrets delivered nationwide.",
  keywords: [
    "luxury perfume",
    "oud perfume",
    "arabian fragrances",
    "attar oil",
    "signature scent",
    "Maison Aurelia",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F8F5EE] text-[#121110]">
        <StoreShell>{children}</StoreShell>
      </body>
    </html>
  );
}
