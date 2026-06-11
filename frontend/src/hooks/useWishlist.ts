import { useEffect, useState } from "react";
import { wishlistApi } from "@/lib/api";
import { useApp } from "@/context/AppContext";

export function useWishlist() {
  const { user } = useApp();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWishlist = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: res } = await wishlistApi.get();
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Failed to sync wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [user]);

  const addToWishlist = async (product_id: number | string) => {
    if (!user) return false;
    try {
      await wishlistApi.add(product_id);
      fetchWishlist();
      return true;
    } catch (err) {
      return false;
    }
  };

  const removeFromWishlist = async (product_id: number | string) => {
    if (!user) return false;
    try {
      await wishlistApi.remove(product_id);
      fetchWishlist();
      return true;
    } catch (err) {
      return false;
    }
  };

  const isWished = (product_id: number | string) => {
    return data.some(item => item.product?.id === product_id || item.product_id === product_id);
  };

  return { data, loading, error, refresh: fetchWishlist, addToWishlist, removeFromWishlist, isWished };
}
