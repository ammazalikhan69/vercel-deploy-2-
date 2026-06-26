/**
 * api/index.ts — complete backend in a single file.
 *
 * Storage strategy:
 *   - When DATABASE_URL is set (Vercel production): all reads/writes go to
 *     PostgreSQL (Neon free tier recommended). Data persists across cold starts.
 *   - When no DATABASE_URL (local dev): falls back to server/data/*.json files.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import { Pool } from "pg";

// ─── Paths ────────────────────────────────────────────────────────────────────

const DATA_DIR = (() => {
  try {
    const apiDir = path.dirname(fileURLToPath(import.meta.url));
    const p = path.resolve(apiDir, "../server/data");
    if (fs.existsSync(p)) return p;
  } catch {}
  return path.join(process.cwd(), "server/data");
})();

// ─── Database (Neon / Vercel Postgres) ────────────────────────────────────────

let pool: Pool | null = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 5,
  });
  console.log("[api] Using PostgreSQL database");
} else {
  console.log("[api] No DATABASE_URL — using JSON file storage");
}

async function dbReady(): Promise<boolean> {
  if (!pool) return false;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS store_data (
        key   TEXT PRIMARY KEY,
        value JSONB NOT NULL
      )
    `);
    return true;
  } catch (err) {
    console.error("[api] DB init error:", err);
    return false;
  }
}

async function seedDbFromJson(key: string): Promise<unknown> {
  const file = `${key}.json`;
  try {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
    const data = JSON.parse(raw);
    await pool!.query(
      "INSERT INTO store_data(key, value) VALUES($1, $2) ON CONFLICT(key) DO NOTHING",
      [key, JSON.stringify(data)]
    );
    return data;
  } catch {
    const fallback = key === "settings" ? {} : [];
    await pool!.query(
      "INSERT INTO store_data(key, value) VALUES($1, $2) ON CONFLICT(key) DO NOTHING",
      [key, JSON.stringify(fallback)]
    );
    return fallback;
  }
}

// ─── Unified read/write ────────────────────────────────────────────────────────

const localStore = new Map<string, unknown>();

function jsonKey(file: string): string {
  return file.replace(".json", "");
}

async function readData<T>(file: string): Promise<T> {
  if (pool) {
    const key = jsonKey(file);
    const res = await pool.query("SELECT value FROM store_data WHERE key = $1", [key]);
    if (res.rowCount === 0) {
      return (await seedDbFromJson(key)) as T;
    }
    return res.rows[0].value as T;
  }
  // Local JSON fallback
  if (!localStore.has(file)) {
    try {
      localStore.set(file, JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf-8")));
    } catch {
      localStore.set(file, file === "settings.json" ? {} : []);
    }
  }
  return localStore.get(file) as T;
}

async function writeData<T>(file: string, data: T): Promise<void> {
  if (pool) {
    const key = jsonKey(file);
    await pool.query(
      "INSERT INTO store_data(key, value) VALUES($1, $2) ON CONFLICT(key) DO UPDATE SET value = EXCLUDED.value",
      [key, JSON.stringify(data)]
    );
    return;
  }
  // Local JSON fallback
  localStore.set(file, data);
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf-8");
  } catch { /* read-only env */ }
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

const FALLBACK_USERNAME = "admin";
const FALLBACK_PASSWORD = "fashionbazar01";
const SECRET = "fb-token-secret-2025";
const TOKEN_TTL = 7 * 24 * 60 * 60 * 1000;

function createToken(): string {
  const expiry = String(Date.now() + TOKEN_TTL);
  const sig = crypto.createHmac("sha256", SECRET).update(expiry).digest("hex");
  return `${expiry}.${sig}`;
}

function isValidToken(token: string): boolean {
  try {
    const dot = token.indexOf(".");
    if (dot === -1) return false;
    const expiry = token.slice(0, dot);
    const sig = token.slice(dot + 1);
    if (Date.now() > parseInt(expiry, 10)) return false;
    const expected = crypto.createHmac("sha256", SECRET).update(expiry).digest("hex");
    if (sig.length !== expected.length) return false;
    return crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"));
  } catch { return false; }
}

// ─── Express ──────────────────────────────────────────────────────────────────

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

