import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  PrismaClient,
  Gender,
  FragranceType,
  DiscountType,
  OrderStatus,
} from "../src/generated/prisma/client";

function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@127.0.0.1:5432/postgres?sslmode=disable",
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  {
    name: "Men's Perfumes",
    slug: "mens-perfumes",
    description: "Commanding woods, crisp aromatics, and smoked amber signatures crafted for modern distinction.",
    imageUrl: "/images/perfumes/obsidian-cedar.jpg",
    displayOrder: 1,
    isFeatured: true,
  },
  {
    name: "Women's Perfumes",
    slug: "womens-perfumes",
    description: "Luminous florals, velvety vanillas, and radiant musks that linger like fine silk.",
    imageUrl: "/images/perfumes/velvet-rose.jpg",
    displayOrder: 2,
    isFeatured: true,
  },
  {
    name: "Unisex Perfumes",
    slug: "unisex-perfumes",
    description: "Boundary-free haute parfumerie compositions balanced across skin chemistry and season.",
    imageUrl: "/images/perfumes/aurelia-signature.jpg",
    displayOrder: 3,
    isFeatured: true,
  },
  {
    name: "Luxury Perfumes",
    slug: "luxury-perfumes",
    description: "High-concentration Extrait de Parfum creations aged with rare botanicals and noble resins.",
    imageUrl: "/images/perfumes/santal-blanc.jpg",
    displayOrder: 4,
    isFeatured: true,
  },
  {
    name: "Designer Perfumes",
    slug: "designer-perfumes",
    description: "Contemporary house signatures tailored for effortless daily elegance and evening poise.",
    imageUrl: "/images/perfumes/bergamot-azure.jpg",
    displayOrder: 5,
    isFeatured: false,
  },
  {
    name: "Arabian Perfumes",
    slug: "arabian-perfumes",
    description: "Opulent Middle Eastern blends of saffron, Taif rose, frankincense, and warm golden amber.",
    imageUrl: "/images/perfumes/arabian-saffron.jpg",
    displayOrder: 6,
    isFeatured: true,
  },
  {
    name: "Oud Perfumes",
    slug: "oud-perfumes",
    description: "Resinous Cambodian and Assam agarwood accords layered with spice, leather, and smoke.",
    imageUrl: "/images/perfumes/oud-al-mamlaka.jpg",
    displayOrder: 7,
    isFeatured: true,
  },
  {
    name: "Attar & Concentrated Perfumes",
    slug: "attar-concentrated",
    description: "Alcohol-free pure perfume oils distilled in small batches for intimate, enduring sillage.",
    imageUrl: "/images/perfumes/attar-royal-amber.jpg",
    displayOrder: 8,
    isFeatured: true,
  },
  {
    name: "Floral Fragrances",
    slug: "floral-fragrances",
    description: "Dewy Damascus rose, Sambac jasmine, and white peony petals captured at first bloom.",
    imageUrl: "/images/perfumes/velvet-rose.jpg",
    displayOrder: 9,
    isFeatured: false,
  },
  {
    name: "Woody Fragrances",
    slug: "woody-fragrances",
    description: "Atlas cedar, smoky vetiver, and creamy Mysore sandalwood grounded in earthy warmth.",
    imageUrl: "/images/perfumes/obsidian-cedar.jpg",
    displayOrder: 10,
    isFeatured: false,
  },
  {
    name: "Fresh & Citrus Fragrances",
    slug: "fresh-citrus",
    description: "Sun-drenched Calabrian bergamot, neroli blossom, and coastal mineral clarity.",
    imageUrl: "/images/perfumes/bergamot-azure.jpg",
    displayOrder: 11,
    isFeatured: false,
  },
  {
    name: "Sweet & Vanilla Fragrances",
    slug: "sweet-vanilla",
    description: "Whipped Madagascar vanilla, caramelized benzoin, and spiced praline indulgence.",
    imageUrl: "/images/perfumes/aurelia-signature.jpg",
    displayOrder: 12,
    isFeatured: false,
  },
  {
    name: "Long-Lasting Perfumes",
    slug: "long-lasting",
    description: "25%–38% extrait oil concentrations engineered to project gracefully for 12+ hours.",
    imageUrl: "/images/perfumes/oud-al-mamlaka.jpg",
    displayOrder: 13,
    isFeatured: false,
  },
  {
    name: "Affordable Perfumes",
    slug: "affordable-perfumes",
    description: "Accessible signature blends crafted with refined ingredients at everyday value.",
    imageUrl: "/images/perfumes/bergamot-azure.jpg",
    displayOrder: 14,
    isFeatured: true,
  },
  {
    name: "Premium Gift Sets",
    slug: "premium-gift-sets",
    description: "Velvet-lined presentation coffrets curated for weddings, Eid, and milestone gifting.",
    imageUrl: "/images/perfumes/gift-set-imperial.jpg",
    displayOrder: 15,
    isFeatured: true,
  },
];

