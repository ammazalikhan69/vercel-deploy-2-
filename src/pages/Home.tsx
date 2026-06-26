import { motion, useScroll, useTransform } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { productsApi, reviewsApi, homepageApi, type ProductIndex, type Review, type HomepageConfig } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { Link } from "wouter";
import { 
  ArrowRight, ShieldCheck, Truck, Package, Headphones, 
  Star
} from "lucide-react";
import { useRef } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const fallbackReviews = [
  { name: "Ahmed Khan", city: "Karachi", text: "Product quality bohat achi thi. Delivery bhi time par mil gayi. Definitely recommend karunga!" },
  { name: "Fatima Ahmed", city: "Lahore", text: "Expected se bhi better quality nikli. Fabric bahut soft aur premium feel hai. Dobara order zaroor karunga." },
  { name: "Muhammad Ali", city: "Islamabad", text: "WhatsApp pe response bahut fast tha. Order confirm hone ke baad 3 din mein delivery aa gayi. Excellent service!" },
  { name: "Ayesha Noor", city: "Faisalabad", text: "Pehle darr tha ke online order karun ya nahi, lekin packaging aur quality dekh ke shukar mana. 5 stars!" },
  { name: "Hassan Raza", city: "Multan", text: "COD option ke wajah se bahut comfortable feel hua. Product bilkul waisa hi tha jaise website pe tha." },
  { name: "Sana Malik", city: "Rawalpindi", text: "Fabric quality outstanding hai. Price ke hisab se bahut zyada value mili. Fashion Bazar se zaroor dobara kharidungi." },
];

const categoriesData = [
  { name: "Men's Fashion", img: "/images/cat-men.webp", path: "/shop?category=men" },
  { name: "Women's Fashion", img: "/images/cat-women.webp", path: "/shop?category=women" },
  { name: "Accessories", img: "/images/prod-4.webp", path: "/shop?category=accessories" },
];

function ProductSkeleton() {
  return (
    <div className="animate-pulse border border-gray-100 bg-white h-full">
      <div className="aspect-[3/4] bg-gray-200" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-1/3" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
  );
}

