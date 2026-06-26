import { useEffect, useState } from "react";
import AdminLayout from "./Layout";
import { productsApi, type Product } from "@/lib/api";
import { useLocation } from "wouter";
import { Plus, Pencil, Trash2, Search, ChevronDown, CheckSquare, Square, Loader2 } from "lucide-react";

type AvailabilityFilter = "" | "available" | "limited" | "soldOut";
type StatusFilter = "" | "active" | "draft";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);
  const [, setLocation] = useLocation();

  const load = () => {
    setLoading(true);
    productsApi.listAll()
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await productsApi.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setSelected((prev) => { const s = new Set(prev); s.delete(id); return s; });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  const categories = Array.from(new Set(products.map((p) => p.category))).sort();

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !categoryFilter || p.category === categoryFilter;
    const matchStatus = !statusFilter || p.status === statusFilter;
    const matchAvailability = !availabilityFilter || (p.availability || "available") === availabilityFilter;
    return matchSearch && matchCategory && matchStatus && matchAvailability;
  });

  const allSelected = filtered.length > 0 && filtered.every((p) => selected.has(p.id));
  const someSelected = selected.size > 0;

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const s = new Set(prev);
      if (s.has(id)) s.delete(id); else s.add(id);
      return s;
    });
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelected((prev) => {
        const s = new Set(prev);
        filtered.forEach((p) => s.delete(p.id));
        return s;
      });
    } else {
      setSelected((prev) => {
        const s = new Set(prev);
        filtered.forEach((p) => s.add(p.id));
        return s;
      });
    }
  };

  const bulkUpdate = async (updates: Partial<Product>) => {
    if (selected.size === 0) return;
    setBulkLoading(true);
    try {
      await Promise.all(
        Array.from(selected).map((id) => productsApi.update(id, updates))
      );
      await load();
      setSelected(new Set());
    } catch (err) {
      alert(err instanceof Error ? err.message : "Bulk update failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const bulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(`Delete ${selected.size} selected product(s)? This cannot be undone.`)) return;
    setBulkLoading(true);
    try {
      await Promise.all(Array.from(selected).map((id) => productsApi.delete(id)));
      setProducts((prev) => prev.filter((p) => !selected.has(p.id)));
      setSelected(new Set());
    } catch (err) {
      alert(err instanceof Error ? err.message : "Bulk delete failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const availabilityLabel: Record<string, { text: string; color: string }> = {
    available: { text: "In Stock", color: "bg-green-50 text-green-600" },
    limited: { text: "Limited", color: "bg-amber-50 text-amber-600" },
    soldOut: { text: "Sold Out", color: "bg-red-50 text-red-500" },
  };

  return (
    <AdminLayout title="Products">
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:border-zinc-400 bg-white"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="appearance-none border border-zinc-200 rounded-lg pl-3 pr-7 py-2 text-sm bg-white focus:outline-none focus:border-zinc-400 capitalize"
              >
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c} className="capitalize">{c}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="appearance-none border border-zinc-200 rounded-lg pl-3 pr-7 py-2 text-sm bg-white focus:outline-none focus:border-zinc-400"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
                className="appearance-none border border-zinc-200 rounded-lg pl-3 pr-7 py-2 text-sm bg-white focus:outline-none focus:border-zinc-400"
              >
                <option value="">All Availability</option>
                <option value="available">In Stock</option>
                <option value="limited">Limited</option>
                <option value="soldOut">Sold Out</option>
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            </div>

            <button
              onClick={() => setLocation("/admin/products/new")}
              className="flex items-center gap-2 bg-zinc-900 text-white text-sm px-3 md:px-4 py-2 rounded-lg hover:bg-zinc-700 transition-colors whitespace-nowrap shrink-0 ml-auto"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Add Product</span>
            </button>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {someSelected && (
          <div className="flex items-center gap-3 bg-zinc-900 text-white px-4 py-2.5 rounded-lg">
            <span className="text-sm font-medium">{selected.size} selected</span>
            <div className="flex items-center gap-2 ml-auto flex-wrap">
              {bulkLoading && <Loader2 size={14} className="animate-spin" />}
              <button
                onClick={() => bulkUpdate({ availability: "available" })}
                disabled={bulkLoading}
                className="text-xs bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                Mark Available
              </button>
              <button
                onClick={() => bulkUpdate({ availability: "soldOut" })}
                disabled={bulkLoading}
                className="text-xs bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                Mark Sold Out
              </button>
              <button
                onClick={() => bulkUpdate({ status: "active" })}
                disabled={bulkLoading}
                className="text-xs bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                Activate
              </button>
              <button
                onClick={() => bulkUpdate({ isFeatured: true })}
                disabled={bulkLoading}
                className="text-xs bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                Feature
              </button>
              <button
                onClick={bulkDelete}
                disabled={bulkLoading}
                className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                Delete All
              </button>
              <button
                onClick={() => setSelected(new Set())}
                className="text-xs text-zinc-400 hover:text-white transition-colors ml-1"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16 bg-white rounded-xl border border-zinc-200">
            <div className="w-5 h-5 border-2 border-zinc-300 border-t-zinc-600 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-zinc-200 px-5 py-12 text-center text-zinc-400 text-sm">
            {search || categoryFilter || statusFilter || availabilityFilter
              ? "No products match your filters"
              : "No products yet — add your first product"}
          </div>
        ) : (
          <>
            {/* Mobile card list */}
            <div className="md:hidden space-y-3">
              {filtered.map((p) => {
                const avail = p.availability || "available";
                const av = availabilityLabel[avail] || availabilityLabel.available;
                return (
                  <div
                    key={p.id}
                    className={`bg-white rounded-xl border transition-colors p-4 ${selected.has(p.id) ? "border-zinc-900" : "border-zinc-200"}`}
                  >
                    <div className="flex items-start gap-3">
                      <button onClick={() => toggleSelect(p.id)} className="mt-0.5 shrink-0">
                        {selected.has(p.id)
                          ? <CheckSquare size={16} className="text-zinc-900" />
                          : <Square size={16} className="text-zinc-300" />}
                      </button>
                      <img src={p.image} alt={p.name} className="w-14 h-14 object-cover rounded-lg bg-zinc-100 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-zinc-900 truncate">{p.name}</div>
                        <div className="text-xs text-zinc-400 mt-0.5 capitalize">{p.category}</div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-sm font-medium text-zinc-900">Rs. {p.price.toLocaleString()}</span>
                          {p.oldPrice && <span className="text-xs text-zinc-400 line-through">Rs. {p.oldPrice.toLocaleString()}</span>}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${av.color}`}>{av.text}</span>
                          {p.isFeatured && <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">Featured</span>}
                          {p.isTrending && <span className="text-xs bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded">Trending</span>}
                          {p.isBestSeller && <span className="text-xs bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded">Best Seller</span>}
                          {p.isNew && <span className="text-xs bg-green-50 text-green-600 px-1.5 py-0.5 rounded">New</span>}
                          {p.badge && <span className="text-xs bg-accent/10 text-accent px-1.5 py-0.5 rounded">{p.badge}</span>}
                          <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${
                            p.status === "active" ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-500"
                          }`}>{p.status}</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          onClick={() => setLocation(`/admin/products/${p.id}/edit`)}
                          className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"
                        ><Pencil size={15} /></button>
                        <button
                          onClick={() => handleDelete(p.id, p.name)}
                          disabled={deleting === p.id}
                          className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                        ><Trash2 size={15} /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50">
                    <th className="px-4 py-3 w-8">
                      <button onClick={toggleSelectAll}>
                        {allSelected
                          ? <CheckSquare size={15} className="text-zinc-900" />
                          : <Square size={15} className="text-zinc-300" />}
                      </button>
                    </th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-4 py-3">Product</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-4 py-3">Category</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-4 py-3">Price</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-4 py-3">Availability</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-4 py-3">Badges</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-4 py-3">Status</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => {
                    const avail = p.availability || "available";
                    const av = availabilityLabel[avail] || availabilityLabel.available;
                    return (
                      <tr key={p.id} className={`border-b border-zinc-50 transition-colors ${selected.has(p.id) ? "bg-zinc-50" : "hover:bg-zinc-50"}`}>
                        <td className="px-4 py-3 w-8">
                          <button onClick={() => toggleSelect(p.id)}>
                            {selected.has(p.id)
                              ? <CheckSquare size={15} className="text-zinc-900" />
                              : <Square size={15} className="text-zinc-300" />}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded bg-zinc-100 shrink-0" />
                            <div>
                              <div className="text-sm font-medium text-zinc-900 max-w-[180px] truncate">{p.name}</div>
                              <div className="text-xs text-zinc-400">{p.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-zinc-500 capitalize">{p.category}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-zinc-900">Rs. {p.price.toLocaleString()}</div>
                          {p.oldPrice && <div className="text-xs text-zinc-400 line-through">Rs. {p.oldPrice.toLocaleString()}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${av.color}`}>{av.text}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {p.isFeatured && <span className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">Featured</span>}
                            {p.isTrending && <span className="text-xs bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded">Trending</span>}
                            {p.isBestSeller && <span className="text-xs bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded">Best Seller</span>}
                            {p.isNew && <span className="text-xs bg-green-50 text-green-600 px-1.5 py-0.5 rounded">New</span>}
                            {p.badge && <span className="text-xs bg-accent/10 text-accent px-1.5 py-0.5 rounded">{p.badge}</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            p.status === "active" ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-500"
                          }`}>{p.status}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => setLocation(`/admin/products/${p.id}/edit`)}
                              className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors"
                            ><Pencil size={14} /></button>
                            <button onClick={() => handleDelete(p.id, p.name)} disabled={deleting === p.id}
                              className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-40"
                            ><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="text-xs text-zinc-400">
          {filtered.length} product{filtered.length !== 1 ? "s" : ""}
          {products.length !== filtered.length && ` (filtered from ${products.length})`}
        </div>
      </div>
    </AdminLayout>
  );
}
