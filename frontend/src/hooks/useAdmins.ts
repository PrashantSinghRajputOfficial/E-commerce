import { useEffect, useState } from "react";
import { authApi } from "@/lib/api";

export interface ApiAdmin {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  date_joined: string;
}

export function useAdmins() {
  const [data, setData] = useState<ApiAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const { data: res } = await authApi.adminStaff();
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Personnel directory unreachable");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const createAdmin = async (adminData: any) => {
    try {
      await authApi.createAdmin(adminData);
      fetchAdmins();
      return true;
    } catch (err) {
      return false;
    }
  };

  const updateAdmin = async (id: number | string, adminData: any) => {
    try {
      await authApi.adminUpdate(id, adminData);
      fetchAdmins();
      return true;
    } catch (err) {
      return false;
    }
  };

  const deleteAdmin = async (id: number | string) => {
    try {
      await authApi.adminDelete(id);
      fetchAdmins();
      return true;
    } catch (err) {
      return false;
    }
  };

  return { data, loading, error, refresh: fetchAdmins, createAdmin, updateAdmin, deleteAdmin };
}
