import { useShop } from "@/context/ShopContext";
import { useApp } from "@/context/AppContext";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, Truck, ShieldCheck, Lock, Loader2, CheckCircle, MapPin, Phone, Info, X, Tag, Plus, Home, Briefcase, Globe, Check } from "lucide-react";
import { ordersApi, shippingApi, addressApi } from "@/lib/api";
import { formatPrice } from "@/data/products";
import { motion, AnimatePresence } from "framer-motion";
import { useAddresses, Address } from "@/hooks/useAddresses";

declare global { interface Window { Razorpay: any; } }

const Checkout = () => {
  const { cart, cartTotal, clearCart, discount, removeCoupon, grandTotal: contextGrandTotal, shippingCost: contextShippingCost, selectedShipping, taxAmount } = useShop();
  const { user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Saved Addresses
  const { data: savedAddresses, loading: addressLoading, createAddress } = useAddresses();
  const [selectedAddrId, setSelectedAddrId] = useState<string | number | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("online");

  // Use shipping cost from context (driven by selected shipping method + coupon)
  const shippingCost = contextShippingCost;

  const grandTotal = useMemo(() => {
    const deduction = discount?.type === 'freeship' ? 0 : (discount?.amount || 0);
    return Math.max(0, cartTotal + shippingCost - deduction);
  }, [cartTotal, shippingCost, discount]);

  const [form, setForm] = useState({
    firstName: user?.name ? user.name.split(" ")[0] : "",
    lastName: user?.name ? user.name.split(" ").slice(1).join(" ") : "",
    address: "", city: "", state: "", pincode: "", phone: "",
  });

  const [newAddrForm, setNewAddrForm] = useState({
    full_name: user?.name || "",
    phone: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    address_type: "home",
    is_default: false
  });

  // Auto-select default address on load
  useEffect(() => {
    const def = savedAddresses.find(a => a.is_default);
    if (def) {
      handleSelectAddress(def);
    }
  }, [savedAddresses]);

  const handleSelectAddress = (addr: Address) => {
    setSelectedAddrId(addr.id);
    setForm({
      firstName: addr.full_name.split(" ")[0] || "",
      lastName: addr.full_name.split(" ").slice(1).join(" ") || "",
      address: `${addr.address_line_1}${addr.address_line_2 ? `, ${addr.address_line_2}` : ""}`,
      city: addr.city,
      state: addr.state,
      pincode: addr.postal_code,
      phone: addr.phone
    });
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const success = await createAddress(newAddrForm);
    if (success) {
      toast.success("New shipping node established");
      setShowAddressModal(false);
    } else {
      toast.error("Failed to establish node");
    }
    setLoading(false);
  };

  const saveOrder = async (paymentId: string) => {
    const payload = {
      payment_method: paymentMethod === "cod" ? "cod" : "razorpay",
      payment_id: paymentId,
      full_name: `${form.firstName} ${form.lastName}`,
      phone: form.phone,
      address: form.address,
      city: form.city,
      pincode: form.pincode,
      coupon_code: discount?.code || "",
      discount_amount: discount?.type === 'freeship' ? 0 : (discount?.amount || 0),
      shipping_cost: shippingCost,
    };

    const { data } = await ordersApi.create(payload);
    return data.id;
  };

  const processOrder = async (paymentId: string) => {
    try {
      const orderId = await saveOrder(paymentId);
      toast.success("Order placed successfully!");
      await clearCart();
      removeCoupon();
      navigate(`/profile/orders/${orderId}`);
    } catch (err: any) {
      const errData = err.response?.data;
      const msg = errData?.error || errData?.detail || errData?.message
        || (typeof errData === 'object' ? JSON.stringify(errData) : null)
        || "Failed to process order. Please try again.";
      toast.error(msg);
      console.error("[Checkout] Order failed:", errData);
    } finally {
      setLoading(false);
    }
  };

  const initiateRazorpay = () => {
    if (!window.Razorpay) {
      toast.error("Payment gateway unavailable. Please try Cash on Delivery.");
      setLoading(false);
      return;
    }
    const rzp = new window.Razorpay({
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_mock_key",
      amount: grandTotal * 100,
      currency: "INR",
      name: "Vrindā Maison",
      description: "Fine Heirloom Jewelry",
      handler: (response: any) => processOrder(response.razorpay_payment_id),
      prefill: { name: `${form.firstName} ${form.lastName}`, contact: form.phone },
      theme: { color: "#D4AF37" },
    });
    rzp.on("payment.failed", () => { toast.error("Payment failed."); setLoading(false); });
    rzp.open();
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (paymentMethod === "online") initiateRazorpay();
    else processOrder("COD");
  };

  if (cart.length === 0) return (
    <div className="empty-state min-h-[70vh] bg-[#FFF8F2]">
      <div className="empty-state-icon bg-white shadow-elegant"><CreditCard className="w-8 h-8 text-gold" /></div>
      <h3 className="font-display text-3xl mb-4 text-charcoal">Your bag is empty</h3>
      <p className="text-charcoal/90 text-sm max-w-xs mb-10 leading-relaxed">Add some masterpieces to your selection before proceeding to checkout.</p>
      <Link to="/shop" className="bg-charcoal text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.2em] hover:bg-gold transition-all shadow-lg active:scale-95">Browse Collection</Link>
    </div>
  );

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'home': return <Home className="w-4 h-4" />;
      case 'office': return <Briefcase className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F2]">
      <div className="container-luxury py-12 md:py-20">
        <Link to="/cart" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-charcoal/80 hover:text-gold transition-colors mb-10">
          <ArrowLeft className="w-4 h-4" /> Back to bag
        </Link>

        <div className="grid lg:grid-cols-[1fr_400px] gap-12 xl:gap-20">
          {/* Left — Form */}
          <div className="space-y-8">
            
            {/* Address Selection */}
            {savedAddresses.length > 0 && (
              <div className="bg-white rounded-[2.5rem] border border-[#EFE7DD] p-8 md:p-10 shadow-elegant">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="font-display text-2xl text-charcoal flex items-center gap-3">
                    <MapPin className="w-6 h-6 text-gold" strokeWidth={1.5} /> Saved Destinations
                  </h2>
                  <button 
                    onClick={() => setShowAddressModal(true)}
                    className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gold hover:text-gold-dark transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Hub
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedAddresses.map((addr) => (
                    <button 
                      key={addr.id}
                      onClick={() => handleSelectAddress(addr)}
                      className={`p-5 rounded-2xl border-2 text-left transition-all ${
                        selectedAddrId === addr.id 
                          ? "border-gold bg-gold/5 shadow-md" 
                          : "border-[#EFE7DD] hover:border-gold/20 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`p-1.5 rounded-lg ${selectedAddrId === addr.id ? "bg-gold text-white" : "bg-[#F8F6F2] text-gold"}`}>
                          {getIcon(addr.address_type)}
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-charcoal">{addr.address_type}</span>
                        {addr.is_default && <span className="text-[8px] font-bold text-gold border border-gold/30 px-1.5 rounded uppercase ml-auto">Default</span>}
                      </div>
                      <p className="text-xs font-bold text-charcoal truncate">{addr.full_name}</p>
                      <p className="text-[10px] text-charcoal/60 mt-1 line-clamp-1">{addr.address_line_1}</p>
                      <p className="text-[10px] text-charcoal/60 line-clamp-1">{addr.city}, {addr.state}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-[2.5rem] border border-[#EFE7DD] p-8 md:p-10 shadow-elegant">
              <h2 className="font-display text-3xl text-charcoal mb-8 flex items-center gap-3">
                <Truck className="w-8 h-8 text-gold" strokeWidth={1.5} /> Shipping Dossier
              </h2>
              <form id="checkout-form" onSubmit={handlePlaceOrder}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-2 block">First Name</label>
                    <input required value={form.firstName} onChange={(e) => setForm(f => ({ ...f, firstName: e.target.value }))}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal focus:border-gold outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-2 block">Last Name</label>
                    <input required value={form.lastName} onChange={(e) => setForm(f => ({ ...f, lastName: e.target.value }))}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal focus:border-gold outline-none transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-2 block">Street Address</label>
                    <input required value={form.address} placeholder="House/Flat No, Street, Landmark" onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal focus:border-gold outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-2 block">City</label>
                    <input required value={form.city} onChange={(e) => setForm(f => ({ ...f, city: e.target.value }))}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal focus:border-gold outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-2 block">State</label>
                    <input required value={form.state} onChange={(e) => setForm(f => ({ ...f, state: e.target.value }))}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal focus:border-gold outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-2 block">Pincode</label>
                    <input required value={form.pincode} placeholder="6-digit PIN" onChange={(e) => setForm(f => ({ ...f, pincode: e.target.value }))}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal focus:border-gold outline-none transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-charcoal/80 mb-2 block">Phone Number</label>
                    <input required type="tel" value={form.phone} placeholder="Active mobile number for delivery" onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                      className="w-full bg-[#FFF8F2] border border-[#EFE7DD] rounded-xl px-4 py-3 text-sm font-bold text-charcoal focus:border-gold outline-none transition-colors" />
                  </div>
                </div>
              </form>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-[#EFE7DD] p-8 md:p-10 shadow-elegant">
              <h2 className="font-display text-3xl text-charcoal mb-8 flex items-center gap-3">
                <CreditCard className="w-8 h-8 text-gold" strokeWidth={1.5} /> Payment Method
              </h2>
              <div className="space-y-4">
                {(["online", "cod"] as const).map((m) => (
                  <button key={m} type="button" onClick={() => setPaymentMethod(m)}
                    className={`w-full p-6 rounded-2xl border-2 flex items-center justify-between transition-all ${
                      paymentMethod === m
                        ? "border-gold bg-gold/5 shadow-md"
                        : "border-[#EFE7DD] hover:border-gold/30 bg-white"
                    }`}>
                    <div className="flex items-center gap-5">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        paymentMethod === m ? "border-gold bg-gold" : "border-[#EFE7DD]"
                      }`}>
                        {paymentMethod === m && <CheckCircle className="w-4 h-4 text-white" />}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black uppercase tracking-widest text-charcoal">
                          {m === "online" ? "Secure Online Payment" : "Cash on Delivery"}
                        </p>
                        <p className="text-[11px] font-medium text-charcoal/80 mt-1">
                          {m === "online" ? "Cards, UPI, Net Banking via Razorpay" : "Pay when your order arrives at your door"}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button form="checkout-form" type="submit" disabled={loading}
              className="w-full h-16 bg-charcoal text-white rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] hover:bg-gold transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-3">
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Finalizing Purchase...</> : <>
                <Lock className="w-4 h-4" /> Confirm Order · {formatPrice(grandTotal)}
              </>}
            </button>

            <div className="flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/70">
              <ShieldCheck className="w-4 h-4" />
              <span>Secure 256-bit SSL encrypted connection</span>
            </div>
          </div>

          {/* Right — Summary */}
          <div className="lg:sticky lg:top-32 h-fit space-y-6">
            <div className="bg-white rounded-[2.5rem] border border-[#EFE7DD] p-8 shadow-elegant">
              <h3 className="font-display text-2xl text-charcoal mb-6">Selection Summary</h3>
              <div className="space-y-4 max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex gap-4 group">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#FFF8F2] shrink-0 border border-[#EFE7DD]">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black uppercase tracking-widest text-charcoal truncate">{item.name}</p>
                      <p className="text-[10px] font-bold text-charcoal/70 uppercase mt-1">Qty {item.qty} · Size {item.size}"</p>
                      <p className="text-xs font-black text-gold mt-1">{formatPrice(item.price * item.qty)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="h-px bg-[#EFE7DD] my-6" />

              <div className="space-y-3 text-[11px] font-black uppercase tracking-[0.2em]">
                <div className="flex justify-between text-charcoal/80">
                  <span>Bag Total</span>
                  <span className="text-charcoal">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-charcoal/80 items-center">
                  <span>{selectedShipping ? selectedShipping.name : "Shipping"}</span>
                  <span className={shippingCost === 0 ? "text-green-600" : "text-charcoal"}>
                    {shippingCost === 0 ? "Complimentary" : formatPrice(shippingCost)}
                  </span>
                </div>
                {discount && (
                  <div className="flex justify-between text-emerald-600 items-center">
                    <span className="flex items-center gap-1.5"><Tag className="w-3 h-3" /> Reward ({discount.code})</span>
                    <span>{discount.type === 'freeship' ? 'Free Shipping' : `-${formatPrice(discount.amount)}`}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal/80 items-center">
                  <span>Duties & Taxes (3% GST)</span>
                  <span className="text-charcoal">{formatPrice(taxAmount)}</span>
                </div>
                <div className="flex justify-between pt-4 border-t border-[#FFF8F2]">
                  <span className="text-charcoal text-sm">Value Matrix</span>
                  <span className="font-display text-2xl text-charcoal">{formatPrice(contextGrandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, t: "Insured", s: "Shipping" },
                { icon: ShieldCheck, t: "Certified", s: "Purity" },
                { icon: CheckCircle, t: "Easy", s: "Returns" },
              ].map(({ icon: Icon, t, s }) => (
                <div key={t} className="bg-white/60 border border-[#EFE7DD] rounded-2xl p-4 text-center">
                  <div className="w-8 h-8 rounded-full bg-[#FFF8F2] flex items-center justify-center mx-auto mb-2 text-gold"><Icon className="w-4 h-4" strokeWidth={2.5} /></div>
                  <p className="text-[9px] font-black uppercase tracking-widest text-charcoal leading-none">{t}</p>
                  <p className="text-[8px] font-bold text-charcoal/70 uppercase mt-1 leading-none">{s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* New Address Modal */}
      <AnimatePresence>
        {showAddressModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white border border-[#EFE7DD] shadow-luxe rounded-[2.5rem] w-full max-w-lg overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-[#EFE7DD] flex justify-between items-center bg-[#F8F6F2]/50">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#1F2937]">New Shipping Node</h2>
                  <p className="text-xs text-[#6B7280] mt-1 font-medium">Add a new destination for this acquisition.</p>
                </div>
                <button onClick={() => setShowAddressModal(false)} className="w-10 h-10 rounded-full bg-white border border-[#EFE7DD] flex items-center justify-center hover:bg-muted transition-colors">
                  <X className="w-5 h-5 text-[#6B7280]" />
                </button>
              </div>

              <form onSubmit={handleAddAddress} className="p-8 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Label</label>
                    <select 
                      value={newAddrForm.address_type}
                      onChange={(e) => setNewAddrForm({...newAddrForm, address_type: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium"
                    >
                      <option value="home">Home</option>
                      <option value="office">Office</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Country</label>
                    <input required value={newAddrForm.country} onChange={(e) => setNewAddrForm({...newAddrForm, country: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium" />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Full Name</label>
                    <input required value={newAddrForm.full_name} onChange={(e) => setNewAddrForm({...newAddrForm, full_name: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium" />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Address Line 1</label>
                    <input required value={newAddrForm.address_line_1} onChange={(e) => setNewAddrForm({...newAddrForm, address_line_1: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium" />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Address Line 2 (Optional)</label>
                    <input value={newAddrForm.address_line_2} onChange={(e) => setNewAddrForm({...newAddrForm, address_line_2: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">City</label>
                    <input required value={newAddrForm.city} onChange={(e) => setNewAddrForm({...newAddrForm, city: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] ml-1">Pincode</label>
                    <input required value={newAddrForm.postal_code} onChange={(e) => setNewAddrForm({...newAddrForm, postal_code: e.target.value})}
                      className="w-full h-12 px-5 rounded-2xl bg-[#F8F6F2] border border-transparent focus:border-[#D4AF37]/30 focus:bg-white transition-all outline-none text-sm font-medium" />
                  </div>
                </div>

                <div className="col-span-2 pt-2">
                    <button 
                      type="button"
                      onClick={() => setNewAddrForm({...newAddrForm, is_default: !newAddrForm.is_default})}
                      className="flex items-center gap-3 group"
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${newAddrForm.is_default ? "bg-[#D4AF37] border-[#D4AF37]" : "border-[#EFE7DD] group-hover:border-[#D4AF37]/40"}`}>
                        {newAddrForm.is_default && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#1F2937]">Set as default delivery hub</span>
                    </button>
                  </div>

                <button disabled={loading}
                  className="w-full h-14 bg-[#1F2937] text-white text-[11px] font-bold uppercase tracking-[0.3em] rounded-2xl hover:bg-[#D4AF37] transition-all flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] mt-4">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />} Establish Hub
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Checkout;
