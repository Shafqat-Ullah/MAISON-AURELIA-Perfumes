"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "gold" | "success" | "error";
}

interface PreferenceState {
  wishlistIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  toasts: ToastMessage[];
  toggleWishlist: (productId: string) => boolean;
  toggleCompare: (productId: string) => { added: boolean; limitReached?: boolean };
  clearCompare: () => void;
  recordView: (productId: string) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

export const usePreferenceStore = create<PreferenceState>()(
  persist(
    (set, get) => ({
      wishlistIds: [],
      compareIds: [],
      recentlyViewedIds: [],
      toasts: [],

      toggleWishlist: (productId) => {
        const exists = get().wishlistIds.includes(productId);
        set({
          wishlistIds: exists
            ? get().wishlistIds.filter((id) => id !== productId)
            : [productId, ...get().wishlistIds],
        });
        return !exists;
      },

      toggleCompare: (productId) => {
        const current = get().compareIds;
        if (current.includes(productId)) {
          set({ compareIds: current.filter((id) => id !== productId) });
          return { added: false };
        }
        if (current.length >= 4) {
          return { added: false, limitReached: true };
        }
        set({ compareIds: [...current, productId] });
        return { added: true };
      },

      clearCompare: () => set({ compareIds: [] }),

      recordView: (productId) => {
        const current = get().recentlyViewedIds.filter((id) => id !== productId);
        set({ recentlyViewedIds: [productId, ...current].slice(0, 8) });
      },

      pushToast: (toast) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set({ toasts: [...get().toasts, { ...toast, id }] });
        setTimeout(() => {
          set({ toasts: get().toasts.filter((t) => t.id !== id) });
        }, 3800);
      },

      dismissToast: (id) => {
        set({ toasts: get().toasts.filter((t) => t.id !== id) });
      },
    }),
    {
      name: "maison-aurelia-preferences",
      partialize: (state) => ({
        wishlistIds: state.wishlistIds,
        compareIds: state.compareIds,
        recentlyViewedIds: state.recentlyViewedIds,
      }),
    }
  )
);
