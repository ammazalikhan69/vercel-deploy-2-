import { Link, useLocation } from "wouter";
import { Search, Heart, ShoppingBag, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSettings } from "@/context/SettingsContext";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [location] = useLocation();
  const { settings } = useSettings();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    { name: "Men", path: "/shop?category=men" },
    { name: "Women", path: "/shop?category=women" },
    { name: "Accessories", path: "/shop?category=accessories" },
  ];

  const isHeroTransparent = !isScrolled && location === "/";
  const textColor = isHeroTransparent ? "text-white" : "text-foreground";
  const hoverColor = isHeroTransparent ? "hover:text-gray-300" : "hover:text-accent";

  const announcementEnabled = settings?.announcementEnabled ?? true;
  const announcementText = settings?.announcementText || "Cash on Delivery Available All Over Pakistan  |  Rs. 200 Shipping Charges";
  const announcementBg = settings?.announcementBgColor || "#000000";
  const announcementFg = settings?.announcementTextColor || "#ffffff";
  const announcementCtaText = settings?.announcementCtaText || "";
  const announcementCtaLink = settings?.announcementCtaLink || "";

  return (
    <>
      {/* Single fixed container: announcement bar + nav bar together */}
      <div className="fixed top-0 left-0 right-0 z-50">
        {/* Announcement Bar */}
        <AnimatePresence>
          {announcementEnabled && showAnnouncement && (
            <motion.div
              initial={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ backgroundColor: announcementBg, color: announcementFg }}
              className="overflow-hidden"
            >
              <div className="relative flex items-center justify-center px-8 py-1.5 gap-3">
                <p className="text-[11px] tracking-wide text-center leading-tight">
                  {announcementText}
                </p>
                {announcementCtaText && announcementCtaLink && (
                  <Link
                    href={announcementCtaLink}
                    className="text-[10px] font-bold uppercase tracking-widest underline underline-offset-2 opacity-80 hover:opacity-100 transition-opacity whitespace-nowrap"
                    style={{ color: announcementFg }}
                  >
                    {announcementCtaText}
                  </Link>
                )}
                <button
                  onClick={() => setShowAnnouncement(false)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 transition-opacity"
                  aria-label="Dismiss announcement"
                  style={{ color: announcementFg }}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Header */}
        <header
          className={`transition-all duration-500 ease-in-out ${
            isScrolled || location !== "/"
              ? "bg-white shadow-sm border-b border-gray-100 py-3"
              : "bg-transparent py-4"
          }`}
        >
          {/* Flex layout: left takes flex-1, logo is absolute-centered, right takes flex-1 */}
          <div className="relative flex items-center px-4 md:px-8 max-w-screen-2xl mx-auto">

            {/* LEFT — hamburger on mobile, nav links on desktop */}
            <div className="flex-1 flex items-center">
              {/* Mobile hamburger */}
              <button
                className={`md:hidden p-2 -ml-2 transition-colors ${textColor} ${hoverColor}`}
                onClick={() => setIsMobileMenuOpen(true)}
                data-testid="button-mobile-menu"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Desktop nav */}
              <nav className="hidden md:flex items-center gap-4 lg:gap-7">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.path}
                    className={`text-[11px] font-semibold tracking-widest uppercase transition-colors whitespace-nowrap ${textColor} ${hoverColor} ${
                      location === link.path && link.path !== "/"
                        ? "opacity-100 underline underline-offset-4"
                        : "opacity-80"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>
            </div>

            {/* CENTER — Logo absolutely centered relative to the full header width */}
            <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
              <Link
                href="/"
                className={`pointer-events-auto font-serif font-bold tracking-widest uppercase transition-colors whitespace-nowrap text-lg md:text-xl lg:text-2xl ${textColor}`}
                data-testid="link-logo"
              >
                Fashion Bazar
              </Link>
            </div>

            {/* RIGHT — icons */}
            <div className="flex-1 flex items-center justify-end gap-1 md:gap-2">
              <button
                className={`p-2 transition-colors ${textColor} ${hoverColor}`}
                data-testid="button-search"
                aria-label="Search"
              >
                <Search className="w-6 h-6 md:w-8 md:h-8" />
              </button>
              <Link
                href="/shop"
                className={`p-2 transition-colors hidden md:block ${textColor} ${hoverColor}`}
                aria-label="Wishlist"
              >
                <Heart className="w-4 h-4 md:w-5 md:h-5" />
              </Link>
              <Link
                href="/shop"
                className={`p-2 relative transition-colors ${textColor} ${hoverColor}`}
                aria-label="Cart"
              >
                <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-accent rounded-full" />
              </Link>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] md:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              className="fixed top-0 left-0 bottom-0 w-[78%] max-w-[300px] bg-white z-[60] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                <span className="font-serif font-bold text-lg uppercase tracking-widest">Menu</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                  data-testid="button-close-menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col px-6 py-4 gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-base font-medium uppercase tracking-widest py-4 border-b border-gray-50 hover:text-accent transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>

              <div className="mt-auto px-6 py-6 border-t border-gray-100 flex gap-6 justify-center">
                <Link
                  href="/shop"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex flex-col items-center gap-2 hover:text-accent transition-colors"
                >
                  <Heart className="w-5 h-5" />
                  <span className="text-[10px] uppercase tracking-widest font-semibold">Wishlist</span>
                </Link>
                <Link
                  href="/shop"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex flex-col items-center gap-2 hover:text-accent transition-colors"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span className="text-[10px] uppercase tracking-widest font-semibold">Cart</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