const BRANDS = [
  {
    name: "Maison Aurelia",
    slug: "maison-aurelia",
    country: "France & UAE",
    description: "Our flagship house blending Grasse haute parfumerie precision with warm Eastern resins.",
    isFeatured: true,
  },
  {
    name: "Oud Al-Mamlaka",
    slug: "oud-al-mamlaka",
    country: "Saudi Arabia",
    description: "Master blenders of aged agarwood, crimson saffron, and ceremonial incense.",
    isFeatured: true,
  },
  {
    name: "Atelier Botanique",
    slug: "atelier-botanique",
    country: "Italy",
    description: "Crisp Mediterranean citruses, cold-pressed woods, and architectural skin scents.",
    isFeatured: true,
  },
  {
    name: "Velvet & Musk",
    slug: "velvet-and-musk",
    country: "France",
    description: "Sensual modern florals, whipped vanilla elixirs, and cashmere-soft musks.",
    isFeatured: true,
  },
  {
    name: "Noor Al-Haramain",
    slug: "noor-al-haramain",
    country: "UAE",
    description: "Pure concentrated attars and accessible daily signatures crafted for warm climates.",
    isFeatured: true,
  },
];

interface SeedProduct {
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  brandSlug: string;
  categorySlugs: string[];
  gender: Gender;
  fragranceType: FragranceType;
  fragranceFamily: string;
  concentration: string;
  longevity: string;
  sillage: string;
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  images: string[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isLuxury: boolean;
  isAffordable: boolean;
  isLongLasting: boolean;
  popularityScore: number;
  variants: Array<{
    sizeLabel: string;
    sizeMl: number;
    price: number;
    compareAtPrice?: number;
    stock: number;
    sku: string;
  }>;
}

const PRODUCTS: SeedProduct[] = [
  {
    name: "Aurelia Or Imperial",
    slug: "aurelia-or-imperial",
    subtitle: "Extrait de Parfum — Saffron, Rose & Liquid Amber",
    description:
      "The crowning jewel of Maison Aurelia. Aurelia Or Imperial opens with radiant saffron threads and sun-warmed Calabrian bergamot before unfolding into a heart of hand-harvested Damask rose. Anchored by aged ambergris and creamy sandalwood, it leaves an unmistakable golden trail from dusk till dawn.",
    brandSlug: "maison-aurelia",
    categorySlugs: ["unisex-perfumes", "luxury-perfumes", "long-lasting", "arabian-perfumes"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.LUXURY,
    fragranceFamily: "Amber Floral Woody",
    concentration: "Extrait de Parfum (32%)",
    longevity: "14–16 Hours",
    sillage: "Radiant & Memorable",
    topNotes: ["Red Saffron", "Calabrian Bergamot", "Pink Peppercorn"],
    heartNotes: ["Damask Rose", "Roasted Praline", "Orris Butter"],
    baseNotes: ["Golden Ambergris", "Mysore Sandalwood", "White Musk"],
    images: [
      "/images/perfumes/aurelia-signature.jpg",
      "/images/atelier-craft.jpg",
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 99,
    variants: [
      { sizeLabel: "30ml", sizeMl: 30, price: 6800, compareAtPrice: 7900, stock: 24, sku: "MA-ORI-30" },
      { sizeLabel: "50ml", sizeMl: 50, price: 9800, compareAtPrice: 11500, stock: 30, sku: "MA-ORI-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 15500, compareAtPrice: 18500, stock: 18, sku: "MA-ORI-100" },
      { sizeLabel: "200ml", sizeMl: 200, price: 26500, compareAtPrice: 31000, stock: 7, sku: "MA-ORI-200" },
    ],
  },
  {
    name: "Oud Al-Mamlaka Reserve",
    slug: "oud-al-mamlaka-reserve",
    subtitle: "Aged Cambodian Agarwood & Smoked Leather",
    description:
      "Matured in dark oak casks, Oud Al-Mamlaka Reserve pairs rare smoky Cambodian oud with black cardamom, incense tears, and supple saddle leather. Deep, aristocratic, and magnetic—crafted for formal evenings and unforgettable entrances.",
    brandSlug: "oud-al-mamlaka",
    categorySlugs: ["oud-perfumes", "arabian-perfumes", "luxury-perfumes", "unisex-perfumes", "long-lasting"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.OUD,
    fragranceFamily: "Resinous Smoked Oud",
    concentration: "Extrait de Parfum (35%)",
    longevity: "16+ Hours",
    sillage: "Commanding Projection",
    topNotes: ["Black Cardamom", "Nutmeg", "Elemi Resin"],
    heartNotes: ["Cambodian Oud", "Olibanum Incense", "Turkish Rose"],
    baseNotes: ["Smoked Leather", "Labdanum", "Black Amber"],
    images: [
      "/images/perfumes/oud-al-mamlaka.jpg",
      "/images/atelier-craft.jpg",
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 97,
    variants: [
      { sizeLabel: "30ml", sizeMl: 30, price: 7400, stock: 19, sku: "OAM-RES-30" },
      { sizeLabel: "50ml", sizeMl: 50, price: 11200, compareAtPrice: 12900, stock: 22, sku: "OAM-RES-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 18900, compareAtPrice: 22000, stock: 14, sku: "OAM-RES-100" },
    ],
  },
  {
    name: "Velvet Rose Extrait",
    slug: "velvet-rose-extrait",
    subtitle: "Bulgarian Rose, Lychee Silk & Cashmere Musk",
    description:
      "An ode to timeless femininity. Dewy Bulgarian rose petals meet luminous lychee and pink peony over a pillowy base of warm vanilla bean and cashmere musk. Romantic, poised, and effortlessly captivating.",
    brandSlug: "velvet-and-musk",
    categorySlugs: ["womens-perfumes", "floral-fragrances", "luxury-perfumes", "long-lasting"],
    gender: Gender.WOMEN,
    fragranceType: FragranceType.FLORAL,
    fragranceFamily: "Luminous Floral Musk",
    concentration: "Extrait de Parfum (28%)",
    longevity: "10–12 Hours",
    sillage: "Silky & Enveloping",
    topNotes: ["Dewy Lychee", "Pink Pepper", "White Pear"],
    heartNotes: ["Bulgarian Rose", "Peony Blossom", "Magnolia"],
    baseNotes: ["Cashmere Musk", "Madagascar Vanilla", "White Cedar"],
    images: [
      "/images/perfumes/velvet-rose.jpg",
      "/images/perfumes/aurelia-signature.jpg",
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 95,
    variants: [
      { sizeLabel: "30ml", sizeMl: 30, price: 4800, stock: 28, sku: "VM-VRE-30" },
      { sizeLabel: "50ml", sizeMl: 50, price: 7200, compareAtPrice: 8500, stock: 34, sku: "VM-VRE-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 11800, compareAtPrice: 13500, stock: 20, sku: "VM-VRE-100" },
    ],
  },
  {
    name: "Obsidian Cedar Noir",
    slug: "obsidian-cedar-noir",
    subtitle: "Charred Atlas Cedar, Vetiver & Black Pepper",
    description:
      "Architectural, crisp, and broodingly refined. Obsidian Cedar Noir cuts through the air with crushed black pepper and cold juniper berry, settling into smoked Atlas cedarwood, Haitian vetiver, and dark tonka bean.",
    brandSlug: "maison-aurelia",
    categorySlugs: ["mens-perfumes", "woody-fragrances", "designer-perfumes", "long-lasting"],
    gender: Gender.MEN,
    fragranceType: FragranceType.WOODY,
    fragranceFamily: "Dark Aromatic Woody",
    concentration: "Eau de Parfum Intense (24%)",
    longevity: "10–12 Hours",
    sillage: "Sharp & Tailored",
    topNotes: ["Crushed Black Pepper", "Juniper Berry", "Grapefruit Zest"],
    heartNotes: ["Atlas Cedarwood", "Clary Sage", "Violet Leaf"],
    baseNotes: ["Haitian Vetiver", "Roasted Tonka", "Oakmoss"],
    images: [
      "/images/perfumes/obsidian-cedar.jpg",
      "/images/perfumes/oud-al-mamlaka.jpg",
    ],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isLuxury: false,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 94,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 5400, compareAtPrice: 6200, stock: 40, sku: "MA-OCN-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 8900, compareAtPrice: 10400, stock: 32, sku: "MA-OCN-100" },
      { sizeLabel: "200ml", sizeMl: 200, price: 14900, stock: 12, sku: "MA-OCN-200" },
    ],
  },
  {
    name: "Bergamot Azure",
    slug: "bergamot-azure",
    subtitle: "Calabrian Bergamot, Sea Salt & Sunlit Neroli",
    description:
      "A breath of coastal morning air bottled in heavy crystal. Sparkling Calabrian bergamot and crushed mandarin peel meet aromatic rosemary, sea mineral spray, and clean driftwood.",
    brandSlug: "atelier-botanique",
    categorySlugs: ["mens-perfumes", "fresh-citrus", "designer-perfumes"],
    gender: Gender.MEN,
    fragranceType: FragranceType.FRESH_CITRUS,
    fragranceFamily: "Mediterranean Citrus Marine",
    concentration: "Eau de Parfum (20%)",
    longevity: "8–10 Hours",
    sillage: "Crisp & Invigorating",
    topNotes: ["Calabrian Bergamot", "Green Mandarin", "Lemon Verbena"],
    heartNotes: ["Neroli Blossom", "Sea Salt", "Wild Rosemary"],
    baseNotes: ["White Driftwood", "Ambroxan", "Clean Musk"],
    images: ["/images/perfumes/bergamot-azure.jpg"],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    isLuxury: false,
    isAffordable: false,
    isLongLasting: false,
    popularityScore: 90,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 4600, stock: 35, sku: "AB-BAZ-50" },
      { sizeLabel: "75ml", sizeMl: 75, price: 6200, compareAtPrice: 7000, stock: 20, sku: "AB-BAZ-75" },
      { sizeLabel: "100ml", sizeMl: 100, price: 7800, compareAtPrice: 8900, stock: 26, sku: "AB-BAZ-100" },
    ],
  },
  {
    name: "Vanille Dorée Elixir",
    slug: "vanille-doree-elixir",
    subtitle: "Madagascar Vanilla Pod, Warm Benzoin & Honey",
    description:
      "Sumptuous without being cloying. Vanille Dorée Elixir wraps rich smoky Madagascar vanilla bean in golden benzoin resin, toasted almond blossom, and velvety sandalwood.",
    brandSlug: "velvet-and-musk",
    categorySlugs: ["womens-perfumes", "sweet-vanilla", "long-lasting"],
    gender: Gender.WOMEN,
    fragranceType: FragranceType.SWEET_VANILLA,
    fragranceFamily: "Warm Amber Gourmand",
    concentration: "Eau de Parfum Intense (26%)",
    longevity: "12+ Hours",
    sillage: "Warm & Addictive",
    topNotes: ["Pear Blossom", "Almond Milk", "Mandarin"],
    heartNotes: ["Madagascar Vanilla", "Orchid", "Heliotrope"],
    baseNotes: ["Siam Benzoin", "Amber Honey", "Creamy Sandalwood"],
    images: ["/images/perfumes/aurelia-signature.jpg"],
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    isLuxury: false,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 89,
    variants: [
      { sizeLabel: "30ml", sizeMl: 30, price: 4200, stock: 22, sku: "VM-VDE-30" },
      { sizeLabel: "50ml", sizeMl: 50, price: 6400, compareAtPrice: 7400, stock: 29, sku: "VM-VDE-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 9600, compareAtPrice: 11200, stock: 16, sku: "VM-VDE-100" },
    ],
  },
  {
    name: "Saffron Noir D'Arabie",
    slug: "saffron-noir-darabie",
    subtitle: "Crimson Saffron, Taif Rose & Sacred Myrrh",
    description:
      "Inspired by desert twilight. Crimson saffron and spiced plum ignite above opulent Taif rose and sacred myrrh, resting on a bed of dark patchouli and aged oud wood.",
    brandSlug: "oud-al-mamlaka",
    categorySlugs: ["arabian-perfumes", "oud-perfumes", "unisex-perfumes", "luxury-perfumes", "long-lasting"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.ARABIAN,
    fragranceFamily: "Spiced Amber Oriental",
    concentration: "Extrait de Parfum (30%)",
    longevity: "14 Hours",
    sillage: "Regal & Opulent",
    topNotes: ["Crimson Saffron", "Dark Plum", "Cinnamon Bark"],
    heartNotes: ["Taif Rose", "Sacred Myrrh", "Geranium"],
    baseNotes: ["Dark Patchouli", "Aged Oud", "Golden Labdanum"],
    images: ["/images/perfumes/arabian-saffron.jpg"],
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 92,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 8900, compareAtPrice: 10500, stock: 19, sku: "OAM-SNA-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 14800, compareAtPrice: 17500, stock: 13, sku: "OAM-SNA-100" },
    ],
  },
  {
    name: "Royal Amber Attar Oil",
    slug: "royal-amber-attar-oil",
    subtitle: "Pure Alcohol-Free Concentrated Perfume Oil",
    description:
      "Distilled in traditional copper degs using zero alcohol. A single drop of Royal Amber Attar Oil warms on the pulse points, releasing golden fossilized amber, sandalwood, and spiced honeyed rose all day.",
    brandSlug: "noor-al-haramain",
    categorySlugs: ["attar-concentrated", "arabian-perfumes", "unisex-perfumes", "long-lasting", "affordable-perfumes"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.ATTAR,
    fragranceFamily: "Pure Concentrated Oil",
    concentration: "100% Pure Perfume Oil",
    longevity: "18+ Hours",
    sillage: "Close to Radiant",
    topNotes: ["Spiced Saffron", "Wild Honey", "Cardamom"],
    heartNotes: ["Damask Rose Oil", "Golden Amber", "Cypriol"],
    baseNotes: ["Aged Sandalwood", "Soft Oud", "Warm Musk"],
    images: ["/images/perfumes/attar-royal-amber.jpg"],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isLuxury: false,
    isAffordable: true,
    isLongLasting: true,
    popularityScore: 93,
    variants: [
      { sizeLabel: "12ml Attar", sizeMl: 12, price: 2400, compareAtPrice: 2900, stock: 45, sku: "NAH-RAA-12" },
      { sizeLabel: "30ml Attar", sizeMl: 30, price: 4900, compareAtPrice: 5800, stock: 22, sku: "NAH-RAA-30" },
    ],
  },
  {
    name: "Santal Blanc Atelier",
    slug: "santal-blanc-atelier",
    subtitle: "Creamy Mysore Sandalwood, Iris & Cardamom",
    description:
      "Minimalist luxury in a frosted flacon. Santal Blanc Atelier balances cool green cardamom and powdery Florentine iris with velvety Mysore sandalwood and sunlit skin musk.",
    brandSlug: "atelier-botanique",
    categorySlugs: ["unisex-perfumes", "luxury-perfumes", "woody-fragrances"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.LUXURY,
    fragranceFamily: "Creamy Woody Musk",
    concentration: "Extrait de Parfum (27%)",
    longevity: "11–13 Hours",
    sillage: "Refined & Velvety",
    topNotes: ["Green Cardamom", "Violet Leaf", "White Tea"],
    heartNotes: ["Florentine Iris", "Papyrus", "Cedar Milk"],
    baseNotes: ["Mysore Sandalwood", "Skin Musk", "Ambrette Seed"],
    images: ["/images/perfumes/santal-blanc.jpg"],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 87,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 8400, stock: 17, sku: "AB-SBA-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 13900, compareAtPrice: 15800, stock: 12, sku: "AB-SBA-100" },
    ],
  },
  {
    name: "Imperial Discovery Coffret",
    slug: "imperial-discovery-coffret",
    subtitle: "3 × 30ml Signature Extraits + Gold Travel Atomizer",
    description:
      "Housed in a black velvet presentation box lined in champagne satin, the Imperial Discovery Coffret pairs Aurelia Or Imperial, Oud Al-Mamlaka Reserve, and Velvet Rose Extrait with a refillable brushed-gold travel spray.",
    brandSlug: "maison-aurelia",
    categorySlugs: ["premium-gift-sets", "luxury-perfumes", "unisex-perfumes"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.GIFT_SET,
    fragranceFamily: "Curated Luxury Trio",
    concentration: "Extrait de Parfum Trio",
    longevity: "12–16 Hours",
    sillage: "Versatile Signature Set",
    topNotes: ["Saffron", "Bergamot", "Lychee"],
    heartNotes: ["Damask Rose", "Cambodian Oud", "Peony"],
    baseNotes: ["Ambergris", "Smoked Leather", "Cashmere Musk"],
    images: ["/images/perfumes/gift-set-imperial.jpg"],
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 96,
    variants: [
      { sizeLabel: "3×30ml Gift Set", sizeMl: 90, price: 16500, compareAtPrice: 19800, stock: 15, sku: "MA-IDC-90" },
      { sizeLabel: "3×50ml Grand Set", sizeMl: 150, price: 24500, compareAtPrice: 28900, stock: 8, sku: "MA-IDC-150" },
    ],
  },
  {
    name: "Noir De Cologne",
    slug: "noir-de-cologne",
    subtitle: "Pink Grapefruit, Ambroxan & Smoked Patchouli",
    description:
      "Clean, magnetic, and versatile from morning boardroom to midnight dinner. Crisp pink grapefruit and Sichuan pepper glide effortlessly into mineral ambroxan and dark Indonesian patchouli.",
    brandSlug: "maison-aurelia",
    categorySlugs: ["mens-perfumes", "designer-perfumes", "fresh-citrus"],
    gender: Gender.MEN,
    fragranceType: FragranceType.DESIGNER,
    fragranceFamily: "Modern Aromatic Fougère",
    concentration: "Eau de Parfum (22%)",
    longevity: "9–11 Hours",
    sillage: "Projecting & Clean",
    topNotes: ["Pink Grapefruit", "Sichuan Pepper", "Bergamot"],
    heartNotes: ["Lavender", "Geranium", "Elemi"],
    baseNotes: ["Ambroxan", "Patchouli", "Cedarwood"],
    images: ["/images/perfumes/obsidian-cedar.jpg"],
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    isLuxury: false,
    isAffordable: false,
    isLongLasting: false,
    popularityScore: 91,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 4900, stock: 33, sku: "MA-NDC-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 7900, compareAtPrice: 9200, stock: 27, sku: "MA-NDC-100" },
      { sizeLabel: "200ml", sizeMl: 200, price: 12900, stock: 10, sku: "MA-NDC-200" },
    ],
  },
  {
    name: "Jardin De Jasmin",
    slug: "jardin-de-jasmin",
    subtitle: "Sambac Jasmine, White Tuberose & Warm Honey",
    description:
      "Moonlit white blossoms captured at peak bloom. Juicy mandarin gives way to intoxicating Sambac jasmine and creamy tuberose petals, softening into sunlit orange blossom honey.",
    brandSlug: "velvet-and-musk",
    categorySlugs: ["womens-perfumes", "floral-fragrances", "designer-perfumes"],
    gender: Gender.WOMEN,
    fragranceType: FragranceType.FLORAL,
    fragranceFamily: "White Floral Nectar",
    concentration: "Eau de Parfum (22%)",
    longevity: "9–10 Hours",
    sillage: "Graceful & Luminous",
    topNotes: ["Sweet Mandarin", "Neroli", "Pear"],
    heartNotes: ["Sambac Jasmine", "Indian Tuberose", "Ylang-Ylang"],
    baseNotes: ["Orange Blossom Honey", "White Sandalwood", "Musk"],
    images: ["/images/perfumes/velvet-rose.jpg"],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isLuxury: false,
    isAffordable: false,
    isLongLasting: false,
    popularityScore: 84,
    variants: [
      { sizeLabel: "30ml", sizeMl: 30, price: 3900, stock: 25, sku: "VM-JDJ-30" },
      { sizeLabel: "50ml", sizeMl: 50, price: 5900, compareAtPrice: 6800, stock: 28, sku: "VM-JDJ-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 8800, stock: 19, sku: "VM-JDJ-100" },
    ],
  },
  {
    name: "Misk Al-Tahara Gold",
    slug: "misk-al-tahara-gold",
    subtitle: "Silk White Musk, Lotus & Pure Honey Attar",
    description:
      "A beloved pure white musk oil elevated with delicate white lotus, creamy vanilla orchid, and warm golden honey. Alcohol-free, skin-gentle, and astonishingly long-lasting.",
    brandSlug: "noor-al-haramain",
    categorySlugs: ["attar-concentrated", "womens-perfumes", "unisex-perfumes", "affordable-perfumes", "long-lasting"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.ATTAR,
    fragranceFamily: "Pure Silk Musk Oil",
    concentration: "100% Concentrated Oil",
    longevity: "14–16 Hours",
    sillage: "Intimate & Pure",
    topNotes: ["White Lotus", "Dewy Violet"],
    heartNotes: ["Silk White Musk", "Vanilla Orchid"],
    baseNotes: ["Golden Honey", "White Sandalwood"],
    images: ["/images/perfumes/attar-royal-amber.jpg"],
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    isLuxury: false,
    isAffordable: true,
    isLongLasting: true,
    popularityScore: 88,
    variants: [
      { sizeLabel: "12ml Attar", sizeMl: 12, price: 2200, compareAtPrice: 2600, stock: 50, sku: "NAH-MAT-12" },
      { sizeLabel: "30ml Attar", sizeMl: 30, price: 4400, stock: 20, sku: "NAH-MAT-30" },
    ],
  },
  {
    name: "Citrus & Verbena Mist",
    slug: "citrus-verbena-mist",
    subtitle: "Everyday Fresh Signature — Lemon Zest & Basil",
    description:
      "Designed for bright daily wear in warm weather. Zesty Amalfi lemon, crushed garden basil, and crisp white tea offer refreshing poise at an accessible everyday price.",
    brandSlug: "noor-al-haramain",
    categorySlugs: ["fresh-citrus", "affordable-perfumes", "unisex-perfumes"],
    gender: Gender.UNISEX,
    fragranceType: FragranceType.FRESH_CITRUS,
    fragranceFamily: "Bright Citrus Herbal",
    concentration: "Eau de Parfum (18%)",
    longevity: "6–8 Hours",
    sillage: "Fresh & Airy",
    topNotes: ["Amalfi Lemon", "Crushed Verbena", "Mandarin"],
    heartNotes: ["Sweet Basil", "White Tea", "Petitgrain"],
    baseNotes: ["Cedarwood", "Clean Musk"],
    images: ["/images/perfumes/bergamot-azure.jpg"],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isLuxury: false,
    isAffordable: true,
    isLongLasting: false,
    popularityScore: 82,
    variants: [
      { sizeLabel: "30ml", sizeMl: 30, price: 2400, compareAtPrice: 2900, stock: 45, sku: "NAH-CVM-30" },
      { sizeLabel: "50ml", sizeMl: 50, price: 3200, compareAtPrice: 3800, stock: 40, sku: "NAH-CVM-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 4400, stock: 30, sku: "NAH-CVM-100" },
    ],
  },
  {
    name: "Caramel Oud Velours",
    slug: "caramel-oud-velours",
    subtitle: "Salted Caramel, Soft Oud & Roasted Praline",
    description:
      "Where Parisian patisserie meets Arabian perfumery. Warm salted caramel and toasted hazelnut melt over gentle smoky oud and dark vanilla bean for an irresistible evening signature.",
    brandSlug: "oud-al-mamlaka",
    categorySlugs: ["womens-perfumes", "sweet-vanilla", "oud-perfumes", "arabian-perfumes", "long-lasting"],
    gender: Gender.WOMEN,
    fragranceType: FragranceType.SWEET_VANILLA,
    fragranceFamily: "Gourmand Amber Oud",
    concentration: "Extrait de Parfum (29%)",
    longevity: "12–14 Hours",
    sillage: "Lush & Trail-Leaving",
    topNotes: ["Toasted Almond", "Saffron", "Caramelized Sugar"],
    heartNotes: ["Salted Praline", "Soft Agarwood", "Rose Jam"],
    baseNotes: ["Dark Vanilla", "Amber Resin", "Musk"],
    images: ["/images/perfumes/aurelia-signature.jpg"],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 86,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 7800, compareAtPrice: 9000, stock: 21, sku: "OAM-COV-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 12400, stock: 15, sku: "OAM-COV-100" },
    ],
  },
  {
    name: "Midnight Vetiver Intense",
    slug: "midnight-vetiver-intense",
    subtitle: "Accessible Signature — Earthy Vetiver & Cypress",
    description:
      "Rich, clean, and reliable every single day. Midnight Vetiver Intense combines cool cypress needles, smoky vetiver root, and dry cedar at an approachable price point without sacrificing depth.",
    brandSlug: "atelier-botanique",
    categorySlugs: ["mens-perfumes", "woody-fragrances", "affordable-perfumes"],
    gender: Gender.MEN,
    fragranceType: FragranceType.WOODY,
    fragranceFamily: "Earthy Green Woody",
    concentration: "Eau de Parfum (20%)",
    longevity: "8–10 Hours",
    sillage: "Refined & Steady",
    topNotes: ["Green Cypress", "Bergamot", "Black Pepper"],
    heartNotes: ["Haitian Vetiver", "Nutmeg", "Iris Root"],
    baseNotes: ["Dry Cedar", "Moss", "Warm Amber"],
    images: ["/images/perfumes/obsidian-cedar.jpg"],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    isLuxury: false,
    isAffordable: true,
    isLongLasting: false,
    popularityScore: 85,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 2950, compareAtPrice: 3500, stock: 38, sku: "AB-MVI-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 4500, compareAtPrice: 5200, stock: 30, sku: "AB-MVI-100" },
    ],
  },
  {
    name: "Sultan's Crown Extrait",
    slug: "sultans-crown-extrait",
    subtitle: "Royal Medjool Dates, Myrrh & Aged Oud",
    description:
      "Regal and unapologetically bold. Medjool dates and warm Ceylon cinnamon open into ceremonial myrrh, roasted coffee bean, and dark royal oud wood.",
    brandSlug: "oud-al-mamlaka",
    categorySlugs: ["mens-perfumes", "arabian-perfumes", "oud-perfumes", "luxury-perfumes", "long-lasting"],
    gender: Gender.MEN,
    fragranceType: FragranceType.OUD,
    fragranceFamily: "Spiced Royal Oud",
    concentration: "Extrait de Parfum (34%)",
    longevity: "15+ Hours",
    sillage: "Majestic Projection",
    topNotes: ["Medjool Dates", "Ceylon Cinnamon", "Cardamom"],
    heartNotes: ["Ceremonial Myrrh", "Roasted Coffee", "Incense"],
    baseNotes: ["Royal Agarwood", "Golden Amber", "Guaiac Wood"],
    images: ["/images/perfumes/arabian-saffron.jpg"],
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    isLuxury: true,
    isAffordable: false,
    isLongLasting: true,
    popularityScore: 90,
    variants: [
      { sizeLabel: "50ml", sizeMl: 50, price: 9400, stock: 16, sku: "OAM-SCE-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 15800, compareAtPrice: 18500, stock: 11, sku: "OAM-SCE-100" },
      { sizeLabel: "200ml", sizeMl: 200, price: 27900, stock: 5, sku: "OAM-SCE-200" },
    ],
  },
  {
    name: "L'Aube Rose & Peony",
    slug: "laube-rose-peony",
    subtitle: "Accessible Everyday Floral — Morning Rose & Peach",
    description:
      "Soft morning light in a bottle. White peach and crisp bergamot brighten a delicate heart of garden peony and tea rose over clean white musk. Ideal for daily office and brunch wear.",
    brandSlug: "noor-al-haramain",
    categorySlugs: ["womens-perfumes", "floral-fragrances", "designer-perfumes", "affordable-perfumes"],
    gender: Gender.WOMEN,
    fragranceType: FragranceType.DESIGNER,
    fragranceFamily: "Soft Fruity Floral",
    concentration: "Eau de Parfum (19%)",
    longevity: "7–9 Hours",
    sillage: "Delicate & Uplifting",
    topNotes: ["White Peach", "Bergamot", "Red Currant"],
    heartNotes: ["Garden Peony", "Tea Rose", "Freesia"],
    baseNotes: ["White Musk", "Soft Cedar", "Ambergris"],
    images: ["/images/perfumes/santal-blanc.jpg"],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isLuxury: false,
    isAffordable: true,
    isLongLasting: false,
    popularityScore: 83,
    variants: [
      { sizeLabel: "30ml", sizeMl: 30, price: 2500, compareAtPrice: 3000, stock: 40, sku: "NAH-LRP-30" },
      { sizeLabel: "50ml", sizeMl: 50, price: 3400, compareAtPrice: 4100, stock: 36, sku: "NAH-LRP-50" },
      { sizeLabel: "100ml", sizeMl: 100, price: 4700, stock: 28, sku: "NAH-LRP-100" },
    ],
  },
];

async function main() {
  console.log("Seeding Maison Aurelia database...");

  // 1. Admin User
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@maisonaurelia.pk";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "AureliaAdmin#2026";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash, name: "Maison Aurelia Director" },
    create: {
      email: adminEmail,
      name: "Maison Aurelia Director",
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  // 2. Categories
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  // 3. Brands
  const brandMap = new Map<string, string>();
  for (const b of BRANDS) {
    const saved = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    });
    brandMap.set(b.slug, saved.id);
  }

  // 4. Products & Variants
  const productMap = new Map<string, { id: string; name: string; variantId: string; sizeLabel: string; price: number }>();

  for (const p of PRODUCTS) {
    const brandId = brandMap.get(p.brandSlug)!;
    const categoryConnect = p.categorySlugs
      .map((slug) => categoryMap.get(slug))
      .filter((id): id is string => Boolean(id))
      .map((id) => ({ id }));

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });

    const product = existing
      ? await prisma.product.update({
          where: { slug: p.slug },
          data: {
            name: p.name,
            subtitle: p.subtitle,
            description: p.description,
            brandId,
            gender: p.gender,
            fragranceType: p.fragranceType,
            fragranceFamily: p.fragranceFamily,
            concentration: p.concentration,
            longevity: p.longevity,
            sillage: p.sillage,
            topNotes: p.topNotes,
            heartNotes: p.heartNotes,
            baseNotes: p.baseNotes,
            images: p.images,
            isFeatured: p.isFeatured,
            isBestSeller: p.isBestSeller,
            isNewArrival: p.isNewArrival,
            isLuxury: p.isLuxury,
            isAffordable: p.isAffordable,
            isLongLasting: p.isLongLasting,
            popularityScore: p.popularityScore,
            categories: { set: categoryConnect },
          },
        })
      : await prisma.product.create({
          data: {
            name: p.name,
            slug: p.slug,
            subtitle: p.subtitle,
            description: p.description,
            brandId,
            gender: p.gender,
            fragranceType: p.fragranceType,
            fragranceFamily: p.fragranceFamily,
            concentration: p.concentration,
            longevity: p.longevity,
            sillage: p.sillage,
            topNotes: p.topNotes,
            heartNotes: p.heartNotes,
            baseNotes: p.baseNotes,
            images: p.images,
            isFeatured: p.isFeatured,
            isBestSeller: p.isBestSeller,
            isNewArrival: p.isNewArrival,
            isLuxury: p.isLuxury,
            isAffordable: p.isAffordable,
            isLongLasting: p.isLongLasting,
            popularityScore: p.popularityScore,
            categories: { connect: categoryConnect },
          },
        });

    for (const v of p.variants) {
      const variant = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          sizeLabel: v.sizeLabel,
          sizeMl: v.sizeMl,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? null,
          stock: v.stock,
        },
        create: {
          productId: product.id,
          sizeLabel: v.sizeLabel,
          sizeMl: v.sizeMl,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? null,
          stock: v.stock,
          sku: v.sku,
        },
      });
      if (!productMap.has(p.slug)) {
        productMap.set(p.slug, {
          id: product.id,
          name: product.name,
          variantId: variant.id,
          sizeLabel: variant.sizeLabel,
          price: variant.price,
        });
      }
    }
  }

  // 5. Discounts
  await prisma.discount.upsert({
    where: { code: "AURELIA15" },
    update: {},
    create: {
      code: "AURELIA15",
      title: "Private Atelier Welcome — 15% Off",
      description: "Enjoy 15% savings on orders above Rs. 6,000 across all signature collections.",
      discountType: DiscountType.PERCENTAGE,
      value: 15,
      minOrderAmount: 6000,
      isActive: true,
    },
  });

  await prisma.discount.upsert({
    where: { code: "ROYAL1000" },
    update: {},
    create: {
      code: "ROYAL1000",
      title: "Luxury Extrait Privilege — Rs. 1,000 Off",
      description: "Flat Rs. 1,000 privilege on orders of Rs. 10,000 or more.",
      discountType: DiscountType.FIXED,
      value: 1000,
      minOrderAmount: 10000,
      isActive: true,
    },
  });

  // 6. Seed realistic reviews if none exist
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0) {
    const aurelia = productMap.get("aurelia-or-imperial")!;
    const oud = productMap.get("oud-al-mamlaka-reserve")!;
    const rose = productMap.get("velvet-rose-extrait")!;
    const cedar = productMap.get("obsidian-cedar-noir")!;
    const attar = productMap.get("royal-amber-attar-oil")!;

    await prisma.review.createMany({
      data: [
        {
          productId: aurelia.id,
          authorName: "Zainab Tariq",
          authorCity: "Lahore",
          rating: 5,
          title: "Unbelievable golden longevity",
          comment:
            "Two sprays in the morning still lingered on my pashmina the next evening. The saffron and rose balance feels truly international luxury.",
          isApproved: true,
          isFeatured: true,
        },
        {
          productId: oud.id,
          authorName: "Hamza Siddiqui",
          authorCity: "Islamabad",
          rating: 5,
          title: "Deep, smoky, and regal",
          comment:
            "Rich Cambodian oud without harshness. Every time I wear it to formal dinners, people ask what fragrance house it is from.",
          isApproved: true,
          isFeatured: true,
        },
        {
          productId: rose.id,
          authorName: "Ayesha Mansoor",
          authorCity: "Karachi",
          rating: 5,
          title: "My new wedding-season staple",
          comment:
            "Soft Bulgarian rose with a creamy cashmere drydown. The packaging and WhatsApp ordering experience were seamless.",
          isApproved: true,
          isFeatured: true,
        },
        {
          productId: cedar.id,
          authorName: "Bilal Qureshi",
          authorCity: "Rawalpindi",
          rating: 5,
          title: "Crisp executive wood scent",
          comment:
            "Clean black pepper and Atlas cedar that lasts through a 10-hour workday. Effortless 100ml bottle.",
          isApproved: true,
          isFeatured: true,
        },
        {
          productId: attar.id,
          authorName: "Usman Farooq",
          authorCity: "Multan",
          rating: 5,
          title: "Pure concentrated warmth",
          comment:
            "Zero alcohol sting, just warm golden amber and sandalwood that stays close yet rich all day.",
          isApproved: true,
          isFeatured: false,
        },
      ],
    });
  }

  // 7. Seed sample orders if none exist (so admin analytics has initial records)
  const orderCount = await prisma.order.count();
  if (orderCount === 0) {
    const aurelia = productMap.get("aurelia-or-imperial")!;
    const cedar = productMap.get("obsidian-cedar-noir")!;
    await prisma.order.create({
      data: {
        orderNumber: "ORD-2026-1001",
        customerName: "Saad Mahmood",
        customerPhone: "03001234567",
        address: "House 14, Street 6, F-7/2",
        city: "Islamabad",
        subtotal: aurelia.price,
        deliveryFee: 200,
        total: aurelia.price + 200,
        status: OrderStatus.DELIVERED,
        whatsappMessage: "Sample seeded order ORD-2026-1001",
        items: {
          create: [
            {
              productId: aurelia.id,
              variantId: aurelia.variantId,
              productName: aurelia.name,
              sizeLabel: aurelia.sizeLabel,
              quantity: 1,
              unitPrice: aurelia.price,
              lineTotal: aurelia.price,
            },
          ],
        },
      },
    });
    await prisma.order.create({
      data: {
        orderNumber: "ORD-2026-1002",
        customerName: "Hira Naveed",
        customerPhone: "03219876543",
        address: "Apartment 5B, Clifton Block 4",
        city: "Karachi",
        subtotal: cedar.price * 2,
        deliveryFee: 0,
        total: cedar.price * 2,
        status: OrderStatus.CONFIRMED,
        whatsappMessage: "Sample seeded order ORD-2026-1002",
        items: {
          create: [
            {
              productId: cedar.id,
              variantId: cedar.variantId,
              productName: cedar.name,
              sizeLabel: cedar.sizeLabel,
              quantity: 2,
              unitPrice: cedar.price,
              lineTotal: cedar.price * 2,
            },
          ],
        },
      },
    });
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
