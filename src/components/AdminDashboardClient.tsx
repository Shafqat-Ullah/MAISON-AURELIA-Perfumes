"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  ShoppingBag,
  FolderTree,
  Award,
  Tag,
  MessageSquare,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  ExternalLink,
  X,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  formatPKR,
  ORDER_STATUS_LABELS,
  FRAGRANCE_TYPE_LABELS,
  GENDER_LABELS,
} from "@/lib/format";
import { usePreferenceStore } from "@/store/usePreferenceStore";

type TabKey =
  | "overview"
  | "products"
  | "orders"
  | "categories"
  | "brands"
  | "discounts"
  | "reviews";

interface VariantRow {
  id?: string;
  sizeLabel: string;
  sizeMl: number;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku: string;
}

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  brandId: string;
  brand: { id: string; name: string };
  categories: Array<{ id: string; name: string }>;
  gender: "MEN" | "WOMEN" | "UNISEX";
  fragranceType: string;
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
  isActive: boolean;
  variants: VariantRow[];
}

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  displayOrder: number;
  isFeatured: boolean;
  _count?: { products: number };
}

interface AdminBrand {
  id: string;
  name: string;
  slug: string;
  country: string | null;
  description: string | null;
  isFeatured: boolean;
  _count?: { products: number };
}

interface AdminDiscount {
  id: string;
  code: string;
  title: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  value: number;
  minOrderAmount: number;
  isActive: boolean;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    sizeLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
}

interface AdminReview {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  isFeatured: boolean;
  createdAt: string;
  product: { name: string; slug: string };
}

interface StatsData {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    productsCount: number;
    reviewsCount: number;
    subscribersCount: number;
    contactCount: number;
  };
  lowStockVariants: Array<{
    id: string;
    sizeLabel: string;
    stock: number;
    product: { name: string };
  }>;
  recentOrders: AdminOrder[];
}

