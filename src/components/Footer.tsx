import { Link } from "wouter";
import { FaFacebook, FaInstagram, FaYoutube, FaTiktok } from "react-icons/fa6";
import { useSettings } from "@/context/SettingsContext";

export function Footer() {
  const { settings } = useSettings();

  const whatsappNumber = settings?.whatsappNumber || "923076802896";
  const email = settings?.supportEmail || "fashionbazar533@gmail.com";
  const address = settings?.address || "Karachi, Pakistan";
  const facebook = settings?.facebook || "";
  const instagram = settings?.instagram || "";
  const tiktok = settings?.tiktok || "";
  const youtube = settings?.youtube || "";

  const formattedWA = whatsappNumber.startsWith("92")
    ? `+${whatsappNumber.slice(0, 2)}-${whatsappNumber.slice(2, 5)}-${whatsappNumber.slice(5)}`
    : `+${whatsappNumber}`;

  return (
    <footer className="bg-primary text-primary-foreground pt-10 md:pt-14 pb-4 md:pb-6">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 mb-10 md:mb-12">
          {/* Brand Info */}
          <div>
            <Link href="/" className="font-serif text-2xl font-bold tracking-widest uppercase block mb-6">
              Fashion Bazar
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Defining modern luxury with curated collections for the discerning individual. Quality, elegance, and timeless style.
            </p>
            <div className="inline-block bg-white/10 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 border border-white/20">
              Cash on Delivery Available
            </div>
            <div className="flex items-center gap-4">
              {instagram && (
                <a href={instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-accent hover:text-primary transition-colors">
                  <FaInstagram className="w-5 h-5" />
                </a>
              )}
              {facebook && (
                <a href={facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-accent hover:text-primary transition-colors">
                  <FaFacebook className="w-5 h-5" />
                </a>
              )}
              {tiktok && (
                <a href={tiktok} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-accent hover:text-primary transition-colors">
                  <FaTiktok className="w-4 h-4" />
                </a>
              )}
              {youtube && (
                <a href={youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-accent hover:text-primary transition-colors">
                  <FaYoutube className="w-5 h-5" />
                </a>
              )}
              {!instagram && !facebook && !tiktok && !youtube && (
                <span className="text-gray-500 text-xs">Social links coming soon</span>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg font-semibold uppercase tracking-wider mb-6">Explore</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><Link href="/shop" className="hover:text-white transition-colors">New Arrivals</Link></li>
              <li><Link href="/shop?category=men" className="hover:text-white transition-colors">Men's Collection</Link></li>
              <li><Link href="/shop?category=women" className="hover:text-white transition-colors">Women's Collection</Link></li>
              <li><Link href="/shop?category=accessories" className="hover:text-white transition-colors">Accessories</Link></li>
              <li><Link href="/shop" className="hover:text-white transition-colors">Lookbook</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-serif text-lg font-semibold uppercase tracking-wider mb-6">Customer Care</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li>
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Contact Us on WhatsApp
                </a>
              </li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Size Guide</a></li>
              <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Track Order</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg font-semibold uppercase tracking-wider mb-6">Contact</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              {address && <li>{address}</li>}
              {email && (
                <li>
                  <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                    {email}
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp: {formattedWA}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between text-xs md:text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Fashion Bazar. All rights reserved.</p>
          <div className="flex gap-4 md:gap-6 mt-3 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
