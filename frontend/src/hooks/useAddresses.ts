import { useEffect, useState } from "react";
import { addressApi } from "@/lib/api";
import { useApp } from "@/context/AppContext";

export interface Address {
  id: number | string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  address_type: string;
  is_default: boolean;
}

export function useAddresses(userId?: number | string) {
  const { user, isInitialized } = useApp();
  const [data, setData] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAddresses = async () => {
    // If userId is provided, it's an admin looking at a customer
    // If not, it's the current user looking at themselves
    if (!user && !userId) return;
    
    setLoading(true);
    try {
      const params = userId ? { user_id: userId } : {};
      const { data: res } = await addressApi.list(params);
      const results = Array.isArray(res) ? res : (res?.results || []);
      setData(Array.isArray(results) ? results : []);
      setError(null);
    } catch (err) {
      setError("Failed to sync delivery nodes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isInitialized) {
      fetchAddresses();
    }
  }, [isInitialized, userId, user?.id]);

  const createAddress = async (addrData: any) => {
    try {
      await addressApi.create(addrData);
      fetchAddresses();
      return true;
    } catch (err) {
      return false;
    }
  };

  const updateAddress = async (id: number | string, addrData: any) => {
    try {
      await addressApi.update(id, addrData);
      fetchAddresses();
      return true;
    } catch (err) {
      return false;
    }
  };

  const deleteAddress = async (id: number | string) => {
    try {
      await addressApi.delete(id);
      fetchAddresses();
      return true;
    } catch (err) {
      return false;
    }
  };

  const setDefault = async (id: number | string) => {
    try {
      await addressApi.setDefault(id);
      fetchAddresses();
      return true;
    } catch (err) {
      return false;
    }
  };

  return { data, loading, error, refresh: fetchAddresses, createAddress, updateAddress, deleteAddress, setDefault };
}