export function AdminDashboardClient({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const router = useRouter();
  const { pushToast } = usePreferenceStore();

  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(true);

  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [discounts, setDiscounts] = useState<AdminDiscount[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  // Product modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null
  );
  const [pName, setPName] = useState("");
  const [pSubtitle, setPSubtitle] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pBrandId, setPBrandId] = useState("");
  const [pCategoryIds, setPCategoryIds] = useState<string[]>([]);
  const [pGender, setPGender] = useState<"MEN" | "WOMEN" | "UNISEX">("UNISEX");
  const [pType, setPType] = useState("LUXURY");
  const [pFamily, setPFamily] = useState("Amber Woody");
  const [pConcentration, setPConcentration] = useState("Extrait de Parfum (30%)");
  const [pLongevity, setPLongevity] = useState("12+ Hours");
  const [pSillage, setPSillage] = useState("Strong & Enveloping");
  const [pTopNotes, setPTopNotes] = useState("Bergamot, Saffron");
  const [pHeartNotes, setPHeartNotes] = useState("Damask Rose, Oud");
  const [pBaseNotes, setPBaseNotes] = useState("Ambergris, Sandalwood");
  const [pImages, setPImages] = useState<string[]>([
    "/images/perfumes/aurelia-signature.jpg",
  ]);
  const [pFlags, setPFlags] = useState({
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isLuxury: false,
    isAffordable: false,
    isLongLasting: true,
    isActive: true,
  });
  const [pVariants, setPVariants] = useState<VariantRow[]>([
    {
      sizeLabel: "50ml",
      sizeMl: 50,
      price: 6500,
      compareAtPrice: 7500,
      stock: 25,
      sku: "MA-NEW-0001",
    },
  ]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);

  // Quick creation states
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandCountry, setNewBrandCountry] = useState("");
  const [newDiscount, setNewDiscount] = useState({
    code: "",
    title: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    value: 10,
    minOrderAmount: 3000,
  });

  const fetchAdminData = useCallback(async () => {
    const [sRes, pRes, cRes, bRes, dRes, oRes, rRes] = await Promise.all([
      fetch("/api/admin/stats"),
      fetch("/api/admin/products"),
      fetch("/api/admin/categories"),
      fetch("/api/admin/brands"),
      fetch("/api/admin/discounts"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/reviews"),
    ]);

    if (sRes.status === 401) {
      router.push("/admin/login");
      return null;
    }

    const [sJson, pJson, cJson, bJson, dJson, oJson, rJson] = await Promise.all(
      [
        sRes.json(),
        pRes.json(),
        cRes.json(),
        bRes.json(),
        dRes.json(),
        oRes.json(),
        rRes.json(),
      ]
    );

    return { sJson, pJson, cJson, bJson, dJson, oJson, rJson };
  }, [router]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminData();
      if (!data) return;
      setStatsData(data.sJson);
      setProducts(data.pJson.products || []);
      setCategories(data.cJson.categories || []);
      setBrands(data.bJson.brands || []);
      setDiscounts(data.dJson.discounts || []);
      setOrders(data.oJson.orders || []);
      setReviews(data.rJson.reviews || []);
    } finally {
      setLoading(false);
    }
  }, [fetchAdminData]);

  useEffect(() => {
    let active = true;
    fetchAdminData()
      .then((data) => {
        if (!active || !data) return;
        setStatsData(data.sJson);
        setProducts(data.pJson.products || []);
        setCategories(data.cJson.categories || []);
        setBrands(data.bJson.brands || []);
        setDiscounts(data.dJson.discounts || []);
        setOrders(data.oJson.orders || []);
        setReviews(data.rJson.reviews || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAdminData]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const openCreateProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPSubtitle("");
    setPDescription("");
    setPBrandId(brands[0]?.id || "");
    setPCategoryIds(categories[0] ? [categories[0].id] : []);
    setPGender("UNISEX");
    setPType("LUXURY");
    setPFamily("Amber Woody");
    setPConcentration("Extrait de Parfum (30%)");
    setPLongevity("12+ Hours");
    setPSillage("Strong & Enveloping");
    setPTopNotes("Saffron, Bergamot");
    setPHeartNotes("Damask Rose, Jasmine");
    setPBaseNotes("Aged Oud, Sandalwood, Musk");
    setPImages(["/images/perfumes/aurelia-signature.jpg"]);
    setPFlags({
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isLuxury: false,
      isAffordable: false,
      isLongLasting: true,
      isActive: true,
    });
    setPVariants([
      {
        sizeLabel: "50ml",
        sizeMl: 50,
        price: 6500,
        compareAtPrice: null,
        stock: 20,
        sku: `MA-${Math.floor(1000 + Math.random() * 9000)}-50`,
      },
      {
        sizeLabel: "100ml",
        sizeMl: 100,
        price: 10500,
        compareAtPrice: 12000,
        stock: 15,
        sku: `MA-${Math.floor(1000 + Math.random() * 9000)}-100`,
      },
    ]);
    setProductModalOpen(true);
  };

  const openEditProduct = (p: AdminProduct) => {
    setEditingProduct(p);
    setPName(p.name);
    setPSubtitle(p.subtitle);
    setPDescription(p.description);
    setPBrandId(p.brandId);
    setPCategoryIds(p.categories.map((c) => c.id));
    setPGender(p.gender);
    setPType(p.fragranceType);
    setPFamily(p.fragranceFamily);
    setPConcentration(p.concentration);
    setPLongevity(p.longevity);
    setPSillage(p.sillage);
    setPTopNotes(p.topNotes.join(", "));
    setPHeartNotes(p.heartNotes.join(", "));
    setPBaseNotes(p.baseNotes.join(", "));
    setPImages(
      p.images.length > 0 ? p.images : ["/images/perfumes/aurelia-signature.jpg"]
    );
    setPFlags({
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isLuxury: p.isLuxury,
      isAffordable: p.isAffordable,
      isLongLasting: p.isLongLasting,
      isActive: p.isActive,
    });
    setPVariants(
      p.variants.map((v) => ({
        id: v.id,
        sizeLabel: v.sizeLabel,
        sizeMl: v.sizeMl,
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        stock: v.stock,
        sku: v.sku,
      }))
    );
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Upload Failed",
          description: data.error || "Unable to upload image.",
          variant: "error",
        });
      } else {
        setPImages((prev) => [data.url, ...prev]);
        pushToast({
          title: "Image Uploaded",
          description: data.url,
          variant: "success",
        });
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        name: pName,
        subtitle: pSubtitle,
        description: pDescription,
        brandId: pBrandId,
        categoryIds: pCategoryIds,
        gender: pGender,
        fragranceType: pType,
        fragranceFamily: pFamily,
        concentration: pConcentration,
        longevity: pLongevity,
        sillage: pSillage,
        topNotes: pTopNotes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        heartNotes: pHeartNotes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        baseNotes: pBaseNotes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        images: pImages,
        ...pFlags,
        variants: pVariants.map((v) => ({
          ...v,
          compareAtPrice:
            v.compareAtPrice && v.compareAtPrice > 0 ? v.compareAtPrice : null,
        })),
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        pushToast({
          title: "Save Error",
          description: data.error || "Could not save perfume.",
          variant: "error",
        });
        return;
      }

      setProductModalOpen(false);
      pushToast({
        title: editingProduct ? "Perfume Updated" : "Perfume Created",
        description: pName,
        variant: "success",
      });
      loadAll();
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Delete or archive "${name}"?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      pushToast({
        title: data.archived ? "Perfume Archived" : "Perfume Deleted",
        description: data.message || name,
      });
      loadAll();
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      pushToast({
        title: "Order Status Updated",
        description: ORDER_STATUS_LABELS[status] || status,
        variant: "success",
      });
      loadAll();
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName,
        description: newCatDesc,
        isFeatured: true,
      }),
    });
    if (res.ok) {
      setNewCatName("");
      setNewCatDesc("");
      pushToast({ title: "Category Created", variant: "success" });
      loadAll();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      pushToast({ title: "Category Removed" });
      loadAll();
    }
  };

  const handleCreateBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/brands", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newBrandName,
        country: newBrandCountry,
        isFeatured: true,
      }),
    });
    if (res.ok) {
      setNewBrandName("");
      setNewBrandCountry("");
      pushToast({ title: "Brand Added", variant: "success" });
      loadAll();
    }
  };

  const handleDeleteBrand = async (id: string) => {
    const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      pushToast({
        title: "Cannot Delete Brand",
        description: data.error,
        variant: "error",
      });
    } else {
      pushToast({ title: "Brand Deleted" });
      loadAll();
    }
  };

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newDiscount),
    });
    if (res.ok) {
      setNewDiscount({
        code: "",
        title: "",
        discountType: "PERCENTAGE",
        value: 10,
        minOrderAmount: 3000,
      });
      pushToast({ title: "Promo Code Created", variant: "success" });
      loadAll();
    }
  };

  const toggleDiscountActive = async (d: AdminDiscount) => {
    await fetch(`/api/admin/discounts/${d.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !d.isActive }),
    });
    loadAll();
  };

  const deleteDiscount = async (id: string) => {
    await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" });
    loadAll();
  };

  const toggleReviewFlag = async (
    r: AdminReview,
    field: "isApproved" | "isFeatured"
  ) => {
    await fetch(`/api/admin/reviews/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !r[field] }),
    });
    loadAll();
  };

  const deleteReview = async (id: string) => {
    await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    loadAll();
  };

  const NAV_ITEMS: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    {
      key: "overview",
      label: "Analytics",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      key: "products",
      label: `Perfumes (${products.length})`,
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      key: "orders",
      label: `Orders (${orders.length})`,
      icon: <ShoppingBag className="w-4 h-4" />,
    },
    {
      key: "categories",
      label: `Categories (${categories.length})`,
      icon: <FolderTree className="w-4 h-4" />,
    },
    {
      key: "brands",
      label: `Brands (${brands.length})`,
      icon: <Award className="w-4 h-4" />,
    },
    {
      key: "discounts",
      label: `Discounts (${discounts.length})`,
      icon: <Tag className="w-4 h-4" />,
    },
    {
      key: "reviews",
      label: `Reviews (${reviews.length})`,
      icon: <MessageSquare className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#121110] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-72 bg-[#0A0A0A] text-[#F8F5EE] border-b lg:border-b-0 lg:border-r border-[#C8A96A]/25 flex flex-col justify-between p-6">
        <div>
          <div className="mb-8">
            <p className="text-[10px] uppercase tracking-[0.35em] text-[#C8A96A]">
              Maison Aurelia
            </p>
            <h1 className="font-serif-luxury text-2xl font-semibold text-white mt-0.5">
              Atelier Back-Office
            </h1>
            <p className="text-xs text-[#9C9488] mt-1 truncate">
              {adminName} ({adminEmail})
            </p>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  tab === item.key
                    ? "bg-[#C8A96A] text-[#0A0A0A]"
                    : "text-[#D6CEC0] hover:bg-white/10"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 pt-6 border-t border-white/10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs text-[#C8A96A] hover:bg-white/5"
          >
            <ExternalLink className="w-4 h-4" />
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs text-rose-300 hover:bg-rose-950/50 cursor-pointer text-left"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#0A0A0A]">
              {NAV_ITEMS.find((n) => n.key === tab)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] text-[#F8F5EE] px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#C8A96A] hover:text-[#0A0A0A] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Perfume
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden rounded-full border border-[#0A0A0A] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {loading && !statsData ? (
          <p className="text-sm text-[#615B53]">Loading atelier data...</p>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === "overview" && statsData && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  <StatCard
                    label="Total Revenue"
                    value={formatPKR(statsData.stats.totalRevenue)}
                    sub="Confirmed & pending orders"
                  />
                  <StatCard
                    label="Customer Orders"
                    value={String(statsData.stats.totalOrders)}
                    sub={`${statsData.stats.pendingOrders} awaiting WhatsApp confirm`}
                  />
                  <StatCard
                    label="Active Catalog"
                    value={`${statsData.stats.productsCount} Perfumes`}
                    sub={`${categories.length} categories • ${brands.length} houses`}
                  />
                  <StatCard
                    label="Community & Leads"
                    value={`${statsData.stats.reviewsCount} Reviews`}
                    sub={`${statsData.stats.subscribersCount} newsletter • ${statsData.stats.contactCount} inquiries`}
                  />
                </div>

                {/* Low Stock Alert */}
                {statsData.lowStockVariants.length > 0 && (
                  <div className="rounded-3xl bg-amber-50 border border-amber-200 p-6">
                    <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm mb-3">
                      <AlertTriangle className="w-4 h-4" />
                      Low Stock Variants (10 or fewer left)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {statsData.lowStockVariants.map((v) => (
                        <div
                          key={v.id}
                          className="rounded-xl bg-white px-4 py-3 border border-amber-200 flex justify-between text-xs"
                        >
                          <span className="font-semibold">
                            {v.product.name} ({v.sizeLabel})
                          </span>
                          <span className="font-bold text-amber-700">
                            {v.stock} left
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Orders */}
                <div className="rounded-3xl bg-white border border-[#E6DEC8] p-6">
                  <h3 className="font-serif-luxury text-2xl font-semibold mb-4">
                    Recent Customer Orders
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EFE7D6] text-[#615B53] uppercase">
                          <th className="py-3 pr-4">Order #</th>
                          <th className="py-3 pr-4">Customer</th>
                          <th className="py-3 pr-4">City</th>
                          <th className="py-3 pr-4">Total</th>
                          <th className="py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {statsData.recentOrders.map((o) => (
                          <tr
                            key={o.id}
                            className="border-b border-[#F8F5EE] last:border-0"
                          >
                            <td className="py-3 pr-4 font-mono font-bold">
                              {o.orderNumber}
                            </td>
                            <td className="py-3 pr-4">{o.customerName}</td>
                            <td className="py-3 pr-4">{o.city}</td>
                            <td className="py-3 pr-4 font-bold">
                              {formatPKR(o.total)}
                            </td>
                            <td className="py-3">
                              <span className="rounded-full bg-[#F2ECE1] px-2.5 py-1 text-[11px] font-semibold">
                                {ORDER_STATUS_LABELS[o.status] || o.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* PRODUCTS TAB */}
            {tab === "products" && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-3xl bg-white border border-[#E6DEC8] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex gap-4">
                      <div className="relative w-20 h-24 rounded-2xl overflow-hidden bg-[#F2ECE1] shrink-0">
                        <Image
                          src={
                            p.images[0] || "/images/perfumes/aurelia-signature.jpg"
                          }
                          alt={p.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-[#A88642] font-semibold">
                          {p.brand.name} • {GENDER_LABELS[p.gender]}
                        </p>
                        <h3 className="font-serif-luxury text-xl font-semibold text-[#0A0A0A] truncate">
                          {p.name}
                        </h3>
                        <p className="text-xs text-[#615B53] mt-0.5">
                          {p.variants.length} sizes • Stock:{" "}
                          {p.variants.reduce((s, v) => s + v.stock, 0)}
                        </p>
                        {!p.isActive && (
                          <span className="inline-block mt-1 rounded-full bg-rose-100 text-rose-800 px-2 py-0.5 text-[10px] font-bold">
                            Hidden
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {p.variants.map((v) => (
                        <span
                          key={v.sku}
                          className="rounded-lg bg-[#F8F5EE] border border-[#E6DEC8] px-2.5 py-1"
                        >
                          {v.sizeLabel}: {formatPKR(v.price)} ({v.stock})
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-[#F2ECE1]">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0A0A0A] py-2 text-xs font-semibold hover:bg-[#0A0A0A] hover:text-white transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-300 text-rose-700 px-4 py-2 text-xs font-semibold hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ORDERS TAB */}
            {tab === "orders" && (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-3xl bg-white border border-[#E6DEC8] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#A88642]">
                          {order.orderNumber}
                        </span>
                        <h3 className="font-serif-luxury text-2xl font-semibold">
                          {order.customerName} — {order.customerPhone}
                        </h3>
                        <p className="text-xs text-[#615B53]">
                          {order.address}, {order.city} •{" "}
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold">
                          {formatPKR(order.total)}
                        </span>
                        <select
                          aria-label={`Order status for ${order.orderNumber}`}
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order.id, e.target.value)
                          }
                          className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-3 py-2 text-xs font-semibold"
                        >
                          {Object.entries(ORDER_STATUS_LABELS).map(([k, lbl]) => (
                            <option key={k} value={k}>
                              {lbl}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F2ECE1]">
                      {order.items.map((it) => (
                        <span
                          key={it.id}
                          className="rounded-xl bg-[#F8F5EE] px-3 py-1.5 text-xs"
                        >
                          {it.quantity}× {it.productName} ({it.sizeLabel}) —{" "}
                          {formatPKR(it.lineTotal)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CATEGORIES TAB */}
            {tab === "categories" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleCreateCategory}
                  className="lg:col-span-4 rounded-3xl bg-white border border-[#E6DEC8] p-6 space-y-4 h-fit"
                >
                  <h3 className="font-serif-luxury text-2xl font-semibold">
                    Add Category
                  </h3>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Category Name"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm"
                  />
                  <textarea
                    rows={3}
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Description..."
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#0A0A0A] text-white py-3 text-xs font-bold uppercase tracking-widest cursor-pointer"
                  >
                    Create Category
                  </button>
                </form>

                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-2xl bg-white border border-[#E6DEC8] p-5 flex items-start justify-between gap-3"
                    >
                      <div>
                        <h4 className="font-serif-luxury text-xl font-semibold">
                          {cat.name}
                        </h4>
                        <p className="text-xs text-[#615B53] mt-1">
                          {cat._count?.products ?? 0} perfumes • /{cat.slug}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="text-rose-600 hover:text-rose-800 p-1.5 cursor-pointer"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BRANDS TAB */}
            {tab === "brands" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleCreateBrand}
                  className="lg:col-span-4 rounded-3xl bg-white border border-[#E6DEC8] p-6 space-y-4 h-fit"
                >
                  <h3 className="font-serif-luxury text-2xl font-semibold">
                    Add Perfume House / Brand
                  </h3>
                  <input
                    type="text"
                    required
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="Brand Name"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    value={newBrandCountry}
                    onChange={(e) => setNewBrandCountry(e.target.value)}
                    placeholder="Origin Country (e.g. France)"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#0A0A0A] text-white py-3 text-xs font-bold uppercase tracking-widest cursor-pointer"
                  >
                    Create Brand
                  </button>
                </form>

                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {brands.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl bg-white border border-[#E6DEC8] p-5 flex items-start justify-between gap-3"
                    >
                      <div>
                        <h4 className="font-serif-luxury text-xl font-semibold">
                          {b.name}
                        </h4>
                        <p className="text-xs text-[#615B53] mt-1">
                          {b.country || "International"} •{" "}
                          {b._count?.products ?? 0} perfumes
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBrand(b.id)}
                        className="text-rose-600 hover:text-rose-800 p-1.5 cursor-pointer"
                        aria-label={`Delete ${b.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DISCOUNTS TAB */}
            {tab === "discounts" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleCreateDiscount}
                  className="lg:col-span-4 rounded-3xl bg-white border border-[#E6DEC8] p-6 space-y-4 h-fit"
                >
                  <h3 className="font-serif-luxury text-2xl font-semibold">
                    Create Discount Code
                  </h3>
                  <input
                    type="text"
                    required
                    value={newDiscount.code}
                    onChange={(e) =>
                      setNewDiscount({
                        ...newDiscount,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="Code (e.g. EID20)"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm font-mono uppercase"
                  />
                  <input
                    type="text"
                    required
                    value={newDiscount.title}
                    onChange={(e) =>
                      setNewDiscount({ ...newDiscount, title: e.target.value })
                    }
                    placeholder="Offer Title"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={newDiscount.discountType}
                      onChange={(e) =>
                        setNewDiscount({
                          ...newDiscount,
                          discountType: e.target.value as "PERCENTAGE" | "FIXED",
                        })
                      }
                      className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-3 py-2.5 text-xs font-semibold"
                    >
                      <option value="PERCENTAGE">Percentage (%)</option>
                      <option value="FIXED">Fixed (Rs.)</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={newDiscount.value}
                      onChange={(e) =>
                        setNewDiscount({
                          ...newDiscount,
                          value: Number(e.target.value),
                        })
                      }
                      className="rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-3 py-2.5 text-sm"
                    />
                  </div>
                  <input
                    type="number"
                    min={0}
                    value={newDiscount.minOrderAmount}
                    onChange={(e) =>
                      setNewDiscount({
                        ...newDiscount,
                        minOrderAmount: Number(e.target.value),
                      })
                    }
                    placeholder="Min Order (Rs.)"
                    className="w-full rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-4 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#0A0A0A] text-white py-3 text-xs font-bold uppercase tracking-widest cursor-pointer"
                  >
                    Publish Discount
                  </button>
                </form>

                <div className="lg:col-span-8 space-y-4">
                  {discounts.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-2xl bg-white border border-[#E6DEC8] p-5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <span className="font-mono font-bold text-sm text-[#A88642]">
                          {d.code}
                        </span>
                        <h4 className="font-semibold text-base">{d.title}</h4>
                        <p className="text-xs text-[#615B53]">
                          {d.discountType === "PERCENTAGE"
                            ? `${d.value}% Off`
                            : `${formatPKR(d.value)} Off`}{" "}
                          • Min order {formatPKR(d.minOrderAmount)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleDiscountActive(d)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                            d.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-neutral-200 text-neutral-600"
                          }`}
                        >
                          {d.isActive ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDiscount(d.id)}
                          className="text-rose-600 p-2 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REVIEWS TAB */}
            {tab === "reviews" && (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl bg-white border border-[#E6DEC8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#A88642]">
                        {r.product.name} • {r.rating}/5 Stars
                      </p>
                      <h4 className="font-serif-luxury text-xl font-semibold">
                        {r.title}
                      </h4>
                      <p className="text-xs text-[#5A554E] mt-1">{r.comment}</p>
                      <p className="text-[11px] font-semibold mt-1">
                        {r.authorName}
                        {r.authorCity ? ` (${r.authorCity})` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleReviewFlag(r, "isApproved")}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          r.isApproved
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-neutral-200 text-neutral-700"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {r.isApproved ? "Approved" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleReviewFlag(r, "isFeatured")}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          r.isFeatured
                            ? "bg-[#C8A96A] text-[#0A0A0A]"
                            : "bg-[#F2ECE1] text-[#3D3832]"
                        }`}
                      >
                        {r.isFeatured ? "Featured" : "Feature"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReview(r.id)}
                        className="text-rose-600 p-2 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#F8F5EE] rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-[#C8A96A]/40 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E6DEC8]">
              <h3 className="font-serif-luxury text-3xl font-semibold">
                {editingProduct ? `Edit: ${editingProduct.name}` : "Add New Perfume"}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#EFE7D6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="Perfume Name *"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={pSubtitle}
                  onChange={(e) => setPSubtitle(e.target.value)}
                  placeholder="Subtitle (e.g. Extrait de Parfum — Rose & Oud) *"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-4 py-2.5 text-sm"
                />
              </div>

              <textarea
                required
                rows={3}
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                placeholder="Full luxury description *"
                className="w-full rounded-xl border border-[#DFD4BC] bg-white px-4 py-2.5 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <select
                  value={pBrandId}
                  onChange={(e) => setPBrandId(e.target.value)}
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2.5 text-sm"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <select
                  value={pGender}
                  onChange={(e) =>
                    setPGender(e.target.value as "MEN" | "WOMEN" | "UNISEX")
                  }
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="MEN">Men&apos;s</option>
                  <option value="WOMEN">Women&apos;s</option>
                  <option value="UNISEX">Unisex</option>
                </select>
                <select
                  value={pType}
                  onChange={(e) => setPType(e.target.value)}
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2.5 text-sm"
                >
                  {Object.entries(FRAGRANCE_TYPE_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </div>

              {/* Categories Multi-Select Pills */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#615B53] mb-2">
                  Assigned Categories
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => {
                    const selected = pCategoryIds.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          setPCategoryIds((prev) =>
                            selected
                              ? prev.filter((id) => id !== cat.id)
                              : [...prev, cat.id]
                          )
                        }
                        className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer ${
                          selected
                            ? "bg-[#0A0A0A] text-white border-[#0A0A0A]"
                            : "bg-white text-[#3D3832] border-[#DFD4BC]"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Specs & Notes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={pFamily}
                  onChange={(e) => setPFamily(e.target.value)}
                  placeholder="Fragrance Family"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={pConcentration}
                  onChange={(e) => setPConcentration(e.target.value)}
                  placeholder="Concentration"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={pLongevity}
                  onChange={(e) => setPLongevity(e.target.value)}
                  placeholder="Longevity"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={pSillage}
                  onChange={(e) => setPSillage(e.target.value)}
                  placeholder="Sillage"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={pTopNotes}
                  onChange={(e) => setPTopNotes(e.target.value)}
                  placeholder="Top Notes (comma separated)"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={pHeartNotes}
                  onChange={(e) => setPHeartNotes(e.target.value)}
                  placeholder="Heart Notes (comma separated)"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={pBaseNotes}
                  onChange={(e) => setPBaseNotes(e.target.value)}
                  placeholder="Base Notes (comma separated)"
                  className="rounded-xl border border-[#DFD4BC] bg-white px-3 py-2 text-xs"
                />
              </div>

              {/* Image Upload */}
              <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#615B53]">
                    Product Photography
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded-full bg-[#0A0A0A] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:bg-[#C8A96A] hover:text-[#0A0A0A]">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-3">
                  {pImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative w-16 h-20 rounded-xl overflow-hidden border border-[#DFD4BC]"
                    >
                      <Image
                        src={img}
                        alt="Uploaded preview"
                        fill
                        className="object-cover"
                      />
                      {pImages.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-0.5 right-0.5 bg-black/75 text-white rounded-full p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="url"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste image URL (https://...)"
                    className="flex-1 rounded-xl border border-[#DFD4BC] bg-[#F8F5EE] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = imageUrlInput.trim();
                      if (!trimmed) return;
                      setPImages((prev) => [trimmed, ...prev]);
                      setImageUrlInput("");
                    }}
                    className="rounded-xl border border-[#0A0A0A] px-3.5 py-2 text-xs font-semibold hover:bg-[#0A0A0A] hover:text-white transition-colors cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              {/* Variants (Sizes, Prices, Stock) */}
              <div className="rounded-2xl bg-white border border-[#E6DEC8] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#615B53]">
                    Sizes, Pricing &amp; Stock
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPVariants((prev) => [
                        ...prev,
                        {
                          sizeLabel: "100ml",
                          sizeMl: 100,
                          price: 9500,
                          compareAtPrice: null,
                          stock: 15,
                          sku: `MA-${Math.floor(1000 + Math.random() * 9000)}`,
                        },
                      ])
                    }
                    className="text-xs font-semibold text-[#A88642] hover:underline cursor-pointer"
                  >
                    + Add Size
                  </button>
                </div>
                <div className="space-y-2">
                  {pVariants.map((v, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center"
                    >
                      <input
                        type="text"
                        required
                        value={v.sizeLabel}
                        onChange={(e) => {
                          const next = [...pVariants];
                          next[idx].sizeLabel = e.target.value;
                          setPVariants(next);
                        }}
                        placeholder="Size (100ml)"
                        className="rounded-lg border border-[#DFD4BC] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        required
                        value={v.sizeMl}
                        onChange={(e) => {
                          const next = [...pVariants];
                          next[idx].sizeMl = Number(e.target.value);
                          setPVariants(next);
                        }}
                        placeholder="ml"
                        className="rounded-lg border border-[#DFD4BC] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        required
                        value={v.price}
                        onChange={(e) => {
                          const next = [...pVariants];
                          next[idx].price = Number(e.target.value);
                          setPVariants(next);
                        }}
                        placeholder="Price Rs."
                        className="rounded-lg border border-[#DFD4BC] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        value={v.compareAtPrice ?? ""}
                        onChange={(e) => {
                          const next = [...pVariants];
                          next[idx].compareAtPrice = e.target.value
                            ? Number(e.target.value)
                            : null;
                          setPVariants(next);
                        }}
                        placeholder="Was Rs."
                        className="rounded-lg border border-[#DFD4BC] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        required
                        value={v.stock}
                        onChange={(e) => {
                          const next = [...pVariants];
                          next[idx].stock = Number(e.target.value);
                          setPVariants(next);
                        }}
                        placeholder="Stock"
                        className="rounded-lg border border-[#DFD4BC] px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          required
                          value={v.sku}
                          onChange={(e) => {
                            const next = [...pVariants];
                            next[idx].sku = e.target.value;
                            setPVariants(next);
                          }}
                          placeholder="SKU"
                          className="w-full rounded-lg border border-[#DFD4BC] px-2 py-1.5 text-xs"
                        />
                        {pVariants.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPVariants((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-rose-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 text-xs">
                {(
                  [
                    ["isFeatured", "Featured"],
                    ["isBestSeller", "Best Seller"],
                    ["isNewArrival", "New Arrival"],
                    ["isLuxury", "Luxury"],
                    ["isAffordable", "Affordable"],
                    ["isLongLasting", "Long Lasting"],
                    ["isActive", "Visible on Store"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pFlags[key]}
                      onChange={(e) =>
                        setPFlags({ ...pFlags, [key]: e.target.checked })
                      }
                      className="accent-[#0A0A0A]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="w-full rounded-full bg-[#0A0A0A] text-[#F8F5EE] py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#C8A96A] hover:text-[#0A0A0A] disabled:opacity-50 cursor-pointer"
              >
                {savingProduct
                  ? "Saving..."
                  : editingProduct
                    ? "Save Perfume Changes"
                    : "Publish Perfume"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-3xl bg-white border border-[#E6DEC8] p-6 shadow-xs">
      <p className="text-xs uppercase tracking-[0.2em] text-[#615B53] font-semibold">
        {label}
      </p>
      <p className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#0A0A0A] mt-2">
        {value}
      </p>
      <p className="text-xs text-[#A88642] mt-1">{sub}</p>
    </div>
  );
}