function auth(req: Request, res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.slice(7);
  if (!token || !isValidToken(token)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface Settings {
  storeName?: string; whatsappNumber?: string; supportEmail?: string; address?: string;
  facebook?: string; instagram?: string; tiktok?: string; youtube?: string;
  metaTitle?: string; metaDescription?: string; keywords?: string;
  logo?: string; favicon?: string;
  adminUsername?: string; adminPasswordHash?: string;
  announcementEnabled?: boolean; announcementText?: string;
  announcementBgColor?: string; announcementTextColor?: string;
  announcementCtaText?: string; announcementCtaLink?: string;
}

interface Product {
  id: string; name: string; slug: string; category: string;
  price: number; oldPrice?: number | null;
  description: string; features: string[];
  rating: number; reviewCount: number;
  image: string; thumbImage?: string; mediumImage?: string; gallery: string[];
  status: "active" | "draft"; availability: "available" | "limited" | "soldOut";
  badge?: string;
  isFeatured: boolean; isTrending: boolean; isBestSeller: boolean; isNew: boolean;
  createdAt: string; updatedAt: string;
}

interface Category {
  id: string; name: string; slug: string; description?: string; image?: string;
  status: "active" | "draft"; order: number; createdAt: string;
}

interface Review {
  id: string; productId?: string | null;
  customerName: string; customerCity: string;
  rating: number; text: string; customerImage?: string | null;
  isApproved: boolean; isFeatured: boolean; createdAt: string;
}

interface HomepageConfig {
  heroTitle: string; heroSubtitle: string; heroCtaText: string; heroCtaLink: string;
  heroBanners: string[];
  featuredProductIds: string[]; trendingProductIds: string[];
  bestSellerProductIds: string[]; newArrivalProductIds: string[];
  showHero: boolean; showCategories: boolean; showFeatured: boolean;
  showTrending: boolean; showBestSellers: boolean; showNewArrivals: boolean;
  showReviews: boolean; showStats: boolean; showNewsletter: boolean; showPromoBanner: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Routes
// ═══════════════════════════════════════════════════════════════════════════════

app.get("/api/health", (_req, res) => res.json({ ok: true, storage: pool ? "postgres" : "json" }));

app.get("/api/auth/needs-setup", (_req, res) => res.json({ needsSetup: false }));

app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body as { username?: string; password?: string };
    const settings = await readData<Settings>("settings.json");
    const validUser = settings.adminUsername || FALLBACK_USERNAME;
    const validPass = FALLBACK_PASSWORD;
    if (username !== validUser || password !== validPass) {
      res.status(401).json({ error: "Invalid credentials" }); return;
    }
    res.json({ success: true, token: createToken(), username });
  } catch { res.status(500).json({ error: "Login failed" }); }
});

app.get("/api/auth/me", (req, res) => {
  const token = req.headers.authorization?.slice(7);
  if (token && isValidToken(token)) res.json({ authenticated: true });
  else res.status(401).json({ authenticated: false });
});

app.post("/api/auth/logout", (_req, res) => res.json({ ok: true }));

// ─── Products ─────────────────────────────────────────────────────────────────

app.get("/api/products/index", async (_req, res) => {
  try {
    const idx = (await readData<Product[]>("products.json"))
      .filter(p => p.status === "active")
      .map(({ id, name, slug, price, oldPrice, image, thumbImage, mediumImage,
               category, rating, reviewCount, isFeatured, isTrending,
               isBestSeller, isNew, status, availability, badge }) => ({
        id, name, slug, price, oldPrice, image, thumbImage, mediumImage,
        category, rating, reviewCount, isFeatured, isTrending,
        isBestSeller, isNew, status, availability: availability ?? "available", badge,
      }));
    res.json(idx);
  } catch { res.status(500).json({ error: "Failed to load product index" }); }
});

app.get("/api/products/all", auth, async (_req, res) => {
  try { res.json(await readData<Product[]>("products.json")); }
  catch { res.status(500).json({ error: "Failed to load products" }); }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const p = (await readData<Product[]>("products.json")).find(x => x.id === req.params.id || x.slug === req.params.id);
    if (!p) { res.status(404).json({ error: "Product not found" }); return; }
    res.json(p);
  } catch { res.status(500).json({ error: "Failed to load product" }); }
});

app.get("/api/products", async (req, res) => {
  try {
    const q = req.query as Record<string, string>;
    let list = await readData<Product[]>("products.json");
    if (q.status)                list = list.filter(p => p.status === q.status);
    else                         list = list.filter(p => p.status === "active");
    if (q.category)              list = list.filter(p => p.category === q.category);
    if (q.featured === "true")   list = list.filter(p => p.isFeatured);
    if (q.trending === "true")   list = list.filter(p => p.isTrending);
    if (q.bestSeller === "true") list = list.filter(p => p.isBestSeller);
    if (q.isNew === "true")      list = list.filter(p => p.isNew);
    if (q.availability)          list = list.filter(p => p.availability === q.availability);
    if (q.q) {
      const lq = q.q.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(lq) || p.description.toLowerCase().includes(lq));
    }
    if (q.page !== undefined) {
      const page  = Math.max(1, parseInt(q.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(q.limit ?? "12", 10)));
      const total = list.length;
      const pages = Math.ceil(total / limit);
      res.json({ data: list.slice((page - 1) * limit, page * limit), total, page, pages, limit });
      return;
    }
    if (q.limit) list = list.slice(0, parseInt(q.limit, 10));
    res.json(list);
  } catch { res.status(500).json({ error: "Failed to load products" }); }
});

