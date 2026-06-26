import { Link } from "wouter";
import { type ProductIndex } from "@/lib/api";
import { Star, Heart, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ProductCardProps {
  product: ProductIndex;
  index?: number;
  imageSize?: "thumb" | "medium" | "full";
}

function getImageSrc(product: ProductIndex, size: "thumb" | "medium" | "full"): string {
  if (size === "thumb" && product.thumbImage) return product.thumbImage;
  if (size === "medium" && product.mediumImage) return product.mediumImage;
  return product.image;
}

function AvailabilityBadge({ availability }: { availability?: string }) {
  if (!availability || availability === "available") {
    return (
      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-green-600">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> In Stock
      </span>
    );
  }
  if (availability === "limited") {
    return (
      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-amber-600">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Limited Stock
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold text-red-500">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Sold Out
    </span>
  );
}

export function ProductCard({ product, index = 0, imageSize = "medium" }: ProductCardProps) {
  const discountPercent = product.oldPrice 
    ? Math.round((1 - product.price / product.oldPrice) * 100) 
    : 0;

  const gridImageSrc = getImageSrc(product, imageSize);
  const isSoldOut = product.availability === "soldOut";
  const isLimited = product.availability === "limited";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.1, 0.4) }}
      className="group flex flex-col relative border border-gray-100 hover:border-gray-300 transition-colors bg-white h-full"
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] md:aspect-[4/5] overflow-hidden bg-secondary mb-2 md:mb-3">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="bg-primary text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
              New
            </span>
          )}
          {product.oldPrice && (
            <span className="bg-destructive text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
              {discountPercent}% OFF
            </span>
          )}
          {isSoldOut && (
            <span className="bg-gray-800 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
              Sold Out
            </span>
          )}
          {isLimited && !isSoldOut && (
            <span className="bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
              Limited
            </span>
          )}
          {product.badge && !isSoldOut && (
            <span className="bg-accent text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
              {product.badge}
            </span>
          )}
        </div>

        <Link href={`/product/${product.id}`} className="block h-full">
          <img
            src={gridImageSrc}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 ${isSoldOut ? "opacity-60 grayscale" : ""}`}
          />
        </Link>

        {/* Sold Out Overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <span className="bg-white text-gray-800 font-bold uppercase tracking-widest text-xs px-4 py-2 border border-gray-300">
              Currently Unavailable
            </span>
          </div>
        )}

        {/* Hover Actions — hide if sold out */}
        {!isSoldOut && (
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
            <button className="w-10 h-10 rounded-full bg-white text-primary flex items-center justify-center hover:bg-accent hover:text-white transition-colors shadow-sm opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 duration-300">
              <Heart className="w-5 h-5" />
            </button>
            
            <Dialog>
              <DialogTrigger asChild>
                <button className="w-10 h-10 rounded-full bg-white text-primary flex items-center justify-center hover:bg-accent hover:text-white transition-colors shadow-sm opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 duration-300 delay-75">
                  <Eye className="w-5 h-5" />
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl p-0 overflow-hidden border-none rounded-none">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="aspect-square md:aspect-auto bg-secondary">
                    <img
                      src={getImageSrc(product, "medium")}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-8 flex flex-col">
                    <DialogHeader className="mb-4">
                      <DialogTitle className="font-serif text-2xl">{product.name}</DialogTitle>
                    </DialogHeader>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-accent text-accent' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
                    </div>

                    <div className="mb-3">
                      <AvailabilityBadge availability={product.availability} />
                    </div>
                    
                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-xl font-medium">Rs. {product.price.toLocaleString()}</span>
                      {product.oldPrice && (
                        <span className="text-lg text-muted-foreground line-through">Rs. {product.oldPrice.toLocaleString()}</span>
                      )}
                    </div>
                    
                    <div className="mt-auto flex flex-col gap-3">
                      {!isSoldOut ? (
                        <>
                          <WhatsAppButton productName={product.name} price={product.price} fullWidth />
                          {isLimited && (
                            <p className="text-xs text-amber-600 font-medium text-center">⚠ Only a few items left!</p>
                          )}
                        </>
                      ) : (
                        <div className="w-full bg-gray-100 text-gray-500 py-3 text-center font-semibold uppercase tracking-wider text-sm">
                          Currently Unavailable
                        </div>
                      )}
                      <Button variant="outline" className="w-full" asChild>
                        <Link href={`/product/${product.id}`}>View Full Details</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-grow px-3 pb-3 pt-1 md:px-4 md:pb-4 lg:px-5 lg:pb-5">
        <span className="text-xs text-muted-foreground capitalize mb-1 flex items-center justify-between">
          {product.category}
          <AvailabilityBadge availability={product.availability} />
        </span>
        
        <Link href={`/product/${product.id}`}>
          <h3 className="font-medium text-foreground hover:text-accent transition-colors leading-tight line-clamp-1 mb-1">{product.name}</h3>
        </Link>
        
        <div className="flex items-center gap-1.5 mb-3">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.rating) ? 'fill-accent text-accent' : 'text-gray-300'}`} />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
        </div>
        
        <div className="flex items-center gap-2 mb-4 mt-auto">
          <span className="font-semibold">Rs. {product.price.toLocaleString()}</span>
          {product.oldPrice && (
            <span className="text-xs text-muted-foreground line-through">Rs. {product.oldPrice.toLocaleString()}</span>
          )}
        </div>
        
        <div className="mt-auto">
          {isSoldOut ? (
            <div className="w-full bg-gray-100 text-gray-500 py-2.5 text-center font-bold uppercase tracking-widest text-xs border border-gray-200">
              Sold Out
            </div>
          ) : (
            <div className="block md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
              <WhatsAppButton 
                productName={product.name} 
                price={product.price} 
                className="w-full text-sm py-2.5 h-auto"
                label="Order via WhatsApp"
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
