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
  id: string | number;
  name: string;
  description: string;
  size: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  imageAlt: string;
  vendorId?: string | number;
  vendorName?: string;
  vendorAddress?: string;
  vendorCoordinates?: string | null;
  vendorLatitude?: number | null;
  vendorLongitude?: number | null;
  brand?: string;
  brandId?: string;
  category?: string;
  categories?: Array<{ id: string; name: string; urlKey?: string }>;
  stock?: number;
  isInStock?: boolean;
  status?: string;
  compareAtPrice?: number | null;
  specialPrice?: number | null;
  basePrice?: number;
  offerStarts?: string | null;
  offerEnds?: string | null;
  fullDescription?: string;
  origin?: string;
  tastingNotes?: string[];
  tone?: string;
  images?: string[];
  sku?: string;
  taxPercentage?: number;
  relatedProducts?: Product[];
}

export interface Vendor { id: string | number; publicId?: string; slug?: string; name: string; description?: string | null; address_line_1?: string | null; address_line_2?: string | null; city?: string | null; state?: string | null; postcode?: string | null; country?: string | null; coordinates?: string | null; latitude?: string | number | null; longitude?: string | number | null; productCount?: number; created_at?: string; }

export interface CartItem { product: Product; quantity: number; }

export interface Customer { publicId: string; fullName: string; email: string; phoneNumber: string | null; }

export interface Order { id: string; orderNumber: string; status: string; paymentStatus: string; totalAmount: number; createdAt: string; items: Array<{ productName: string; quantity: number; unitPrice: number; lineTotal: number; imageUrl?: string | null }>; }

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
