import { useEffect, useState } from "react";
import { productsApi, categoriesApi } from "@/lib/api";

export interface ApiProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  discount_price: string | null;
  stock: number;
  is_in_stock: boolean;
  image: string | null;
  is_featured: boolean;
  category: { id: number; name: string; slug: string };
  created_at: string;
  // frontend compat fields
  sizes?: string[];
  rating?: number;
  reviews?: number;
  badge?: string;
  gallery?: string[];
  color?: string;
  material?: string;
  oldPrice?: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  category: any;
  color: string;
  material: string;
  image: string;
  gallery: string[];
  description: string;
  rating: number;
  reviews: number;
  sizes: string[];
  badge?: string;
  stock: number;
}

// Map backend product → frontend Product shape
export const mapProduct = (p: ApiProduct | any): Product => {
  if (!p) return {} as Product;
  
  const originalPrice = p.price ? parseFloat(p.price) : 0;
  const salePrice = p.discount_price ? parseFloat(p.discount_price) : null;
  
  return {
    id: String(p.id || ""),
    name: p.name || "Unnamed Masterpiece",
    price: salePrice ?? originalPrice,
    oldPrice: salePrice ? originalPrice : undefined,
    category: (p.category?.name || p.category || "Artisanal") as any,
    color: p.color || "Gold",
    material: p.material || "Gold Plated",
    image: p.image || "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800",
    gallery: Array.isArray(p.gallery) && p.gallery.length ? p.gallery : [p.image || "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&q=80&w=800"],
    description: p.description || "A timeless creation from the Vrindā Maison.",
    rating: typeof p.avg_rating === 'number' ? p.avg_rating : (p.rating || 0),
    reviews: p.review_count ?? p.reviews ?? 0,
    sizes: Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ["2.4", "2.6", "2.8"],
    badge: p.badge || (salePrice ? "Sale" : undefined),
    stock: p.stock ?? 0,
  };
};

export function useProducts(params?: Record<string, any>, enabled = true) {
  const [data, setData] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const { data: res } = await productsApi.list(params);
      setData((res?.results ?? res) || []);
      setError(null);
    } catch (err) {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (enabled) fetchProducts();
  }, [JSON.stringify(params), enabled]);

  const deleteProduct = async (id: number | string) => {
    try {
      await productsApi.delete(id);
      if (enabled) await fetchProducts();
      return true;
    } catch (err: any) {
      console.error("[Products] Delete failed:", err.response?.data || err.message);
      return false;
    }
  };

  const createProduct = async (data: any) => {
    try {
      await productsApi.create(data);
      if (enabled) await fetchProducts();
      return true;
    } catch (err: any) {
      console.error("[Products] Create failed:", err.response?.data || err.message);
      return false;
    }
  };

  const updateProduct = async (id: number | string, data: any) => {
    try {
      await productsApi.update(id, data);
      if (enabled) await fetchProducts();
      return true;
    } catch (err: any) {
      console.error("[Products] Update failed:", err.response?.data || err.message);
      return false;
    }
  };

  return { data, loading, error, refresh: fetchProducts, deleteProduct, createProduct, updateProduct };
}

export function useFeaturedProducts() {
  const [data, setData] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productsApi.featured()
      .then(({ data: res }) => setData((res?.results ?? res) || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
}

export function useProduct(id: string | undefined) {
  const [data, setData] = useState<ApiProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productsApi.detail(id)
      .then(({ data: res }) => setData(res))
      .catch(() => setError("Product not found"))
      .finally(() => setLoading(false));
  }, [id]);

  return { data, loading, error };
}

export function useCategories(enabled = true) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) return;
    categoriesApi.list()
      .then(({ data: res }) => setData((res?.results ?? res) || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [enabled]);

  return { data, loading };
}
