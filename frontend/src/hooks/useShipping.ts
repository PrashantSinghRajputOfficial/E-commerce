import { useEffect, useState } from "react";
import { shippingApi } from "@/lib/api";

export function useShipping() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShipping = async () => {
    setLoading(true);
    try {
      const { data: res } = await shippingApi.list();
      setData((res.results ?? res) || []);
      setError(null);
    } catch (err) {
      setError("Logistics network unreachable");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipping();
  }, []);

  const createMethod = async (methodData: any) => {
    try {
      await shippingApi.create(methodData);
      await fetchShipping();
      return true;
    } catch (err: any) {
      console.error("[Shipping] Creation failed:", err.response?.data || err.message);
      return false;
    }
  };

  const updateMethod = async (id: number | string, methodData: any) => {
    try {
      await shippingApi.update(id, methodData);
      await fetchShipping();
      return true;
    } catch (err: any) {
      console.error("[Shipping] Update failed:", err.response?.data || err.message);
      return false;
    }
  };

  const deleteMethod = async (id: number | string) => {
    try {
      await shippingApi.delete(id);
      await fetchShipping();
      return true;
    } catch (err: any) {
      console.error("[Shipping] Deletion failed:", err.response?.data || err.message);
      return false;
    }
  };

  return { data, loading, error, refresh: fetchShipping, createMethod, updateMethod, deleteMethod };
}
