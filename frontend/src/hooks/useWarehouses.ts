import { useEffect, useState } from "react";
import { warehouseApi } from "@/lib/api";

export function useWarehouses() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWarehouses = async () => {
    setLoading(true);
    try {
      const { data: res } = await warehouseApi.list();
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Logistics grid offline");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const deleteWarehouse = async (id: number | string) => {
    try {
      await warehouseApi.delete(id);
      await fetchWarehouses();
      return true;
    } catch (err: any) {
      console.error("[Logistics] Decommission failed:", err.response?.data || err.message);
      return false;
    }
  };

  const createWarehouse = async (data: any) => {
    try {
      await warehouseApi.create(data);
      await fetchWarehouses();
      return true;
    } catch (err: any) {
      console.error("[Logistics] Establishment failed:", err.response?.data || err.message);
      return false;
    }
  };

  const updateWarehouse = async (id: number | string, data: any) => {
    try {
      await warehouseApi.update(id, data);
      await fetchWarehouses();
      return true;
    } catch (err: any) {
      console.error("[Logistics] Refinement failed:", err.response?.data || err.message);
      return false;
    }
  };

  const getWarehouse = async (id: number | string) => {
    try {
      const { data: res } = await warehouseApi.detail(id);
      return res;
    } catch (err) {
      return null;
    }
  };

  return { data, loading, error, refresh: fetchWarehouses, deleteWarehouse, createWarehouse, updateWarehouse, getWarehouse };
}
