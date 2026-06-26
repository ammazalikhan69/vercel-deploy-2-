import { useEffect, useState } from "react";
import AdminLayout from "./Layout";
import ImageUpload from "./ImageUpload";
import { categoriesApi, type Category } from "@/lib/api";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

const empty: Partial<Category> = { name: "", slug: "", description: "", image: "", status: "active" };

export default function AdminCategories() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    categoriesApi.listAll().then(setCats).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const startNew = () => { setEditing({ ...empty }); setIsNew(true); setError(""); };
  const startEdit = (c: Category) => { setEditing({ ...c }); setIsNew(false); setError(""); };
  const cancel = () => { setEditing(null); setIsNew(false); setError(""); };

  const autoSlug = (name: string) =>
    name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");

  const save = async () => {
    if (!editing?.name) { setError("Name is required"); return; }
    setSaving(true);
    setError("");
    try {
      if (isNew) {
        const created = await categoriesApi.create(editing);
        setCats((prev) => [...prev, created]);
      } else if (editing.id) {
        const updated = await categoriesApi.update(editing.id, editing);
        setCats((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      }
      setEditing(null);
      setIsNew(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const del = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    await categoriesApi.delete(id).catch(() => {});
    setCats((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <AdminLayout title="Categories">
      <div className="max-w-3xl space-y-4">
        <div className="flex justify-end">
          <button onClick={startNew}
            className="flex items-center gap-2 bg-zinc-900 text-white text-sm px-4 py-2 rounded-lg hover:bg-zinc-700 transition-colors">
            <Plus size={14} /> Add Category
          </button>
        </div>

        {/* Editor */}
        {editing && (
          <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-900">{isNew ? "New Category" : "Edit Category"}</h2>
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Name *</label>
                <input type="text" value={editing.name || ""} onChange={(e) => setEditing((prev) => ({
                  ...prev!, name: e.target.value,
                  slug: isNew ? autoSlug(e.target.value) : prev?.slug,
                }))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Slug</label>
                <input type="text" value={editing.slug || ""} onChange={(e) => setEditing((p) => ({ ...p!, slug: e.target.value }))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Description</label>
                <input type="text" value={editing.description || ""} onChange={(e) => setEditing((p) => ({ ...p!, description: e.target.value }))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400" />
              </div>
              <div>
                <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Status</label>
                <select value={editing.status || "active"} onChange={(e) => setEditing((p) => ({ ...p!, status: e.target.value as "active" | "draft" }))}
                  className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-zinc-400 bg-white">
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <ImageUpload value={editing.image || ""} onChange={(url) => setEditing((p) => ({ ...p!, image: url }))} folder="categories" label="Category Image" />
            <div className="flex gap-3 pt-2">
              <button onClick={save} disabled={saving}
                className="flex items-center gap-2 bg-zinc-900 text-white text-sm px-4 py-2 rounded-lg hover:bg-zinc-700 transition-colors disabled:opacity-50">
                <Check size={13} /> {saving ? "Saving…" : "Save"}
              </button>
              <button onClick={cancel}
                className="flex items-center gap-2 border border-zinc-200 text-zinc-600 text-sm px-4 py-2 rounded-lg hover:bg-zinc-50 transition-colors">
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
              {cats.map((c) => (
                <div key={c.id} className="bg-white rounded-xl border border-zinc-200 p-4 flex items-center gap-3">
                  {c.image
                    ? <img src={c.image} alt={c.name} className="w-12 h-12 object-cover rounded-lg bg-zinc-100 shrink-0" />
                    : <div className="w-12 h-12 rounded-lg bg-zinc-100 shrink-0" />
                  }
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-zinc-900">{c.name}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{c.slug}</div>
                    <span className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                      c.status === "active" ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-500"
                    }`}>{c.status}</span>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button onClick={() => startEdit(c)} className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"><Pencil size={15} /></button>
                    <button onClick={() => del(c.id, c.name)} className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
              {cats.length === 0 && (
                <div className="bg-white rounded-xl border border-zinc-200 px-5 py-12 text-center text-zinc-400 text-sm">No categories yet</div>
              )}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-100 bg-zinc-50">
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Category</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Slug</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Status</th>
                    <th className="text-left text-xs text-zinc-400 font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cats.map((c) => (
                    <tr key={c.id} className="border-b border-zinc-50 hover:bg-zinc-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {c.image && <img src={c.image} alt={c.name} className="w-9 h-9 object-cover rounded bg-zinc-100" />}
                          <span className="text-sm font-medium text-zinc-900">{c.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-zinc-500">{c.slug}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          c.status === "active" ? "bg-green-50 text-green-600" : "bg-zinc-100 text-zinc-500"
                        }`}>{c.status}</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => startEdit(c)} className="p-1.5 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors"><Pencil size={14} /></button>
                          <button onClick={() => del(c.id, c.name)} className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {cats.length === 0 && <tr><td colSpan={4} className="px-5 py-12 text-center text-zinc-400 text-sm">No categories yet</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
