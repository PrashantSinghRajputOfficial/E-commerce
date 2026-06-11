import { useEffect, useState } from "react";
import { analyticsApi, inventoryApi, ordersApi, notificationsApi } from "@/lib/api";

type Status = "loading" | "success" | "error";

function useSafeApi<T>(
  fetcher: () => Promise<{ data: any }>,
  transform: (data: any) => T,
  fallback: T
) {
  const [data, setData] = useState<T>(fallback);
  const [status, setStatus] = useState<Status>("loading");

  const fetchData = async () => {
    setStatus("loading");
    try {
      const { data: res } = await fetcher();
      setData(transform(res));
      setStatus("success");
    } catch (err) {
      console.warn("[Analytics API Error]", err?.response?.status, err?.message);
      setStatus("error");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading: status === "loading", error: status === "error", refresh: fetchData };
}

export function useKPIs() {
  return useSafeApi(
    () => analyticsApi.kpis(),
    (res) => res,
    null
  );
}

export function useRevenueData() {
  return useSafeApi(
    () => analyticsApi.revenue(),
    (res) => Array.isArray(res) ? res : (res?.results ?? []),
    [] as any[]
  );
}

export function useLowStock() {
  return useSafeApi(
    () => inventoryApi.lowStock(),
    (res) => Array.isArray(res) ? res : (res?.results ?? []),
    [] as any[]
  );
}

export function useRecentOrders() {
  return useSafeApi(
    () => ordersApi.recent(),
    (res) => Array.isArray(res) ? res : (res?.results ?? []),
    [] as any[]
  );
}

export { useNotifications } from "./useNotifications";

export function useCategoriesData() {
  return useSafeApi(
    () => analyticsApi.categories(),
    (res) => Array.isArray(res) ? res : (res?.results ?? []),
    [] as any[]
  );
}
