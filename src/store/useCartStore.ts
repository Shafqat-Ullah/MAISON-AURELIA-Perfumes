"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SerializedProduct, SerializedVariant } from "@/lib/catalog";

export interface CartItem {
  key: string; // `${productId}:${variantId}`
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  brandName: string;
  image: string;
  sizeLabel: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  quantity: number;
  availableVariants: SerializedVariant[];
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    product: SerializedProduct,
    variant: SerializedVariant,
    quantity?: number,
    openCartDrawer?: boolean
  ) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  changeVariant: (oldKey: string, newVariant: SerializedVariant) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      addItem: (product, variant, quantity = 1, openCartDrawer = true) => {
        const key = `${product.id}:${variant.id}`;
        const items = get().items;
        const existing = items.find((i) => i.key === key);

        if (existing) {
          const nextQty = Math.min(existing.quantity + quantity, Math.max(1, variant.stock));
          set({
            items: items.map((i) =>
              i.key === key ? { ...i, quantity: nextQty, stock: variant.stock, price: variant.price } : i
            ),
            isDrawerOpen: openCartDrawer ? true : get().isDrawerOpen,
          });
        } else {
          const newItem: CartItem = {
            key,
            productId: product.id,
            variantId: variant.id,
            slug: product.slug,
            name: product.name,
            brandName: product.brand.name,
            image: product.images[0] || "/images/perfumes/aurelia-signature.jpg",
            sizeLabel: variant.sizeLabel,
            price: variant.price,
            compareAtPrice: variant.compareAtPrice,
            stock: variant.stock,
            quantity: Math.min(Math.max(1, quantity), Math.max(1, variant.stock)),
            availableVariants: product.variants,
          };
          set({
            items: [...items, newItem],
            isDrawerOpen: openCartDrawer ? true : get().isDrawerOpen,
          });
        }
      },

      removeItem: (key) => {
        set({ items: get().items.filter((i) => i.key !== key) });
      },

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i.key !== key) });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(quantity, Math.max(1, i.stock)) }
              : i
          ),
        });
      },

      changeVariant: (oldKey, newVariant) => {
        const items = get().items;
        const target = items.find((i) => i.key === oldKey);
        if (!target) return;

        const newKey = `${target.productId}:${newVariant.id}`;
        if (newKey === oldKey) return;

        const duplicate = items.find((i) => i.key === newKey);
        if (duplicate) {
          set({
            items: items
              .filter((i) => i.key !== oldKey)
              .map((i) =>
                i.key === newKey
                  ? {
                      ...i,
                      quantity: Math.min(
                        i.quantity + target.quantity,
                        Math.max(1, newVariant.stock)
                      ),
                    }
                  : i
              ),
          });
        } else {
          set({
            items: items.map((i) =>
              i.key === oldKey
                ? {
                    ...i,
                    key: newKey,
                    variantId: newVariant.id,
                    sizeLabel: newVariant.sizeLabel,
                    price: newVariant.price,
                    compareAtPrice: newVariant.compareAtPrice,
                    stock: newVariant.stock,
                    quantity: Math.min(i.quantity, Math.max(1, newVariant.stock)),
                  }
                : i
            ),
          });
        }
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "maison-aurelia-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