app.post("/api/products", auth, async (req, res) => {
  try {
    const list = await readData<Product[]>("products.json");
    const b = req.body as Partial<Product>;
    const now = new Date().toISOString();
    const item: Product = {
      id:           `prod-${crypto.randomBytes(4).toString("hex")}`,
      name:         b.name ?? "",
      slug:         b.slug ?? (b.name ?? "").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      category:     b.category ?? "men",
      price:        Number(b.price) || 0,
      oldPrice:     b.oldPrice ? Number(b.oldPrice) : null,
      description:  b.description ?? "",
      features:     Array.isArray(b.features) ? b.features : [],
      rating:       Number(b.rating) || 5,
      reviewCount:  Number(b.reviewCount) || 0,
      image:        b.image ?? "", thumbImage: b.thumbImage, mediumImage: b.mediumImage,
      gallery:      Array.isArray(b.gallery) ? b.gallery : [],
      status:       b.status ?? "active",
      availability: b.availability ?? "available",
      badge:        b.badge ?? "",
      isFeatured:   Boolean(b.isFeatured), isTrending:   Boolean(b.isTrending),
      isBestSeller: Boolean(b.isBestSeller), isNew:      Boolean(b.isNew),
      createdAt: now, updatedAt: now,
    };
    list.push(item);
    await writeData("products.json", list);
    res.status(201).json(item);
  } catch { res.status(500).json({ error: "Failed to create product" }); }
});

app.put("/api/products/:id", auth, async (req, res) => {
  try {
    const list = await readData<Product[]>("products.json");
    const idx  = list.findIndex(p => p.id === req.params.id);
    if (idx === -1) { res.status(404).json({ error: "Product not found" }); return; }
    list[idx] = { ...list[idx], ...(req.body as Partial<Product>), id: list[idx].id, updatedAt: new Date().toISOString() };
    await writeData("products.json", list);
    res.json(list[idx]);
  } catch { res.status(500).json({ error: "Failed to update product" }); }
});

app.delete("/api/products/:id", auth, async (req, res) => {
  try {
    const list = await readData<Product[]>("products.json");
    if (!list.find(p => p.id === req.params.id)) { res.status(404).json({ error: "Product not found" }); return; }
    await writeData("products.json", list.filter(p => p.id !== req.params.id));
    res.json({ ok: true });
  } catch { res.status(500).json({ error: "Failed to delete product" }); }
});

// ─── Categories ───────────────────────────────────────────────────────────────

app.get("/api/categories/all", auth, async (_req, res) => {
  try { res.json(await readData<Category[]>("categories.json")); }
  catch { res.status(500).json({ error: "Failed to load categories" }); }
});

app.get("/api/categories", async (_req, res) => {
  try {
    res.json(
      (await readData<Category[]>("categories.json"))
        .filter(c => c.status === "active")
        .sort((a, b) => a.order - b.order)
    );
  } catch { res.status(500).json({ error: "Failed to load categories" }); }
});

app.post("/api/categories", auth, async (req, res) => {
  try {
    const list = await readData<Category[]>("categories.json");
    const b = req.body as Partial<Category>;
    const item: Category = {
      id:          `cat-${crypto.randomBytes(4).toString("hex")}`,
      name:        b.name ?? "",
      slug:        b.slug ?? (b.name ?? "").toLowerCase().replace(/\s+/g, "-"),
      description: b.description ?? "",
      image:       b.image ?? "",
      status:      b.status ?? "active",
      order:       b.order ?? list.length + 1,
      createdAt:   new Date().toISOString(),
    };
    list.push(item);
    await writeData("categories.json", list);
    res.status(201).json(item);
  } catch { res.status(500).json({ error: "Failed to create category" }); }
});

app.put("/api/categories/:id", auth, async (req, res) => {
  try {
    const list = await readData<Category[]>("categories.json");
    const idx  = list.findIndex(c => c.id === req.params.id);
    if (idx === -1) { res.status(404).json({ error: "Category not found" }); return; }
    list[idx] = { ...list[idx], ...(req.body as Partial<Category>), id: list[idx].id };
    await writeData("categories.json", list);
    res.json(list[idx]);
  } catch { res.status(500).json({ error: "Failed to update category" }); }
});

