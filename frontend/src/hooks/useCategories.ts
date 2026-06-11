import { useEffect, useState } from "react";
import { categoriesApi } from "@/lib/api";

export interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  product_count: number;
  image?: string;
  is_featured?: boolean;
}

export function useCategories() {
  const [data, setData] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data: res } = await categoriesApi.list();
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const deleteCategory = async (id: number | string) => {
    try {
      await categoriesApi.delete(id);
      await fetchCategories();
      return true;
    } catch (err: any) {
      console.error("[Categories] Delete failed:", err.response?.data || err.message);
      return false;
    }
  };

  const createCategory = async (data: any) => {
    try {
      await categoriesApi.create(data);
      await fetchCategories();
      return true;
    } catch (err: any) {
      console.error("[Categories] Create failed:", err.response?.data || err.message);
      return false;
    }
  };

  const updateCategory = async (id: number | string, data: any) => {
    try {
      await categoriesApi.update(id, data);
      await fetchCategories();
      return true;
    } catch (err: any) {
      console.error("[Categories] Update failed:", err.response?.data || err.message);
      return false;
    }
  };

  return { data, loading, error, refresh: fetchCategories, deleteCategory, createCategory, updateCategory };
}

export function useCategory(id: string | undefined) {
  const [data, setData] = useState<ApiCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    categoriesApi.detail(id)
      .then(({ data: res }) => setData(res))
      .catch(() => setError("Collection not found"))
      .finally(() => setLoading(false));
  }, [id]);

  return { data, loading, error };
}
