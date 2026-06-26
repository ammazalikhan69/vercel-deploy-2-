import { useEffect, useState } from "react";
import AdminLayout from "./Layout";
import { productsApi, categoriesApi, reviewsApi, type Product } from "@/lib/api";
import { Package, Tag, Star, TrendingUp, Plus } from "lucide-react";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<number>(0);
  const [reviews, setReviews] = useState<number>(0);
  const [, setLocation] = useLocation();

  useEffect(() => {
    productsApi.listAll().then(setProducts).catch(() => {});
    categoriesApi.listAll().then((c) => setCategories(c.length)).catch(() => {});
    reviewsApi.listAll().then((r) => setReviews(r.length)).catch(() => {});
  }, []);

  const featured = products.filter((p) => p.isFeatured).length;
  const active = products.filter((p) => p.status === "active").length;
  const recent = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  const stats = [
    { label: "Total Products", value: products.length, icon: Package, color: "bg-blue-50 text-blue-600" },
    { label: "Active Products", value: active, icon: TrendingUp, color: "bg-green-50 text-green-600" },
    { label: "Categories", value: categories, icon: Tag, color: "bg-purple-50 text-purple-600" },
    { label: "Reviews", value: reviews, icon: Star, color: "bg-amber-50 text-amber-600" },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white rounded-xl border border-zinc-200 p-4 md:p-5">
              <div className={`w-8 h-8 md:w-9 md:h-9 rounded-lg ${color} flex items-center justify-center mb-3`}>
                <Icon size={16} />
              </div>
              <div className="text-xl md:text-2xl font-bold text-zinc-900">{value}</div>
              <div className="text-xs md:text-sm text-zinc-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-5">
          <h2 className="text-sm font-semibold text-zinc-900 mb-3">Quick Actions</h2>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setLocation("/admin/products/new")}
              className="flex items-center gap-2 bg-zinc-900 text-white text-sm px-4 py-2 rounded-lg hover:bg-zinc-700 transition-colors">
              <Plus size={14} /> Add Product
            </button>
            <button onClick={() => setLocation("/admin/categories")}
              className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-700 text-sm px-4 py-2 rounded-lg hover:bg-zinc-50 transition-colors">
              <Tag size={14} /> Manage Categories
            </button>
            <button onClick={() => setLocation("/admin/reviews")}
              className="flex items-center gap-2 bg-white border border-zinc-200 text-zinc-700 text-sm px-4 py-2 rounded-lg hover:bg-zinc-50 transition-colors">
              <Star size={14} /> Manage Reviews
            </button>
          </div>
        </div>

        {/* Recent products */}
        <div className="bg-white rounded-xl border border-zinc-200">
          <div className="px-4 md:px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900">Recent Products</h2>
            <button onClick={() => setLocation("/admin/products")}
              className="text-xs text-zinc-400 hover:text-zinc-700 transition-colors">View all →</button>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-zinc-50">
            {recent.map((p) => (
              <div key={p.id} className="px-4 py-3 flex items-center gap-3">
                <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded bg-zinc-100 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-zinc-900 truncate">{p.name}</div>
                  <div className="text-xs text-zinc-400 capitalize">{p.category} · Rs. {p.price.toLocaleString()}</div>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${
                  p.status === "active" ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-500"
                }`}>{p.status}</span>
              </div>
            ))}
            {recent.length === 0 && (
              <div className="px-4 py-8 text-center text-zinc-400 text-sm">No products yet</div>
            )}
          </div>

          {/* Desktop table */}
          <table className="hidden md:table w-full">
            <thead>
              <tr className="border-b border-zinc-100">
                <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Product</th>
                <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Category</th>
                <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Price</th>
                <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((p) => (
                <tr key={p.id} className="border-b border-zinc-50 hover:bg-zinc-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-9 h-9 object-cover rounded bg-zinc-100" />
                      <span className="text-sm font-medium text-zinc-900 truncate max-w-[180px]">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-zinc-500 capitalize">{p.category}</td>
                  <td className="px-5 py-3 text-sm text-zinc-900 font-medium">Rs. {p.price.toLocaleString()}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      p.status === "active" ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-500"
                    }`}>{p.status}</span>
                  </td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-zinc-400 text-sm">No products yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
