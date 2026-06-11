import { useEffect, useState } from "react";
import { ordersApi } from "@/lib/api";

export function useReturns() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const { data: res } = await ordersApi.returnsList();
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Failed to sync reverse logistics data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const updateReturnStatus = async (id: number | string, status: string) => {
    try {
      await ordersApi.updateReturn(id, { status });
      fetchReturns();
      return true;
    } catch (err) {
      return false;
    }
  };

  return { data, loading, error, refresh: fetchReturns, updateReturnStatus };
}

export function useReturn(id: string | undefined) {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchReturn = async () => {
      setLoading(true);
      try {
        const { data: res } = await ordersApi.returnDetail(id);
        setData(res);
        setError(null);
      } catch (err) {
        setError("Return request not found");
      } finally {
        setLoading(false);
      }
    };
    fetchReturn();
  }, [id]);

  return { data, loading, error };
}
