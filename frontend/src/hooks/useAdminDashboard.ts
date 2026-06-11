import { useEffect, useState } from "react";
import { analyticsApi, inventoryApi, ordersApi, authApi } from "@/lib/api";

export function useAdminDashboard() {
  const [data, setData] = useState<any>({
    kpis: null,
    revenue: [],
    categories: [],
    visitors: null,
    lowStock: [],
    recentOrders: [],
    customersCount: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);

    const safeFetch = async (apiCall: () => Promise<any>, fallback: any, name: string) => {
      try {
        const res = await apiCall();
        return res.data;
      } catch (err: any) {
        console.warn(`[Dashboard Sync] ${name} failed:`, err.response?.status || err.message);
        return fallback;
      }
    };

    try {
      const [kpis, revRes, catRes, visitors, stockRes, orderRes, customers] = await Promise.all([
        safeFetch(analyticsApi.kpis, null, "KPIs"),
        safeFetch(analyticsApi.revenue, [], "Revenue"),
        safeFetch(analyticsApi.categories, [], "Categories"),
        safeFetch(analyticsApi.visitors, null, "Visitors"),
        safeFetch(inventoryApi.lowStock, [], "LowStock"),
        safeFetch(() => ordersApi.list({ limit: 5 }), [], "Orders"),
        safeFetch(authApi.customerList, [], "Customers")
      ]);

      setData({
        kpis,
        revenue: (revRes?.results ?? revRes) || [],
        categories: (catRes?.results ?? catRes) || [],
        visitors: kpis?.conversion_rate ?? visitors,
        lowStock: (stockRes?.results ?? stockRes) || [],
        recentOrders: (orderRes?.results ?? (orderRes || [])).slice(0, 5),
        customersCount: (customers?.results ?? (customers || [])).length || kpis?.customers?.total || 0
      });
      
      // We only show a global error if the most critical node (KPIs) fails
      if (!kpis) {
        setError("Failed to synchronize core Maison metrics.");
      }
    } catch (err) {
      setError("Maison intelligence grid is currently unreachable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return { ...data, loading, error, refresh: fetchDashboardData };
}
