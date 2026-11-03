import type { Occasion } from "../types";
import { unsplash } from "../utils/images";

export const occasions: Occasion[] = [
  { name: "Weekend BBQ", image: unsplash("photo-1528605248644-14dd04022da1", 400) },
  { name: "Date Night", image: unsplash("photo-1510812431401-41d2bd2722f3", 400) },
  { name: "Cocktail Party", image: unsplash("photo-1514362545857-3bc16c4c7d1b", 400) },
  { name: "Dinner Party", image: unsplash("photo-1511795409834-ef04bbd61622", 400) },
  { name: "Corporate Gifts", image: unsplash("photo-1513201099705-a9746e1e201f", 400) },
  { name: "Housewarming", image: unsplash("photo-1517248135467-4c7edcad34c4", 400) },
];
