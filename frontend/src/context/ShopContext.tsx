import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { Product } from "@/data/products";
import { toast } from "sonner";
import { useApp } from "./AppContext";
import { wishlistApi, cartApi, couponsApi, shippingApi } from "@/lib/api";
import { mapProduct } from "@/hooks/useProducts";

export interface CartItem extends Product {
  qty: number;
  size: string;
  cart_item_id?: number;
}

export interface ShippingMethod {
  id: number;
  name: string;
  carrier: string;
  cost: number;
  free_above: number | null;
  estimated_days_min: number;
  estimated_days_max: number;
  is_active: boolean;
}

interface ShopContextValue {
  cart: CartItem[];
  wishlist: Product[];
  addToCart: (p: Product, size?: string, qty?: number) => Promise<void>;
  removeFromCart: (id: string | number, size?: string) => Promise<void>;
  updateQty: (id: string | number, qty: number, size?: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (p: Product) => Promise<void>;
  isWished: (id: string | number) => boolean;
  moveToCart: (p: Product) => Promise<void>;
  cartTotal: number;
  cartCount: number;
  taxAmount: number;
  grandTotal: number;
  shippingCost: number;
  shippingMethods: ShippingMethod[];
  selectedShipping: ShippingMethod | null;
  setSelectedShipping: (method: ShippingMethod | null) => void;
  discount: { code: string; amount: number; type?: string; value?: number } | null;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => void;
  loading: boolean;
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

export const ShopProvider = ({ children }: { children: ReactNode }) => {
  const { user, isInitialized } = useApp();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [discount, setDiscount] = useState<{ code: string; amount: number; type?: string; value?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [selectedShipping, setSelectedShipping] = useState<ShippingMethod | null>(null);

  // Constants
  const TAX_RATE = 0.03; // 3% GST for Jewelry

  // Fetch shipping methods once on mount
  useEffect(() => {
    shippingApi.list().then(({ data }) => {
      const methods: ShippingMethod[] = (data.results ?? data ?? []).filter((m: ShippingMethod) => m.is_active);
      setShippingMethods(methods);
      if (methods.length > 0 && !selectedShipping) {
        // Auto-select cheapest active method
        const cheapest = methods.reduce((a, b) => Number(a.cost) <= Number(b.cost) ? a : b);
        setSelectedShipping(cheapest);
      }
    }).catch(() => {});
  }, []);

  const fetchBackendData = async () => {
    const token = localStorage.getItem("access_token");
    if (!user || !token || token === "undefined" || token === "null") return;
    
    setLoading(true);
    try {
      console.log("[ShopContext] Syncing with Maison vaults...");
      const [wishRes, cartRes] = await Promise.all([
        wishlistApi.get(),
        cartApi.get()
      ]);
      
      // Handle Wishlist
      const wishData = wishRes.data;
      const wishItemsRaw = wishData.results ?? (Array.isArray(wishData) ? wishData : []);
      setWishlist(wishItemsRaw.map((it: any) => mapProduct(it.product || it)));

      // Handle Cart
      const cartData = cartRes.data;
      let cartItemsRaw = [];
      if (Array.isArray(cartData)) {
        cartItemsRaw = cartData;
      } else if (cartData && typeof cartData === 'object') {
        cartItemsRaw = cartData.items || cartData.results || [];
      }
      
      const mappedCart = cartItemsRaw
        .filter((it: any) => it.product)
        .map((it: any) => ({
          ...mapProduct(it.product),
          qty: it.quantity || it.qty || 1,
          size: it.size || "2.6",
          cart_item_id: it.id
        })) as CartItem[];

      setCart(mappedCart);
      console.log("[ShopContext] Cart synchronized:", mappedCart.length, "items");
    } catch (err: any) {
      console.error("[ShopContext] Sync failure:", err);
    } finally {
      setLoading(false);
    }
  };

  const mergeGuestCart = async () => {
    const savedCart = localStorage.getItem("cart_guest");
    const savedWish = localStorage.getItem("wishlist_guest");

    if (savedCart) {
      const guestItems = JSON.parse(savedCart) as CartItem[];
      if (guestItems.length > 0) {
        console.log(`[ShopContext] Merging ${guestItems.length} guest bag items into database...`);
        for (const item of guestItems) {
          try {
            await cartApi.add(Number(item.id), item.qty, item.size);
          } catch (e) {
            console.warn("[ShopContext] Failed to merge bag item:", item.name, e);
          }
        }
        localStorage.removeItem("cart_guest");
      }
    }

    if (savedWish) {
      const guestWish = JSON.parse(savedWish) as Product[];
      if (guestWish.length > 0) {
        console.log(`[ShopContext] Merging ${guestWish.length} guest wishlist items into database...`);
        for (const item of guestWish) {
          try {
            await wishlistApi.add(item.id);
          } catch (e) {
            console.warn("[ShopContext] Failed to merge wishlist item:", item.name, e);
          }
        }
        localStorage.removeItem("wishlist_guest");
      }
    }
  };

  // Synchronize on mount and auth change
  useEffect(() => {
    if (!isInitialized) return;

    const token = localStorage.getItem("access_token");
    const hasValidToken = token && typeof token === "string" && token.length > 30;

    if (user && hasValidToken) {
      const sync = async () => {
        await mergeGuestCart();
        await fetchBackendData();
      };
      sync();
    } else {
      const savedCart = localStorage.getItem("cart_guest");
      const savedWish = localStorage.getItem("wishlist_guest");
      setCart(savedCart ? JSON.parse(savedCart) : []);
      setWishlist(savedWish ? JSON.parse(savedWish) : []);
    }
  }, [user, isInitialized]);

  // Persist guest data
  useEffect(() => {
    if (!user) {
      localStorage.setItem("cart_guest", JSON.stringify(cart));
      localStorage.setItem("wishlist_guest", JSON.stringify(wishlist));
    }
  }, [cart, wishlist, user]);

  const addToCart = async (p: Product, size = (p.sizes?.[0] ?? "2.6"), qty = 1) => {
    if (user) {
      try {
        console.log(`[ShopContext] Persisting ${p.name} (Size: ${size}) to database...`);
        await cartApi.add(Number(p.id), qty, size);
        await fetchBackendData();
        toast.success("Added to bag", { description: p.name });
      } catch (err: any) {
        console.error("[ShopContext] DB Add failed:", err.response?.data || err.message);
        toast.error("Failed to persist item to database");
      }
    } else {
      setCart((prev) => {
        const idx = prev.findIndex((i) => String(i.id) === String(p.id) && i.size === size);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
          return next;
        }
        return [...prev, { ...p, qty, size }];
      });
      toast.success("Added to guest bag", { description: p.name });
    }
  };

  const removeFromCart = async (id: string | number, size?: string) => {
    if (user) {
      const item = cart.find(i => String(i.id) === String(id) && (!size || i.size === size));
      if (item?.cart_item_id) {
        try {
          await cartApi.remove(item.cart_item_id);
          await fetchBackendData();
          toast("Removed from bag");
        } catch (err) {
          console.error("[ShopContext] DB Remove failed:", err);
          toast.error("Failed to remove item from database");
        }
      }
    } else {
      setCart((prev) => prev.filter((i) => !(String(i.id) === String(id) && (!size || i.size === size))));
      toast("Removed from bag");
    }
  };

  const updateQty = async (id: string | number, qty: number, size?: string) => {
    if (qty < 1) return;
    if (user) {
      const item = cart.find(i => String(i.id) === String(id) && (!size || i.size === size));
      if (item?.cart_item_id) {
        try {
          await cartApi.update(item.cart_item_id, qty);
          await fetchBackendData();
        } catch (err) {
          console.error("[ShopContext] DB Update failed:", err);
          toast.error("Failed to update quantity in database");
        }
      }
    } else {
      setCart((prev) => prev.map((i) => (String(i.id) === String(id) && (!size || i.size === size) ? { ...i, qty } : i)));
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        await cartApi.clear();
        setCart([]);
      } catch {
        toast.error("Failed to clear bag");
      }
    } else {
      setCart([]);
    }
  };

  const toggleWishlist = async (p: Product) => {
    const isPresent = wishlist.some((i) => String(i.id) === String(p.id));
    
    const updateLocalWishlist = () => {
      setWishlist((prev) => {
        if (isPresent) return prev.filter((i) => String(i.id) !== String(p.id));
        return [...prev, p];
      });
    };

    if (user) {
      updateLocalWishlist();
      try {
        if (isPresent) {
          await wishlistApi.remove(p.id);
          toast("Removed from wishlist");
        } else {
          await wishlistApi.add(p.id);
          toast.success("Added to wishlist", { description: p.name });
        }
        await fetchBackendData();
      } catch (err) {
        console.error("[ShopContext] Wishlist sync failure:", err);
        toast.error("Failed to sync wishlist with server");
        await fetchBackendData();
      }
    } else {
      updateLocalWishlist();
      toast(isPresent ? "Removed from wishlist" : "Added to wishlist");
    }
  };

  const isWished = (id: string | number) => wishlist.some((i) => String(i.id) === String(id));

  const moveToCart = async (p: Product) => {
    await addToCart(p);
    if (isWished(p.id)) {
      await toggleWishlist(p);
    }
  };

  const applyCoupon = async (code: string) => {
    setLoading(true);
    try {
      const { data } = await couponsApi.apply(code, cartTotal);
      
      let rawAmount = data.discount_amount ?? data.amount ?? data.discount ?? 0;
      let rawType = data.coupon_type ?? data.discount_type ?? data.type ?? data.coupon?.coupon_type ?? data.coupon?.discount_type ?? '';
      let rawValue = data.value ?? data.discount_value ?? data.coupon?.value ?? data.coupon?.discount_value ?? 0;

      // If backend didn't send coupon details, let's fetch them to guarantee we have the type (crucial for freeship)
      if (!rawType) {
        try {
          const listRes = await couponsApi.list();
          const coupons = Array.isArray(listRes.data) ? listRes.data : (listRes.data?.results ?? []);
          const coupon = coupons.find((c: any) => c.code.toUpperCase() === code.toUpperCase());
          if (coupon) {
            rawType = coupon.coupon_type || coupon.discount_type;
            rawValue = coupon.value || coupon.discount_value;
          }
        } catch (e) {
          console.error("Could not fetch extended coupon details", e);
        }
      }

      // If we STILL don't have a type, and the amount is 0, it must be a free shipping coupon
      // because the backend calculate_discount() returns 0 for 'freeship'.
      if (!rawType && rawAmount === 0) {
        rawType = 'freeship';
      }

      setDiscount({ 
        code: code, 
        amount: Number(rawAmount),
        type: String(rawType).toLowerCase(),
        value: Number(rawValue)
      });
      
      toast.success("Maison Reward Applied", { description: data.message || "Discount verified." });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.detail || err.response?.data?.error || "Invalid or expired promotional code.";
      toast.error(msg);
      setDiscount(null);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeCoupon = () => {
    setDiscount(null);
    toast("Reward removed");
  };

  const { cartTotal, cartCount, shippingCost, taxAmount, grandTotal, calculatedDiscount } = useMemo(() => {
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const count = cart.reduce((s, i) => s + i.qty, 0);

    // Calculate base shipping from selected method
    let baseShipping = 0;
    if (total > 0 && selectedShipping) {
      const freeAbove = selectedShipping.free_above ? Number(selectedShipping.free_above) : null;
      baseShipping = freeAbove && total >= freeAbove ? 0 : Number(selectedShipping.cost);
    }

    let deduction = 0;
    if (discount) {
      if (discount.type === 'freeship') {
        deduction = baseShipping; // zero out shipping
      } else if (discount.amount > 0) {
        deduction = discount.amount;
      } else if (discount.type === 'percentage' && discount.value) {
        deduction = (total * discount.value) / 100;
      } else if ((discount.type === 'fixed' || discount.type === 'flat') && discount.value) {
        deduction = discount.value;
      } else if (discount.value > 0) {
        deduction = discount.value;
      }
    }

    // Calculate Tax (GST)
    const tax = Math.round(total * TAX_RATE);

    const shipping = discount?.type === 'freeship' ? 0 : baseShipping;
    const grand = Math.max(0, total + shipping + tax - (discount?.type === 'freeship' ? 0 : deduction));

    return {
      cartTotal: total,
      cartCount: count,
      shippingCost: shipping,
      taxAmount: tax,
      grandTotal: grand,
      calculatedDiscount: deduction
    };
  }, [cart, discount, selectedShipping]);

  // Sync the discount object so the UI can display the correct calculated amount
  const finalDiscount = useMemo(() => {
    if (!discount) return null;
    return { ...discount, amount: calculatedDiscount };
  }, [discount, calculatedDiscount]);

  useEffect(() => {
    if (discount && cartTotal < 1) {
      setDiscount(null);
    }
  }, [cartTotal, discount]);

  return (
    <ShopContext.Provider
      value={{ 
        cart, wishlist, addToCart, removeFromCart, updateQty, clearCart, 
        toggleWishlist, isWished, moveToCart, cartTotal, cartCount, 
        taxAmount, grandTotal, shippingCost,
        shippingMethods, selectedShipping, setSelectedShipping,
        discount: finalDiscount, applyCoupon, removeCoupon, loading 
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
};
