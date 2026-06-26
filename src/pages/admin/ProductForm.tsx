import { useEffect, useRef, useState } from "react";
import AdminLayout from "./Layout";
import ImageUpload from "./ImageUpload";
import { productsApi, type Product } from "@/lib/api";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Plus, X, GripVertical, Upload, Loader2 } from "lucide-react";

async function compressImage(file: File, maxDim = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) { height = Math.round((height / width) * maxDim); width = maxDim; }
          else { width = Math.round((width / height) * maxDim); height = maxDim; }
        }
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const CATEGORIES = ["men", "women", "shoes", "watches", "accessories", "bags"];

const BADGE_OPTIONS = [
  "Best Seller", "New Arrival", "Trending", "Hot Deal",
  "Recommended", "Limited Stock", "Premium Quality", "Sale",
];

const empty: Partial<Product> = {
  name: "", slug: "", category: "men", price: 0, oldPrice: null,
  description: "", features: [], image: "", gallery: [],
  status: "active", availability: "available", badge: "",
  isFeatured: false, isTrending: false, isBestSeller: false, isNew: false,
  rating: 5.0, reviewCount: 0,
};

export default function ProductForm() {
  const params = useParams<{ id?: string }>();
  const isEdit = !!params.id;
  const [, setLocation] = useLocation();
  const [form, setForm] = useState<Partial<Product>>(empty);
  const [featureInput, setFeatureInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [galleryUploading, setGalleryUploading] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEdit && params.id) {
      productsApi.get(params.id).then(setForm).catch(() => setError("Product not found"));
    }
  }, [isEdit, params.id]);

  const set = (key: keyof Product, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleMainImageUpload = (result: { url: string }) => {
    setForm((prev) => ({ ...prev, image: result.url }));
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setGalleryUploading(true);
    try {
      const dataUrls = await Promise.all(Array.from(files).map((f) => compressImage(f)));
      setForm((prev) => ({ ...prev, gallery: [...(prev.gallery || []), ...dataUrls] }));
    } catch {
      setError("Gallery upload failed. Please try again.");
    } finally {
      setGalleryUploading(false);
    }
  };

  const removeGalleryImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((_, i) => i !== index),
    }));
  };

  const addFeature = () => {
    if (!featureInput.trim()) return;
    setForm((prev) => ({ ...prev, features: [...(prev.features || []), featureInput.trim()] }));
    setFeatureInput("");
  };

  const autoSlug = (name: string) =>
    name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (isEdit && params.id) {
        await productsApi.update(params.id, form);
      } else {
        await productsApi.create(form);
      }
      setLocation("/admin/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title={isEdit ? "Edit Product" : "Add Product"}>
      <div className="max-w-3xl mx-auto">
        <button onClick={() => setLocation("/admin/products")}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-700 transition-colors mb-6">
          <ArrowLeft size={14} /> Back to Products
        </button>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3">{error}</div>}

          {/* Basic Info */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900">Basic Information</h2>

            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Product Name *</label>
              <input type="text" required value={form.name || ""} onChange={(e) => {
                set("name", e.target.value);
                if (!isEdit) set("slug", autoSlug(e.target.value));
              }}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Slug</label>
                <input type="text" value={form.slug || ""} onChange={(e) => set("slug", e.target.value)}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Category *</label>
                <select value={form.category || "men"} onChange={(e) => set("category", e.target.value)}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 bg-white transition-colors capitalize">
                  {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Price (PKR) *</label>
                <input type="number" required min={0} value={form.price || ""} onChange={(e) => set("price", Number(e.target.value))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Old Price (PKR)</label>
                <input type="number" min={0} value={form.oldPrice || ""} onChange={(e) => set("oldPrice", e.target.value ? Number(e.target.value) : null)}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors"
                  placeholder="Optional" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Status</label>
                <select value={form.status || "active"} onChange={(e) => set("status", e.target.value)}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 bg-white transition-colors">
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Availability</label>
                <select value={form.availability || "available"} onChange={(e) => set("availability", e.target.value)}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 bg-white transition-colors">
                  <option value="available">✅ Available (In Stock)</option>
                  <option value="limited">⚠️ Limited Stock</option>
                  <option value="soldOut">❌ Sold Out</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Description</label>
              <textarea value={form.description || ""} onChange={(e) => set("description", e.target.value)}
                rows={4}
                className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors resize-none" />
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900">Product Features</h2>
            <div className="flex gap-2">
              <input type="text" value={featureInput} onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addFeature(); } }}
                placeholder="Add a feature…"
                className="flex-1 border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
              <button type="button" onClick={addFeature}
                className="flex items-center gap-1.5 bg-zinc-900 text-white text-sm px-3 py-2 rounded-lg hover:bg-zinc-700 transition-colors shrink-0">
                <Plus size={13} /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(form.features || []).map((f, i) => (
                <div key={i} className="flex items-center gap-1.5 bg-zinc-100 text-zinc-700 text-xs px-3 py-1.5 rounded-full">
                  {f}
                  <button type="button" onClick={() => set("features", (form.features || []).filter((_, idx) => idx !== i))}>
                    <X size={11} />
                  </button>
                </div>
              ))}
              {(form.features || []).length === 0 && <span className="text-xs text-zinc-400">No features added yet</span>}
            </div>
          </div>

          {/* Images */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900">Product Images</h2>

            <ImageUpload
              value={form.image || ""}
              onChange={(url) => set("image", url)}
              onUploadComplete={handleMainImageUpload}
              folder="products"
              label="Main Image (Primary)"
            />

            {/* Gallery */}
            <div>
              <label className="block text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">
                Gallery Images ({(form.gallery || []).length})
              </label>

              {/* Gallery Grid */}
              {(form.gallery || []).length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-3">
                  {(form.gallery || []).map((img, i) => (
                    <div key={i} className="relative group aspect-square rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200">
                      <img src={img} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(i)}
                          className="w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <div className="absolute top-1 left-1">
                        <GripVertical size={12} className="text-white/70" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Button */}
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleGalleryUpload(e.target.files)}
              />
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={galleryUploading}
                className="flex items-center gap-2 border-2 border-dashed border-zinc-300 hover:border-zinc-400 text-zinc-500 hover:text-zinc-700 text-sm px-4 py-3 rounded-lg w-full justify-center transition-colors disabled:opacity-50"
              >
                {galleryUploading
                  ? <><Loader2 size={14} className="animate-spin" /> Processing…</>
                  : <><Upload size={14} /> Add Gallery Images (multiple allowed)</>
                }
              </button>
              <p className="text-xs text-zinc-400 mt-1">You can select multiple images at once. Click the × to remove any image.</p>
            </div>
          </div>

          {/* Badges */}
          <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900">Badges & Visibility</h2>

            {/* Custom Badge */}
            <div>
              <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">
                Product Badge (shown on card)
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {BADGE_OPTIONS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => set("badge", form.badge === b ? "" : b)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                      form.badge === b
                        ? "bg-zinc-900 text-white border-zinc-900"
                        : "border-zinc-200 text-zinc-600 hover:border-zinc-400"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={form.badge || ""}
                onChange={(e) => set("badge", e.target.value)}
                placeholder="Or type a custom badge…"
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400 transition-colors"
              />
              {form.badge && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-zinc-500">Preview:</span>
                  <span className="bg-accent text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                    {form.badge}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([
                ["isFeatured", "Featured Product"],
                ["isTrending", "Trending"],
                ["isBestSeller", "Best Seller"],
                ["isNew", "New Arrival"],
              ] as [keyof Product, string][]).map(([key, label]) => (
                <label key={key} className="flex items-center gap-3 p-3 border border-zinc-200 rounded-lg cursor-pointer hover:bg-zinc-50 transition-colors">
                  <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => set(key, e.target.checked)}
                    className="w-4 h-4 rounded accent-zinc-900" />
                  <span className="text-sm text-zinc-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pb-4">
            <button type="submit" disabled={saving}
              className="bg-zinc-900 text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-zinc-700 transition-colors disabled:opacity-50">
              {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Product"}
            </button>
            <button type="button" onClick={() => setLocation("/admin/products")}
              className="border border-zinc-200 text-zinc-600 text-sm px-6 py-2.5 rounded-lg hover:bg-zinc-50 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