app.delete("/api/categories/:id", auth, async (req, res) => {
  try {
    const list = await readData<Category[]>("categories.json");
    if (!list.find(c => c.id === req.params.id)) { res.status(404).json({ error: "Category not found" }); return; }
    await writeData("categories.json", list.filter(c => c.id !== req.params.id));
    res.json({ ok: true });
  } catch { res.status(500).json({ error: "Failed to delete category" }); }
});

// ─── Reviews ──────────────────────────────────────────────────────────────────

app.get("/api/reviews/all", auth, async (_req, res) => {
  try { res.json(await readData<Review[]>("reviews.json")); }
  catch { res.status(500).json({ error: "Failed to load reviews" }); }
});

app.get("/api/reviews", async (req, res) => {
  try {
    const q = req.query as Record<string, string>;
    let list = (await readData<Review[]>("reviews.json")).filter(r => r.isApproved);
    if (q.featured === "true") list = list.filter(r => r.isFeatured);
    if (q.productId)           list = list.filter(r => r.productId === q.productId);
    res.json(list);
  } catch { res.status(500).json({ error: "Failed to load reviews" }); }
});

app.post("/api/reviews", auth, async (req, res) => {
  try {
    const list = await readData<Review[]>("reviews.json");
    const b = req.body as Partial<Review>;
    const item: Review = {
      id:            `rev-${crypto.randomBytes(4).toString("hex")}`,
      productId:     b.productId ?? null,
      customerName:  b.customerName ?? "",
      customerCity:  b.customerCity ?? "",
      rating:        Number(b.rating) || 5,
      text:          b.text ?? "",
      customerImage: b.customerImage ?? null,
      isApproved:    Boolean(b.isApproved),
      isFeatured:    Boolean(b.isFeatured),
      createdAt:     new Date().toISOString(),
    };
    list.push(item);
    await writeData("reviews.json", list);
    res.status(201).json(item);
  } catch { res.status(500).json({ error: "Failed to create review" }); }
});

app.put("/api/reviews/:id", auth, async (req, res) => {
  try {
    const list = await readData<Review[]>("reviews.json");
    const idx  = list.findIndex(r => r.id === req.params.id);
    if (idx === -1) { res.status(404).json({ error: "Review not found" }); return; }
    list[idx] = { ...list[idx], ...(req.body as Partial<Review>), id: list[idx].id };
    await writeData("reviews.json", list);
    res.json(list[idx]);
  } catch { res.status(500).json({ error: "Failed to update review" }); }
});

app.delete("/api/reviews/:id", auth, async (req, res) => {
  try {
    const list = await readData<Review[]>("reviews.json");
    if (!list.find(r => r.id === req.params.id)) { res.status(404).json({ error: "Review not found" }); return; }
    await writeData("reviews.json", list.filter(r => r.id !== req.params.id));
    res.json({ ok: true });
  } catch { res.status(500).json({ error: "Failed to delete review" }); }
});

// ─── Settings ─────────────────────────────────────────────────────────────────

app.get("/api/settings", async (_req, res) => {
  try { res.json(await readData<Settings>("settings.json")); }
  catch { res.status(500).json({ error: "Failed to load settings" }); }
});

app.put("/api/settings", auth, async (req, res) => {
  try {
    const current = await readData<Settings>("settings.json");
    const body = req.body as Partial<Settings & { newPassword?: string }>;
    const { newPassword, ...rest } = body as { newPassword?: string } & Partial<Settings>;
    const updated: Settings = { ...current, ...rest };
    if (newPassword && newPassword.length >= 6) {
      const hash = crypto.createHash("sha256").update(newPassword).digest("hex");
      updated.adminPasswordHash = hash;
    }
    await writeData("settings.json", updated);
    res.json(updated);
  } catch { res.status(500).json({ error: "Failed to update settings" }); }
});

// ─── Homepage ─────────────────────────────────────────────────────────────────

app.get("/api/homepage", async (_req, res) => {
  try { res.json(await readData<HomepageConfig>("homepage.json")); }
  catch { res.status(500).json({ error: "Failed to load homepage config" }); }
});

app.put("/api/homepage", auth, async (req, res) => {
  try {
    const updated = { ...(await readData<HomepageConfig>("homepage.json")), ...(req.body as Partial<HomepageConfig>) };
    await writeData("homepage.json", updated);
    res.json(updated);
  } catch { res.status(500).json({ error: "Failed to update homepage config" }); }
});

// ─── 404 + global error handler ───────────────────────────────────────────────

app.use("/api", (_req, res) => res.status(404).json({ error: "API route not found" }));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[api error]", err);
  if (!res.headersSent) {
    res.status(500).json({ error: err instanceof Error ? err.message : "Internal server error" });
  }
});

// ─── DB init on startup ───────────────────────────────────────────────────────

if (pool) {
  dbReady().then((ok) => {
    if (ok) console.log("[api] Database table ready");
  });
}

export default app;
