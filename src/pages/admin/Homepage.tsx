import { useEffect, useState } from "react";
import AdminLayout from "./Layout";
import { homepageApi, productsApi, type HomepageConfig, type Product } from "@/lib/api";
import { Check, ToggleLeft, ToggleRight } from "lucide-react";

const SECTION_TOGGLES: { key: keyof HomepageConfig; label: string; desc: string }[] = [
  { key: "showHero", label: "Hero Section", desc: "Full-width hero banner" },
  { key: "showCategories", label: "Categories Section", desc: "Shop by category grid" },
  { key: "showFeatured", label: "Featured Products", desc: "Featured product collection tab" },
  { key: "showTrending", label: "Trending Products", desc: "Trending product collection tab" },
  { key: "showBestSellers", label: "Best Sellers", desc: "Best sellers product collection tab" },
  { key: "showNewArrivals", label: "New Arrivals", desc: "New arrivals product collection tab" },
  { key: "showPromoBanner", label: "Promo Banner", desc: "Mid-page promotional banner" },
  { key: "showStats", label: "Statistics Section", desc: "Customer stats counters" },
  { key: "showReviews", label: "Customer Reviews", desc: "Scrolling review marquee" },
  { key: "showNewsletter", label: "Newsletter Section", desc: "Email subscription section" },
];

export default function AdminHomepage() {
  const [config, setConfig] = useState<Partial<HomepageConfig>>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    homepageApi.get().then(setConfig).catch(() => {});
    productsApi.listAll().then(setProducts).catch(() => {});
  }, []);

  const set = (key: keyof HomepageConfig, value: unknown) =>
    setConfig((p) => ({ ...p, [key]: value }));

  const toggleProduct = (section: keyof HomepageConfig, id: string) => {
    const current = (config[section] as string[]) || [];
    const updated = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    set(section, updated);
  };

  const toggleSection = (key: keyof HomepageConfig) => {
    set(key, !(config[key] as boolean ?? true));
  };

  const save = async () => {
    setSaving(true); setError("");
    try {
      await homepageApi.update(config);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const ProductSelector = ({ section, label }: { section: keyof HomepageConfig; label: string }) => {
    const selected = (config[section] as string[]) || [];
    return (
      <div>
        <label className="block text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">{label}</label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
          {products.map((p) => {
            const active = selected.includes(p.id);
            return (
              <button key={p.id} type="button" onClick={() => toggleProduct(section, p.id)}
                className={`flex items-center gap-2 p-2 border rounded-lg text-left text-xs transition-colors ${
                  active ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 hover:border-zinc-300"
                }`}>
                <img src={p.image} alt={p.name} className="w-8 h-8 object-cover rounded shrink-0" />
                <span className="truncate">{p.name}</span>
                {active && <Check size={11} className="ml-auto shrink-0" />}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-zinc-400 mt-1">{selected.length} selected</p>
      </div>
    );
  };

  return (
    <AdminLayout title="Homepage">
      <div className="max-w-3xl space-y-6">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3">{error}</div>}

        {/* Hero Section */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">Hero Section</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Hero Title</label>
              <input type="text" value={config.heroTitle || ""} onChange={(e) => set("heroTitle", e.target.value)}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Hero Subtitle</label>
              <input type="text" value={config.heroSubtitle || ""} onChange={(e) => set("heroSubtitle", e.target.value)}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">CTA Button Text</label>
              <input type="text" value={config.heroCtaText || ""} onChange={(e) => set("heroCtaText", e.target.value)}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">CTA Link</label>
              <input type="text" value={config.heroCtaLink || ""} onChange={(e) => set("heroCtaLink", e.target.value)}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400" />
            </div>
          </div>
        </div>

        {/* Section Visibility */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-3">
          <div className="mb-2">
            <h2 className="text-sm font-semibold text-zinc-900">Section Visibility</h2>
            <p className="text-xs text-zinc-400 mt-0.5">Toggle sections on or off without editing any code.</p>
          </div>
          <div className="divide-y divide-zinc-100">
            {SECTION_TOGGLES.map(({ key, label, desc }) => {
              const isOn = config[key] !== false;
              return (
                <div key={key} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-sm font-medium text-zinc-900">{label}</div>
                    <div className="text-xs text-zinc-400">{desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSection(key)}
                    className="flex items-center gap-1.5 ml-4 shrink-0"
                  >
                    {isOn
                      ? <ToggleRight className="w-8 h-8 text-green-500" />
                      : <ToggleLeft className="w-8 h-8 text-zinc-300" />}
                    <span className={`text-xs font-medium w-12 ${isOn ? "text-green-600" : "text-zinc-400"}`}>
                      {isOn ? "On" : "Off"}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Product Sections */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-6">
          <h2 className="text-sm font-semibold text-zinc-900">Featured Product Selections</h2>
          <p className="text-xs text-zinc-400 -mt-4">Manually choose which products appear in each homepage section.</p>
          <ProductSelector section="featuredProductIds" label="Featured Products" />
          <ProductSelector section="trendingProductIds" label="Trending Products" />
          <ProductSelector section="bestSellerProductIds" label="Best Sellers" />
          <ProductSelector section="newArrivalProductIds" label="New Arrivals" />
        </div>

        <button onClick={save} disabled={saving}
          className={`flex items-center gap-2 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50 ${
            saved ? "bg-green-600" : "bg-zinc-900 hover:bg-zinc-700"
          }`}>
          {saved ? <><Check size={14} /> Saved!</> : saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </AdminLayout>
  );
}
