import type { Product } from "../types";
import { FALLBACK_PRODUCT_IMAGE, unsplash } from "../utils/images";

export const bestSellers: Product[] = [
  { id: 1, name: "Glenfiddich 12YO", description: "Single Malt Scotch Whisky", size: "700mL", price: 89.99, rating: 4.8, reviews: 320, image: FALLBACK_PRODUCT_IMAGE, imageAlt: "Whisky bottle" },
  { id: 2, name: "Grey Goose Vodka", description: "Premium French Vodka", size: "700mL", price: 69.99, rating: 4.7, reviews: 210, image: unsplash("photo-1603569283847-aa295f0d016a", 300), imageAlt: "Vodka bottle" },
  { id: 3, name: "Jameson Irish Whiskey", description: "Triple Distilled", size: "700mL", price: 49.99, rating: 4.8, reviews: 415, image: unsplash("photo-1514362545857-3bc16c4c7d1b", 300), imageAlt: "Irish whiskey" },
  { id: 4, name: "Johnnie Walker Black Label", description: "Blended Scotch Whisky", size: "700mL", price: 59.99, rating: 4.8, reviews: 512, image: FALLBACK_PRODUCT_IMAGE, imageAlt: "Blended whisky bottle" },
  { id: 5, name: "Jack Daniel's", description: "Tennessee Whiskey", size: "700mL", price: 59.99, rating: 4.7, reviews: 398, image: unsplash("photo-1514362545857-3bc16c4c7d1b", 300), imageAlt: "Tennessee whiskey" },
  { id: 6, name: "Absolut Vodka", description: "Swedish Vodka", size: "700mL", price: 44.99, rating: 4.6, reviews: 280, image: unsplash("photo-1603569283847-aa295f0d016a", 300), imageAlt: "Vodka bottle" },
];
