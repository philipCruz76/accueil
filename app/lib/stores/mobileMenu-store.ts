import { create } from "zustand";

type MobileMenuStore = {
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (isMobileMenuOpen: boolean) => void;
};

export const useMobileMenuStore = create<MobileMenuStore>()((set) => ({
  isMobileMenuOpen: false,
  setIsMobileMenuOpen(isMobileMenuOpen) {
    set({ isMobileMenuOpen });
  },
}));
