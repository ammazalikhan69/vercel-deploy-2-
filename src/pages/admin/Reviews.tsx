import { useEffect, useState } from "react";
import AdminLayout from "./Layout";
import { reviewsApi, type Review } from "@/lib/api";
import { Plus, Pencil, Trash2, Check, X, Star } from "lucide-react";

const empty: Partial<Review> = {
  customerName: "", customerCity: "", rating: 5, text: "", isApproved: true, isFeatured: false
};

export default function AdminReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Review> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    reviewsApi.listAll().then(setReviews).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const startNew = () => { setEditing({ ...empty }); setIsNew(true); setError(""); };
  const startEdit = (r: Review) => { setEditing({ ...r }); setIsNew(false); setError(""); };
  const cancel = () => { setEditing(null); setIsNew(false); };

  const save = async () => {
    if (!editing?.customerName || !editing.text) { setError("Name and review text required"); return; }
    setSaving(true); setError("");
    try {
      if (isNew) {
        const created = await reviewsApi.create(editing);
        setReviews((p) => [...p, created]);
      } else if (editing.id) {
        const updated = await reviewsApi.update(editing.id, editing);
        setReviews((p) => p.map((r) => (r.id === updated.id ? updated : r)));
      }
      setEditing(null); setIsNew(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id: string, field: "isApproved" | "isFeatured", current: boolean) => {
    const updated = await reviewsApi.update(id, { [field]: !current }).catch(() => null);
    if (updated) setReviews((p) => p.map((r) => (r.id === id ? updated : r)));
  };

  const del = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    await reviewsApi.delete(id).catch(() => {});
    setReviews((p) => p.filter((r) => r.id !== id));
  };

  const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map((i) => (
        <Star key={i} size={11} className={i <= rating ? "fill-amber-400 text-amber-400" : "text-zinc-200"} />
      ))}
    </div>
  );

  return (
    <AdminLayout title="Reviews">
      <div className="space-y-4">
        <div className="flex justify-end">
          <button onClick={startNew}
            className="flex items-center gap-2 bg-zinc-900 text-white text-sm px-4 py-2 rounded-lg hover:bg-zinc-700 transition-colors">
            <Plus size={14} /> Add Review
          </button>
        </div>

        {editing && (
          <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900">{isNew ? "New Review" : "Edit Review"}</h2>
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Customer Name *</label>
                <input type="text" value={editing.customerName || ""} onChange={(e) => setEditing((p) => ({ ...p!, customerName: e.target.value }))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">City</label>
                <input type="text" value={editing.customerCity || ""} onChange={(e) => setEditing((p) => ({ ...p!, customerCity: e.target.value }))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Rating</label>
                <select value={editing.rating || 5} onChange={(e) => setEditing((p) => ({ ...p!, rating: Number(e.target.value) }))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400 bg-white">
                  {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                </select>
              </div>
              <div className="flex items-center gap-6 sm:pt-5">
                <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                  <input type="checkbox" checked={editing.isApproved ?? true} onChange={(e) => setEditing((p) => ({ ...p!, isApproved: e.target.checked }))}
                    className="w-4 h-4 accent-zinc-900" />
                  Approved
                </label>
                <label className="flex items-center gap-2 text-sm text-zinc-700 cursor-pointer">
                  <input type="checkbox" checked={editing.isFeatured ?? false} onChange={(e) => setEditing((p) => ({ ...p!, isFeatured: e.target.checked }))}
                    className="w-4 h-4 accent-zinc-900" />
                  Featured
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Review Text *</label>
                <textarea value={editing.text || ""} onChange={(e) => setEditing((p) => ({ ...p!, text: e.target.value }))}
                  rows={3}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400 resize-none" />
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={save} disabled={saving}
                className="flex items-center gap-2 bg-zinc-900 text-white text-sm px-4 py-2 rounded-lg hover:bg-zinc-700 disabled:opacity-50">
                <Check size={13} /> {saving ? "Saving…" : "Save"}
              </button>
              <button onClick={cancel} className="flex items-center gap-2 border border-zinc-200 text-zinc-600 text-sm px-4 py-2 rounded-lg hover:bg-zinc-50">
                <X size={13} /> Cancel
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-xl border border-zinc-200">
            <div className="w-5 h-5 border-2 border-zinc-300 border-t-zinc-600 rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="bg-white rounded-xl border border-zinc-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-zinc-900">{r.customerName}</span>
                        {r.customerCity && <span className="text-xs text-zinc-400">{r.customerCity}</span>}
                      </div>
                      <StarRating rating={r.rating} />
                      <p className="text-sm text-zinc-600 mt-2 line-clamp-3">{r.text}</p>
                      <div className="flex items-center gap-2 mt-3">
                        <button onClick={() => toggle(r.id, "isApproved", r.isApproved)}
                          className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${r.isApproved ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-400"}`}>
                          {r.isApproved ? "✓ Approved" : "Not Approved"}
                        </button>
                        <button onClick={() => toggle(r.id, "isFeatured", r.isFeatured)}
                          className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${r.isFeatured ? "bg-amber-50 text-amber-600" : "bg-zinc-100 text-zinc-400"}`}>
                          {r.isFeatured ? "★ Featured" : "Not Featured"}
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button onClick={() => startEdit(r)} className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-lg"><Pencil size={14} /></button>
                      <button onClick={() => del(r.id)} className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
              {reviews.length === 0 && (
                <div className="bg-white rounded-xl border border-zinc-200 px-5 py-12 text-center text-zinc-400 text-sm">No reviews yet</div>
              )}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50">
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Customer</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Review</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Rating</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Approved</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Featured</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((r) => (
                    <tr key={r.id} className="border-b border-zinc-50 hover:bg-zinc-50">
                      <td className="px-5 py-3">
                        <div className="text-sm font-medium text-zinc-900">{r.customerName}</div>
                        <div className="text-xs text-zinc-400">{r.customerCity}</div>
                      </td>
                      <td className="px-5 py-3 text-sm text-zinc-600 max-w-[260px]">
                        <p className="line-clamp-2">{r.text}</p>
                      </td>
                      <td className="px-5 py-3"><StarRating rating={r.rating} /></td>
                      <td className="px-5 py-3">
                        <button onClick={() => toggle(r.id, "isApproved", r.isApproved)}
                          className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${r.isApproved ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-400"}`}>
                          {r.isApproved ? "Yes" : "No"}
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <button onClick={() => toggle(r.id, "isFeatured", r.isFeatured)}
                          className={`text-xs font-medium px-2 py-0.5 rounded-full transition-colors ${r.isFeatured ? "bg-amber-50 text-amber-600" : "bg-zinc-100 text-zinc-400"}`}>
                          {r.isFeatured ? "Yes" : "No"}
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => startEdit(r)} className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded"><Pencil size={14} /></button>
                          <button onClick={() => del(r.id)} className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {reviews.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-zinc-400 text-sm">No reviews yet</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
