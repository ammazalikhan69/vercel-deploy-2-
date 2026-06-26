import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { productsApi, type Product, type ProductIndex } from "@/lib/api";
import { useState, useEffect } from "react";
import { Star, ShieldCheck, ChevronRight, Heart, Truck, RotateCcw } from "lucide-react";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ProductCard } from "@/components/ProductCard";

export default function ProductDetail() {
  const params = useParams();
  const id = params.id;
  
  const { data: product, isLoading, isError } = useQuery<Product>({
    queryKey: ["product", id],
    queryFn: () => productsApi.get(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });

  const { data: productIndex = [] } = useQuery<ProductIndex[]>({
    queryKey: ["products-index"],
    queryFn: () => productsApi.index(),
    staleTime: 5 * 60 * 1000,
    enabled: !!product,
  });

  const [mainImage, setMainImage] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (product) {
      setMainImage(product.image);
      window.scrollTo(0, 0);
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="pt-20 md:pt-24 pb-20 md:pb-24">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 mb-12 md:mb-24 animate-pulse">
            <div className="aspect-[3/4] bg-gray-200" />
            <div className="space-y-4 pt-4">
              <div className="h-8 bg-gray-200 rounded w-3/4" />
              <div className="h-6 bg-gray-200 rounded w-1/2" />
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-2/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center">
        <h1 className="text-3xl font-serif font-bold mb-4">Product Not Found</h1>
        <Link href="/shop" className="text-accent hover:underline uppercase tracking-wider text-sm font-semibold">
          Return to Shop
        </Link>
      </div>
    );
  }

  const relatedProducts = productIndex
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const galleryImages = product.gallery && product.gallery.length > 0
    ? [product.image, ...product.gallery]
    : [product.image, product.image, product.image];

  const displayImage = mainImage || product.image;

  return (
    <div className="pt-20 md:pt-24 pb-20 md:pb-24">
      <div className="container mx-auto px-4 md:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center flex-wrap gap-2 text-xs md:text-sm text-muted-foreground mb-6 md:mb-8">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="w-3 h-3 md:w-4 md:h-4" />
          <Link href="/shop" className="hover:text-foreground">Shop</Link>
          <ChevronRight className="w-3 h-3 md:w-4 md:h-4" />
          <Link href={`/shop?category=${product.category}`} className="hover:text-foreground capitalize">{product.category}</Link>
          <ChevronRight className="w-3 h-3 md:w-4 md:h-4" />
          <span className="text-foreground truncate max-w-[150px] sm:max-w-none">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-16 mb-12 md:mb-24">
          
          {/* Images */}
          <div className="flex flex-col md:flex-row gap-2 md:gap-4">
            <div className="flex md:flex-col gap-2 md:gap-4 overflow-x-auto md:w-24 flex-shrink-0 hide-scrollbar order-2 md:order-1 pb-1 md:pb-0">
              {galleryImages.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => setMainImage(img)}
                  className={`aspect-[3/4] w-16 md:w-auto bg-secondary border-2 transition-colors flex-shrink-0 ${displayImage === img ? 'border-primary' : 'border-transparent'}`}
                >
                  <img src={img} alt="Thumbnail" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex-1 bg-secondary aspect-[3/4] overflow-hidden relative cursor-zoom-in group order-1 md:order-2 max-h-[50vh] md:max-h-none">
              <img 
                src={displayImage} 
                alt={product.name} 
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover md:group-hover:scale-110 transition-transform duration-500 origin-center" 
              />
              {product.isNew && <span className="absolute top-4 left-4 bg-primary text-white text-xs font-bold uppercase tracking-wider px-3 py-1">New</span>}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <h1 className="font-serif text-3xl md:text-5xl font-bold mb-3 md:mb-4">{product.name}</h1>
            
            <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 md:w-5 md:h-5 ${i < Math.floor(product.rating) ? 'fill-accent text-accent' : 'text-gray-300'}`} />
                ))}
              </div>
              <span className="text-xs md:text-sm text-muted-foreground">{product.reviewCount} Reviews</span>
            </div>

            <div className="flex items-center gap-3 md:gap-4 mb-4">
              <span className="text-2xl md:text-3xl font-medium">Rs. {product.price.toLocaleString()}</span>
              {product.oldPrice && (
                <span className="text-lg md:text-xl text-muted-foreground line-through">Rs. {product.oldPrice.toLocaleString()}</span>
              )}
              {product.oldPrice && (
                <span className="text-sm font-bold text-red-600 bg-red-50 px-2 py-0.5">
                  {Math.round((1 - product.price / product.oldPrice) * 100)}% OFF
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 mb-6 md:mb-8">
              {product.availability === "available" && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-green-700">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                  In Stock
                </span>
              )}
              {product.availability === "limited" && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-amber-700">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                  Limited Stock — Order Soon
                </span>
              )}
              {product.availability === "soldOut" && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-red-700">
                  <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                  Sold Out
                </span>
              )}
              {product.badge && (
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 bg-primary text-white">
                  {product.badge}
                </span>
              )}
            </div>

            <p className="text-base md:text-lg text-gray-600 leading-relaxed mb-6 md:mb-8">
              {product.description}
            </p>

            {product.features && product.features.length > 0 && (
              <div className="mb-8 md:mb-10">
                <h3 className="font-serif text-base md:text-lg font-bold uppercase tracking-widest mb-3 md:mb-4 border-b border-gray-200 pb-2">Details & Features</h3>
                <ul className="space-y-2 list-disc list-inside pl-2 md:pl-4 text-sm md:text-base text-gray-600">
                  {product.features.map((feature, i) => (
                    <li key={i}>{feature}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mb-8">
              <div className="hidden sm:block sm:flex-1">
                <WhatsAppButton 
                  productName={product.name} 
                  price={product.price} 
                  className="py-4 md:py-6 text-base md:text-lg h-full"
                  label="Order via WhatsApp"
                  fullWidth
                />
              </div>
              <button className="w-full sm:w-auto px-6 py-4 border border-gray-200 flex items-center justify-center gap-2 hover:border-black hover:text-accent transition-colors font-medium uppercase tracking-wider text-sm">
                <Heart className="w-5 h-5" /> Wishlist
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-gray-100 p-4 md:p-6 bg-gray-50">
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 md:w-6 md:h-6 text-gray-400 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">Cash on Delivery</h4>
                  <p className="text-xs text-muted-foreground">All over Pakistan — Rs. 200 shipping</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RotateCcw className="w-5 h-5 md:w-6 md:h-6 text-gray-400 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm">7-Day Returns</h4>
                  <p className="text-xs text-muted-foreground">Easy return process</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-gray-200 pt-12 md:pt-16">
            <h2 className="font-serif text-2xl md:text-3xl font-bold mb-8 md:mb-10 text-center">You May Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Mobile WhatsApp Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] sm:hidden z-40">
        <WhatsAppButton 
          productName={product.name} 
          price={product.price} 
          className="py-4 text-base shadow-lg"
          label="Order via WhatsApp"
          fullWidth
        />
      </div>
    </div>
  );
}
