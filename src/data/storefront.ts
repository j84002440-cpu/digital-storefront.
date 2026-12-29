export type StoreThemeId = "botanical" | "editorial" | "studio";
export type StoreTypography = "sans" | "serif";
export type StoreProductLayout = "grid" | "list";
export type StorefrontImage = {
  dataUrl: string;
  fileName: string;
  storagePath?: string;
  file?: File;
};

export type StorefrontDraft = {
  storeName: string;
  username: string;
  description: string;
  socialLinks: {
    instagram: string;
    tiktok: string;
    youtube: string;
  };
  logoImage: StorefrontImage | null;
  coverImage: StorefrontImage | null;
  theme: StoreThemeId;
  brandColor: string;
  typography: StoreTypography;
  productLayout: StoreProductLayout;
};

export const demoStorefront: StorefrontDraft = {
  storeName: "Maya's Studio",
  username: "maya-chen",
  description: "Thoughtful digital tools for a more intentional creative life.",
  socialLinks: {
    instagram: "https://instagram.com/mayachen.studio",
    tiktok: "https://www.tiktok.com/@mayachen",
    youtube: "https://youtube.com/@mayachen",
  },
  logoImage: null,
  coverImage: null,
  theme: "botanical",
  brandColor: "#1f6f45",
  typography: "sans",
  productLayout: "grid",
};

export const demoStoreProducts = [
  {
    name: "The Sunday Reset",
    category: "Digital planner",
    price: "$18",
    description: "A gentle weekly ritual for clearer days.",
    cover: "sage",
  },
  {
    name: "Brand Kit Essentials",
    category: "Design resources",
    price: "$32",
    description: "A thoughtful foundation for your next idea.",
    cover: "clay",
  },
  {
    name: "Creative Focus Guide",
    category: "E-book & guide",
    price: "$14",
    description: "Make space for the work that matters.",
    cover: "sky",
  },
] as const;

export const demoReservedStoreUsernames = [
  "admin",
  "dashboard",
  "help",
  "login",
  "store",
  "support",
] as const;
