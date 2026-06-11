import { useEffect, useState } from "react";
import { notificationsApi } from "@/lib/api";
import { useApp } from "@/context/AppContext";

export function useNotifications() {
  const { user, isInitialized } = useApp();
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: res } = await notificationsApi.list();
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Failed to reach Maison intelligence");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isInitialized && user) {
      fetchNotifications();
    }
  }, [isInitialized, user]);

  const markAsRead = async (id: number) => {
    try {
      await notificationsApi.markRead(id);
      fetchNotifications();
      return true;
    } catch (err) {
      return false;
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllRead();
      fetchNotifications();
      return true;
    } catch (err) {
      return false;
    }
  };

  const unreadCount = data.filter(n => !n.is_read && !n.read).length;

  return { data, unreadCount, loading, error, refresh: fetchNotifications, markAsRead, markAllAsRead };
}
