import { useEffect, useState } from "react";
import { ordersApi, inventoryApi, productsApi } from "@/lib/api";

export interface ApiOrder {
  id: number;
  customer?: {
    id: number;
    name: string;
    email: string;
  };
  full_name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  shipping_cost?: string;
  discount_amount?: string;
  coupon_code?: string;
  coupon?: {
    code: string;
    discount_value: string;
    coupon_type: string;
  };
  total_amount: string;
  total?: string;
  status: string;
  payment_method: string;
  payment_id: string;
  created_at: string;
  items: any[];
}

export function useOrders(params?: any) {
  const [data, setData] = useState<ApiOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data: res } = await ordersApi.list(params);
      setData(Array.isArray(res) ? res : (res?.results ?? []));
      setError(null);
    } catch (err) {
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [JSON.stringify(params)]);

  const updateStatus = async (id: number | string, status: string) => {
    try {
      console.log(`[useOrders] Initializing status update for order #${id} to ${status}...`);
      const response = await ordersApi.updateStatus(id, status);
      console.log("[useOrders] Status update synchronized with vault:", response.status);

      // Restore stock if the order is cancelled
      if (status.toLowerCase() === "cancelled") {
        const order = data.find(o => String(o.id) === String(id));
        if (order && order.items) {
          for (const item of order.items) {
            const productId = item.product_id || item.product?.id || item.product;
            const qtyToRestore = parseInt(item.quantity) || 1;
            
            if (productId && qtyToRestore > 0) {
              try {
                await inventoryApi.updateStock({ 
                  product_id: productId, 
                  action: "Restock", 
                  quantity: qtyToRestore, 
                  note: `Order #${id} Cancelled` 
                });
              } catch (e) {
                console.warn(`[useOrders] Could not restock item ${productId} via inventoryApi, falling back to productsApi`, e);
                try {
                  const prodRes = await productsApi.detail(productId);
                  if (prodRes.data) {
                    const currentStock = prodRes.data.stock || 0;
                    await productsApi.update(productId, { stock: currentStock + qtyToRestore });
                  }
                } catch (fallbackErr) {
                  console.error(`[useOrders] Failed to restock product ${productId}`, fallbackErr);
                }
              }
            }
          }
        }
      }

      await fetchOrders();
      return { success: true };
    } catch (err: any) {
      console.error("[useOrders] Status update failure details:", err.response?.data);
      
      let errorMsg = "The Maison vault rejected the status update.";
      const backendData = err.response?.data;
      
      if (backendData && typeof backendData === 'object') {
        const details = Object.entries(backendData)
          .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(", ") : val}`)
          .join(" | ");
        if (details) errorMsg = details;
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      return { success: false, error: errorMsg };
    }
  };

  return { data, loading, error, refresh: fetchOrders, updateStatus };
}

export function useOrder(id: string | undefined) {
  const [data, setData] = useState<ApiOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const { data: res } = await ordersApi.detail(id);
        setData(res);
      } catch (err) {
        setError("Order not found");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  return { data, loading, error };
}
