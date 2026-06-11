import { useEffect, useState } from "react";
import { reviewsApi } from "@/lib/api";

export function useReviews(params?: any) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const { data: res } = await reviewsApi.list(params);
      setData(res.results ?? res);
      setError(null);
    } catch (err) {
      setError("Failed to sync patron whispers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [JSON.stringify(params)]);

  const updateReviewStatus = async (id: number | string, status: string) => {
    try {
      const numericId = Number(id);
      console.log(`[useReviews] Updating status for whisper #${numericId} to ${status}`);
      
      // Ensure status is handled correctly. If the backend is Django, it usually expects 
      // choices to match exactly. We'll pass the status as provided (e.g. 'Approved' or 'approved').
      // Using PATCH directly via updateStatus is much safer than a full PUT update.
      await reviewsApi.updateStatus(numericId, status);
      
      console.log("Vault Persistent Success");

      await fetchReviews();
      return { success: true };
    } catch (err: any) {
      console.error("[useReviews] Vault Synchronization Failure:", err.response?.data || err.message);
      
      let errorMsg = "Archive synchronization error";
      const serverError = err.response?.data;
      if (serverError && typeof serverError === 'object') {
        errorMsg = Object.entries(serverError)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
          .join(" | ");
      }
      
      return { success: false, error: errorMsg };
    }
  };

  const deleteReview = async (id: number | string) => {
    try {
      console.log(`[useReviews] Initializing archival protocol for whisper ${id}...`);
      await reviewsApi.delete(id);
      await fetchReviews();
      return { success: true };
    } catch (err: any) {
      console.error("[useReviews] Archival failed:", err.response?.data || err.message);
      return { success: false, error: err.response?.data?.detail || "Archival protocol failure" };
    }
  };

  const createReview = async (reviewData: any) => {
    try {
      console.log("[useReviews] Initializing whisper archival...", reviewData);
      
      // Clean payload: ensure only the core fields are sent
      const payload = {
        product: Number(reviewData.product),
        rating: Number(reviewData.rating),
        comment: String(reviewData.comment).trim()
      };
      
      const res = await reviewsApi.create(payload);
      console.log("[useReviews] Vault synchronization success");
      
      // Force a full re-sync of the review directory
      await fetchReviews();
      return { success: true, data: res.data };
    } catch (err: any) {
      console.error("[useReviews] Vault rejection details:", err.response?.data || err.message);
      
      let errorMsg = "The Maison vault rejected the whisper.";
      const data = err.response?.data;
      
      if (data && typeof data === 'object') {
        errorMsg = Object.entries(data)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
          .join(" | ");
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      return { success: false, error: errorMsg };
    }
  };

  return { data, loading, error, refresh: fetchReviews, updateReviewStatus, deleteReview, createReview };
}
