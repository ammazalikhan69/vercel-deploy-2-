import { useEffect, useState } from "react";
import AdminLayout from "./Layout";
import { settingsApi, type Settings } from "@/lib/api";
import { Check, ToggleLeft, ToggleRight } from "lucide-react";

export default function AdminSettings() {
  const [form, setForm] = useState<Partial<Settings & { newPassword?: string; confirmPassword?: string }>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    settingsApi.get().then(setForm).catch(() => {});
  }, []);

  const set = (key: string, value: string | boolean) => setForm((p) => ({ ...p, [key]: value }));

  const save = async () => {
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match"); return;
    }
    if (form.newPassword && form.newPassword.length < 6) {
      setError("Password must be at least 6 characters"); return;
    }
    setSaving(true); setError("");
    try {
      const { confirmPassword: _, ...payload } = form;
      await settingsApi.update(payload);
      setSaved(true);
      setForm((p) => ({ ...p, newPassword: "", confirmPassword: "" }));
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ label, field, type = "text", placeholder = "" }: {
    label: string; field: string; type?: string; placeholder?: string
  }) => (
    <div>
      <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">{label}</label>
      <input type={type} value={(form as Record<string, string>)[field] || ""} onChange={(e) => set(field, e.target.value)}
        placeholder={placeholder}
        className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors" />
    </div>
  );

  const ColorField = ({ label, field }: { label: string; field: string }) => (
    <div>
      <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={(form as Record<string, string>)[field] || "#000000"}
          onChange={(e) => set(field, e.target.value)}
          className="w-10 h-9 rounded border border-zinc-200 cursor-pointer p-0.5 bg-white"
        />
        <input
          type="text"
          value={(form as Record<string, string>)[field] || ""}
          onChange={(e) => set(field, e.target.value)}
          placeholder="#000000"
          className="flex-1 border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors font-mono"
        />
      </div>
    </div>
  );

  const announcementEnabled = form.announcementEnabled ?? true;

  return (
    <AdminLayout title="Settings">
      <div className="max-w-2xl space-y-6">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3">{error}</div>}

        {/* Store Info */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">Store Information</h2>
          <Field label="Store Name" field="storeName" />
          <Field label="WhatsApp Number" field="whatsappNumber" placeholder="923076802896 (with country code, no +)" />
          <p className="text-xs text-zinc-400 -mt-2">Enter number with country code, no + sign. E.g.: 923076802896</p>
          <Field label="Support Email" field="supportEmail" type="email" placeholder="fashionbazar533@gmail.com" />
          <Field label="Address" field="address" />
        </div>

        {/* Announcement Bar */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-900">Announcement Bar</h2>
            <button
              type="button"
              onClick={() => set("announcementEnabled", !announcementEnabled)}
              className="flex items-center gap-2 text-sm transition-colors"
            >
              {announcementEnabled
                ? <ToggleRight className="w-8 h-8 text-green-500" />
                : <ToggleLeft className="w-8 h-8 text-zinc-300" />}
              <span className={`text-xs font-medium ${announcementEnabled ? "text-green-600" : "text-zinc-400"}`}>
                {announcementEnabled ? "Enabled" : "Disabled"}
              </span>
            </button>
          </div>

          {/* Live Preview */}
          {announcementEnabled && (
            <div
              className="rounded-lg px-4 py-2 text-center text-xs font-medium"
              style={{
                backgroundColor: (form as Record<string, string>).announcementBgColor || "#000000",
                color: (form as Record<string, string>).announcementTextColor || "#ffffff"
              }}
            >
              {(form as Record<string, string>).announcementText || "Your announcement text here…"}
              {(form as Record<string, string>).announcementCtaText && (
                <span className="ml-2 underline font-bold">
                  {(form as Record<string, string>).announcementCtaText}
                </span>
              )}
            </div>
          )}

          <Field
            label="Announcement Text"
            field="announcementText"
            placeholder="Free Delivery Across Pakistan | Cash on Delivery Available"
          />

          <div className="grid grid-cols-2 gap-4">
            <ColorField label="Background Color" field="announcementBgColor" />
            <ColorField label="Text Color" field="announcementTextColor" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="CTA Button Text (optional)" field="announcementCtaText" placeholder="Shop Now" />
            <Field label="CTA Link (optional)" field="announcementCtaLink" placeholder="/shop" />
          </div>
        </div>

        {/* Social Media */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">Social Media</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Facebook" field="facebook" placeholder="https://facebook.com/…" />
            <Field label="Instagram" field="instagram" placeholder="https://instagram.com/…" />
            <Field label="TikTok" field="tiktok" placeholder="https://tiktok.com/…" />
            <Field label="YouTube" field="youtube" placeholder="https://youtube.com/…" />
          </div>
        </div>

        {/* SEO */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">SEO</h2>
          <Field label="Meta Title" field="metaTitle" />
          <div>
            <label className="block text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-medium">Meta Description</label>
            <textarea
              value={(form as Record<string, string>).metaDescription || ""}
              onChange={(e) => set("metaDescription", e.target.value)}
              rows={3}
              className="w-full border border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-zinc-400 transition-colors resize-none"
            />
          </div>
          <Field label="Keywords" field="keywords" placeholder="fashion, pakistan, clothing" />
        </div>

        {/* Admin Credentials */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4 md:p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900">Admin Credentials</h2>
          <Field label="Admin Username" field="adminUsername" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="New Password" field="newPassword" type="password" placeholder="Leave blank to keep current" />
            <Field label="Confirm Password" field="confirmPassword" type="password" placeholder="Repeat new password" />
          </div>
          <p className="text-xs text-zinc-400">Leave password fields blank to keep the current password.</p>
        </div>

        <button onClick={save} disabled={saving}
          className={`flex items-center gap-2 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition-colors disabled:opacity-50 ${
            saved ? "bg-green-600" : "bg-zinc-900 hover:bg-zinc-700"
          }`}>
          {saved ? <><Check size={14} /> Saved!</> : saving ? "Saving…" : "Save Settings"}
        </button>
      </div>
    </AdminLayout>
  );
}
