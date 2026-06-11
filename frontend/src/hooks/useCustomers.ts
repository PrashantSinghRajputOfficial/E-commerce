import { useEffect, useState } from "react";
import { authApi } from "@/lib/api";

export interface ApiUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  date_joined: string;
  is_active?: boolean;
  is_blocked?: boolean;
  block_reason?: string;
}

export function useCustomers(params?: any) {
  const [data, setData] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data: res } = await authApi.customers(params);
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [JSON.stringify(params)]);

  const deleteUser = async (id: number | string) => {
    try {
      console.log(`[useCustomers] Initializing archive protocol for patron ${id}...`);
      await authApi.delete(id);
      console.log("[useCustomers] Archive synchronization success");
      
      // Refresh the directory
      await fetchUsers();
      return { success: true };
    } catch (err: any) {
      console.error("[useCustomers] Archive protocol failed:", err.response?.data || err.message);
      const errorMsg = err.response?.data?.detail || err.response?.data?.message || "The Maison vault rejected the archival request.";
      return { success: false, error: errorMsg };
    }
  };

  const createUser = async (userData: any) => {
    try {
      await authApi.register(userData);
      fetchUsers();
      return true;
    } catch (err) {
      return false;
    }
  };

  const blockUser = async (id: number | string, action: 'block' | 'unblock', reason?: string) => {
    try {
      await authApi.blockUser(id, action, reason);
      await fetchUsers();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.error || "Action failed" };
    }
  };

  return { data, loading, error, refresh: fetchUsers, deleteUser, createUser, blockUser };
}
