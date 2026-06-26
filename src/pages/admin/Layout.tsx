import { useAdmin } from "@/hooks/useAdmin";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Package, Tag, Star, Home, Settings, LogOut, ChevronRight, Menu, X
} from "lucide-react";

interface Props { children: React.ReactNode; title: string }

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: Tag },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Homepage", href: "/admin/homepage", icon: Home },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children, title }: Props) {
  const { user, loading, logout } = useAdmin();
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) setLocation("/admin/login");
  }, [user, loading, setLocation]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location]);

  if (loading || !user) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const handleLogout = async () => {
    await logout();
    setLocation("/admin/login");
  };

  const NavContent = () => (
    <>
      <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
        <div>
          <div className="text-base font-bold tracking-[0.2em] text-white font-[Cinzel,serif]">FASHION BAZAR</div>
          <div className="text-zinc-500 text-xs mt-0.5">Admin Panel</div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="md:hidden text-zinc-400 hover:text-white p-1 -mr-1"
        >
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = location === href || (href !== "/admin/dashboard" && location.startsWith(href));
          return (
            <button
              key={href}
              onClick={() => setLocation(href)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors text-left group ${
                active
                  ? "bg-white text-zinc-900 font-medium"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <Icon size={15} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight size={12} className="opacity-50" />}
            </button>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-zinc-800 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-7 h-7 rounded-full bg-zinc-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {user.username[0].toUpperCase()}
          </div>
          <span className="text-zinc-300 text-sm truncate">{user.username}</span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-zinc-400 hover:bg-zinc-800 hover:text-red-400 transition-colors"
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-zinc-100 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — desktop: always visible | mobile: slide-in drawer */}
      <aside className={`
        fixed h-full z-40 bg-zinc-950 flex flex-col w-64
        transition-transform duration-200 ease-in-out
        md:translate-x-0 md:w-60
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <NavContent />
      </aside>

      {/* Main */}
      <main className="flex-1 md:ml-60 min-h-screen flex flex-col">
        {/* Top header */}
        <header className="bg-white border-b border-zinc-200 px-4 md:px-8 py-3 md:py-4 flex items-center gap-3 shrink-0 sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-base md:text-lg font-semibold text-zinc-900 flex-1 truncate">{title}</h1>
          <a href="/" target="_blank" rel="noopener noreferrer"
            className="text-xs text-zinc-400 hover:text-zinc-700 transition-colors border border-zinc-200 px-2.5 md:px-3 py-1.5 rounded-md whitespace-nowrap">
            View Store ↗
          </a>
        </header>

        <div className="flex-1 p-4 md:p-8 overflow-auto">{children}</div>
      </main>
    </div>
  );
}
