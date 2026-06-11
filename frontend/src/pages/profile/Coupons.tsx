import { Ticket, Copy, Check, Clock, AlertCircle, Loader2, Plus, Gift, Info, Trash2, X } from "lucide-react";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useCoupons, ApiCoupon } from "@/hooks/useCoupons";
import { formatPrice } from "@/data/products";
import { useShop } from "@/context/ShopContext";

const Coupons = () => {
  const { data: apiCoupons, loading, error, refresh } = useCoupons();
  const { applyCoupon, discount: activeDiscount, removeCoupon } = useShop();
  
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [redeemCode, setRedeemCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);

  const coupons = useMemo(() => {
    return (apiCoupons || []).map((c: ApiCoupon) => {
      const isExpired = c.expiry_date && new Date(c.expiry_date) < new Date();
      const isActive = c.is_active && !isExpired;
      
      let discountText = "";
      let descText = "";

      if (c.coupon_type === 'percentage') {
        discountText = `${parseFloat(c.value)}% OFF`;
        descText = `Enjoy ${parseFloat(c.value)}% off your acquisition.`;
      } else if (c.coupon_type === 'freeship') {
        discountText = `FREE SHIPPING`;
        descText = `Enjoy complimentary shipping on your order.`;
      } else {
        discountText = `${formatPrice(parseFloat(c.value))} OFF`;
        descText = `Enjoy a flat ${formatPrice(parseFloat(c.value))} discount.`;
      }

      return {
        id: c.id,
        code: c.code,
        discount: discountText,
        desc: descText,
        expiry: c.expiry_date,
        minSpend: parseFloat(c.min_order_amount) > 0 
          ? formatPrice(parseFloat(c.min_order_amount)) 
          : "No minimum",
        status: isActive ? 'active' : 'expired'
      };
    });
  }, [apiCoupons]);

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success("Coupon code copied!");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemCode) return;
    setRedeeming(true);
    try {
      await applyCoupon(redeemCode);
      setRedeemCode("");
      refresh();
    } catch {
      // Error handled by applyCoupon
    } finally {
      setRedeeming(false);
    }
  };

  if (loading && apiCoupons.length === 0) return (
    <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-10 h-10 text-[#D4AF37] animate-spin" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37] animate-pulse">Syncing Rewards...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F2937]">Maison Rewards</h1>
          <p className="text-[#6B7280] text-sm mt-1">Exclusive artisanal incentives for your collection.</p>
        </div>

        <form onSubmit={handleRedeem} className="flex gap-2 bg-white p-1.5 rounded-2xl border border-[#EFE7DD] shadow-sm w-full md:w-auto">
          <input 
            value={redeemCode}
            onChange={e => setRedeemCode(e.target.value.toUpperCase())}
            placeholder="ENTER CODE"
            className="flex-1 bg-transparent px-4 py-2 text-[10px] font-bold tracking-widest uppercase outline-none min-w-[140px]"
          />
          <button 
            disabled={redeeming || !redeemCode}
            className="bg-[#1F2937] text-white px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#D4AF37] transition-all disabled:opacity-50"
          >
            {redeeming ? <Loader2 className="w-4 h-4 animate-spin" /> : "Redeem"}
          </button>
        </form>
      </div>

      {activeDiscount && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#F5E9DC] p-6 rounded-3xl border border-[#D4AF37]/30 flex items-center justify-between shadow-soft">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-[#D4AF37] shadow-sm">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">Active Selection</p>
              <h3 className="text-sm font-bold text-[#1F2937]">{activeDiscount.code} applied to your bag</h3>
            </div>
          </div>
          <button onClick={removeCoupon} className="p-3 hover:bg-white rounded-xl text-[#6B7280] hover:text-red-500 transition-all">
            <X className="w-5 h-5" />
          </button>
        </motion.div>
      )}

      {coupons.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-12 border border-dashed border-[#EFE7DD] text-center">
          <div className="w-16 h-16 rounded-full bg-[#FFF8F2] flex items-center justify-center mx-auto mb-6">
            <Ticket className="w-8 h-8 text-[#D4AF37]/40" />
          </div>
          <h3 className="font-display text-xl text-[#1F2937] mb-2">No active rewards available</h3>
          <p className="text-[#6B7280] text-sm max-w-xs mx-auto">Check back later for exclusive Maison offers and artisanal incentives.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {coupons.map((coupon, i) => (
              <motion.div 
                key={coupon.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`bg-white rounded-3xl border shadow-soft overflow-hidden relative group transition-all ${
                  coupon.status === 'expired' ? "opacity-60 border-[#EFE7DD]" : "border-[#EFE7DD] hover:border-[#D4AF37]/30"
                }`}
              >
                {/* Cut-out effect circles */}
                <div className="absolute top-1/2 -left-3 w-6 h-6 bg-[#F8F6F2] border border-[#EFE7DD] rounded-full -translate-y-1/2 z-10"></div>
                <div className="absolute top-1/2 -right-3 w-6 h-6 bg-[#F8F6F2] border border-[#EFE7DD] rounded-full -translate-y-1/2 z-10"></div>

                <div className="flex">
                  {/* Left Side - Discount */}
                  <div className={`w-32 flex flex-col items-center justify-center p-6 border-r border-dashed border-[#EFE7DD] ${
                    coupon.status === 'active' ? "bg-[#F5E9DC] text-[#D4AF37]" : "bg-[#F8F6F2] text-[#6B7280]"
                  }`}>
                    <p className="text-xl font-bold text-center leading-tight whitespace-nowrap">{coupon.discount}</p>
                    <Ticket className="w-5 h-5 mt-2 opacity-50" />
                  </div>

                  {/* Right Side - Details */}
                  <div className="flex-1 p-6 pl-8">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className={`text-sm font-bold uppercase tracking-widest ${
                        coupon.status === 'active' ? "text-[#D4AF37]" : "text-[#6B7280]"
                      }`}>
                        {coupon.status === 'active' ? 'Available' : 'Expired'}
                      </h4>
                      <div className="flex items-center gap-1 text-[10px] text-[#6B7280] font-medium">
                        <Clock className="w-3 h-3" />
                        {coupon.expiry ? `Exp: ${new Date(coupon.expiry).toLocaleDateString()}` : "No Expiry"}
                      </div>
                    </div>
                    
                    <h3 className="font-display text-xl font-semibold text-[#1F2937] mb-1">{coupon.code}</h3>
                    <p className="text-xs text-[#6B7280] leading-relaxed mb-4">{coupon.desc}</p>
                    
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-[10px] text-[#6B7280] font-bold uppercase tracking-tighter">Min. Spend: {coupon.minSpend}</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => copyToClipboard(coupon.code)}
                          disabled={coupon.status === 'expired'}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                            copiedCode === coupon.code 
                              ? "bg-green-50 text-green-600 border border-green-100" 
                              : "bg-[#F8F6F2] text-[#6B7280] hover:bg-[#F5E9DC] hover:text-[#D4AF37]"
                          } disabled:opacity-50`}
                        >
                          {copiedCode === coupon.code ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => applyCoupon(coupon.code)}
                          disabled={coupon.status === 'expired' || activeDiscount?.code === coupon.code}
                          className="px-5 py-2 bg-[#1F2937] text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#D4AF37] transition-all disabled:opacity-50"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <div className="bg-[#1F2937] rounded-3xl p-8 text-white flex items-start gap-6 relative overflow-hidden group">
        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
          <Info className="w-6 h-6 text-[#D4AF37]" />
        </div>
        <div className="relative z-10">
          <h4 className="font-bold text-lg mb-2">How to use rewards?</h4>
          <p className="text-xs text-gray-400 leading-relaxed max-w-lg">
            Apply rewards during checkout or directly from this page to see the adjusted value in your bag. Only one promotional code can be active per acquisition.
          </p>
        </div>
        {/* Decorative element */}
        <div className="absolute -bottom-8 -right-8 w-32 h-32 border-8 border-white/5 rounded-full group-hover:scale-110 transition-transform duration-1000"></div>
      </div>
    </div>
  );
};

export default Coupons;
