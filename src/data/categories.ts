import type { Category } from "../types";
import { unsplash } from "../utils/images";

export const categories: Category[] = [
  { name: "Whisky", description: "Premium selection", image: unsplash("photo-1527281400683-1aae777175f8", 400), imageAlt: "Whisky glass" },
  { name: "Wine", description: "Local & global", image: unsplash("photo-1510812431401-41d2bd2722f3", 400), imageAlt: "Red wine glass" },
  { name: "Beer", description: "Craft & favourites", image: unsplash("photo-1535958636474-b021ee887b13", 400), imageAlt: "Beer glass" },
  { name: "Spirits", description: "Vodka, Gin, Rum & more", image: unsplash("photo-1514362545857-3bc16c4c7d1b", 400), imageAlt: "Cocktail" },
  { name: "RTDs", description: "Ready to enjoy", image: unsplash("photo-1551538827-9c037cb4f32a", 400), imageAlt: "Ready to drink cans" },
  { name: "Tequila", description: "Bold & unique", image: unsplash("photo-1551024709-8f23befc6f87", 400), imageAlt: "Tequila cocktail" },
  { name: "Gifts", description: "Perfect for any occasion", image: unsplash("photo-1513201099705-a9746e1e201f", 600), imageAlt: "Wrapped gift" },
];
