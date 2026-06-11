import { useEffect, useState } from "react";
import { couponsApi } from "@/lib/api";

export interface ApiCoupon {
  id: number;
  code: string;
  coupon_type: string;
  value: string;
  min_order_amount: string;
  is_active: boolean;
  expiry_date: string | null;
  max_uses: number;
  used_count: number;
}

export function useCoupons() {
  const [data, setData] = useState<ApiCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const { data: res } = await couponsApi.list();
      const items = Array.isArray(res) ? res : (res?.results ?? []);
      setData(Array.isArray(items) ? items : []);
      setError(null);
    } catch (err: any) {
      console.error("[Coupons] Fetch failed:", err);
      setError(err.response?.data?.message || "Failed to fetch coupons from server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const deleteCoupon = async (id: number | string) => {
    try {
      await couponsApi.delete(id);
      fetchCoupons();
      return true;
    } catch (err) {
      return false;
    }
  };

  const createCoupon = async (data: any) => {
    try {
      await couponsApi.create(data);
      fetchCoupons();
      return true;
    } catch (err) {
      return false;
    }
  };

  const updateCoupon = async (id: number | string, data: any) => {
    try {
      await couponsApi.update(id, data);
      fetchCoupons();
      return true;
    } catch (err) {
      return false;
    }
  };

  return { data, loading, error, refresh: fetchCoupons, deleteCoupon, createCoupon, updateCoupon };
}
