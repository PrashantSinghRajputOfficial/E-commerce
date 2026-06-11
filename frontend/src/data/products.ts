export type CategoryName = string;

export interface Review {
  id: string | number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
  status: string;
}

export interface Product {
  id: string | number;
  name: string;
  price: number;
  oldPrice?: number;
  category: string;
  color: string;
  material: string;
  image: string;
  gallery: string[];
  video?: string;
  description: string;
  rating: number;
  reviews: number;
  sizes: string[];
  badge?: string;
  stock: number;
}

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-IN", { 
    style: "currency", 
    currency: "INR", 
    maximumFractionDigits: 0 
  }).format(n);

// Handled by backend APIs now.
export const products: Product[] = [];
export const categories: any[] = [];
