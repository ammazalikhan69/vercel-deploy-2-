export interface Product {
  id: string;
  name: string;
  price: number; // PKR
  oldPrice?: number; // PKR
  category: "men" | "women" | "shoes" | "watches" | "accessories" | "bags";
  description: string;
  features: string[];
  rating: number;
  reviewCount: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  image: string;
}

export const products: Product[] = [
  {
    id: "prod-1",
    name: "Classic Structured Blazer",
    price: 4499,
    oldPrice: 5999,
    category: "men",
    description: "A masterclass in modern tailoring. This classic wool blend blazer offers a structured yet comfortable fit, ideal for both formal occasions and elevated casual wear.",
    features: ["Italian wool blend", "Slim fit", "Notch lapel", "Double back vent", "Fully lined"],
    rating: 4.8,
    reviewCount: 124,
    isBestSeller: true,
    image: "/images/prod-1.webp",
  },
  {
    id: "prod-2",
    name: "Aura Silk Slip Dress",
    price: 3299,
    category: "women",
    description: "Effortless elegance defined. Our Aura Silk Slip Dress drapes beautifully against the silhouette with a subtle cowl neck and adjustable straps.",
    features: ["100% Mulberry silk", "Cowl neckline", "Adjustable delicate straps", "Midi length", "Bias cut for natural drape"],
    rating: 4.9,
    reviewCount: 89,
    isTrending: true,
    image: "/images/prod-2.webp",
  },
  {
    id: "prod-3",
    name: "Minimalist Leather Sneakers",
    price: 2999,
    category: "shoes",
    description: "The quintessential white sneaker, re-engineered for luxury. Crafted from full-grain calf leather with a supportive cupsole.",
    features: ["Full-grain Italian leather", "Padded collar", "Waxed cotton laces", "Rubber cupsole", "Handcrafted in Portugal"],
    rating: 4.7,
    reviewCount: 215,
    isBestSeller: true,
    image: "/images/prod-3.webp",
  },
  {
    id: "prod-4",
    name: "Chronograph Steel Watch",
    price: 7499,
    oldPrice: 9999,
    category: "watches",
    description: "Precision meets prestige. Featuring a brushed stainless steel case, sapphire crystal glass, and a reliable Swiss movement.",
    features: ["316L Stainless Steel case", "Swiss quartz movement", "Sapphire crystal glass", "5 ATM water resistance", "Quick-release strap"],
    rating: 5.0,
    reviewCount: 42,
    isNew: true,
    image: "/images/prod-4.webp",
  },
  {
    id: "prod-5",
    name: "Structured Leather Tote",
    price: 5499,
    category: "bags",
    description: "The ultimate daily companion. This spacious tote is crafted from pebbled leather with a structured base and gold-tone hardware.",
    features: ["Pebbled top-grain leather", "Fits a 15-inch laptop", "Interior zip pocket", "Gold-tone protective feet", "Magnetic top closure"],
    rating: 4.9,
    reviewCount: 156,
    isBestSeller: true,
    isTrending: true,
    image: "/images/prod-5.webp",
  },
  {
    id: "prod-6",
    name: "Premium Knitwear Pullover",
    price: 3199,
    category: "men",
    description: "Luxuriously soft and incredibly warm. Our cashmere turtleneck provides a sophisticated layer for cooler months.",
    features: ["100% Grade-A Cashmere", "Ribbed cuffs and hem", "Regular fit", "Lightweight warmth"],
    rating: 4.6,
    reviewCount: 78,
    image: "/images/prod-1.webp", // Reuse image
  },
  {
    id: "prod-7",
    name: "Premium Wide-Leg Trousers",
    price: 2499,
    category: "women",
    description: "Flowing movement and architectural structure. These wide-leg trousers feature subtle front pleats and a high waist.",
    features: ["High-rise fit", "Front pleat details", "Side seam pockets", "Concealed zip fastening"],
    rating: 4.5,
    reviewCount: 92,
    isNew: true,
    image: "/images/prod-2.webp", // Reuse image
  },
  {
    id: "prod-8",
    name: "Suede Chelsea Boots",
    price: 4199,
    category: "shoes",
    description: "A refined take on a classic silhouette. Crafted from premium suede with elasticated side panels and a pull tab.",
    features: ["Premium calf suede", "Leather lining", "Stacked leather heel", "Elasticated gussets"],
    rating: 4.8,
    reviewCount: 112,
    isTrending: true,
    image: "/images/prod-3.webp", // Reuse image
  },
  {
    id: "prod-9",
    name: "Minimalist Leather Belt",
    price: 1499,
    category: "accessories",
    description: "The essential finishing touch. A sleek leather belt with a subtle brushed silver buckle.",
    features: ["Full-grain leather", "Brushed silver hardware", "1.2 inch width", "Hand-painted edges"],
    rating: 4.7,
    reviewCount: 64,
    image: "/images/prod-4.webp", // Reuse image
  },
  {
    id: "prod-10",
    name: "Premium Overcoat",
    price: 6499,
    oldPrice: 7999,
    category: "women",
    description: "Wrap yourself in luxury. This oversized coat features dropped shoulders, wide lapels, and a belted waist.",
    features: ["Heavyweight wool blend", "Dropped shoulders", "Removable tie belt", "Deep patch pockets"],
    rating: 4.9,
    reviewCount: 134,
    isBestSeller: true,
    image: "/images/prod-2.webp", // Reuse image
  },
  {
    id: "prod-11",
    name: "Signature Aviator Sunglasses",
    price: 2799,
    category: "accessories",
    description: "Timeless style meets modern construction. Featuring lightweight acetate frames and polarized lenses.",
    features: ["Italian acetate frames", "Polarized CR-39 lenses", "100% UV protection", "Includes leather hard case"],
    rating: 4.6,
    reviewCount: 88,
    isNew: true,
    image: "/images/prod-5.webp", // Reuse image
  },
  {
    id: "prod-12",
    name: "Textured Knit Polo",
    price: 1799,
    category: "men",
    description: "Elevate your casual wardrobe. This knit polo features a subtle geometric texture and an open collar.",
    features: ["Textured cotton blend", "Open placket", "Ribbed trims", "Slim fit"],
    rating: 4.4,
    reviewCount: 56,
    image: "/images/prod-1.webp", // Reuse image
  }
];