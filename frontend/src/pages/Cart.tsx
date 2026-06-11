import { Link } from "react-router-dom";
import { useShop } from "@/context/ShopContext";
import { formatPrice } from "@/data/products";
import { Minus, Plus, X, ShoppingBag, ArrowRight, Truck, ShieldCheck, RefreshCw, Ticket, ChevronRight, Loader2, Tag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { couponsApi } from "@/lib/api";
import { toast } from "sonner";
const Cart = () => {
  const { cart, removeFromCart, updateQty, cartTotal, loading: cartLoading, discount, applyCoupon, removeCoupon, grandTotal, shippingCost, shippingMethods, selectedShipping, setSelectedShipping } = useShop();
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setCouponLoading(true);
    try {
      await applyCoupon(couponCode);
      setCouponCode("");
    } catch (err) {
      // Error handled by context
    } finally {
      setCouponLoading(false);
    }
  };

  if (cartLoading && cart.length === 0) return <div className="min-h-screen bg-[#FFF8F2] flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;

  if (cart.length === 0)
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-20 bg-[#FFF8F2]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-24 h-24 rounded-full bg-white flex items-center justify-center mb-8 shadow-elegant border border-[#EFE7DD]"
        >
          <ShoppingBag className="w-10 h-10 text-gold" strokeWidth={1.5} />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl md:text-4xl text-charcoal mb-4"
        >
          Your Maison Bag is Empty
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-charcoal/90 text-sm mb-10 max-w-sm text-center leading-relaxed font-medium"
        >
          Discover our curated collections and find the perfect hand-forged piece to start your collection.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Link to="/shop"
            className="inline-flex items-center gap-3 bg-charcoal text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gold transition-all shadow-lg active:scale-95"
          >
            Explore Collections <ChevronRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );

  return (
    <div className="bg-[#FFF8F2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 md:py-20">
        
        {/* ── Page Header ── */}
        <div className="mb-12 md:mb-16">
          <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-gold mb-4">
            <span className="w-10 h-px bg-gold/30" />
            Your Selection
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-charcoal leading-tight">Shopping Bag</h1>
          <p className="text-charcoal/80 text-sm mt-3 flex items-center gap-2 font-bold uppercase tracking-widest">
            {cart.length} Masterpiece{cart.length > 1 ? "s" : ""} Reserved
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_400px] gap-12 xl:gap-20 items-start">
          
          {/* ── Cart Items List ── */}
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {cart.map((item, i) => (
                <motion.div
                  key={item.id + item.size}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  className="bg-white rounded-[2.5rem] p-6 border border-[#EFE7DD] shadow-sm group relative hover:shadow-elegant transition-all duration-500"
                >
                  <div className="flex gap-6 md:gap-10">
                    {/* Image */}
                    <Link to={`/product/${item.id}`}
                      className="w-28 h-32 md:w-36 md:h-44 rounded-2xl overflow-hidden bg-[#FFF8F2] shrink-0 border border-[#EFE7DD]"
                    >
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                      />
                    </Link>

                    {/* Content */}
                    <div className="flex-1 min-w-0 flex flex-col py-1">
                      <div className="flex justify-between items-start">
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-gold mb-3">
                            {item.category}
                          </p>
                          <Link to={`/product/${item.id}`}
                            className="font-display text-2xl md:text-3xl text-charcoal hover:text-gold transition-colors block leading-[1.1] mb-3 truncate"
                          >
                            {item.name}
                          </Link>
                          <div className="flex flex-wrap gap-5 text-[10px] font-black text-charcoal/80 uppercase tracking-[0.15em]">
                            <span className="flex items-center gap-2">
                              Size <span className="text-charcoal">{item.size}"</span>
                            </span>
                            <span className="w-1 h-1 rounded-full bg-[#EFE7DD] self-center" />
                            <span className="flex items-center gap-2 text-green-600">
                              In Stock
                            </span>
                          </div>
                        </div>
                        <button 
                          disabled={cartLoading}
                          onClick={() => removeFromCart(item.id, item.size)} 
                          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#FFF8F2] text-charcoal/60 hover:text-rose transition-all disabled:opacity-20"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-end justify-between">
                        {/* Qty Selector */}
                        <div className="flex items-center bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl p-1 shadow-sm">
                          <button 
                            onClick={() => updateQty(item.id, item.qty - 1, item.size)}
                            disabled={cartLoading || item.qty <= 1}
                            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white text-charcoal disabled:opacity-20 transition-all active:scale-90"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-12 text-center text-xs font-black text-charcoal">
                            {cartLoading ? <Loader2 className="w-3 h-3 animate-spin mx-auto opacity-40" /> : item.qty}
                          </span>
                          <button 
                            onClick={() => updateQty(item.id, item.qty + 1, item.size)}
                            disabled={cartLoading || item.qty >= item.stock}
                            className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white text-charcoal transition-all active:scale-90 disabled:opacity-20"
                            title={item.qty >= item.stock ? "Max stock reached" : ""}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="text-[10px] font-black text-charcoal/70 uppercase tracking-[0.2em] mb-1">Subtotal</p>
                          <p className="font-display text-2xl text-charcoal font-medium">
                            {formatPrice(item.price * item.qty)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* ── Order Summary ── */}
          <div className="lg:sticky lg:top-32 space-y-6">
            <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-[#EFE7DD] shadow-elegant relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              
              <h3 className="font-display text-3xl text-charcoal mb-10">Order Summary</h3>

              {/* Coupon Section */}
              <div className="mb-10">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-charcoal/80 mb-4 flex items-center gap-2">
                   Promotional Code
                </p>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Ticket className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-charcoal/60" />
                    <input 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="ENTER CODE" 
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-2xl pl-12 pr-4 py-4 text-[10px] font-black uppercase tracking-widest outline-none focus:border-gold transition-colors placeholder:text-charcoal/50 shadow-sm"
                    />
                  </div>
                  <button 
                    disabled={couponLoading || !couponCode}
                    onClick={handleApplyCoupon}
                    className="bg-charcoal text-white px-8 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gold transition-all active:scale-95 shadow-md disabled:opacity-50"
                  >
                    {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}
                  </button>
                </div>
                {discount && (
                   <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <Tag className="w-3.5 h-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-widest">{discount.code}</span>
                      </div>
                      <button onClick={removeCoupon} className="text-emerald-700 hover:text-rose-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
                   </motion.div>
                )}
              </div>

              <div className="space-y-5 text-[11px] font-black uppercase tracking-[0.2em] mb-10">
                <div className="flex justify-between items-center text-charcoal">
                  <span>Subtotal</span>
                  <span className="text-charcoal">{formatPrice(cartTotal)}</span>
                </div>

                {/* Shipping Method Selector */}
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-3">Shipping Method</p>
                  {shippingMethods.length === 0 ? (
                    <div className="flex justify-between items-center text-charcoal">
                      <span>Shipping</span>
                      <span className={cn(shippingCost === 0 ? "text-green-600" : "text-charcoal")}>
                        {shippingCost === 0 ? "Complimentary" : formatPrice(shippingCost)}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {shippingMethods.map((method) => {
                        const freeAbove = method.free_above ? Number(method.free_above) : null;
                        const effectiveCost = (discount?.type === 'freeship') ? 0
                          : (freeAbove && cartTotal >= freeAbove) ? 0
                          : Number(method.cost);
                        const isSelected = selectedShipping?.id === method.id;
                        return (
                          <button
                            key={method.id}
                            onClick={() => setSelectedShipping(method)}
                            className={cn(
                              "w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all text-left",
                              isSelected
                                ? "border-gold bg-gold/5"
                                : "border-[#EFE7DD] hover:border-gold/30 bg-white"
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div className={cn("w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0", isSelected ? "border-gold bg-gold" : "border-[#D5C9BE]")}>
                                {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </div>
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-charcoal">{method.name}</p>
                                <p className="text-[9px] font-bold text-charcoal/60 normal-case mt-0.5">{method.estimated_days_min}–{method.estimated_days_max} days · {method.carrier}</p>
                              </div>
                            </div>
                            <span className={cn("text-[11px] font-black", effectiveCost === 0 ? "text-green-600" : "text-charcoal")}>
                              {effectiveCost === 0 ? "Free" : formatPrice(effectiveCost)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {discount && discount.type !== 'freeship' && (
                  <div className="flex justify-between items-center text-emerald-600">
                    <span>Maison Reward</span>
                    <span>-{formatPrice(discount.amount)}</span>
                  </div>
                )}
                {discount?.type === 'freeship' && (
                  <div className="flex justify-between items-center text-emerald-600">
                    <span>Maison Reward</span>
                    <span>Free Shipping</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-charcoal/80">
                  <span>Duties & Taxes (3% GST)</span>
                  <span className="text-charcoal">{formatPrice(useShop().taxAmount)}</span>
                </div>
              </div>

              <div className="h-px bg-[#EFE7DD] mb-8" />

              <div className="flex justify-between items-end mb-12">
                <div>
                  <p className="text-[10px] font-black text-charcoal/70 uppercase tracking-[0.25em] mb-2">Total Amount</p>
                  <p className="font-display text-4xl text-charcoal font-medium">
                    {formatPrice(grandTotal)}
                  </p>
                </div>
              </div>

              <Link to="/checkout" state={{ discount }}
                className="flex items-center justify-center gap-4 w-full h-16 bg-charcoal text-white py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] group"
              >
                Proceed to Checkout <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1.5" />
              </Link>

              <Link to="/shop"
                className="flex items-center justify-center gap-3 w-full text-[10px] font-black text-charcoal/70 uppercase tracking-[0.25em] hover:text-gold transition-colors mt-8 py-2 group"
              >
                <ChevronRight className="w-4 h-4 rotate-180 transition-transform group-hover:-translate-x-1.5" /> Continue Shopping
              </Link>
            </div>

            {/* Premium Trust Badges */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: ShieldCheck, label: "Authenticated", sub: "BIS Hallmarked" },
                { icon: Truck, label: "Insured", sub: "Fully Covered" },
                { icon: RefreshCw, label: "Exchange", sub: "30 Day Return" },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="bg-white/60 border border-[#EFE7DD] rounded-[1.5rem] p-5 flex flex-col items-center text-center shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-2xl bg-[#FFF8F2] border border-[#EFE7DD] flex items-center justify-center mb-3 text-gold shadow-xs">
                    <Icon className="w-5 h-5" strokeWidth={2.5} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-charcoal leading-none mb-1.5">{label}</p>
                  <p className="text-[8px] font-bold text-charcoal/70 uppercase tracking-tighter leading-none">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
