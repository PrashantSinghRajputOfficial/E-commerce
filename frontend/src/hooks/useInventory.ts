import { useEffect, useState } from "react";
import { inventoryApi, productsApi } from "@/lib/api";

export function useInventory() {
  const [logs, setLogs] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInventoryData = async () => {
    setLoading(true);
    try {
      const [logsRes, lowStockRes] = await Promise.all([
        inventoryApi.logs().catch(() => ({ data: [] })),
        inventoryApi.lowStock().catch(() => ({ data: [] }))
      ]);
      setLogs((logsRes.data?.results ?? logsRes.data) || []);
      setLowStock((lowStockRes.data?.results ?? lowStockRes.data) || []);
      setError(null);
    } catch (err) {
      setError("Failed to sync inventory data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventoryData();
  }, []);

  const updateStock = async (product_id: number | string, currentStock: number, newTotal: number) => {
    try {
      if (currentStock === newTotal) return true;

      // Directly update the product's stock value using the products API
      await productsApi.update(product_id, { stock: newTotal });
      
      await fetchInventoryData();
      return true;
    } catch (err: any) {
      console.error("[Inventory] Update failed:", err.response?.data || err.message);
      return false;
    }
  };

  return { logs, lowStock, loading, error, refresh: fetchInventoryData, updateStock };
}
