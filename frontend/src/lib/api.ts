import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  // Basic check: token should be a string and have significant length
  if (token && typeof token === "string" && token.length > 30 && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh or handle 401
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const original = err.config;
    if (err?.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem("refresh_token");
      
      if (refresh && refresh !== "undefined" && refresh !== "null" && refresh.length > 30) {
        try {
          const { data } = await axios.post(`${BASE_URL}/users/token/refresh/`, { refresh });
          localStorage.setItem("access_token", data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch {
          // Refresh failed
        }
      }
      
      // If we reach here, either no refresh token or refresh failed.
      // Clear data and let the app state react. 
      // Do NOT force redirect to login from here for public APIs.
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
    }
    return Promise.reject(err);
  }
);

// ─── Auth & Users ────────────────────────────────────────────────────────────
export const authApi = {
  /** POST /api/users/login/ → { user, access, refresh } */
  login: (username: string, password: string) =>
    api.post("/users/login/", { username, password }),

  /** POST /api/users/register/ */
  register: (data: {
    username: string;
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
  }) => api.post("/users/register/", data),

  /** GET /api/users/me/ */
  me: () => api.get("/users/me/"),

  /** PATCH /api/users/me/ */
  updateProfile: (data: { first_name?: string; last_name?: string; phone?: string; avatar?: string | null }) =>
    api.patch("/users/me/", data),

  /** Admin: GET /api/users/?role=customer */
  customers: (params?: Record<string, any>) => api.get("/users/", { params }),

  /** Admin: GET /api/users/customers/ */
  customerList: () => api.get("/users/customers/"),

  /** Admin: GET /api/users/ */
  list: (params?: Record<string, any>) => api.get("/users/", { params }),

  /** Admin: GET/PATCH /api/users/{id}/ */
  detail: (id: number | string) => api.get(`/users/${id}/`),
  update: (id: number | string, data: any) => api.patch(`/users/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/users/${id}/`, data),
  delete: (id: number | string) => api.delete(`/users/${id}/`),

  /** Admin: GET /api/users/admins/ */
  adminStaff: () => api.get("/users/admins/"),

  /** Admin: POST /api/users/admins/ */
  createAdmin: (data: any) => api.post("/users/admins/", data),

  /** Admin: CRUD /api/users/admins/{id}/ */
  adminDetail: (id: number | string) => api.get(`/users/admins/${id}/`),
  adminUpdate: (id: number | string, data: any) => api.patch(`/users/admins/${id}/`, data),
  adminFullUpdate: (id: number | string, data: any) => api.put(`/users/admins/${id}/`, data),
  adminDelete: (id: number | string) => api.delete(`/users/admins/${id}/`),

  /** Admin: POST /api/users/{id}/block/ — action: 'block' | 'unblock' */
  blockUser: (id: number | string, action: 'block' | 'unblock', reason?: string) =>
    api.post(`/users/${id}/block/`, { action, reason }),

  /** Forgot password — step 1: get available channels */
  forgotPasswordRequest: (identifier: string) =>
    api.post('/users/forgot-password/', { identifier }),

  /** Forgot password — step 3: reset password */
  forgotPasswordReset: (identifier: string, new_password: string) =>
    api.post('/users/forgot-password/reset/', { identifier, new_password }),
};

// ─── Products ────────────────────────────────────────────────────────────────
export const productsApi = {
  /** GET /api/products/ — supports ?category, ?is_featured, ?in_stock, ?search, ?ordering */
  list: (params?: Record<string, any>) => api.get("/products/", { params }),

  /** GET /api/products/{id}/ */
  detail: (id: number | string) => api.get(`/products/${id}/`),

  /** GET /api/products/?is_featured=true */
  featured: () => api.get("/products/", { params: { is_featured: true } }),

  /** GET /api/products/?in_stock=true */
  inStock: () => api.get("/products/", { params: { in_stock: true } }),

  /** Admin: POST /api/products/ */
  create: (data: any) => api.post("/products/", data),

  /** Admin: PATCH /api/products/{id}/ */
  update: (id: number | string, data: any) => api.patch(`/products/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/products/${id}/`, data),

  /** Admin: DELETE /api/products/{id}/ */
  delete: (id: number | string) => api.delete(`/products/${id}/`),
};

// ─── Categories ──────────────────────────────────────────────────────────────
export const categoriesApi = {
  /** GET /api/categories/ — returns id, name, slug, product_count */
  list: () => api.get("/categories/"),

  /** GET /api/categories/{id}/ */
  detail: (id: number | string) => api.get(`/categories/${id}/`),

  /** Admin: POST /api/categories/ */
  create: (data: any) => api.post("/categories/", data),

  /** Admin: PATCH /api/categories/{id}/ */
  update: (id: number | string, data: any) => api.patch(`/categories/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/categories/${id}/`, data),

  /** Admin: DELETE /api/categories/{id}/ */
  delete: (id: number | string) => api.delete(`/categories/${id}/`),
};

// ─── Cart ────────────────────────────────────────────────────────────────────
export const cartApi = {
  get: () => api.get("/cart/"),
  add: (product_id: number, quantity: number, size?: string) =>
    api.post("/cart/", { product_id, quantity, size }),
  update: (item_id: number, quantity: number) =>
    api.patch(`/cart/items/${item_id}/`, { quantity }),
  remove: (item_id: number) => api.delete(`/cart/items/${item_id}/`),
  clear: () => api.delete("/cart/"),
};

// ─── Orders ──────────────────────────────────────────────────────────────────
export const ordersApi = {
  create: (data: any) => api.post("/orders/", data),
  list: (params?: any) => api.get("/orders/", { params }),
  recent: () => api.get("/orders/recent/"),
  detail: (id: number | string) => api.get(`/orders/${id}/`),
  update: (id: number | string, data: any) => api.patch(`/orders/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/orders/${id}/`, data),
  updateStatus: (id: number | string, status: string) => api.patch(`/orders/${id}/`, { status }),
  
  // Returns
  returnsList: () => api.get("/orders/returns/"),
  createReturn: (data: any) => api.post("/orders/returns/", data),
  returnDetail: (id: number | string) => api.get(`/orders/returns/${id}/`),
  updateReturn: (id: number | string, data: any) => api.patch(`/orders/returns/${id}/`, data),
  fullUpdateReturn: (id: number | string, data: any) => api.put(`/orders/returns/${id}/`, data),
};

// ─── Analytics ───────────────────────────────────────────────────────────────
export const analyticsApi = {
  kpis: () => api.get("/analytics/kpis/"),
  revenue: () => api.get("/analytics/revenue/"),
  categories: () => api.get("/analytics/categories/"),
  visitors: () => api.get("/analytics/visitors/"),
  track: (sessionId: string) => api.post("/analytics/track/", { session_id: sessionId }),
};

// ─── Inventory & Warehouses ──────────────────────────────────────────────────
export const inventoryApi = {
  lowStock: () => api.get("/inventory/low-stock/"),
  logs: () => api.get("/inventory/"),
  updateStock: (data: { product_id: number | string; action: string; quantity: number; note?: string }) => 
    api.post("/inventory/update/", data),
};

export const warehouseApi = {
  list: () => api.get("/inventory/warehouses/"),
  create: (data: any) => api.post("/inventory/warehouses/", data),
  detail: (id: number | string) => api.get(`/inventory/warehouses/${id}/`),
  update: (id: number | string, data: any) => api.patch(`/inventory/warehouses/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/inventory/warehouses/${id}/`, data),
  delete: (id: number | string) => api.delete(`/inventory/warehouses/${id}/`),
};

// ─── Notifications ───────────────────────────────────────────────────────────
export const notificationsApi = {
  list: () => api.get("/notifications/"),
  markRead: (id: number) => api.patch(`/notifications/${id}/read/`),
  markAllRead: () => api.patch("/notifications/read-all/"),
};

// ─── Reviews ─────────────────────────────────────────────────────────────────
export const reviewsApi = {
  list: (params?: any) => api.get("/reviews/", { params }),
  my: () => api.get("/reviews/my/"),
  create: (data: any) => api.post("/reviews/", data),
  detail: (id: number | string) => api.get(`/reviews/${id}/`),
  update: (id: number | string, data: any) => api.patch(`/reviews/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/reviews/${id}/`, data),
  delete: (id: number | string) => api.delete(`/reviews/${id}/`),
  updateStatus: (id: number | string, status: string) => api.patch(`/reviews/${id}/`, { status }),
  // New utility to purge all reviews if supported by backend
  purge: () => api.delete("/reviews/purge-all/"), 
};

// ─── Coupons ─────────────────────────────────────────────────────────────────
export const couponsApi = {
  list: () => api.get("/coupons/"),
  create: (data: any) => api.post("/coupons/", data),
  detail: (id: number | string) => api.get(`/coupons/${id}/`),
  update: (id: number | string, data: any) => api.patch(`/coupons/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/coupons/${id}/`, data),
  delete: (id: number | string) => api.delete(`/coupons/${id}/`),
  apply: (code: string, order_total: number) =>
    api.post("/coupons/apply/", { code, order_total }),
};

// ─── Wishlist ────────────────────────────────────────────────────────────────
export const wishlistApi = {
  get: () => api.get("/wishlist/"),
  add: (product_id: number | string) => api.post("/wishlist/", { product_id }),
  remove: (product_id: number | string) => api.delete(`/wishlist/${product_id}/`),
};

// ─── Addresses ───────────────────────────────────────────────────────────────
export const addressApi = {
  list: (params?: Record<string, any>) => api.get("/addresses/", { params }),
  create: (data: any) => api.post("/addresses/", data),
  detail: (id: number | string) => api.get(`/addresses/${id}/`),
  update: (id: number | string, data: any) => api.patch(`/addresses/${id}/`, data),
  fullUpdate: (id: number | string, data: any) => api.put(`/addresses/${id}/`, data),
  delete: (id: number | string) => api.delete(`/addresses/${id}/`),
  setDefault: (id: number | string) => api.patch(`/addresses/${id}/`, { is_default: true }),
};

// ─── Shipping ────────────────────────────────────────────────────────────────
export const shippingApi = {
  list: () => api.get("/shipping/"),
  create: (data: any) => api.post("/shipping/", data),
  detail: (id: number | string) => api.get(`/shipping/${id}/`),
  update: (id: number | string, data: any) => api.patch(`/shipping/${id}/`, data),
  delete: (id: number | string) => api.delete(`/shipping/${id}/`),
  calculate: (data: { pincode: string; cart_total: number }) =>
    api.post("/shipping/calculate/", data),
};

// ─── Image Upload (via backend → Cloudinary) ────────────────────────────────
export const uploadApi = {
  /** Upload product image — admin only. Returns { url, public_id } */
  productImage: (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return api.post("/upload/product-image/", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /** Upload user profile avatar. Returns { url, public_id } */
  profileImage: (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return api.post("/upload/profile-image/", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

/** Legacy helper kept for compatibility — now routes through backend */
export const uploadImage = async (file: File): Promise<string> => {
  const { data } = await uploadApi.productImage(file);
  return data.url;
};
