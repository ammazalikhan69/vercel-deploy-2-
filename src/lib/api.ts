const API_BASE = "/api";

function getToken(): string | null {
  return localStorage.getItem("adminToken");
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  auth = false
): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth) Object.assign(headers, authHeaders());

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new Error("Network error — check your connection");
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let message = `Error ${res.status}`;
    try {
      const json = JSON.parse(text) as { error?: string; message?: string };
      message = json.error || json.message || message;
    } catch {
      if (text && text.length < 200) message = text;
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (username: string, password: string) =>
    request<{ token: string; username: string }>("POST", "/auth/login", { username, password }),
  logout: () => request<{ ok: boolean }>("POST", "/auth/logout", undefined, true),
  me: () => request<{ authenticated: boolean }>("GET", "/auth/me", undefined, true),
};

// ─── Products ─────────────────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<Product[]>("GET", `/products${qs}`);
  },
  listPaginated: (params?: Record<string, string>) => {
    const merged = { page: "1", limit: "12", ...params };
    const qs = "?" + new URLSearchParams(merged).toString();
    return request<PaginatedProducts>("GET", `/products${qs}`);
  },
  index: () => request<ProductIndex[]>("GET", "/products/index"),
  listAll: () => request<Product[]>("GET", "/products/all", undefined, true),
  get: (id: string) => request<Product>("GET", `/products/${id}`),
  create: (data: Partial<Product>) => request<Product>("POST", "/products", data, true),
  update: (id: string, data: Partial<Product>) => request<Product>("PUT", `/products/${id}`, data, true),
  delete: (id: string) => request<{ ok: boolean }>("DELETE", `/products/${id}`, undefined, true),
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const categoriesApi = {
  list: () => request<Category[]>("GET", "/categories"),
  listAll: () => request<Category[]>("GET", "/categories/all", undefined, true),
  create: (data: Partial<Category>) => request<Category>("POST", "/categories", data, true),
  update: (id: string, data: Partial<Category>) => request<Category>("PUT", `/categories/${id}`, data, true),
  delete: (id: string) => request<{ ok: boolean }>("DELETE", `/categories/${id}`, undefined, true),
};

// ─── Reviews ──────────────────────────────────────────────────────────────────
export const reviewsApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<Review[]>("GET", `/reviews${qs}`);
  },
  listAll: () => request<Review[]>("GET", "/reviews/all", undefined, true),
  create: (data: Partial<Review>) => request<Review>("POST", "/reviews", data, true),
  update: (id: string, data: Partial<Review>) => request<Review>("PUT", `/reviews/${id}`, data, true),
  delete: (id: string) => request<{ ok: boolean }>("DELETE", `/reviews/${id}`, undefined, true),
};

// ─── Settings ─────────────────────────────────────────────────────────────────
export const settingsApi = {
  get: () => request<Settings>("GET", "/settings"),
  update: (data: Partial<Settings & { newPassword?: string }>) =>
    request<Settings>("PUT", "/settings", data, true),
};

// ─── Homepage ─────────────────────────────────────────────────────────────────
export const homepageApi = {
  get: () => request<HomepageConfig>("GET", "/homepage"),
  update: (data: Partial<HomepageConfig>) =>
    request<HomepageConfig>("PUT", "/homepage", data, true),
};

// ─── Upload ───────────────────────────────────────────────────────────────────
export const uploadApi = {
  upload: async (file: File, folder: string): Promise<UploadResult> => {
    const token = getToken();
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: fd,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Upload failed" }));
      throw new Error((err as { error?: string }).error || "Upload failed");
    }
    return res.json();
  },
};

// ─── Types ────────────────────────────────────────────────────────────────────
export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  oldPrice?: number | null;
  description: string;
  features: string[];
  rating: number;
  reviewCount: number;
  image: string;
  thumbImage?: string;
  mediumImage?: string;
  gallery: string[];
  status: "active" | "draft";
  availability: "available" | "limited" | "soldOut";
  badge?: string;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductIndex = Pick<
  Product,
  "id" | "name" | "slug" | "price" | "oldPrice" | "image" | "thumbImage" | "mediumImage" |
  "category" | "rating" | "reviewCount" | "isFeatured" | "isTrending" | "isBestSeller" | "isNew" | "status" | "availability" | "badge"
>;

export interface PaginatedProducts {
  data: Product[];
  total: number;
  page: number;
  pages: number;
  limit: number;
}

export interface UploadResult {
  url: string;
  thumbUrl?: string;
  mediumUrl?: string;
  filename: string;
  size: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  status: "active" | "draft";
  order: number;
  createdAt: string;
}

export interface Review {
  id: string;
  productId?: string | null;
  customerName: string;
  customerCity: string;
  rating: number;
  text: string;
  customerImage?: string | null;
  isApproved: boolean;
  isFeatured: boolean;
  createdAt: string;
}

export interface Settings {
  storeName: string;
  whatsappNumber: string;
  supportEmail?: string;
  address?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  logo?: string;
  favicon?: string;
  adminUsername: string;
  announcementEnabled: boolean;
  announcementText?: string;
  announcementBgColor?: string;
  announcementTextColor?: string;
  announcementCtaText?: string;
  announcementCtaLink?: string;
}

export interface HomepageConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroBanners: string[];
  featuredProductIds: string[];
  trendingProductIds: string[];
  bestSellerProductIds: string[];
  newArrivalProductIds: string[];
  showHero: boolean;
  showCategories: boolean;
  showFeatured: boolean;
  showTrending: boolean;
  showBestSellers: boolean;
  showNewArrivals: boolean;
  showReviews: boolean;
  showStats: boolean;
  showNewsletter: boolean;
  showPromoBanner: boolean;
}