function on(config: Partial<HomepageConfig> | undefined, key: keyof HomepageConfig): boolean {
  if (!config) return true;
  const val = config[key];
  return val !== false;
}

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const { data: homepageConfig } = useQuery<HomepageConfig>({
    queryKey: ["homepage-config"],
    queryFn: () => homepageApi.get(),
    staleTime: 5 * 60 * 1000,
  });

  const { data: bestSellers = [], isLoading: bsLoading } = useQuery<ProductIndex[]>({
    queryKey: ["products-bestsellers"],
    queryFn: () => productsApi.list({ bestSeller: "true", limit: "4" }) as Promise<ProductIndex[]>,
    staleTime: 5 * 60 * 1000,
  });

  const { data: trending = [], isLoading: trendingLoading } = useQuery<ProductIndex[]>({
    queryKey: ["products-trending"],
    queryFn: () => productsApi.list({ trending: "true", limit: "4" }) as Promise<ProductIndex[]>,
    staleTime: 5 * 60 * 1000,
  });

  const { data: newArrivals = [], isLoading: newLoading } = useQuery<ProductIndex[]>({
    queryKey: ["products-new"],
    queryFn: () => productsApi.list({ isNew: "true", limit: "4" }) as Promise<ProductIndex[]>,
    staleTime: 5 * 60 * 1000,
  });

  const { data: apiReviews = [] } = useQuery<Review[]>({
    queryKey: ["reviews-featured"],
    queryFn: () => reviewsApi.list({ featured: "true" }),
    staleTime: 5 * 60 * 1000,
  });

  const displayReviews = apiReviews.length > 0
    ? apiReviews.map(r => ({ name: r.customerName, city: r.customerCity, text: r.text }))
    : fallbackReviews;

  const heroTitle = homepageConfig?.heroTitle || "Fashion That Defines Your Style";
  const heroSubtitle = homepageConfig?.heroSubtitle || "Premium fashion — delivered across Pakistan.";
  const heroCtaText = homepageConfig?.heroCtaText || "Shop Now";
  const heroCtaLink = homepageConfig?.heroCtaLink || "/shop";
  const heroImage = (homepageConfig?.heroBanners && homepageConfig.heroBanners[0]) || "/images/hero.webp";

  const showFeaturedTabs =
    on(homepageConfig, "showFeatured") ||
    on(homepageConfig, "showTrending") ||
    on(homepageConfig, "showBestSellers") ||
    on(homepageConfig, "showNewArrivals");

  return (
    <div className="min-h-screen">
      {/* 1. Hero Section */}
      {on(homepageConfig, "showHero") && (
        <section ref={heroRef} className="relative h-[75vh] md:h-[85vh] flex items-center justify-center overflow-hidden bg-black">
          <motion.div style={{ y, opacity }} className="absolute inset-0 z-0">
            <img 
              src={heroImage}
              alt="Fashion Model" 
              className="w-full h-full object-cover object-center opacity-70"
              fetchPriority="high"
              decoding="async"
            />
          </motion.div>
          
          <div className="container relative z-10 px-4 md:px-8 flex flex-col items-center text-center text-white pt-14 md:pt-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <span className="uppercase tracking-[0.3em] text-sm font-semibold mb-4 block">The New Standard</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="font-serif text-4xl md:text-6xl lg:text-7xl mb-4 max-w-4xl leading-tight"
            >
              {heroTitle}
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-lg md:text-xl text-gray-200 max-w-2xl mb-6 font-light"
            >
              {heroSubtitle}
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="flex flex-col md:flex-row gap-4 w-full md:w-auto"
            >
              <Link href={heroCtaLink} className="bg-white text-black px-8 py-4 uppercase tracking-wider font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 group w-full md:w-auto">
                {heroCtaText} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/shop" className="border border-white text-white px-8 py-4 uppercase tracking-wider font-semibold hover:bg-white/10 transition-colors flex items-center justify-center w-full md:w-auto">
                Explore Collection
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      {/* 2. Trust Section */}
      <section className="py-10 md:py-14 bg-secondary border-b border-gray-200">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {[
              { icon: Truck, title: "Cash on Delivery", desc: "All over Pakistan — Rs. 200 shipping" },
              { icon: Package, title: "Fast Delivery", desc: "Delivery in 2-5 business days" },
              { icon: ShieldCheck, title: "100% Authentic", desc: "Quality guaranteed or money back" },
              { icon: Headphones, title: "WhatsApp Support", desc: "Chat with us anytime" },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col items-center text-center p-4 md:p-6 bg-white shadow-sm hover:shadow-md transition-shadow group h-full"
              >
                <div className="w-12 h-12 md:w-16 md:h-16 bg-secondary flex items-center justify-center rounded-full mb-3 md:mb-5 group-hover:bg-accent group-hover:text-primary transition-colors">
                  <feature.icon className="w-6 h-6 md:w-8 md:h-8" />
                </div>
                <h3 className="font-serif text-base md:text-lg font-semibold mb-1 md:mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-xs md:text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Categories */}
      {on(homepageConfig, "showCategories") && (
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4 md:px-8">
            <div className="flex justify-between items-end mb-6 md:mb-10">
              <div>
                <span className="uppercase tracking-widest text-xs md:text-sm font-semibold text-accent block mb-2">Curated</span>
                <h2 className="font-serif text-3xl md:text-5xl font-bold">Shop by Category</h2>
              </div>
              <Link href="/shop" className="hidden md:flex items-center gap-2 hover:text-accent font-medium uppercase tracking-wider text-sm transition-colors">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="md:hidden flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x snap-mandatory">
              {categoriesData.map((cat, i) => (
                <Link key={i} href={cat.path} className="group relative block aspect-[4/5] overflow-hidden bg-secondary w-[72vw] flex-shrink-0 snap-start rounded-sm">
                  <img src={cat.img} alt={cat.name} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                  <div className="absolute inset-x-0 bottom-0 p-6 flex justify-between items-center text-white">
                    <h3 className="font-serif text-xl">{cat.name}</h3>
                    <div className="w-8 h-8 bg-white text-black flex items-center justify-center opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all rounded-full">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoriesData.map((cat, i) => (
                <Link key={i} href={cat.path} className="group relative block md:aspect-[3/4] overflow-hidden bg-secondary rounded-sm">
                  <img src={cat.img} alt={cat.name} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                  <div className="absolute inset-x-0 bottom-0 p-8 flex justify-between items-center text-white">
                    <h3 className="font-serif text-2xl">{cat.name}</h3>
                    <div className="w-10 h-10 bg-white text-black flex items-center justify-center opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all rounded-full">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-6 text-center md:hidden">
              <Link href="/shop" className="inline-flex items-center gap-2 hover:text-accent font-medium uppercase tracking-wider text-sm transition-colors">
                View All Categories <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <hr className="border-t border-gray-100" />

      {/* 4. Featured Products Tabs */}
      {showFeaturedTabs && (
        <section className="py-10 md:py-16 bg-gray-50">
          <div className="container mx-auto px-4 md:px-8">
            <div className="text-center mb-8 md:mb-12">
              <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">Featured Collection</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Discover our most sought-after pieces, carefully selected to elevate your everyday wardrobe.</p>
            </div>

            <Tabs defaultValue={
              on(homepageConfig, "showBestSellers") ? "bestsellers"
              : on(homepageConfig, "showTrending") ? "trending"
              : on(homepageConfig, "showNewArrivals") ? "new"
              : "featured"
            } className="w-full flex flex-col items-center">
              <TabsList className="bg-transparent mb-6 md:mb-10 border-b border-gray-200 rounded-none h-auto p-0 justify-center w-full overflow-x-auto hide-scrollbar flex-nowrap">
                {on(homepageConfig, "showBestSellers") && (
                  <TabsTrigger value="bestsellers" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none uppercase tracking-wider px-4 py-3 md:px-8 md:py-4 whitespace-nowrap text-xs md:text-sm">Best Sellers</TabsTrigger>
                )}
                {on(homepageConfig, "showTrending") && (
                  <TabsTrigger value="trending" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none uppercase tracking-wider px-4 py-3 md:px-8 md:py-4 whitespace-nowrap text-xs md:text-sm">Trending</TabsTrigger>
                )}
                {on(homepageConfig, "showNewArrivals") && (
                  <TabsTrigger value="new" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none uppercase tracking-wider px-4 py-3 md:px-8 md:py-4 whitespace-nowrap text-xs md:text-sm">New Arrivals</TabsTrigger>
                )}
              </TabsList>

              {on(homepageConfig, "showBestSellers") && (
                <TabsContent value="bestsellers" className="w-full mt-0">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 gap-y-6 md:gap-y-10">
                    {bsLoading
                      ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
                      : bestSellers.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)
                    }
                  </div>
                </TabsContent>
              )}
              {on(homepageConfig, "showTrending") && (
                <TabsContent value="trending" className="w-full mt-0">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 gap-y-6 md:gap-y-10">
                    {trendingLoading
                      ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
                      : trending.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)
                    }
                  </div>
                </TabsContent>
              )}
              {on(homepageConfig, "showNewArrivals") && (
                <TabsContent value="new" className="w-full mt-0">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 gap-y-6 md:gap-y-10">
                    {newLoading
                      ? Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
                      : newArrivals.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)
                    }
                  </div>
                </TabsContent>
              )}
            </Tabs>
          </div>
        </section>
      )}

      {/* 6. Trending Banner Showcase */}
      {on(homepageConfig, "showPromoBanner") && (
        <section className="py-10 md:py-16">
          <div className="container mx-auto px-4 md:px-8">
            <div className="relative h-[320px] md:h-[480px] flex items-center bg-black overflow-hidden rounded-sm">
              <div className="absolute inset-0 z-0 w-full md:w-1/2 ml-auto">
                <img src="/images/hero.webp" alt="Lookbook" loading="lazy" decoding="async" className="w-full h-full object-cover opacity-50 md:opacity-80 object-right" />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent md:to-transparent" />
              </div>
              <div className="relative z-10 w-full md:w-1/2 p-6 md:p-12 text-white text-center md:text-left">
                <span className="uppercase tracking-widest text-xs md:text-sm font-semibold text-accent block mb-4">New Season Arrivals</span>
                <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">Style Jo Baat Kare.</h2>
                <p className="text-gray-300 text-sm md:text-lg mb-6 max-w-md mx-auto md:mx-0 leading-relaxed">Embrace the season with lightweight fabrics, relaxed silhouettes, and a neutral palette designed for maximum versatility.</p>
                <Link href="/shop" className="inline-block bg-white text-black px-6 md:px-8 py-3 md:py-4 uppercase tracking-wider text-sm md:text-base font-semibold hover:bg-accent hover:text-white transition-colors">
                  Shop The Collection
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <hr className="border-t border-gray-100" />

      {/* 7. Statistics Counters */}
      {on(homepageConfig, "showStats") && (
        <section className="py-10 md:py-14 bg-primary text-white">
          <div className="container mx-auto px-4 md:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 text-center">
              {[
                { number: "10K+", label: "Happy Customers" },
                { number: "5K+", label: "Orders Across Pakistan" },
                { number: "500+", label: "Premium Products" },
                { number: "4.9/5", label: "Customer Rating" }
              ].map((stat, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex flex-col items-center"
                >
                  <span className="font-serif text-3xl md:text-5xl font-bold text-accent mb-2">{stat.number}</span>
                  <span className="uppercase tracking-wider text-xs md:text-sm text-gray-300">{stat.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Customer Reviews */}
      {on(homepageConfig, "showReviews") && (
        <section className="py-10 md:py-16 overflow-hidden">
          <div className="container mx-auto px-4 md:px-8 mb-6 md:mb-10 text-center">
            <h2 className="font-serif text-2xl md:text-4xl font-bold mb-4">Hamare Khush Customers</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Unke alfaaz, hamari pehchaan.</p>
          </div>
          
          <div className="flex gap-4 md:gap-6 animate-[marquee_40s_linear_infinite] px-4 w-max hover:[animation-play-state:paused]">
            {[...displayReviews, ...displayReviews].map((review, i) => (
              <div key={i} className="w-[260px] md:w-[380px] p-4 md:p-6 border border-gray-100 bg-white flex-shrink-0 rounded-sm">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 md:w-4 md:h-4 fill-accent text-accent" />
                  ))}
                </div>
                <p className="text-xs md:text-sm leading-relaxed mb-4 italic text-gray-700">"{review.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#E8E0D8] flex items-center justify-center flex-shrink-0">
                    <span className="font-serif font-bold text-sm md:text-base text-[#5C4A37]">
                      {review.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs md:text-sm text-foreground">{review.name}</h4>
                    <span className="text-[10px] md:text-xs text-green-600 font-semibold uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified Buyer • {review.city}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. FAQ */}
      <section className="py-10 md:py-14 bg-gray-50">
        <div className="container mx-auto px-4 md:px-8 max-w-3xl">
          <div className="text-center mb-6 md:mb-10">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1" className="border-gray-200">
              <AccordionTrigger className="text-base md:text-lg font-medium hover:text-accent hover:no-underline text-left">Delivery kitne din mein hogi?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Pakistan mein delivery typically 2-5 business days mein hoti hai. Karachi, Lahore, Islamabad mein usually 2-3 din. Door-darz areas mein thoda zyada waqt lag sakta hai. Hum aapko tracking number zaroor share karenge.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2" className="border-gray-200">
              <AccordionTrigger className="text-base md:text-lg font-medium hover:text-accent hover:no-underline text-left">Cash on Delivery available hai?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Haan! Hum Cash on Delivery (COD) offer karte hain poore Pakistan mein. Aap order place karte waqt COD select kar saktay hain ya WhatsApp par bata saktay hain.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3" className="border-gray-200">
              <AccordionTrigger className="text-base md:text-lg font-medium hover:text-accent hover:no-underline text-left">Product quality kaisi hai?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Hamare saare products premium quality ke hain. Agar aapko product pasand na aaye ya expected se alag lage, toh hum return/exchange ki facility dete hain 7 days ke andar.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4" className="border-gray-200">
              <AccordionTrigger className="text-base md:text-lg font-medium hover:text-accent hover:no-underline text-left">Order kaise karna hai?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-sm md:text-base">
                Bahut simple hai! "Order on WhatsApp" button click karo, message automatically fill ho jayega. Bas send karo — hamare team se baat karo aur order confirm karo.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* 9. Newsletter */}
      {on(homepageConfig, "showNewsletter") && (
        <section className="py-10 md:py-16 bg-white border-t border-gray-100">
          <div className="container mx-auto px-4 md:px-8 max-w-4xl text-center">
            <span className="uppercase tracking-widest text-xs md:text-sm font-semibold text-accent block mb-4">Join The Club</span>
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4 md:mb-6">Fashion Updates, Seedha Aapke Inbox Mein</h2>
            <p className="text-muted-foreground mb-6 text-sm md:text-lg">Subscribe karo aur naye collections, sales aur exclusive offers pehle paaye.</p>
            
            <form className="flex flex-col sm:flex-row gap-3 md:gap-4 max-w-2xl mx-auto" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="text" 
                placeholder="First Name" 
                className="w-full sm:flex-1 px-4 md:px-6 py-3 md:py-4 bg-gray-50 border border-gray-200 focus:outline-none focus:border-primary transition-colors text-sm md:text-base"
              />
              <input 
                type="email" 
                placeholder="Email Address" 
                className="w-full sm:flex-1 px-4 md:px-6 py-3 md:py-4 bg-gray-50 border border-gray-200 focus:outline-none focus:border-primary transition-colors text-sm md:text-base"
              />
              <button 
                type="submit"
                className="w-full sm:w-auto bg-primary text-white px-6 md:px-8 py-3 md:py-4 uppercase tracking-wider text-sm md:text-base font-semibold hover:bg-accent hover:text-white transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
