export interface NavLink {
  label: string;
  href: string;
}

export interface Category {
  name: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  size: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  imageAlt: string;
}

export interface Occasion {
  name: string;
  image: string;
}

export interface Brand {
  main: string;
  caption?: string;
}

export interface TrustItem {
  icon: string;
  title: string;
  subtitle: string;
}

export interface FooterColumn {
  title: string;
  links: NavLink[];
}
